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
// 1A. Subtle Ambient Background Mouse & Scroll Parallax
// =========================================================
const ambientOrbs = document.getElementById("ambientOrbs");
if (ambientOrbs && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let pointerX = 0;
  let pointerY = 0;
  let orbRaf = false;

  const paintAmbient = () => {
    orbRaf = false;
    const scrollShift = Math.min(48, (window.scrollY || 0) * 0.025);
    ambientOrbs.style.transform = `translate3d(${pointerX.toFixed(1)}px, ${(pointerY - scrollShift).toFixed(1)}px, 0)`;
  };

  window.addEventListener("pointermove", (e) => {
    pointerX = ((e.clientX / window.innerWidth) - 0.5) * -28;
    pointerY = ((e.clientY / window.innerHeight) - 0.5) * -22;
    if (!orbRaf) {
      orbRaf = true;
      window.requestAnimationFrame(paintAmbient);
    }
  }, { passive: true });

  window.addEventListener("scroll", () => {
    if (!orbRaf) {
      orbRaf = true;
      window.requestAnimationFrame(paintAmbient);
    }
  }, { passive: true });
}

// =========================================================
// 1B. Scroll-Driven Showcase Slideshow (Desktop Sticky Scroll + Mobile Snap)
// =========================================================
const showcaseSection = document.getElementById("showcase");
const showcaseSticky = document.getElementById("scrollSlideshowSticky");
const stageViewport = document.getElementById("scrollStageViewport");
const slidesTrack = document.getElementById("scrollSlidesTrack");
const slideEls = Array.from(document.querySelectorAll(".scroll-slide"));
const slidePills = Array.from(document.querySelectorAll(".slide-pill"));
const progressBar = document.getElementById("slideshowProgressBar");
const slidePrevBtn = document.getElementById("slidePrevBtn");
const slideNextBtn = document.getElementById("slideNextBtn");

if (showcaseSection && showcaseSticky && stageViewport && slidesTrack && slideEls.length) {
  const slideCount = slideEls.length;
  let currentSlideIdx = 0;
  let scrollTicking = false;

  const isDesktopScrollMode = () => window.innerWidth > 960;

  function setSlideUi(idx, progress) {
    currentSlideIdx = Math.max(0, Math.min(slideCount - 1, idx));
    slideEls.forEach((el, i) => el.classList.toggle("is-active", i === currentSlideIdx));
    slidePills.forEach((pill, i) => {
      const active = i === currentSlideIdx;
      pill.classList.toggle("active", active);
      pill.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (progressBar) {
      const minPct = 100 / slideCount;
      const pct = minPct + progress * (100 - minPct);
      progressBar.style.width = `${Math.max(minPct, Math.min(100, pct)).toFixed(2)}%`;
    }
  }

  function updateSlideshowFromScroll() {
    scrollTicking = false;
    if (!isDesktopScrollMode()) {
      slidesTrack.style.transform = "none";
      return;
    }
    const rect = showcaseSection.getBoundingClientRect();
    const stickyTop = 75;
    const totalScrollable = Math.max(1, showcaseSection.offsetHeight - showcaseSticky.offsetHeight);
    const scrolled = stickyTop - rect.top;
    const progress = Math.max(0, Math.min(1, scrolled / totalScrollable));

    const maxShiftPx = (slideCount - 1) * stageViewport.clientWidth;
    const shiftPx = progress * maxShiftPx;
    slidesTrack.style.transform = `translate3d(-${shiftPx.toFixed(1)}px, 0, 0)`;

    const activeIdx = Math.round(progress * (slideCount - 1));
    setSlideUi(activeIdx, progress);
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateSlideshowFromScroll);
    }
  }

  function goToSlide(targetIdx) {
    const idx = Math.max(0, Math.min(slideCount - 1, targetIdx));
    if (isDesktopScrollMode()) {
      const stickyTop = 75;
      const sectionTop = window.scrollY + showcaseSection.getBoundingClientRect().top;
      const totalScrollable = Math.max(1, showcaseSection.offsetHeight - showcaseSticky.offsetHeight);
      const targetY = sectionTop - stickyTop + (idx / (slideCount - 1)) * totalScrollable;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    } else {
      stageViewport.scrollTo({ left: idx * stageViewport.clientWidth, behavior: "smooth" });
      setSlideUi(idx, idx / (slideCount - 1));
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });

  // Sync mobile horizontal swipe back to pills & progress bar
  stageViewport.addEventListener("scroll", () => {
    if (isDesktopScrollMode()) return;
    const maxScroll = Math.max(1, stageViewport.scrollWidth - stageViewport.clientWidth);
    const progress = Math.max(0, Math.min(1, stageViewport.scrollLeft / maxScroll));
    const idx = Math.round(progress * (slideCount - 1));
    setSlideUi(idx, progress);
  }, { passive: true });

  slidePills.forEach((pill) => {
    pill.addEventListener("click", () => goToSlide(Number(pill.dataset.slide || 0)));
  });
  if (slidePrevBtn) slidePrevBtn.addEventListener("click", () => goToSlide(currentSlideIdx - 1));
  if (slideNextBtn) slideNextBtn.addEventListener("click", () => goToSlide(currentSlideIdx + 1));

  updateSlideshowFromScroll();
}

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

// Plain-English explainer popups for all Website & Tech service options
const WEB_SERVICE_INFO = {
  "Landing Page / 1-Page Site": {
    meaning: "A single, focused webpage designed to explain your offer clearly and convert visitors straight into WhatsApp messages, phone calls, or form leads.",
    bestFor: "Clinics, local shops, consultants, ad campaigns, product launches, and new startups.",
    includes: [
      "Clean single-page design built for mobile & desktop",
      "Direct WhatsApp button + instant Lead Capture Form",
      "Fast loading + custom domain & free SSL setup"
    ],
    timeline: "⚡ Typical delivery: 3–5 days"
  },
  "Multi-Page Business Website": {
    meaning: "A complete multi-page company website (Home, About, Services, Portfolio/Gallery, Contact) that builds strong brand authority and ranks better on Google.",
    bestFor: "Growing businesses, agencies, interior designers, real estate firms, schools, and B2B companies.",
    includes: [
      "Up to 5–8 custom designed pages with clean navigation",
      "On-page SEO setup + Google Analytics tracking",
      "Lead forms, WhatsApp integration & easy content updates"
    ],
    timeline: "⚡ Typical delivery: 5–10 days"
  },
  "E-Commerce / UPI Store": {
    meaning: "A full online shopping website where customers browse your products, pick sizes/options, add to cart, and pay online via UPI / Razorpay or order straight to WhatsApp.",
    bestFor: "Clothing brands, jewellery shops, home bakers, gift stores, and D2C retail businesses.",
    includes: [
      "Product catalog with categories, prices & stock status",
      "Shopping cart + UPI / Razorpay / WhatsApp checkout",
      "Admin dashboard to add products & manage orders"
    ],
    timeline: "⚡ Typical delivery: 1–3 weeks"
  },
  "Custom Web App / Portal": {
    meaning: "A tailor-made interactive web application with user logins, live cloud database, and custom business workflows (like booking portals, SaaS apps, or client CRMs).",
    bestFor: "Tech startups, SaaS founders, coaching portals, PG/gym managers, and custom business software.",
    includes: [
      "Full-stack frontend + cloud database & secure logins",
      "Private Admin Panel to manage users, data & revenue",
      "Scalable architecture built around your exact workflow"
    ],
    timeline: "⚡ Typical delivery: 2–4 weeks"
  },
  "Website Redesign": {
    meaning: "A complete modern makeover for your existing slow or outdated website—improving mobile layout, load speed, visual trust, and lead conversion.",
    bestFor: "Businesses whose current website looks old, loads slowly on mobile, or fails to bring enquiries.",
    includes: [
      "Fresh modern UI/UX while keeping your brand identity",
      "Mobile-first responsiveness & speed optimization",
      "Upgraded call-to-action sections & WhatsApp lead capture"
    ],
    timeline: "⚡ Typical delivery: 4–7 days"
  }
};

const serviceInfoModal = document.getElementById("serviceInfoModal");
const svcModalTitle = document.getElementById("svcModalTitle");
const svcModalMeaning = document.getElementById("svcModalMeaning");
const svcModalBestFor = document.getElementById("svcModalBestFor");
const svcModalIncludes = document.getElementById("svcModalIncludes");
const svcModalTimeline = document.getElementById("svcModalTimeline");
const closeSvcInfoModal = document.getElementById("closeSvcInfoModal");
const svcModalOkBtn = document.getElementById("svcModalOkBtn");

function openServiceInfo(serviceKey) {
  const info = WEB_SERVICE_INFO[serviceKey];
  if (!info || !serviceInfoModal) return;
  svcModalTitle.textContent = serviceKey;
  svcModalMeaning.textContent = info.meaning;
  svcModalBestFor.textContent = info.bestFor;
  svcModalIncludes.innerHTML = info.includes.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  svcModalTimeline.textContent = info.timeline;
  serviceInfoModal.classList.remove("hidden");
}

function closeServiceInfo() {
  if (serviceInfoModal) serviceInfoModal.classList.add("hidden");
}

if (closeSvcInfoModal) closeSvcInfoModal.addEventListener("click", closeServiceInfo);
if (svcModalOkBtn) svcModalOkBtn.addEventListener("click", closeServiceInfo);
if (serviceInfoModal) {
  serviceInfoModal.addEventListener("click", (e) => {
    if (e.target === serviceInfoModal) closeServiceInfo();
  });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeServiceInfo();
});

// Jump from "What We Do" cards & Footer Service links straight to #quote & pre-select!
document.querySelectorAll(".service-pick-link, .service-pick-link-inline").forEach((link) => {
  link.addEventListener("click", () => {
    const targetSvc = link.dataset.pickService;
    if (!targetSvc) return;
    svcChips.forEach((chip) => {
      if (chip.dataset.service === targetSvc) {
        chip.classList.add("active");
      }
    });
    updateSelectedSummary();
  });
});

// Privacy Policy & Terms of Service Modal (India DPDP-Friendly)
const legalModal = document.getElementById("legalModal");
const legalModalTitle = document.getElementById("legalModalTitle");
const legalModalBody = document.getElementById("legalModalBody");
const closeLegalModal = document.getElementById("closeLegalModal");
const legalOkBtn = document.getElementById("legalOkBtn");

const LEGAL_CONTENT = {
  privacy: {
    title: "Privacy Policy",
    html: `
      <p><strong>Effective Date:</strong> December 2026 &bull; CleanlyBuilt Studio (New Delhi, India)</p>
      <p><strong>1. Information We Collect:</strong> When you submit a project enquiry on CleanlyBuilt, we collect only the details you provide—such as your name, business name, WhatsApp/phone number, optional email, selected services, and project notes.</p>
      <p><strong>2. How We Use Your Data:</strong> We use your details strictly to respond to your project enquiry, share custom quotes/sample previews, and communicate regarding active projects. We <strong>never sell, rent, or trade</strong> your contact data to third parties.</p>
      <p><strong>3. Data Protection &amp; Your Rights (India DPDP):</strong> Your enquiry data is stored securely with access restricted to the CleanlyBuilt founder team. You may request access, correction, or complete deletion of your enquiry details at any time by emailing <strong>sharmaage11@gmail.com</strong> or messaging <strong>+91 87448 82317</strong>.</p>
    `
  },
  terms: {
    title: "Terms of Service",
    html: `
      <p><strong>1. Project Scope &amp; Quotes:</strong> Every website, branding, or marketing engagement begins with a written scope summary, timeline, and agreed fee before work starts.</p>
      <p><strong>2. Payment Milestones:</strong> Standard projects follow a 50% advance payment to initiate design &amp; development and the remaining 50% upon approval of the live preview prior to final domain/code handover.</p>
      <p><strong>3. Full Client Ownership:</strong> Upon full payment, clients retain 100% ownership of their custom domain, website code, and brand assets delivered by CleanlyBuilt Studio.</p>
      <p><strong>4. Post-Launch Support:</strong> Website packages include complimentary bug-fix support during the agreed post-launch window; major new features or redesigns are quoted separately.</p>
    `
  }
};

function openLegal(type) {
  if (!legalModal || !LEGAL_CONTENT[type]) return;
  legalModalTitle.textContent = LEGAL_CONTENT[type].title;
  legalModalBody.innerHTML = LEGAL_CONTENT[type].html;
  legalModal.classList.remove("hidden");
}

function closeLegal() {
  if (legalModal) legalModal.classList.add("hidden");
}

["openPrivacyModal", "openPrivacyModalBottom"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", (e) => { e.preventDefault(); openLegal("privacy"); });
});
["openTermsModal", "openTermsModalBottom"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", (e) => { e.preventDefault(); openLegal("terms"); });
});
if (closeLegalModal) closeLegalModal.addEventListener("click", closeLegal);
if (legalOkBtn) legalOkBtn.addEventListener("click", closeLegal);
if (legalModal) {
  legalModal.addEventListener("click", (e) => {
    if (e.target === legalModal) closeLegal();
  });
}

svcChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const isNowActive = chip.classList.toggle("active");
    updateSelectedSummary();
    if (isNowActive && WEB_SERVICE_INFO[chip.dataset.service]) {
      openServiceInfo(chip.dataset.service);
    }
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
