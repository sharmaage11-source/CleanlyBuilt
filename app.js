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
// 0. Opening Slideshow Curtain (Logo -> Tagline -> Capabilities -> Reveal)
// =========================================================
const introSplash = document.getElementById("introSplash");
const skipIntroBtn = document.getElementById("skipIntroBtn");
const introProgressFill = document.getElementById("introProgressFill");
const introSlides = Array.from(document.querySelectorAll("[data-intro-slide]"));
const introDots = Array.from(document.querySelectorAll(".intro-dot"));

if (introSplash && introSlides.length) {
  let introDone = false;
  const timers = [];

  const finishIntro = () => {
    if (introDone) return;
    introDone = true;
    timers.forEach((id) => clearTimeout(id));
    document.body.classList.remove("intro-lock");
    introSplash.classList.add("is-exiting");
    setTimeout(() => {
      introSplash.classList.add("is-gone");
    }, 680);
  };

  const cameFromInternalPage =
    document.referrer &&
    (() => {
      try {
        const ref = new URL(document.referrer);
        return ref.origin === window.location.origin && ref.pathname !== window.location.pathname;
      } catch {
        return false;
      }
    })();

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || cameFromInternalPage) {
    introSplash.classList.add("is-gone");
  } else {
    document.body.classList.add("intro-lock");

    const showIntroSlide = (index) => {
      introSlides.forEach((slide, i) => {
        slide.classList.toggle("is-visible", i === index);
        slide.classList.toggle("is-leaving", i < index);
      });
      introDots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
      });
    };

    // Start smooth progress bar on next frame
    requestAnimationFrame(() => {
      if (introProgressFill) introProgressFill.classList.add("is-running");
    });

    // Slide 0 (Logo): 0ms -> 1250ms
    // Slide 1 (Tagline): 1250ms -> 2550ms
    // Slide 2 (Capabilities): 2550ms -> 3750ms -> Lift curtain!
    timers.push(setTimeout(() => showIntroSlide(1), 1250));
    timers.push(setTimeout(() => showIntroSlide(2), 2550));
    timers.push(setTimeout(finishIntro, 3750));

    if (skipIntroBtn) {
      skipIntroBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        finishIntro();
      });
    }
    introSplash.addEventListener("click", finishIntro);
    document.addEventListener("keydown", (e) => {
      if (!introDone && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) {
        finishIntro();
      }
    });
  }
}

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
// 1A. Mobile Navigation Menu Drawer (All Page Sections in 1 Tap)
// =========================================================
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileNavDrawer = document.getElementById("mobileNavDrawer");
if (mobileMenuBtn && mobileNavDrawer) {
  const iconSpan = mobileMenuBtn.querySelector(".mobile-menu-icon");
  const labelSpan = mobileMenuBtn.querySelector(".mobile-menu-label");

  const setMobileMenuOpen = (open) => {
    mobileNavDrawer.classList.toggle("hidden", !open);
    mobileMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (iconSpan) iconSpan.textContent = open ? "✕" : "☰";
    if (labelSpan) labelSpan.textContent = open ? "Close" : "Menu";
  };

  mobileMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = !mobileNavDrawer.classList.contains("hidden");
    setMobileMenuOpen(!isOpen);
  });

  mobileNavDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMobileMenuOpen(false));
  });

  document.addEventListener("click", (e) => {
    if (!mobileNavDrawer.classList.contains("hidden") && !mobileNavDrawer.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
      setMobileMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMobileMenuOpen(false);
  });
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
  let currentSlideIdx = -1;
  let scrollTicking = false;
  let metrics = { sectionTop: 0, totalScrollable: 1, viewportWidth: 1 };

  const isDesktopScrollMode = () => window.innerWidth > 960;

  function measureShowcase() {
    const rect = showcaseSection.getBoundingClientRect();
    metrics.sectionTop = (window.scrollY || window.pageYOffset || 0) + rect.top;
    metrics.totalScrollable = Math.max(1, showcaseSection.offsetHeight - showcaseSticky.offsetHeight);
    metrics.viewportWidth = Math.max(1, stageViewport.clientWidth);
  }

  function setSlideUi(idx, progress) {
    const clampedIdx = Math.max(0, Math.min(slideCount - 1, idx));
    if (clampedIdx !== currentSlideIdx) {
      currentSlideIdx = clampedIdx;
      slideEls.forEach((el, i) => el.classList.toggle("is-active", i === currentSlideIdx));
      slidePills.forEach((pill, i) => {
        const active = i === currentSlideIdx;
        pill.classList.toggle("active", active);
        pill.setAttribute("aria-selected", active ? "true" : "false");
      });
    }
    if (progressBar) {
      const minScale = 1 / slideCount;
      const scale = minScale + progress * (1 - minScale);
      progressBar.style.transform = `scaleX(${Math.max(minScale, Math.min(1, scale)).toFixed(4)})`;
    }
  }

  function updateSlideshowFromScroll() {
    scrollTicking = false;
    if (!isDesktopScrollMode()) {
      slidesTrack.style.transform = "none";
      return;
    }
    const stickyTop = 75;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const scrolled = scrollY - (metrics.sectionTop - stickyTop);
    const progress = Math.max(0, Math.min(1, scrolled / metrics.totalScrollable));

    const shiftPx = progress * (slideCount - 1) * metrics.viewportWidth;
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
      measureShowcase();
      const stickyTop = 75;
      const targetY = metrics.sectionTop - stickyTop + (idx / (slideCount - 1)) * metrics.totalScrollable;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    } else {
      stageViewport.scrollTo({ left: idx * stageViewport.clientWidth, behavior: "smooth" });
      setSlideUi(idx, idx / (slideCount - 1));
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", () => {
    measureShowcase();
    requestScrollUpdate();
  }, { passive: true });
  window.addEventListener("load", () => {
    measureShowcase();
    updateSlideshowFromScroll();
  });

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

  measureShowcase();
  updateSlideshowFromScroll();
}

// =========================================================
// 2. Portfolio Rendering (Live Supabase DB + Static Fallback)
// =========================================================
const portfolioTabs = document.getElementById("portfolioTabs");
const portfolioSubTabs = document.getElementById("portfolioSubTabs");
const portfolioGrid = document.getElementById("portfolioGrid");
let activeCategory = "all";
let activeProjectType = "all"; // "all" | "website" | "demo"
let liveProjects = Array.isArray(PORTFOLIO_PROJECTS) ? [...PORTFOLIO_PROJECTS] : [];
let activeFrameObserver = null;
let activeThumbObserver = null;
let activeSyncCarousel = null;

function isInteractiveDemoProject(proj) {
  const url = String(proj.live_url !== undefined ? proj.live_url : proj.liveUrl || "");
  const badge = String(proj.badge || "");
  return /\/demos\//i.test(url) || /\b(demo|interactive concept)\b/i.test(badge);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderPortfolioTabs() {
  if (!portfolioTabs) return;
  portfolioTabs.innerHTML = PORTFOLIO_CATEGORIES.map((cat) => `
    <button type="button" class="tab-btn ${cat.id === activeCategory ? "active" : ""}" data-cat="${cat.id}">
      ${escapeHtml(cat.label)}
    </button>
  `).join("");
}

function renderPortfolioSubTabs() {
  if (!portfolioSubTabs) return;
  const inCat =
    activeCategory === "all"
      ? liveProjects
      : liveProjects.filter((p) => p.category === activeCategory);
  const demoCount = inCat.filter(isInteractiveDemoProject).length;
  const siteCount = inCat.length - demoCount;
  const subOptions = [
    { id: "all", label: "All", count: inCat.length },
    { id: "website", label: "Complete Websites", count: siteCount },
    { id: "demo", label: "Interactive Demos", count: demoCount }
  ];
  portfolioSubTabs.innerHTML = subOptions.map((opt) => `
    <button type="button" class="subtab-btn ${opt.id === activeProjectType ? "active" : ""}" data-type="${opt.id}" role="tab" aria-selected="${opt.id === activeProjectType}">
      <span>${opt.label}</span>
      <span class="subtab-count">${opt.count}</span>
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

const DEMO_THUMB_MAP = {
  "noir-atelier.html": "demos/thumbs/noir-atelier.jpg?v=2",
  "1.utsav-hampers.html": "demos/thumbs/1-utsav-hampers.jpg?v=2",
  "2. drape-clothing.html": "demos/thumbs/2-drape-clothing.jpg?v=2",
  "5. grand-aurelia-hotel.html": "demos/thumbs/5-grand-aurelia-hotel.jpg?v=3",
  "6. ocular-studio-eyewear.html": "demos/thumbs/6-ocular-studio-eyewear.jpg?v=3",
  "7. velvet-crumb-bakery-6.html": "demos/thumbs/7-velvet-crumb-bakery-6.jpg?v=2",
  "8. zari-loom-ethnic.html": "demos/thumbs/8-zari-loom-ethnic.jpg?v=3",
  "9. roast-lab-coffee.html": "demos/thumbs/9-roast-lab-coffee.jpg?v=2",
  "10. packcraft-packaging-4.html": "demos/thumbs/10-packcraft-packaging-4.jpg?v=2",
  "12. royal-wedding-invite.html": "demos/thumbs/12-royal-wedding-invite.jpg?v=2",
  "13. aura-longevity-clinic.html": "demos/thumbs/13-aura-longevity-clinic.jpg?v=3",
  "14. solstice-architecture-studio.html": "demos/thumbs/14-solstice-architecture-studio.jpg?v=3",
  "15. zafran-kashmir-origins.html": "demos/thumbs/15-zafran-kashmir-origins.jpg?v=2",
  "16. autopulse-whatsapp-ig-bot.html": "demos/thumbs/16-autopulse-whatsapp-ig-bot.jpg?v=2",
  "18. wanderlux-tour-voyage.html": "demos/thumbs/18-wanderlux-tour-voyage.jpg?v=2",
  "19. elysian-skyline-real-estate.html": "demos/thumbs/19-elysian-skyline-real-estate.jpg?v=1",
  "20. lumine-dental-smile-studio.html": "demos/thumbs/20-lumine-dental-smile-studio.jpg?v=1",
  "21. ember-saffron-dining.html": "demos/thumbs/21-ember-saffron-dining.jpg?v=1"
};

const HOST_THUMB_MAP = {
  "shoplink-india.netlify.app": "demos/thumbs/shoplink-india.jpg?v=2",
  "baskea.com": "demos/thumbs/baskea.jpg?v=2"
};

let thumbsPreloaded = false;
function warmThumbCache() {
  if (thumbsPreloaded) return;
  thumbsPreloaded = true;
  // Gently warm only a few upcoming thumbnails one-by-one after initial paint so main thread never spikes
  const nextThumbs = [...Object.values(DEMO_THUMB_MAP), ...Object.values(HOST_THUMB_MAP)].slice(0, 6);
  let i = 0;
  const pump = () => {
    if (i >= nextThumbs.length) return;
    if (document.visibilityState === "visible") {
      const img = new Image();
      img.decoding = "async";
      img.src = nextThumbs[i++];
    }
    setTimeout(pump, 220);
  };
  setTimeout(pump, 2400);
}

function getFastThumbPath(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url, window.location.href);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (HOST_THUMB_MAP[host]) return HOST_THUMB_MAP[host];
    const pathname = decodeURIComponent(parsed.pathname);
    const file = pathname.split("/").pop() || "";
    return DEMO_THUMB_MAP[file] || "";
  } catch {
    return "";
  }
}

function renderPortfolioCards() {
  if (!portfolioGrid) return;
  const maxLimit = Number(portfolioGrid.dataset.limit || 0);
  let filtered =
    activeCategory === "all"
      ? [...liveProjects]
      : liveProjects.filter((p) => p.category === activeCategory);

  if (portfolioSubTabs) {
    renderPortfolioSubTabs();
    if (activeProjectType === "website") {
      filtered = filtered.filter((p) => !isInteractiveDemoProject(p));
    } else if (activeProjectType === "demo") {
      filtered = filtered.filter((p) => isInteractiveDemoProject(p));
    }
  }

  // Respect exact custom display_order set in Admin Portal (tie-break: live URL first)
  filtered.sort((a, b) => {
    const orderA = typeof a.display_order === "number" ? a.display_order : 99;
    const orderB = typeof b.display_order === "number" ? b.display_order : 99;
    if (orderA !== orderB) return orderA - orderB;
    const aHasUrl = Boolean((a.live_url !== undefined ? a.live_url : a.liveUrl) || "");
    const bHasUrl = Boolean((b.live_url !== undefined ? b.live_url : b.liveUrl) || "");
    if (aHasUrl !== bHasUrl) return aHasUrl ? -1 : 1;
    return 0;
  });

  if (maxLimit > 0) {
    filtered = filtered.slice(0, maxLimit);
  }

  if (!filtered.length) {
    const emptyMsg =
      activeProjectType === "website"
        ? "No complete websites in this category yet—switch to Interactive Demos or All to explore."
        : activeProjectType === "demo"
          ? "No interactive demos in this category yet—switch to Complete Websites or All to explore."
          : "New projects in this category launching soon.";
    portfolioGrid.innerHTML = `<p style="color:var(--muted);">${emptyMsg}</p>`;
    return;
  }

  portfolioGrid.innerHTML = filtered.map((proj, idx) => {
    const url = proj.live_url !== undefined ? proj.live_url : proj.liveUrl;
    const isDemo = isInteractiveDemoProject(proj);
    const displayBadge = isDemo ? "Interactive Demo • Live" : proj.badge;
    const cta = isDemo ? "Try Live Demo →" : (proj.cta_label || proj.ctaLabel || "Visit Live Site →");
    const tags = Array.isArray(proj.tags) ? proj.tags : [];
    const canPreview = isEmbeddableSite(url);
    const thumbPath = canPreview ? getFastThumbPath(url) : "";
    const hostLabel = url ? cleanDisplayHost(url) : "cleanlybuilt.in/preview";
    const imgLoading = idx < 6 ? "eager" : "lazy";
    const imgPriority = idx < 3 ? ' fetchpriority="high"' : "";
    return `
      <article class="work-card ${canPreview ? (thumbPath ? "has-thumb" : "has-preview") : ""}" data-preview-url="${canPreview ? escapeHtml(url) : ""}">
        <div class="work-browser">
          <div class="work-preview-bar">
            <span class="work-preview-dots"><i></i><i></i><i></i></span>
            <span class="work-browser-host">${escapeHtml(hostLabel)}</span>
            <span class="work-live-pill">${canPreview ? "● Live" : "Studio"}</span>
          </div>
          ${
            canPreview && thumbPath
              ? `<div class="work-preview-frame-wrap is-thumb-card" style="background:#0e0e11;" data-modal-title="${escapeHtml(proj.title)}" data-modal-url="${escapeHtml(url)}">
                   <img class="work-preview-thumb" style="--thumb-delay:-${((idx % 5) * 1.5).toFixed(1)}s" src="${escapeHtml(thumbPath)}" alt="${escapeHtml(proj.title)} live preview" loading="${imgLoading}"${imgPriority} decoding="async" />
                   <div class="work-frame-overlay">
                     <span>${isDemo ? "Click to try interactive demo" : "Click to preview live website"}</span>
                     <button type="button" class="preview-btn-mini" data-modal-title="${escapeHtml(proj.title)}" data-modal-url="${escapeHtml(url)}">⤢ Live Preview</button>
                   </div>
                 </div>`
              : canPreview
              ? `<div class="work-preview-frame-wrap" style="background:${escapeHtml(proj.gradient || "linear-gradient(135deg,#18181b,#27272a)")};">
                   <div class="work-preview-placeholder" aria-hidden="true">
                     <span class="work-ph-pill">${escapeHtml(displayBadge)}</span>
                     <strong>${escapeHtml(proj.title)}</strong>
                     <small>Loading live preview…</small>
                   </div>
                   <iframe class="work-preview-iframe" data-src="${escapeHtml(url)}" loading="lazy" tabindex="-1" title="${escapeHtml(proj.title)} live preview"></iframe>
                   <div class="work-frame-overlay">
                     <span>${isDemo ? "Click Expand to try live demo" : "Hover to scroll live site"}</span>
                     <button type="button" class="preview-btn-mini" data-modal-title="${escapeHtml(proj.title)}" data-modal-url="${escapeHtml(url)}">⤢ Live Preview</button>
                   </div>
                 </div>`
              : `<div class="work-wireframe-stage" style="background:${proj.gradient || "linear-gradient(135deg,#18181b,#3f3f46)"}">
                   <span class="work-pill">${escapeHtml(displayBadge)}</span>
                   <div class="work-wireframe-mock">
                     <div class="wf-bar-lg"></div>
                     <div class="wf-bar-sm"></div>
                     <div class="wf-boxes"><span></span><span></span><span></span></div>
                   </div>
                 </div>`
          }
        </div>
        <div class="work-body" style="position:relative;z-index:2;padding:6px 8px 8px;">
          <div class="work-card-head">
            <h3>${escapeHtml(proj.title)}</h3>
            <span class="work-cat-chip">${escapeHtml(displayBadge)}</span>
          </div>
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
          ${isDemo ? `<span class="demo-card-desktop-hint">Best experienced full-screen on desktop</span>` : ""}
        </div>
      </article>
    `;
  }).join("");

  // Dynamically scale mini-browser iframes (including single-hover live previews) to exact frame width
  function syncPreviewScales() {
    portfolioGrid.querySelectorAll(".work-card.has-preview, .work-card.has-thumb").forEach((card) => {
      const wrap = card.querySelector(".work-preview-frame-wrap");
      const w = (wrap && wrap.clientWidth) || card.clientWidth || 480;
      card.style.setProperty("--preview-scale", (w / 1280).toFixed(4));
    });
  }
  syncPreviewScales();

  // Viewport-virtualized iframe loader:
  // 1) Never loads below-the-fold iframes on initial page paint (keeps PageSpeed 98+)
  // 2) Caps simultaneous active iframes (3 mobile / 5 desktop) and unloads far-offscreen demos so scrolling stays 60fps!
  if (activeFrameObserver) {
    activeFrameObserver.disconnect();
    activeFrameObserver = null;
  }

  const loadedCards = new Set();
  const pendingTimers = new WeakMap();
  const getMaxLiveFrames = () => (window.innerWidth <= 768 ? 1 : 2);

  const isCardInViewportRange = (card, padY = 180, padX = 240) => {
    const r = card.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    return (
      r.bottom > -padY &&
      r.top < window.innerHeight + padY &&
      r.right > -padX &&
      r.left < window.innerWidth + padX
    );
  };

  const unloadCardFrame = (card) => {
    const t = pendingTimers.get(card);
    if (t) {
      clearTimeout(t);
      pendingTimers.delete(card);
    }
    const iframe = card.querySelector("iframe[data-src]");
    if (!iframe) return;
    if (iframe.getAttribute("src")) {
      iframe.classList.remove("is-loaded");
      iframe.removeAttribute("src");
    }
    iframe.dataset.queued = "";
    loadedCards.delete(card);
  };

  const enforceFrameCap = () => {
    const cap = getMaxLiveFrames();
    if (loadedCards.size <= cap) return;
    for (const oldCard of Array.from(loadedCards)) {
      if (loadedCards.size <= cap) break;
      if (!isCardInViewportRange(oldCard, 40, 40)) {
        unloadCardFrame(oldCard);
      }
    }
    // If still over cap, evict the oldest loaded card
    for (const oldCard of Array.from(loadedCards)) {
      if (loadedCards.size <= cap) break;
      unloadCardFrame(oldCard);
    }
  };

  const loadCardFrame = (card) => {
    syncPreviewScales();
    const iframe = card.querySelector("iframe[data-src]");
    if (!iframe) return;
    if (iframe.getAttribute("src")) {
      // Refresh recency order
      loadedCards.delete(card);
      loadedCards.add(card);
      return;
    }
    if (iframe.dataset.queued === "1") return;
    iframe.dataset.queued = "1";

    const timer = setTimeout(() => {
      pendingTimers.delete(card);
      if (!card.isConnected || !isCardInViewportRange(card, 260, 320)) {
        iframe.dataset.queued = "";
        return;
      }
      loadedCards.add(card);
      enforceFrameCap();
      iframe.addEventListener("load", () => {
        if (iframe.getAttribute("src")) iframe.classList.add("is-loaded");
      }, { once: true });
      iframe.setAttribute("src", iframe.dataset.src);
    }, 140);
    pendingTimers.set(card, timer);
  };

  if ("IntersectionObserver" in window) {
    activeFrameObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadCardFrame(entry.target);
        } else if (!isCardInViewportRange(entry.target, 520, 480)) {
          unloadCardFrame(entry.target);
        }
      });
    }, { rootMargin: "160px 220px", threshold: 0.01 });
    portfolioGrid.querySelectorAll(".work-card.has-preview").forEach((card) => activeFrameObserver.observe(card));
  } else {
    portfolioGrid.querySelectorAll(".work-card.has-preview").forEach((card, i) => {
      if (i < getMaxLiveFrames()) loadCardFrame(card);
    });
  }

  // Homepage Horizontal Peek Carousel Controls (Left/Right Arrows + Dots + Edge Peek Fade)
  if (portfolioGrid.classList.contains("portfolio-carousel")) {
    const prevBtn = document.getElementById("workPrevBtn");
    const nextBtn = document.getElementById("workNextBtn");
    const dotsWrap = document.getElementById("workCarouselDots");
    const edgeFadeRight = document.getElementById("workEdgeFadeRight");
    const cards = Array.from(portfolioGrid.querySelectorAll(".work-card"));

    if (dotsWrap) {
      dotsWrap.innerHTML = cards
        .map((_, i) => `<button type="button" class="carousel-dot ${i === 0 ? "active" : ""}" data-slide-to="${i}" aria-label="Show project ${i + 1}"></button>`)
        .join("");
    }

    const getStep = () => {
      const first = portfolioGrid.querySelector(".work-card");
      return first ? first.offsetWidth + 16 : 360;
    };

    const syncCarouselUI = () => {
      const liveCards = Array.from(portfolioGrid.querySelectorAll(".work-card"));
      const maxScroll = Math.max(0, portfolioGrid.scrollWidth - portfolioGrid.clientWidth);
      const sl = portfolioGrid.scrollLeft;
      const atStart = sl <= 6;
      const atEnd = maxScroll <= 6 || sl >= maxScroll - 8;

      if (prevBtn) prevBtn.classList.toggle("is-edge", atStart);
      if (nextBtn) nextBtn.classList.toggle("is-edge", atEnd);
      if (edgeFadeRight) edgeFadeRight.classList.toggle("is-hidden", atEnd);

      if (dotsWrap && liveCards.length) {
        const idx = Math.min(liveCards.length - 1, Math.max(0, Math.round(sl / getStep())));
        dotsWrap.querySelectorAll(".carousel-dot").forEach((d, i) => d.classList.toggle("active", i === idx));
      }

      // Only load cards when carousel is ACTUALLY near vertical viewport too!
      const gridRect = portfolioGrid.getBoundingClientRect();
      const carouselNearY = gridRect.top < window.innerHeight + 220 && gridRect.bottom > -220;
      if (!carouselNearY) return;

      liveCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        if (rect.left < window.innerWidth + 240 && rect.right > -140) {
          loadCardFrame(card);
        } else if (rect.right < -420 || rect.left > window.innerWidth + 480) {
          unloadCardFrame(card);
        }
      });
    };

    activeSyncCarousel = syncCarouselUI;

    if (!portfolioGrid.dataset.carouselBound) {
      portfolioGrid.dataset.carouselBound = "1";
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          portfolioGrid.scrollBy({ left: -getStep(), behavior: "smooth" });
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          portfolioGrid.scrollBy({ left: getStep(), behavior: "smooth" });
        });
      }
      if (dotsWrap) {
        dotsWrap.addEventListener("click", (e) => {
          const btn = e.target.closest(".carousel-dot");
          if (!btn) return;
          const idx = Number(btn.dataset.slideTo || 0);
          portfolioGrid.scrollTo({ left: idx * getStep(), behavior: "smooth" });
        });
      }
      let carouselScrollQueued = false;
      portfolioGrid.addEventListener("scroll", () => {
        if (carouselScrollQueued) return;
        carouselScrollQueued = true;
        requestAnimationFrame(() => {
          carouselScrollQueued = false;
          if (activeSyncCarousel) activeSyncCarousel();
        });
      }, { passive: true });
      window.addEventListener("resize", () => {
        syncPreviewScales();
        if (activeSyncCarousel) activeSyncCarousel();
      }, { passive: true });
    }
    requestAnimationFrame(syncCarouselUI);
  }

  // Auto-detect full-page tall screenshots -> smooth top-to-bottom auto-scroll!
  // Only animate visible cards in viewport (0% GPU on offscreen cards!)
  if (activeThumbObserver) {
    activeThumbObserver.disconnect();
    activeThumbObserver = null;
  }
  const classifyThumb = (img) => {
    if (img.naturalWidth && img.naturalHeight / img.naturalWidth > 0.72) {
      img.classList.add("is-tall-scroll");
    }
  };
  portfolioGrid.querySelectorAll(".work-preview-thumb").forEach((img) => {
    if (img.complete && img.naturalWidth) {
      classifyThumb(img);
    } else {
      img.addEventListener("load", () => classifyThumb(img), { once: true });
    }
  });
  if ("IntersectionObserver" in window) {
    activeThumbObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-inview", entry.isIntersecting);
      });
    }, { rootMargin: "120px 180px", threshold: 0.01 });
    portfolioGrid.querySelectorAll(".work-card.has-thumb").forEach((card, i) => {
      if (i < 4) card.classList.add("is-inview");
      activeThumbObserver.observe(card);
    });
  } else {
    portfolioGrid.querySelectorAll(".work-card.has-thumb").forEach((card) => card.classList.add("is-inview"));
  }

  // Hover-to-Run Real Live Website/Demo INSIDE the hovered card (Max 1 active iframe at a time -> ZERO lag!)
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let activeHoverCard = null;
    let hoverMountTimer = null;

    const clearHoverLive = (card) => {
      if (hoverMountTimer) {
        clearTimeout(hoverMountTimer);
        hoverMountTimer = null;
      }
      if (!card) return;
      const liveFrame = card.querySelector(".work-hover-iframe");
      if (liveFrame) liveFrame.remove();
      const pill = card.querySelector(".work-live-pill");
      if (pill) pill.textContent = "● Live";
      card.classList.remove("is-running-live");
      if (activeHoverCard === card) activeHoverCard = null;
    };

    portfolioGrid.querySelectorAll(".work-card.has-thumb").forEach((card) => {
      const url = card.dataset.previewUrl;
      const wrap = card.querySelector(".work-preview-frame-wrap");
      if (!url || !wrap) return;

      card.addEventListener("mouseenter", () => {
        if (activeHoverCard && activeHoverCard !== card) clearHoverLive(activeHoverCard);
        if (hoverMountTimer) clearTimeout(hoverMountTimer);
        hoverMountTimer = setTimeout(() => {
          if (!card.matches(":hover")) return;
          syncPreviewScales();
          const iframe = document.createElement("iframe");
          iframe.className = "work-hover-iframe";
          iframe.tabIndex = -1;
          iframe.title = "Running live preview";
          iframe.addEventListener("load", () => {
            if (!iframe.isConnected) return;
            iframe.classList.add("is-loaded");
            card.classList.add("is-running-live");
            const pill = card.querySelector(".work-live-pill");
            if (pill) pill.textContent = "● Running Live";
          }, { once: true });
          iframe.src = url;
          wrap.appendChild(iframe);
          activeHoverCard = card;
        }, 100);
      });

      card.addEventListener("mouseleave", () => {
        clearHoverLive(card);
      });
    });
  }

  // Pure-CSS hover lift replaces heavy JS pointermove 3D tilt for locked 60-120fps scrolling!
  warmThumbCache();
}

window.addEventListener("resize", () => {
  if (!portfolioGrid) return;
  portfolioGrid.querySelectorAll(".work-card.has-preview").forEach((card) => {
    const wrap = card.querySelector(".work-preview-frame-wrap");
    const w = (wrap && wrap.clientWidth) || card.clientWidth || 480;
    card.style.setProperty("--preview-scale", (w / 1280).toFixed(4));
  });
}, { passive: true });

// Live Website Quick-Preview Modal (for mobile & full interactive desktop preview)
const previewModal = document.getElementById("previewModal");
const previewModalTitle = document.getElementById("previewModalTitle");
const previewModalUrl = document.getElementById("previewModalUrl");
const previewModalOpenLink = document.getElementById("previewModalOpenLink");
const previewModalIframe = document.getElementById("previewModalIframe");
const closePreviewModal = document.getElementById("closePreviewModal");

function closeLivePreview() {
  if (!previewModal) return;
  previewModal.classList.add("hidden");
  if (previewModalIframe) previewModalIframe.removeAttribute("src");
}

if (portfolioGrid && previewModal) {
  portfolioGrid.addEventListener("click", (e) => {
    const trigger = e.target.closest(".preview-btn-mini, .work-preview-frame-wrap.is-thumb-card");
    if (!trigger) return;
    const url = trigger.dataset.modalUrl;
    if (!url) return;
    previewModalTitle.textContent = trigger.dataset.modalTitle + " — Live Preview";
    previewModalUrl.textContent = url;
    previewModalOpenLink.href = url;
    previewModalIframe.setAttribute("src", url);
    previewModal.classList.remove("hidden");
  });
}

if (closePreviewModal) closePreviewModal.addEventListener("click", closeLivePreview);
if (previewModal) {
  previewModal.addEventListener("click", (e) => {
    if (e.target === previewModal) closeLivePreview();
  });
}

async function loadProjectsFromDatabase() {
  if (!supabaseClient || !portfolioGrid) return;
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

if (portfolioTabs) {
  portfolioTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderPortfolioTabs();
    renderPortfolioCards();
  });
}

if (portfolioSubTabs) {
  portfolioSubTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".subtab-btn");
    if (!btn) return;
    activeProjectType = btn.dataset.type;
    renderPortfolioCards();
  });
}

// =========================================================
// 3. Interactive Multi-Service Selector (QuiteGood Style)
// =========================================================
const svcChips = document.querySelectorAll(".svc-chip");
const selectedCountEl = document.getElementById("selectedCount");
const selectedServicesTextEl = document.getElementById("selectedServicesText");
const selectedPillsWrap = document.getElementById("selectedPillsWrap");
const scopeTimelineEst = document.getElementById("scopeTimelineEst");
const directWaBtn = document.getElementById("directWaBtn");

function getSelectedServices() {
  const active = Array.from(svcChips)
    .filter((c) => c.classList.contains("active"))
    .map((c) => c.dataset.service);
  return active.length ? active : ["General Project Consultation"];
}

function estimateScopeTimeline(list) {
  if (list.some((s) => /Custom Web App/i.test(s))) return "⚡ Typical launch: 2–4 Weeks";
  if (list.some((s) => /E-Commerce/i.test(s))) return "⚡ Typical launch: 1–3 Weeks";
  if (list.some((s) => /Multi-Page/i.test(s)) || list.length >= 3) return "⚡ Typical launch: 5–10 Days";
  if (list.some((s) => /Landing Page|Redesign/i.test(s))) return "⚡ Typical launch: 3–5 Days";
  return "⚡ Typical delivery: 3–7 Days";
}

function updateSelectedSummary() {
  const list = getSelectedServices();
  if (selectedCountEl) selectedCountEl.textContent = String(list.length);
  if (selectedServicesTextEl) selectedServicesTextEl.textContent = list.join(" • ");
  if (scopeTimelineEst) scopeTimelineEst.textContent = estimateScopeTimeline(list);
  if (selectedPillsWrap) {
    selectedPillsWrap.innerHTML = list.map((svc) => `
      <span class="bp-pill">
        ${escapeHtml(svc)}
        ${
          svc !== "General Project Consultation"
            ? `<button type="button" data-remove-svc="${escapeHtml(svc)}" aria-label="Remove ${escapeHtml(svc)}">×</button>`
            : ""
        }
      </span>
    `).join("");
  }
  if (directWaBtn) {
    const msg = encodeURIComponent(
      `Hi CleanlyBuilt! I'd like a custom quote for: ${list.join(", ")}.`
    );
    directWaBtn.href = `https://wa.me/${AGENCY_CONFIG.FOUNDER_WHATSAPP}?text=${msg}`;
  }
}

if (selectedPillsWrap) {
  selectedPillsWrap.addEventListener("click", (e) => {
    const rmBtn = e.target.closest("button[data-remove-svc]");
    if (!rmBtn) return;
    const target = rmBtn.dataset.removeSvc;
    svcChips.forEach((chip) => {
      if (chip.dataset.service === target) chip.classList.remove("active");
    });
    updateSelectedSummary();
  });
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
      <p><strong>3. Data Protection &amp; Your Rights (India DPDP):</strong> Your enquiry data is stored securely with access restricted to the CleanlyBuilt founder team. You may request access, correction, or complete deletion of your enquiry details at any time by emailing <strong>cleanlybuilt.studio@gmail.com</strong> or messaging <strong>+91 87448 82317</strong>.</p>
    `
  },
  terms: {
    title: "Terms of Service",
    html: `
      <p><strong>1. Project Scope &amp; Quotes:</strong> Every website, branding, or marketing engagement begins with a written scope summary, timeline, and agreed fee before work starts.</p>
      <p><strong>2. Payment Milestones:</strong> Standard projects follow a 50% advance payment to initiate design &amp; development and the remaining 50% upon approval of the live preview prior to final domain/code handover.</p>
      <p><strong>3. Full Client Ownership:</strong> Upon full payment, clients retain 100% ownership of their custom domain, website code, and brand assets delivered by CleanlyBuilt Studio.</p>
      <p><strong>4. 3 Months Free After-Sale Support:</strong> Every delivered website includes 3 months of complimentary after-sale support for bug fixes, technical checks, and minor text/image tweaks. After 3 months, optional updates or care plans remain budget-friendly and well below typical agency rates; major new pages or redesigns are quoted separately.</p>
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

// Pre-select service from URL query param (?service=...) when arriving on quote.html
if (svcChips.length) {
  const preService = new URLSearchParams(window.location.search).get("service");
  if (preService) {
    let matched = false;
    svcChips.forEach((chip) => {
      if (chip.dataset.service === preService) matched = true;
    });
    if (matched) {
      svcChips.forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.service === preService);
      });
    }
  }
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
if (svcChips.length) updateSelectedSummary();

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
  if (inquiriesCount) inquiriesCount.textContent = String(leads.length);
}

if (contactForm) {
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
}

if (resetLeadForm && contactForm && contactSuccess) {
  resetLeadForm.addEventListener("click", () => {
    contactForm.reset();
    contactSuccess.classList.add("hidden");
    contactForm.classList.remove("hidden");
  });
}

// Local Leads Drawer
const leadsModal = document.getElementById("leadsModal");
const openLeadsBtn = document.getElementById("openLeadsBtn");
const closeLeadsModal = document.getElementById("closeLeadsModal");
const leadsTableWrap = document.getElementById("leadsTableWrap");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const clearLeadsBtn = document.getElementById("clearLeadsBtn");

function renderLeadsTable() {
  if (!leadsTableWrap) return;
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

if (openLeadsBtn && leadsModal) {
  openLeadsBtn.addEventListener("click", (e) => {
    e.preventDefault();
    renderLeadsTable();
    leadsModal.classList.remove("hidden");
  });
}

if (closeLeadsModal && leadsModal) {
  closeLeadsModal.addEventListener("click", () => leadsModal.classList.add("hidden"));
  leadsModal.addEventListener("click", (e) => {
    if (e.target === leadsModal) leadsModal.classList.add("hidden");
  });
}

if (exportCsvBtn) {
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
}

if (clearLeadsBtn) {
  clearLeadsBtn.addEventListener("click", () => {
    localStorage.removeItem(LEADS_KEY);
    if (inquiriesCount) inquiriesCount.textContent = "0";
    renderLeadsTable();
  });
}

// Initial Boot
renderPortfolioTabs();
renderPortfolioCards();
if (inquiriesCount) inquiriesCount.textContent = String(getLeads().length);
loadProjectsFromDatabase();

// =========================================================
// 5. Scroll-Triggered Presentation Slide-In (QuiteGood Style)
//    Smoothly glides sections & staggered cards into view on scroll!
// =========================================================
function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          // Reveal once cleanly (like QuiteGood AOS) so scrolling back/forth stays butter-smooth!
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  const registerReveal = (el, delayMs = 0, variant = "") => {
    if (!el || el.dataset.revealReady) return;
    el.dataset.revealReady = "1";
    el.classList.add("cb-reveal");
    if (variant) el.classList.add(variant);
    if (delayMs) el.style.setProperty("--reveal-delay", `${delayMs}ms`);
    revealObserver.observe(el);
  };

  // Section headings & solo highlight cards
  document.querySelectorAll(".section-head, .motivation-simple, .prefooter-cta, .quote-builder-grid > *, .about-copy, .about-card").forEach((el, idx) => {
    const variant = el.classList.contains("about-copy")
      ? "cb-from-left"
      : el.classList.contains("about-card")
        ? "cb-from-right"
        : "cb-from-scale";
    registerReveal(el, (idx % 2) * 80, variant);
  });

  // Staggered grid card cascades (domino slideshow feel as you scroll!)
  document.querySelectorAll(".stats-bar, .services-grid, .values-grid, .process-grid, .visual-timeline, .guide-grid, .quote-contact-strip, .faq-list, .footer-grid").forEach((grid) => {
    Array.from(grid.children).forEach((child, i) => {
      registerReveal(child, Math.min(i * 95, 380));
    });
  });

  // Also reveal dynamically rendered portfolio cards (including after Supabase loads!)
  const observePortfolioCards = () => {
    document.querySelectorAll("#portfolioGrid .work-card").forEach((card, i) => {
      registerReveal(card, Math.min(i * 110, 330), "cb-from-scale");
    });
  };
  observePortfolioCards();
  if (portfolioGrid && "MutationObserver" in window) {
    const mo = new MutationObserver(observePortfolioCards);
    mo.observe(portfolioGrid, { childList: true });
  }
}

initScrollReveal();

// =========================================================
// 6. Live Working Analog Clock (Synced to Real-Time IST)
// =========================================================
function startLiveStudioClock() {
  const clocks = Array.from(document.querySelectorAll(".live-clock-svg"));
  const labels = Array.from(document.querySelectorAll(".live-ist-text"));
  if (!clocks.length && !labels.length) return;

  const istPartsFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  const istDisplayFmt = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  const tick = () => {
    const now = new Date();
    const parts = istPartsFmt.formatToParts(now);
    const h = Number(parts.find((p) => p.type === "hour")?.value || now.getHours());
    const m = Number(parts.find((p) => p.type === "minute")?.value || now.getMinutes());
    const s = Number(parts.find((p) => p.type === "second")?.value || now.getSeconds());

    const secDeg = s * 6;
    const minDeg = m * 6 + s * 0.1;
    const hrDeg = (h % 12) * 30 + m * 0.5;

    clocks.forEach((svg) => {
      const hr = svg.querySelector(".clock-hour");
      const mn = svg.querySelector(".clock-min");
      const sc = svg.querySelector(".clock-sec");
      if (hr) hr.setAttribute("transform", `rotate(${hrDeg.toFixed(1)} 12 12)`);
      if (mn) mn.setAttribute("transform", `rotate(${minDeg.toFixed(1)} 12 12)`);
      if (sc) sc.setAttribute("transform", `rotate(${secDeg.toFixed(1)} 12 12)`);
    });

    const formatted = istDisplayFmt.format(now).toUpperCase();
    labels.forEach((el) => {
      el.textContent = `${formatted} IST`;
    });
  };

  tick();
  setInterval(tick, 1000);
}

startLiveStudioClock();
