/* =========================================================
   CleanlyBuilt Studio — Full-Stack App Logic
   Connects to Supabase Postgres when configured in config.js
   and gracefully falls back to portfolio.js + Formspree!
   ========================================================= */

const AGENCY_CONFIG = window.CLEANLYBUILT_CONFIG || {
  FOUNDER_WHATSAPP: "918744882317",
  FORMSPREE_ENDPOINT: "https://formspree.io/f/moewnkqd",
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: ""
};

const supabaseClient =
  window.supabase && AGENCY_CONFIG.SUPABASE_URL && AGENCY_CONFIG.SUPABASE_ANON_KEY
    ? window.supabase.createClient(AGENCY_CONFIG.SUPABASE_URL, AGENCY_CONFIG.SUPABASE_ANON_KEY)
    : null;

// =========================================================
// 1. Light / Dark Theme Toggle (Default: Light)
// =========================================================
const THEME_KEY = "cleanlybuilt_theme_v1";
const htmlEl = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
  );
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

themeToggle.addEventListener("click", () => {
  const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// =========================================================
// 2. Portfolio Rendering (Live Supabase DB + Static Fallback)
// =========================================================
const portfolioTabs = document.getElementById("portfolioTabs");
const portfolioGrid = document.getElementById("portfolioGrid");
let activeCategory = "all";
let liveProjects = Array.isArray(PORTFOLIO_PROJECTS) ? [...PORTFOLIO_PROJECTS] : [];

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderPortfolioTabs() {
  portfolioTabs.innerHTML = PORTFOLIO_CATEGORIES.map((cat) => `
    <button type="button" class="tab-btn ${cat.id === activeCategory ? "active" : ""}" data-cat="${cat.id}">
      ${escapeHtml(cat.label)}
    </button>
  `).join("");
}

function renderPortfolioCards() {
  const filtered =
    activeCategory === "all"
      ? liveProjects
      : liveProjects.filter((p) => p.category === activeCategory);

  if (!filtered.length) {
    portfolioGrid.innerHTML = `<p style="color:var(--muted);">New projects in this category launching soon.</p>`;
    return;
  }

  portfolioGrid.innerHTML = filtered.map((proj) => {
    const url = proj.live_url !== undefined ? proj.live_url : proj.liveUrl;
    const cta = proj.cta_label || proj.ctaLabel || "Visit Live Site →";
    const tags = Array.isArray(proj.tags) ? proj.tags : [];
    return `
      <article class="work-card">
        <div class="work-thumb" style="background:${proj.gradient || "linear-gradient(135deg,#18181b,#3f3f46)"}">
          <span class="work-pill">${escapeHtml(proj.badge)}</span>
          <strong>${escapeHtml(proj.title)}</strong>
        </div>
        <div class="work-body">
          <p>${escapeHtml(proj.description)}</p>
          <div class="work-tags">
            ${tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}
          </div>
          ${
            url
              ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="work-link">${escapeHtml(cta)}</a>`
              : `<span class="work-link soon">${escapeHtml(cta)}</span>`
          }
        </div>
      </article>
    `;
  }).join("");
}

async function loadProjectsFromDatabase() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      liveProjects = data;
      renderPortfolioCards();
    }
  } catch (err) {
    console.warn("Using fallback portfolio.js:", err);
  }
}

portfolioTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  activeCategory = btn.dataset.cat;
  renderPortfolioTabs();
  renderPortfolioCards();
});

// =========================================================
// 3. Currency Toggle (INR / USD)
// =========================================================
document.querySelectorAll(".curr-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".curr-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const curr = btn.dataset.curr;
    document.querySelectorAll(".pkg-price").forEach((el) => {
      el.textContent = curr === "USD" ? el.dataset.usd : el.dataset.inr;
    });
  });
});

document.querySelectorAll(".select-pkg").forEach((link) => {
  link.addEventListener("click", () => {
    const sel = document.getElementById("serviceNeeded");
    if (sel && link.dataset.pkg) {
      sel.value = link.dataset.pkg;
    }
  });
});

// =========================================================
// 4. Consultation Form -> Supabase DB + Formspree Email + Local Backup
// =========================================================
const LEADS_KEY = "cleanlybuilt_inquiries_v1";
const contactForm = document.getElementById("contactForm");
const contactSuccess = document.getElementById("contactSuccess");
const submitLeadBtn = document.getElementById("submitLeadBtn");
const thanksName = document.getElementById("thanksName");
const thanksBiz = document.getElementById("thanksBiz");
const afterSubmitWa = document.getElementById("afterSubmitWa");
const resetLeadForm = document.getElementById("resetLeadForm");
const inquiriesCount = document.getElementById("inquiriesCount");

function getLeads() {
  try {
    return JSON.parse(localStorage.getItem(LEADS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLeadLocally(lead) {
  const leads = getLeads();
  leads.unshift(lead);
  localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
  inquiriesCount.textContent = String(leads.length);
}

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const lead = {
    createdAt: new Date().toLocaleString("en-IN"),
    name: document.getElementById("clientName").value.trim(),
    business: document.getElementById("businessName").value.trim(),
    phone: document.getElementById("clientPhone").value.trim(),
    email: document.getElementById("clientEmail").value.trim(),
    service: document.getElementById("serviceNeeded").value,
    notes: document.getElementById("projectNotes").value.trim()
  };

  submitLeadBtn.disabled = true;
  submitLeadBtn.textContent = "Sending inquiry...";

  saveLeadLocally(lead);

  // 1) Save to Supabase PostgreSQL Client Database (when connected)
  if (supabaseClient) {
    try {
      await supabaseClient.from("inquiries").insert([
        {
          name: lead.name,
          business: lead.business,
          phone: lead.phone,
          email: lead.email,
          service: lead.service,
          notes: lead.notes,
          status: "New"
        }
      ]);
    } catch (err) {
      console.warn("Supabase inquiry insert failed:", err);
    }
  }

  // 2) Also notify via Formspree email
  if (AGENCY_CONFIG.FORMSPREE_ENDPOINT) {
    try {
      await fetch(AGENCY_CONFIG.FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(lead)
      });
    } catch (err) {
      console.warn("Formspree submission error:", err);
    }
  }

  thanksName.textContent = lead.name;
  thanksBiz.textContent = lead.business;
  const waMsg = encodeURIComponent(
    `Hi CleanlyBuilt! I'm ${lead.name} from ${lead.business}. I just submitted an inquiry for: ${lead.service}.`
  );
  afterSubmitWa.href = `https://wa.me/${AGENCY_CONFIG.FOUNDER_WHATSAPP}?text=${waMsg}`;

  contactForm.classList.add("hidden");
  contactSuccess.classList.remove("hidden");
  submitLeadBtn.disabled = false;
  submitLeadBtn.textContent = "Send Inquiry →";
});

resetLeadForm.addEventListener("click", () => {
  contactForm.reset();
  contactSuccess.classList.add("hidden");
  contactForm.classList.remove("hidden");
});

// Local Leads Drawer
const leadsModal = document.getElementById("leadsModal");
const openLeadsBtn = document.getElementById("openLeadsBtn");
const closeLeadsModal = document.getElementById("closeLeadsModal");
const leadsTableWrap = document.getElementById("leadsTableWrap");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const clearLeadsBtn = document.getElementById("clearLeadsBtn");

function renderLeadsTable() {
  const leads = getLeads();
  if (!leads.length) {
    leadsTableWrap.innerHTML = `<p style="padding:18px;color:var(--muted);text-align:center;">No local inquiries yet. Use Admin Portal for full cloud database CRM!</p>`;
    return;
  }
  leadsTableWrap.innerHTML = `
    <table class="leads-table">
      <thead>
        <tr><th>Date</th><th>Name</th><th>Business</th><th>Phone</th><th>Service</th></tr>
      </thead>
      <tbody>
        ${leads.map((l) => `
          <tr>
            <td>${escapeHtml(l.createdAt)}</td>
            <td>${escapeHtml(l.name)}</td>
            <td>${escapeHtml(l.business)}</td>
            <td>${escapeHtml(l.phone)}</td>
            <td>${escapeHtml(l.service)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

openLeadsBtn.addEventListener("click", (e) => {
  e.preventDefault();
  renderLeadsTable();
  leadsModal.classList.remove("hidden");
});

closeLeadsModal.addEventListener("click", () => leadsModal.classList.add("hidden"));
leadsModal.addEventListener("click", (e) => {
  if (e.target === leadsModal) leadsModal.classList.add("hidden");
});

exportCsvBtn.addEventListener("click", () => {
  const leads = getLeads();
  if (!leads.length) return;
  const headers = ["Date", "Name", "Business", "Phone", "Email", "Service", "Notes"];
  const rows = leads.map((l) =>
    [l.createdAt, l.name, l.business, l.phone, l.email, l.service, l.notes]
      .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
      .join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cleanlybuilt-inquiries.csv";
  a.click();
  URL.revokeObjectURL(url);
});

clearLeadsBtn.addEventListener("click", () => {
  localStorage.removeItem(LEADS_KEY);
  inquiriesCount.textContent = "0";
  renderLeadsTable();
});

// Initial Boot
renderPortfolioTabs();
renderPortfolioCards();
inquiriesCount.textContent = String(getLeads().length);
loadProjectsFromDatabase();
