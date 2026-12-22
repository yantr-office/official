import {
  Braces,
  Server,
  BrainCircuit,
  Layers,
  Boxes,
  CloudCog,
  Globe,
  Zap,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Headset,
  type LucideIcon,
} from "lucide-react";

export const COMPANY = {
  name: "Yantr",
  legalName: "Yantr",
  shortName: "Yantr",
  positioning:
    "We don't build ordinary solutions. We build the ones that make businesses grow fast.",
  location: "India",
  phonePrimary: "+91 62968 21825",
  phonePrimaryHref: "tel:+916296821825",
  phoneSecondary: "+91 90644 75343",
  phoneSecondaryHref: "tel:+919064475343",
  copyright: "© 2026 Yantr. All rights reserved.",
} as const;

export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Neural", href: "#neural" },
  { label: "Services", href: "#services" },
  { label: "Pricing", href: "#pricing" },
  { label: "Approach", href: "#approach" },
  { label: "Contact", href: "#contact" },
] as const;

export type Service = {
  slug: string;
  icon: LucideIcon;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  outcome: string;
};

export type ServiceSlug =
  | "custom_software"
  | "it_services"
  | "ai_services"
  | "saas_products"
  | "inventory_management"
  | "cloud_computing"
  | "web_development";

export const BRAVURA_SERVICE_ORDER: ServiceSlug[] = [
  "custom_software",
  "it_services",
  "ai_services",
  "saas_products",
  "inventory_management",
  "cloud_computing",
  "web_development",
];

export const SERVICES: Service[] = [
  {
    slug: "custom-software",
    icon: Braces,
    title: "Custom Software Development",
    tagline: "Engineered around the way you actually work.",
    description:
      "End-to-end design, development, and engineering of software products tailored to your exact workflow — not a generic tool you have to adapt to. From the first architecture decision to the production deploy, every line of code exists to make your operations faster and your decisions sharper.",
    deliverables: [
      "Requirement discovery & system architecture",
      "Full-stack product development & APIs",
      "Third-party integrations & data migration",
    ],
    outcome: "Software that removes friction from day one and scales as you grow.",
  },
  {
    slug: "it-services",
    icon: Server,
    title: "IT Services",
    tagline: "The quiet backbone that keeps you running.",
    description:
      "IT consulting, infrastructure setup, managed support, and technical operations that keep your business running smoothly. We own the systems so your team focuses on work that grows revenue — not the tickets that drain it.",
    deliverables: [
      "IT consulting & tech stack audits",
      "Infrastructure setup & configuration",
      "Managed support & technical operations",
    ],
    outcome: "Operations that just work — fewer outages, less busywork.",
  },
  {
    slug: "ai-services",
    icon: BrainCircuit,
    title: "AI Services",
    tagline: "Less manual work. More intelligent decisions.",
    description:
      "AI integration, automation, and intelligent agents built directly into your workflows. Custom AI tools and machine-learning solutions that cut manual work, surface the data that matters, and speed up the decisions your team makes every day.",
    deliverables: [
      "AI integration into existing workflows",
      "Custom automation & intelligent agents",
      "Machine-learning driven decision tools",
    ],
    outcome: "Hours back every week, decisions grounded in data.",
  },
  {
    slug: "saas-products",
    icon: Layers,
    title: "SaaS Products",
    tagline: "Owned products, built to be used and loved.",
    description:
      "Yantr's own suite of scalable, subscription-based software products for modern businesses — built, maintained, and continuously improved by us. Subscribe and get software that's always current and always getting better.",
    deliverables: [
      "Subscription-based business products",
      "Continuous feature delivery",
      "Hosted, maintained & upgraded by Yantr",
    ],
    outcome: "Modern tools without the cost of building and running them yourself.",
  },
  {
    slug: "inventory-management",
    icon: Boxes,
    title: "Inventory Management Systems",
    tagline: "Real-time visibility over every unit you own.",
    description:
      "Custom-built inventory and stock-tracking systems that give you live visibility and control across your whole operation. Multi-location stock, order syncing, and reporting that tells you exactly what to reorder — before you run out.",
    deliverables: [
      "Custom stock tracking & multi-location support",
      "Order, PO & supplier management",
      "Live dashboards & low-stock alerts",
    ],
    outcome: "Zero guesswork on what's in stock, where, and when to reorder.",
  },
  {
    slug: "cloud-computing",
    icon: CloudCog,
    title: "Cloud Computing",
    tagline: "Infrastructure that's fast, secure, and scales on demand.",
    description:
      "Cloud infrastructure setup, migration, hosting, and DevOps that make your systems fast, secure, and scalable. We design environments that grow with traffic spikes instead of crashing under them — and cost sane amounts while doing it.",
    deliverables: [
      "Cloud setup, migration & hosting",
      "CI/CD pipelines & DevOps automation",
      "Security, monitoring & cost optimization",
    ],
    outcome: "Systems that scale with demand — without burning budget.",
  },
  {
    slug: "web-development",
    icon: Globe,
    title: "Website & Web App Development",
    tagline: "Built to convert, not just to look good.",
    description:
      "High-performance websites and web applications built for speed, conversion, and growth. Fast load times, sharp UX, and pages engineered around one job: turning visitors into customers.",
    deliverables: [
      "Conversion-focused marketing sites",
      "Complex web applications & dashboards",
      "SEO-ready, performance-optimized builds",
    ],
    outcome: "Faster pages, better rankings, more leads from the same traffic.",
  },
];

export const PRICING_TIERS = [
  { key: "launch", label: "Launch" },
  { key: "growth", label: "Growth" },
  { key: "enterprise", label: "Enterprise" },
] as const;

export type PricingRow = {
  service: string;
  launch: string;
  growth: string;
  enterprise: string;
  launchMin: number;
  launchMax: number | null;
  growthMin: number;
  growthMax: number | null;
  enterpriseMin: number | null;
  enterpriseMax: number | null;
  perMonth: boolean;
};

export const PRICING: PricingRow[] = [
  {
    service: "Website & Web App Development",
    launch: "₹5,000 – ₹15,000",
    growth: "₹25,000 – ₹60,000",
    enterprise: "₹1,00,000+",
    launchMin: 5000,
    launchMax: 15000,
    growthMin: 25000,
    growthMax: 60000,
    enterpriseMin: 100000,
    enterpriseMax: null,
    perMonth: false,
  },
  {
    service: "Custom Software Development",
    launch: "₹30,000 – ₹80,000",
    growth: "₹1,00,000 – ₹3,50,000",
    enterprise: "₹5,00,000+",
    launchMin: 30000,
    launchMax: 80000,
    growthMin: 100000,
    growthMax: 350000,
    enterpriseMin: 500000,
    enterpriseMax: null,
    perMonth: false,
  },
  {
    service: "AI Services",
    launch: "₹15,000 – ₹40,000",
    growth: "₹60,000 – ₹2,00,000",
    enterprise: "₹3,00,000+",
    launchMin: 15000,
    launchMax: 40000,
    growthMin: 60000,
    growthMax: 200000,
    enterpriseMin: 300000,
    enterpriseMax: null,
    perMonth: false,
  },
  {
    service: "SaaS Products",
    launch: "₹999 – ₹2,999/mo",
    growth: "₹4,999 – ₹14,999/mo",
    enterprise: "Custom",
    launchMin: 999,
    launchMax: 2999,
    growthMin: 4999,
    growthMax: 14999,
    enterpriseMin: null,
    enterpriseMax: null,
    perMonth: true,
  },
  {
    service: "Inventory Management Systems",
    launch: "₹20,000 – ₹45,000",
    growth: "₹55,000 – ₹1,50,000",
    enterprise: "₹2,00,000+",
    launchMin: 20000,
    launchMax: 45000,
    growthMin: 55000,
    growthMax: 150000,
    enterpriseMin: 200000,
    enterpriseMax: null,
    perMonth: false,
  },
  {
    service: "Cloud Computing",
    launch: "₹5,000 – ₹15,000/mo",
    growth: "₹20,000 – ₹50,000/mo",
    enterprise: "₹75,000+/mo",
    launchMin: 5000,
    launchMax: 15000,
    growthMin: 20000,
    growthMax: 50000,
    enterpriseMin: 75000,
    enterpriseMax: null,
    perMonth: true,
  },
  {
    service: "IT Services & Consulting",
    launch: "₹3,000 – ₹8,000/mo",
    growth: "₹10,000 – ₹25,000/mo",
    enterprise: "₹30,000+/mo",
    launchMin: 3000,
    launchMax: 8000,
    growthMin: 10000,
    growthMax: 25000,
    enterpriseMin: 30000,
    enterpriseMax: null,
    perMonth: true,
  },
];

export const PRICING_NOTE =
  "Starting / indicative prices in INR, exclusive of GST. Final quotes are always scoped to your requirements — you're never locked into a tier.";

export const UMBRELLA_COPY =
  "One partner. Every layer of your stack. Yantr plugs into any part of a business's tech stack — the software, the AI, the cloud, or the website in front of it — and makes it stronger.";

export type Pillar = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export const PILLARS: Pillar[] = [
  {
    icon: Zap,
    title: "Speed of delivery",
    description:
      "We ship in sprints, not seasons. Small teams, tight scope, and a bias for working software in days — not months.",
  },
  {
    icon: ShieldCheck,
    title: "Engineering quality",
    description:
      "Clean architecture, reviewed code, testing baked in. We build systems you won't be afraid to touch three years from now.",
  },
  {
    icon: TrendingUp,
    title: "Obsession with growth outcomes",
    description:
      "Every feature has a job: make you faster, cheaper, or more profitable. If it doesn't move a business metric, it doesn't ship.",
  },
  {
    icon: Cpu,
    title: "Modern tech stack",
    description:
      "React, Node, TypeScript, Python, cloud-native tooling. Current and proven — never legacy for legacy's sake.",
  },
  {
    icon: Headset,
    title: "Dedicated support",
    description:
      "You get a team that knows your system. Direct lines, fast responses, and fixes that land before you ask twice.",
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    name: "Discover",
    description: "We map your workflow, find the friction, and define the outcome that moves your numbers.",
  },
  {
    step: "02",
    name: "Architect",
    description: "The right stack and structure — designed for speed now and scale later.",
  },
  {
    step: "03",
    name: "Build",
    description: "Tight iteration loops. Working software in days, demoed early and often.",
  },
  {
    step: "04",
    name: "Ship",
    description: "Automated, tested deploys with zero-drama launches and rollbacks ready.",
  },
  {
    step: "05",
    name: "Scale",
    description: "We stay on: monitoring, hardening, and expanding as your business grows.",
  },
];

export const TECH_STACK = [
  "React",
  "Next.js",
  "Node.js",
  "TypeScript",
  "Python",
  "PostgreSQL",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Terraform",
  "Tailwind",
  "GraphQL",
];

export const FORM_FIELDS = [
  { name: "name", label: "Name", type: "text", placeholder: "Your full name", required: true },
  { name: "email", label: "Email", type: "email", placeholder: "you@company.com", required: true },
  { name: "phone", label: "Phone", type: "tel", placeholder: "+91 ...", required: false },
  {
    name: "message",
    label: "Message",
    type: "textarea",
    placeholder: "Tell us what you're building, and where it hurts today.",
    required: true,
  },
] as const;
