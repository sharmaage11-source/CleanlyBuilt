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
    title: "ShopLink Brand & Reels",
    category: "branding",
    badge: "Branding & Motion • Live",
    gradient: "linear-gradient(135deg, #ea580c, #7c2d12)",
    description:
      "Complete startup identity including custom vector icon logo, square social launch kit, and 1080×1920 animated HD product Reels.",
    tags: ["Logo Design", "Social Launch Kit", "HD Motion Reels"],
    liveUrl: "https://instagram.com/shoplink.stores",
    ctaLabel: "View Instagram Brand →"
  },
  {
    title: "E-Commerce Platform",
    category: "ecommerce",
    badge: "E-Commerce • Launching Soon",
    gradient: "linear-gradient(135deg, #18181b, #3f3f46)",
    description:
      "Full-stack online retail storefront with responsive product catalog, shopping cart, and modern checkout flow. Live showcase link dropping soon.",
    tags: ["React", "Full-Stack", "E-Commerce"],
    liveUrl: "",
    ctaLabel: "Case Study Coming Soon"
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
