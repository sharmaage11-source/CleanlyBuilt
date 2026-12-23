/* =========================================================
   CleanlyBuilt — Modular Portfolio Data (Synced to Finalized Demos)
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
    title: "SHUBH VIVAH — Royal Wedding E-Card",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e8c474, #0a363f)",
    description:
      "Interactive Indian wedding invitation featuring palace double-door reveal, live countdown jharokhas, gold-foil scratch-off Save the Date & WhatsApp RSVP.",
    tags: ["Wedding Invite", "Scratch-Off Foil", "WhatsApp RSVP"],
    liveUrl: "https://cleanlybuilt.in/demos/12.%20royal-wedding-invite.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "NOIR ATELIER — Bespoke Perfume Lab",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #ff6b2b, #141418)",
    description:
      "Interactive 3D fragrance studio where shoppers pour botanical notes, spray volumetric perfume mist, and engrave their own bottle live.",
    tags: ["Interactive 3D", "Liquid Physics", "Luxury D2C"],
    liveUrl: "https://cleanlybuilt.in/demos/noir-atelier.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "Utsav Royale — Gift Hampers Builder",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e8b85a, #420f20)",
    description:
      "Interactive wedding & corporate hamper composer where items fly into a 6-slot velvet gift box with silk ribbon tie animation.",
    tags: ["Gift Hampers", "Interactive Box", "Bulk Orders"],
    liveUrl: "https://cleanlybuilt.in/demos/1.utsav-hampers.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "DRAPE STUDIO — Boutique Apparel Rack",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #a8462a, #1c1d22)",
    description:
      "Interactive streetwear & clothing store featuring a live swinging boutique garment rail with real pendulum physics and fit specs.",
    tags: ["Clothing Brand", "Physics Rail", "Lookbook"],
    liveUrl: "https://cleanlybuilt.in/demos/2.%20drape-clothing.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "Tiny Cloud — Organic Kids Outfit Lab",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #ff6b4a, #38bdf8)",
    description:
      "Playful mix-and-match organic kids clothing builder where parents snap graphic tees and comfy bottoms together by age size.",
    tags: ["Kids Clothing", "Mix & Match", "Playful UI"],
    liveUrl: "https://cleanlybuilt.in/demos/3.%20tiny-cloud-kids.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "ATELIER VASTU — Architecture & Interiors",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #b46936, #1c1917)",
    description:
      "Interactive day-to-night interior showcase where dragging the Sun-to-Moon slider lights up cove LEDs & swaps marble and walnut surfaces live.",
    tags: ["Interior Design", "Day-to-Night", "3D Walkthrough"],
    liveUrl: "https://cleanlybuilt.in/demos/4.%20atelier-vastu-interiors.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "THE GRAND AURELIA — Luxury Hotel & Resort",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e6bf73, #1e1b4b)",
    description:
      "Panoramic arched lakeview suite experience switching Morning Mist, Golden Sunset, and Starry Bonfire Night with a live direct-booking rate bar.",
    tags: ["Luxury Hotel", "Direct Booking", "Live Ambience"],
    liveUrl: "https://cleanlybuilt.in/demos/5.%20grand-aurelia-hotel.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "OCULAR STUDIO — Polarized Eyewear Lab",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #f59e0b, #0c0d11)",
    description:
      "Interactive look-through-the-lens sunglasses studio where dragging frames across sunlit ocean glare reveals real-time polarized optical tints.",
    tags: ["Eyewear Brand", "Live Lens Filter", "D2C Store"],
    liveUrl: "https://cleanlybuilt.in/demos/6.%20ocular-studio-eyewear.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "Velvet Crumb — Patisserie Conveyor & Box",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e35d7a, #2b1810)",
    description:
      "Warm cream patisserie website with a live moving pastry conveyor belt, drop-into-pink-box physics, ribbon lid & vintage bakery receipt.",
    tags: ["Bakery", "Conveyor Box", "UPI & WhatsApp"],
    liveUrl: "https://cleanlybuilt.in/demos/7.%20velvet-crumb-bakery-6.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "ZARI & LOOM — Virtual Saree Model Studio",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #6e1022, #c9963b)",
    description:
      "Interactive silk saree try-on featuring a live model wearing handloom silks with height & hairstyle switcher, zari borders & curved silk rail.",
    tags: ["Ethnic Boutique", "Virtual Model", "UPI & Global"],
    liveUrl: "https://cleanlybuilt.in/demos/8.%20zari-loom-ethnic.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "ROAST LAB — Latte Art & Cup Studio",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e09145, #16100c)",
    description:
      "Interactive cafe roastery where visitors switch 5 live barista latte art designs, 4 ceramic/glass cup styles & roast intensity with rising steam.",
    tags: ["Cafe & Roastery", "Latte Art", "Custom Cups"],
    liveUrl: "https://cleanlybuilt.in/demos/9.%20roast-lab-coffee.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "PACKCRAFT — Live 3D Packaging Conveyor",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #c49363, #121318)",
    description:
      "Swiss Bento-Grid packaging studio starring a live isometric factory conveyor line that foil-stamps your typed brand name onto custom boxes.",
    tags: ["Packaging", "Live Conveyor", "B2B Quote"],
    liveUrl: "https://cleanlybuilt.in/demos/10.%20packcraft-packaging-4.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "APEX GLOSS — Car Detailing & PPF Showroom",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #ff4d00, #0d0f15)",
    description:
      "Interactive showroom configurator with GT Coupe, SUV & Sedan models, 9H Ceramic vs Satin PPF, forged alloys, LED beams & wipe-to-polish buffing.",
    tags: ["Car Detailing", "Wipe-to-Polish", "PPF Configurator"],
    liveUrl: "https://cleanlybuilt.in/demos/11.%20apex-gloss-detailing.html",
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
