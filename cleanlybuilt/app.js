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

function isEmbeddableSite(url) {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  // Social networks block iframes via X-Frame-Options; keep sleek card hover for them
  return !/(instagram\.com|facebook\.com|linkedin\.com|youtube\.com|twitter\.com|x\.com)/i.test(url);
}

function cleanDisplayHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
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
    const canPreview = isEmbeddableSite(url);
    return `
      <article class="work-card ${canPreview ? "has-preview" : ""}" data-preview-url="${canPreview ? escapeHtml(url) : ""}">
        <div class="work-thumb" style="background:${proj.gradient || "linear-gradient(135deg,#18181b,#3f3f46)"}">
          <div class="work-thumb-content">
            <span class="work-pill">${escapeHtml(proj.badge)}</span>
            <div>
              <strong>${escapeHtml(proj.title)}</strong>
              ${canPreview ? `<div class="work-hover-hint">● Hover to preview full website</div>` : ""}
            </div>
          </div>
        </div>
        <div class="work-body">
          <p>${escapeHtml(proj.description)}</p>
          <div class="work-tags">
            ${tags.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}
          </div>
          <div class="work-actions-row">
            ${
              url
                ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="work-link">${escapeHtml(cta)}</a>`
                : `<span class="work-link soon">${escapeHtml(cta)}</span>`
            }
            ${
              canPreview
                ? `<button type="button" class="preview-btn-mini" data-modal-title="${escapeHtml(proj.title)}" data-modal-url="${escapeHtml(url)}">👁 Full Preview</button>`
                : ""
            }
          </div>
        </div>
        ${
          canPreview
            ? `<div class="work-preview-layer">
                 <div class="work-preview-bar">
                   <span class="work-preview-dots"><i></i><i></i><i></i></span>
                   <span>${escapeHtml(cleanDisplayHost(url))}</span>
                 </div>
                 <div class="work-preview-frame-wrap">
                   <iframe class="work-preview-iframe" data-src="${escapeHtml(url)}" loading="lazy" tabindex="-1" title="${escapeHtml(proj.title)} live preview"></iframe>
                 </div>
                 <div class="work-preview-footer">
                   <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(proj.title)} ↗</a>
                   <button type="button" class="preview-btn-mini" data-modal-title="${escapeHtml(proj.title)}" data-modal-url="${escapeHtml(url)}">👁 Expand</button>
                 </div>
               </div>`
            : ""
        }
      </article>
    `;
  }).join("");

  // Dynamically scale iframe to 100% of card width & lazy-load on first hover!
  function syncPreviewScales() {
    portfolioGrid.querySelectorAll(".work-card.has-preview").forEach((card) => {
      const w = card.clientWidth || 360;
      card.style.setProperty("--preview-scale", (w / 1280).toFixed(4));
    });
  }
  syncPreviewScales();
  window.addEventListener("resize", syncPreviewScales);

  portfolioGrid.querySelectorAll(".work-card.has-preview").forEach((card) => {
    const loadFrame = () => {
      syncPreviewScales();
      const iframe = card.querySelector("iframe[data-src]");
      if (iframe && !iframe.getAttribute("src")) {
        iframe.setAttribute("src", iframe.dataset.src);
      }
    };
    card.addEventListener("mouseenter", loadFrame, { once: true });
    card.addEventListener("focusin", loadFrame, { once: true });
  });
}

// Live Website Quick-Preview Modal (for mobile & full interactive desktop preview)
const previewModal = document.getElementById("previewModal");
const previewModalTitle = document.getElementById("previewModalTitle");
const previewModalUrl = document.getElementById("previewModalUrl");
const previewModalOpenLink = document.getElementById("previewModalOpenLink");
const previewModalIframe = document.getElementById("previewModalIframe");
const closePreviewModal = document.getElementById("closePreviewModal");

function closeLivePreview() {
  previewModal.classList.add("hidden");
  previewModalIframe.removeAttribute("src");
}

portfolioGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".preview-btn-mini");
  if (!btn) return;
  const url = btn.dataset.modalUrl;
  previewModalTitle.textContent = btn.dataset.modalTitle + " — Live Preview";
  previewModalUrl.textContent = url;
  previewModalOpenLink.href = url;
  previewModalIframe.setAttribute("src", url);
  previewModal.classList.remove("hidden");
});

closePreviewModal.addEventListener("click", closeLivePreview);
previewModal.addEventListener("click", (e) => {
  if (e.target === previewModal) closeLivePreview();
});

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
// 3. Interactive Multi-Service Selector (QuiteGood Style)
// =========================================================
const svcChips = document.querySelectorAll(".svc-chip");
const selectedCountEl = document.getElementById("selectedCount");
const selectedServicesTextEl = document.getElementById("selectedServicesText");
const directWaBtn = document.getElementById("directWaBtn");

function getSelectedServices() {
  const active = Array.from(svcChips)
    .filter((c) => c.classList.contains("active"))
    .map((c) => c.dataset.service);
  return active.length ? active : ["General Project Consultation"];
}

function updateSelectedSummary() {
  const list = getSelectedServices();
  if (selectedCountEl) selectedCountEl.textContent = String(list.length);
  if (selectedServicesTextEl) selectedServicesTextEl.textContent = list.join(" • ");
  if (directWaBtn) {
    const msg = encodeURIComponent(
      `Hi CleanlyBuilt! I'd like a custom quote for: ${list.join(", ")}.`
    );
    directWaBtn.href = `https://wa.me/${AGENCY_CONFIG.FOUNDER_WHATSAPP}?text=${msg}`;
  }
}

svcChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chip.classList.toggle("active");
    updateSelectedSummary();
  });
});
updateSelectedSummary();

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

  const selectedServices = getSelectedServices().join(", ");
  const budgetVal = document.getElementById("budgetRange")?.value || "";
  const rawNotes = document.getElementById("projectNotes").value.trim();
  const combinedNotes = budgetVal
    ? (rawNotes ? `Budget: ${budgetVal} | ${rawNotes}` : `Budget: ${budgetVal}`)
    : rawNotes;

  const lead = {
    createdAt: new Date().toLocaleString("en-IN"),
    name: document.getElementById("clientName").value.trim(),
    business: document.getElementById("businessName").value.trim(),
    phone: document.getElementById("clientPhone").value.trim(),
    email: document.getElementById("clientEmail").value.trim(),
    service: selectedServices,
    notes: combinedNotes
  };

  submitLeadBtn.disabled = true;
  submitLeadBtn.textContent = "Sending enquiry...";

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
  submitLeadBtn.textContent = "Get My Custom Quote →";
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
