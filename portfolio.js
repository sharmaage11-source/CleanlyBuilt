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
    title: "ELYSIAN SKYLINE — Tower Floor-View & EMI Portal",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #dfb870, #0c0f14)",
    description:
      "Luxury high-rise real estate portal where buyers click any floor on the 40-story tower to inspect the real balcony view at that height, switch 3BHK/4BHK/Penthouse plans, calculate live EMI & book a VIP site visit.",
    tags: ["Real Estate", "Floor-Height Views", "Live EMI Plan"],
    liveUrl: "https://cleanlybuilt.in/demos/19.%20elysian-skyline-real-estate.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "LUMINÉ DENTAL — Smile Makeover & Shade Studio",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #1d645c, #16201f)",
    description:
      "Cosmetic dental clinic showcase featuring a real-photo Before/After smile makeover drag slider, clinical tooth-shade preview (BL1/BL3/A1), transparent Veneers/Aligners/Implant cost estimator & 3D scan booking.",
    tags: ["Dental Clinic", "Before / After Slider", "Cost Estimator"],
    liveUrl: "https://cleanlybuilt.in/demos/20.%20lumine-dental-smile-studio.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "EMBER & SAFFRON — Rooftop Dining & Table Picker",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e29e4c, #0f0c0a)",
    description:
      "Fine-dining & rooftop lounge website where guests pick their exact glowing table on the live seating map, preview the real view from that table, pre-select plated tasting dishes & confirm with 0% commission.",
    tags: ["Fine Dining", "Live Table Map", "Zero Commission"],
    liveUrl: "https://cleanlybuilt.in/demos/21.%20ember-saffron-dining.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "ZAFRAN VALLEY — Kashmir Saffron Story",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e69228, #3b2330)",
    description:
      "Organic scroll-driven storytelling tracing Kashmiri Mongra saffron from sunrise valley parallax & living soil particles to radial thread-weaving & GI purity.",
    tags: ["Visual Story", "Scroll Loom", "Organic D2C"],
    liveUrl: "https://cleanlybuilt.in/demos/15.%20zafran-kashmir-origins.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "WANDERLUX — Scroll-Driven Scenic Tour Packages",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #1aa6c7, #102036)",
    description:
      "Interactive travel experience with live 360° Google Street View at street level in Dubai (Burj Khalifa), Swiss Alps, Santorini, Kyoto & Maldives plus working Mini iPod & boarding pass.",
    tags: ["360° Street View", "Travel & Tours", "Working Mini iPod"],
    liveUrl: "https://cleanlybuilt.in/demos/18.%20wanderlux-tour-voyage.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "AUTOPULSE AI — WhatsApp & Instagram DM Bot",
    category: "saas",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #16a34a, #dd2a7b)",
    description:
      "Live dual-phone Instagram DM & WhatsApp Business AI bot simulator across clinics, real estate & D2C with 0.8s replies, animated workflow nodes & ROI calculator.",
    tags: ["WhatsApp Bot", "Instagram DM AI", "Lead Automation"],
    liveUrl: "https://cleanlybuilt.in/demos/16.%20autopulse-whatsapp-ig-bot.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "AURA MED — London & Zurich Longevity Clinic",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #246a57, #11211e)",
    description:
      "International medical clinic with live biometric body scanner, medical report upload (PDF/image) with expected treatment & Rx-verified medicine notice, 12-week tracker & instant doctor connect.",
    tags: ["Report Upload", "Connect Doctors", "Biometric Clinic"],
    liveUrl: "https://cleanlybuilt.in/demos/13.%20aura-longevity-clinic.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "SOLSTICE — 3BHK & 4BHK Live Interior Studio",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #c86d3b, #1c2432)",
    description:
      "Photorealistic 3BHK & 4BHK luxury apartment configurator where buyers switch rooms, test wall paints, furniture finishes, smart lighting switches & motorized curtains live.",
    tags: ["3BHK / 4BHK Flat", "Smart Switches", "Curtains & Paint"],
    liveUrl: "https://cleanlybuilt.in/demos/14.%20solstice-architecture-studio.html",
    ctaLabel: "Try Live Demo →"
  },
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
    title: "THE GRAND AURELIA — Real Suites & 360° Room Tours",
    category: "business",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #e2bd72, #0e1014)",
    description:
      "5-star hotel flagship where guests click any suite or facility to step inside a real 360° cursor-rotatable room sphere (4 Suites, Grand Lobby, Gym, Billiards Game Room, Banquet Hall & Indoor Pool), plus live floor-wing availability and add-ons.",
    tags: ["360° Inside Rooms", "Live Floor-Wing", "Real Facilities"],
    liveUrl: "https://cleanlybuilt.in/demos/5.%20grand-aurelia-hotel.html",
    ctaLabel: "Try Live Demo →"
  },
  {
    title: "OCULAR STUDIO — Real Frames & Face Try-On",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #c46834, #161412)",
    description:
      "Photorealistic virtual eyewear try-on studio where shoppers upload their own face photo or use live camera to test real luxury frames, anti-glare, blue-cut, photochromic UV & polarized lenses.",
    tags: ["Upload Your Face", "Real Frames", "Optical Lenses"],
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
    title: "ZARI & LOOM — Virtual Saree Model, Height & Hair Studio",
    category: "ecommerce",
    badge: "Interactive Demo • Live",
    gradient: "linear-gradient(135deg, #6e1022, #c9963b)",
    description:
      "Interactive Indian silk saree studio where shoppers preview handloom silks on a live swaying editorial model, adjust height (5'1\"–5'9\"), switch bridal hairstyles & zari metals, and browse a curved Pick-a-Silk rail.",
    tags: ["Saree Try-On", "Height & Hair", "Handloom Silks"],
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
