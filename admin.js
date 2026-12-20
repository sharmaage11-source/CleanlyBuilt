/* =========================================================
   CleanlyBuilt Studio — Admin CRM & Portfolio CMS Logic
   ========================================================= */

const CFG = window.CLEANLYBUILT_CONFIG || {};
const sb =
  window.supabase && CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY
    ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY)
    : null;

// Theme Toggle
const THEME_KEY = "cleanlybuilt_theme_v1";
const htmlEl = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
function applyTheme(t) {
  htmlEl.setAttribute("data-theme", t);
  localStorage.setItem(THEME_KEY, t);
}
applyTheme(localStorage.getItem(THEME_KEY) || "light");
themeToggle.addEventListener("click", () => {
  applyTheme(htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
});

// UI Elements
const setupNotice = document.getElementById("setupNotice");
const loginBox = document.getElementById("loginBox");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const dashboard = document.getElementById("dashboard");

const crmTableWrap = document.getElementById("crmTableWrap");
const statusFilter = document.getElementById("statusFilter");
const cmsProjectsList = document.getElementById("cmsProjectsList");
const addProjectForm = document.getElementById("addProjectForm");
const saveProjBtn = document.getElementById("saveProjBtn");

let cachedLeads = [];
let cachedProjects = [];

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showView(view) {
  setupNotice.classList.toggle("hidden", view !== "setup");
  loginBox.classList.toggle("hidden", view !== "login");
  dashboard.classList.toggle("hidden", view !== "dashboard");
  logoutBtn.classList.toggle("hidden", view !== "dashboard");
}

// Tab Switching
document.querySelectorAll(".admin-tabs .tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".admin-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.panel;
    document.getElementById("crmPanel").classList.toggle("hidden", target !== "crmPanel");
    document.getElementById("cmsPanel").classList.toggle("hidden", target !== "cmsPanel");
  });
});

// =========================================================
// CRM Inquiries Logic
// =========================================================
async function loadInquiries() {
  const { data, error } = await sb
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    crmTableWrap.innerHTML = `<p style="padding:18px;color:#b91c1c;">Error loading inquiries: ${esc(error.message)}</p>`;
    return;
  }
  cachedLeads = data || [];
  updateKpis();
  renderInquiries();
}

function updateKpis() {
  const total = cachedLeads.length;
  const fresh = cachedLeads.filter((l) => l.status === "New").length;
  const paid = cachedLeads.filter((l) => l.status === "50% Paid" || l.status === "Delivered").length;
  const rev = cachedLeads
    .filter((l) => l.status !== "Lost")
    .reduce((sum, l) => sum + (Number(l.deal_value) || 0), 0);

  document.getElementById("kpiTotal").textContent = String(total);
  document.getElementById("kpiNew").textContent = String(fresh);
  document.getElementById("kpiPaid").textContent = String(paid);
  document.getElementById("kpiRev").textContent = "₹" + rev.toLocaleString("en-IN");
}

function renderInquiries() {
  const filter = statusFilter.value;
  const rows = filter === "all" ? cachedLeads : cachedLeads.filter((l) => l.status === filter);

  if (!rows.length) {
    crmTableWrap.innerHTML = `<p style="padding:20px;color:var(--muted);text-align:center;">No inquiries matching this filter yet.</p>`;
    return;
  }

  const statuses = ["New", "Contacted", "Proposal Sent", "50% Paid", "Delivered", "Lost"];
  crmTableWrap.innerHTML = `
    <table class="leads-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Client &amp; Business</th>
          <th>Service &amp; Notes</th>
          <th>Status</th>
          <th>Deal (₹)</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((l) => {
          const cleanPhone = String(l.phone || "").replace(/[^0-9]/g, "");
          const waPhone = cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone;
          const waText = encodeURIComponent(`Hi ${l.name}! This is Nikhil from CleanlyBuilt Studio following up on your ${l.service} inquiry for ${l.business}.`);
          return `
            <tr>
              <td>${new Date(l.created_at).toLocaleDateString("en-IN")}</td>
              <td>
                <strong>${esc(l.name)}</strong><br />
                <small style="color:var(--muted);">${esc(l.business)} • ${esc(l.phone)}</small>
              </td>
              <td>
                <strong>${esc(l.service)}</strong><br />
                <small style="color:var(--muted);">${esc(l.notes || "—")}</small>
              </td>
              <td>
                <select class="crm-select lead-status-sel" data-id="${l.id}">
                  ${statuses.map((s) => `<option value="${s}" ${l.status === s ? "selected" : ""}>${s}</option>`).join("")}
                </select>
              </td>
              <td>
                <input type="number" class="crm-num lead-val-inp" data-id="${l.id}" value="${Number(l.deal_value) || 0}" min="0" step="500" />
              </td>
              <td style="white-space:nowrap;">
                <a href="https://wa.me/${waPhone}?text=${waText}" target="_blank" rel="noopener noreferrer" class="btn btn-accent btn-sm" style="padding:6px 12px;font-size:0.78rem;">WhatsApp</a>
                <button type="button" class="btn-danger delete-lead-btn" data-id="${l.id}">Delete</button>
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

crmTableWrap.addEventListener("change", async (e) => {
  if (e.target.classList.contains("lead-status-sel")) {
    const id = e.target.dataset.id;
    const status = e.target.value;
    await sb.from("inquiries").update({ status }).eq("id", id);
    const item = cachedLeads.find((l) => l.id === id);
    if (item) item.status = status;
    updateKpis();
  }
  if (e.target.classList.contains("lead-val-inp")) {
    const id = e.target.dataset.id;
    const deal_value = Number(e.target.value) || 0;
    await sb.from("inquiries").update({ deal_value }).eq("id", id);
    const item = cachedLeads.find((l) => l.id === id);
    if (item) item.deal_value = deal_value;
    updateKpis();
  }
});

crmTableWrap.addEventListener("click", async (e) => {
  const btn = e.target.closest(".delete-lead-btn");
  if (!btn) return;
  if (!confirm("Delete this client inquiry permanently?")) return;
  await sb.from("inquiries").delete().eq("id", btn.dataset.id);
  loadInquiries();
});

statusFilter.addEventListener("change", renderInquiries);
document.getElementById("refreshCrmBtn").addEventListener("click", loadInquiries);

document.getElementById("exportCrmCsvBtn").addEventListener("click", () => {
  if (!cachedLeads.length) return;
  const headers = ["Date", "Name", "Business", "Phone", "Email", "Service", "Status", "DealValue", "Notes"];
  const rows = cachedLeads.map((l) =>
    [l.created_at, l.name, l.business, l.phone, l.email, l.service, l.status, l.deal_value, l.notes]
      .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
      .join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cleanlybuilt-crm-leads.csv";
  a.click();
  URL.revokeObjectURL(url);
});

// =========================================================
// Portfolio CMS Logic
// =========================================================
async function loadProjects() {
  const { data, error } = await sb
    .from("projects")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    cmsProjectsList.innerHTML = `<p style="color:#b91c1c;">Error loading projects: ${esc(error.message)}</p>`;
    return;
  }
  cachedProjects = data || [];
  renderProjects();
}

function renderProjects() {
  if (!cachedProjects.length) {
    cmsProjectsList.innerHTML = `<p style="color:var(--muted);">No projects in database yet—add your first one on the left!</p>`;
    return;
  }
  cmsProjectsList.innerHTML = cachedProjects.map((p, idx) => `
    <div class="proj-row" draggable="true" data-index="${idx}" data-id="${p.id}">
      <div class="proj-row-meta">
        <strong>
          <span class="proj-order-num" title="Drag to reorder">#${idx + 1}</span>
          ${esc(p.title)} <span style="font-size:0.75rem;color:var(--accent);">[${esc(p.category.toUpperCase())}]</span>
        </strong>
        <small>${esc(p.badge)} ${p.live_url ? "• " + esc(p.live_url) : "• No live link yet"}</small>
      </div>
      <div class="proj-row-actions">
        <button type="button" class="proj-move-btn move-up-btn" data-index="${idx}" title="Move Up" ${idx === 0 ? "disabled" : ""}>↑</button>
        <button type="button" class="proj-move-btn move-down-btn" data-index="${idx}" title="Move Down" ${idx === cachedProjects.length - 1 ? "disabled" : ""}>↓</button>
        <button type="button" class="btn btn-outline btn-sm toggle-pub-btn" data-id="${p.id}" data-pub="${p.is_published}">
          ${p.is_published ? "Hide" : "Publish"}
        </button>
        <button type="button" class="btn-danger delete-proj-btn" data-id="${p.id}">Delete</button>
      </div>
    </div>
  `).join("");
}

async function saveProjectOrder(fromIdx, toIdx) {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= cachedProjects.length || toIdx >= cachedProjects.length) {
    return;
  }
  const [moved] = cachedProjects.splice(fromIdx, 1);
  cachedProjects.splice(toIdx, 0, moved);
  renderProjects();

  // Persist exact 1..N order to Supabase so cleanlybuilt.in matches immediately
  const updates = cachedProjects.map((proj, index) => {
    proj.display_order = index + 1;
    return sb.from("projects").update({ display_order: index + 1 }).eq("id", proj.id);
  });
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed) {
    alert("Could not save new order: " + failed.error.message);
    loadProjects();
  }
}

addProjectForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  saveProjBtn.disabled = true;
  saveProjBtn.textContent = "Publishing...";

  const live_url = document.getElementById("projUrl").value.trim();
  const tags = document
    .getElementById("projTags")
    .value.split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const minOrder = cachedProjects.reduce((min, p) => Math.min(min, p.display_order || 1), 1);
  const maxOrder = cachedProjects.reduce((max, p) => Math.max(max, p.display_order || 0), 0);

  const payload = {
    title: document.getElementById("projTitle").value.trim(),
    category: document.getElementById("projCategory").value,
    badge: document.getElementById("projBadge").value.trim(),
    gradient: document.getElementById("projGradient").value,
    description: document.getElementById("projDesc").value.trim(),
    tags,
    live_url,
    cta_label: live_url ? "Visit Live Site →" : "Case Study Coming Soon",
    display_order: live_url ? Math.max(0, minOrder - 1) : maxOrder + 1,
    is_published: true
  };

  const { error } = await sb.from("projects").insert([payload]);
  saveProjBtn.disabled = false;
  saveProjBtn.textContent = "+ Publish to Live Portfolio";

  if (error) {
    alert("Failed to publish project: " + error.message);
    return;
  }
  addProjectForm.reset();
  loadProjects();
});

cmsProjectsList.addEventListener("click", async (e) => {
  const upBtn = e.target.closest(".move-up-btn");
  if (upBtn) {
    const idx = Number(upBtn.dataset.index);
    await saveProjectOrder(idx, idx - 1);
    return;
  }
  const downBtn = e.target.closest(".move-down-btn");
  if (downBtn) {
    const idx = Number(downBtn.dataset.index);
    await saveProjectOrder(idx, idx + 1);
    return;
  }
  const toggleBtn = e.target.closest(".toggle-pub-btn");
  if (toggleBtn) {
    const isPub = toggleBtn.dataset.pub === "true";
    await sb.from("projects").update({ is_published: !isPub }).eq("id", toggleBtn.dataset.id);
    loadProjects();
    return;
  }
  const delBtn = e.target.closest(".delete-proj-btn");
  if (delBtn) {
    if (!confirm("Remove this portfolio project?")) return;
    await sb.from("projects").delete().eq("id", delBtn.dataset.id);
    loadProjects();
  }
});

// Drag & Drop Row Reordering inside Portfolio CMS
let draggedIdx = null;
cmsProjectsList.addEventListener("dragstart", (e) => {
  const row = e.target.closest(".proj-row");
  if (!row) return;
  draggedIdx = Number(row.dataset.index);
  row.classList.add("is-dragging");
  if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
});
cmsProjectsList.addEventListener("dragover", (e) => {
  e.preventDefault();
  const row = e.target.closest(".proj-row");
  cmsProjectsList.querySelectorAll(".proj-row.drag-over").forEach((r) => r.classList.remove("drag-over"));
  if (row) row.classList.add("drag-over");
});
cmsProjectsList.addEventListener("dragleave", (e) => {
  const row = e.target.closest(".proj-row");
  if (row) row.classList.remove("drag-over");
});
cmsProjectsList.addEventListener("drop", async (e) => {
  e.preventDefault();
  const row = e.target.closest(".proj-row");
  cmsProjectsList.querySelectorAll(".proj-row").forEach((r) => r.classList.remove("is-dragging", "drag-over"));
  if (!row || draggedIdx === null) return;
  const targetIdx = Number(row.dataset.index);
  const from = draggedIdx;
  draggedIdx = null;
  await saveProjectOrder(from, targetIdx);
});
cmsProjectsList.addEventListener("dragend", () => {
  draggedIdx = null;
  cmsProjectsList.querySelectorAll(".proj-row").forEach((r) => r.classList.remove("is-dragging", "drag-over"));
});

document.getElementById("refreshCmsBtn").addEventListener("click", loadProjects);

// =========================================================
// Auth Boot
// =========================================================
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.add("hidden");
  loginBtn.disabled = true;
  loginBtn.textContent = "Signing in...";

  const email = document.getElementById("adminEmail").value.trim();
  const password = document.getElementById("adminPassword").value;
  const { error } = await sb.auth.signInWithPassword({ email, password });

  loginBtn.disabled = false;
  loginBtn.textContent = "Sign In to Dashboard →";

  if (error) {
    loginError.textContent = error.message;
    loginError.classList.remove("hidden");
    return;
  }
  bootAuthenticated();
});

logoutBtn.addEventListener("click", async () => {
  await sb.auth.signOut();
  showView("login");
});

async function bootAuthenticated() {
  showView("dashboard");
  await Promise.all([loadInquiries(), loadProjects()]);
}

async function init() {
  if (!sb) {
    showView("setup");
    return;
  }
  const { data } = await sb.auth.getSession();
  if (data?.session) {
    bootAuthenticated();
  } else {
    showView("login");
  }
}

init();
