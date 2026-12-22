/* =========================================================
   CleanlyBuilt — Modular Portfolio Data (By Category Head)
   =========================================================
   HOW TO ADD YOUR NEW WEBSITES LATER:
   Just add a new object inside PORTFOLIO_PROJECTS below!
   Categories: "saas", "ecommerce", "business", "branding"
   ========================================================= */

const PORTFOLIO_CATEGORIES = [
  { id: "all", label: "All Projects" },
  { id: "saas", label: "SaaS & Tech" },
  { id: "ecommerce", label: "E-Commerce" },
  { id: "business", label: "Business Websites" },
  { id: "branding", label: "Branding & Reels" }
];

const PORTFOLIO_PROJECTS = [
  {
    title: "NOIR ATELIER — Bespoke Perfume Lab",
    category: "ecommerce",
    badge: "Interactive Concept • Live",
    gradient: "linear-gradient(135deg, #ff6b2b, #141418)",
    description:
      "Interactive 3D fragrance studio where shoppers pour live botanical notes, spray volumetric perfume mist, and engrave their own bottle in real time.",
    tags: ["Interactive 3D", "Liquid Physics", "Luxury D2C"],
    liveUrl: "https://cleanlybuilt.in/demos/noir-atelier.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "ShopLink India",
    category: "saas",
    badge: "SaaS & Tech • Live",
    gradient: "linear-gradient(135deg, #16a34a, #064e3b)",
    description:
      "Interactive 1-minute WhatsApp & Direct UPI storefront demo platform built for Indian Instagram sellers with live cart & checkout preview.",
    tags: ["Interactive Demo", "Mobile-First", "UPI & WhatsApp"],
    liveUrl: "https://shoplink-india.netlify.app",
    ctaLabel: "Visit Live Site →"
  },
  {
    title: "Baskea",
    category: "ecommerce",
    badge: "E-Commerce • Live",
    gradient: "linear-gradient(135deg, #16a34a, #064e3b)",
    description:
      "Full-stack e-commerce web application built with React featuring product browsing, cart management, and seamless online checkout.",
    tags: ["React", "Full-Stack", "Online Checkout"],
    liveUrl: "https://baskea.com",
    ctaLabel: "Visit Live Site →"
  },
  {
    title: "Upcoming Business Website",
    category: "business",
    badge: "Business Site • In Progress",
    gradient: "linear-gradient(135deg, #1d4ed8, #1e1b4b)",
    description:
      "Dedicated showcase slot for our newest client-ready web experience currently under active development.",
    tags: ["Custom Web Design", "SEO-Ready", "Fast Load"],
    liveUrl: "",
    ctaLabel: "Case Study Coming Soon"
  }
];
