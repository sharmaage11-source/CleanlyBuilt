/* =========================================================
   CleanlyBuilt — Modular Portfolio Data (By Category Head)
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
      "Interactive 3D fragrance studio where shoppers pour botanical notes, spray volumetric perfume mist, and engrave their own bottle live.",
    tags: ["Interactive 3D", "Liquid Physics", "Luxury D2C"],
    liveUrl: "https://cleanlybuilt.in/demos/noir-atelier.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "Velvet Crumb — Artisan Cake Studio",
    category: "ecommerce",
    badge: "Bakery Demo • Live",
    gradient: "linear-gradient(135deg, #f28b50, #2a140c)",
    description:
      "Interactive bakery website where customers pick cake flavors, pour warm glossy ganache drips, select tiers, and customize gold toppers live.",
    tags: ["Bakery", "Interactive Cake", "UPI & WhatsApp"],
    liveUrl: "https://cleanlybuilt.in/demos/velvet-crumb-bakery.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "AUREA — Fine Jewellery Studio",
    category: "ecommerce",
    badge: "Jewellery Demo • Live",
    gradient: "linear-gradient(135deg, #e0ba6c, #0f1118)",
    description:
      "Interactive diamond & gemstone ring studio with live brilliance flares, 22K Gold/Rose/Platinum metal switching, and carat calculator.",
    tags: ["Fine Jewellery", "Live Carat Pricing", "Luxury"],
    liveUrl: "https://cleanlybuilt.in/demos/aurea-jewels.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "Utsav Royale — Gift Hampers Builder",
    category: "ecommerce",
    badge: "Hampers Demo • Live",
    gradient: "linear-gradient(135deg, #e8b85a, #420f20)",
    description:
      "Interactive wedding & corporate hamper composer where items fly into a 6-slot velvet gift box with silk ribbon tie animation.",
    tags: ["Gift Hampers", "Interactive Box", "Bulk Orders"],
    liveUrl: "https://cleanlybuilt.in/demos/utsav-hampers.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "STRIDE LAB — Sneaker Studio",
    category: "ecommerce",
    badge: "Footwear Demo • Live",
    gradient: "linear-gradient(135deg, #ff4d00, #12151e)",
    description:
      "Interactive footwear store with live colorway morphing, visible air-sole bounce physics, shockwave rings, and UK size selector.",
    tags: ["Footwear", "3D Bounce Physics", "D2C Store"],
    liveUrl: "https://cleanlybuilt.in/demos/stride-lab-footwear.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "PACKCRAFT — Custom 3D Packaging",
    category: "business",
    badge: "Packaging Demo • Live",
    gradient: "linear-gradient(135deg, #c99a6b, #14161c)",
    description:
      "Interactive 3D custom rigid mailer unboxer with live lid angle slider, paper stock switch, brand printing, and MOQ unit calculator.",
    tags: ["Packaging", "3D Unboxing", "B2B Quote"],
    liveUrl: "https://cleanlybuilt.in/demos/packcraft-packaging.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "DRAPE STUDIO — Boutique Apparel Rack",
    category: "ecommerce",
    badge: "Clothing Demo • Live",
    gradient: "linear-gradient(135deg, #a8462a, #1c1d22)",
    description:
      "Interactive streetwear & clothing store featuring a live swinging boutique garment rail with real pendulum physics and fit specs.",
    tags: ["Clothing Brand", "Physics Rail", "Lookbook"],
    liveUrl: "https://cleanlybuilt.in/demos/drape-clothing.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "Tiny Cloud — Organic Kids Outfit Lab",
    category: "ecommerce",
    badge: "Kids Wear Demo • Live",
    gradient: "linear-gradient(135deg, #ff6b4a, #38bdf8)",
    description:
      "Playful mix-and-match organic kids clothing builder where parents snap graphic tees and comfy bottoms together by age size.",
    tags: ["Kids Clothing", "Mix & Match", "Playful UI"],
    liveUrl: "https://cleanlybuilt.in/demos/tiny-cloud-kids.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "Kesar Mahal — Heritage Sweet Shop",
    category: "ecommerce",
    badge: "Sweet Shop Demo • Live",
    gradient: "linear-gradient(135deg, #f59e0b, #431407)",
    description:
      "Interactive Indian mithai counter where customers drop fresh kaju katli, motichoor laddoo & kesar barfi onto a royal brass thali.",
    tags: ["Sweet Shop", "Assorted Mithai", "UPI Order"],
    liveUrl: "https://cleanlybuilt.in/demos/kesar-mahal-sweets.html",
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
  }
];
