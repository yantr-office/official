import {
  BrainCircuit,
  Globe,
  Cloud,
  Palette,
  ChartNoAxesCombined,
  Megaphone,
  ShieldCheck,
  Workflow,
  Compass,
  type LucideIcon,
} from "lucide-react";

/**
 * The nine solutions that hang off the "one brain" hero visual.
 * Single source of truth: the 3D orbs, the visually-hidden link list,
 * and the /services/<slug> detail pages all read from this array.
 *
 * `url` is the only field you need to touch to re-point a service link.
 */
export type Solution = {
  title: string;
  icon: LucideIcon;
  color: string;
  url: string;
  slug: string;
  tagline: string;
  description: string;
  capabilities: string[];
  outcome: string;
};

export const SOLUTIONS: Solution[] = [
  {
    title: "AI Solutions",
    icon: BrainCircuit,
    color: "#22D3EE",
    url: "/services/ai-solutions",
    slug: "ai-solutions",
    tagline: "Models, agents and copilots wired into real workflows.",
    description:
      "We design and ship AI that earns its place in your stack — retrieval systems, document intelligence, copilots and autonomous agents built on your data, evaluated against your metrics and deployed where your team already works.",
    capabilities: [
      "LLM apps, RAG pipelines & private knowledge bases",
      "Custom agents for sales, support and operations",
      "Model evaluation, guardrails & cost tuning",
      "AI features embedded into existing products",
    ],
    outcome: "Hours back every week and decisions grounded in your own data.",
  },
  {
    title: "Web Development",
    icon: Globe,
    color: "#8B5CF6",
    url: "/services/web-development",
    slug: "web-development",
    tagline: "Fast, sharp sites and apps engineered to convert.",
    description:
      "High-performance websites and web applications built for speed, clarity and growth. Marketing sites, dashboards and complex product front-ends — SEO-ready, accessible, and measured against the metric that matters to you.",
    capabilities: [
      "Conversion-focused marketing websites",
      "Web apps, portals & dashboards",
      "Headless CMS and e-commerce builds",
      "Core Web Vitals, accessibility & SEO hardening",
    ],
    outcome: "Faster pages, better rankings, more leads from the same traffic.",
  },
  {
    title: "Cloud Solutions",
    icon: Cloud,
    color: "#D946EF",
    url: "/services/cloud-solutions",
    slug: "cloud-solutions",
    tagline: "Infrastructure that scales on demand, not on panic.",
    description:
      "Cloud architecture, migration and DevOps that make your systems fast, secure and elastic. We design environments that absorb traffic spikes, recover cleanly and cost sane amounts of money.",
    capabilities: [
      "AWS / GCP architecture, migration & landing zones",
      "Kubernetes, containers & serverless",
      "CI/CD, IaC and release automation",
      "Cost, security and reliability hardening",
    ],
    outcome: "Systems that scale with demand — without burning budget.",
  },
  {
    title: "UI/UX Design",
    icon: Palette,
    color: "#FB923C",
    url: "/services/ui-ux-design",
    slug: "ui-ux-design",
    tagline: "Interfaces people understand on the first try.",
    description:
      "Research-led product design: flows, wireframes, prototypes and design systems that make complex software feel obvious. Beautiful is the baseline — usable, accessible and consistent is the job.",
    capabilities: [
      "Product discovery, flows & information architecture",
      "Wireframes, prototypes & usability testing",
      "Design systems & component libraries",
      "Accessibility (WCAG) and responsive polish",
    ],
    outcome: "Interfaces that cut support tickets and lift activation.",
  },
  {
    title: "Data & Analytics",
    icon: ChartNoAxesCombined,
    color: "#22C55E",
    url: "/services/data-analytics",
    slug: "data-analytics",
    tagline: "One version of the truth, live on every screen.",
    description:
      "Pipelines, warehouses and dashboards that turn scattered data into decisions. We instrument what matters, model it cleanly and put it in front of the people who act on it — in real time.",
    capabilities: [
      "Data pipelines, warehousing & modeling",
      "BI dashboards & self-serve reporting",
      "Event tracking & product analytics",
      "Forecasting and anomaly detection",
    ],
    outcome: "Decisions made in minutes instead of next month's report.",
  },
  {
    title: "Digital Marketing",
    icon: Megaphone,
    color: "#FB7185",
    url: "/services/digital-marketing",
    slug: "digital-marketing",
    tagline: "Demand engineered, not guessed at.",
    description:
      "Performance marketing that ties spend to revenue: search, paid social, content and lifecycle campaigns instrumented end-to-end so you always know which rupee produced which result.",
    capabilities: [
      "SEO, content & technical audits",
      "Paid search and social campaigns",
      "Conversion rate optimization",
      "Marketing analytics & attribution",
    ],
    outcome: "Qualified pipeline you can attribute, not vanity traffic.",
  },
  {
    title: "Cyber Security",
    icon: ShieldCheck,
    color: "#3B82F6",
    url: "/services/cyber-security",
    slug: "cyber-security",
    tagline: "Hardened by design, audited on schedule.",
    description:
      "Practical security for growing companies: threat modelling, penetration testing, secure SDLC and compliance readiness — proportionate to your risk, documented for your auditors.",
    capabilities: [
      "Security reviews, threat modelling & pentests",
      "Secure SDLC, secrets & dependency hygiene",
      "IAM, network and cloud hardening",
      "SOC 2 / ISO 27001 readiness support",
    ],
    outcome: "Fewer openings, faster audits, no headline breaches.",
  },
  {
    title: "Business Automation",
    icon: Workflow,
    color: "#10B981",
    url: "/services/business-automation",
    slug: "business-automation",
    tagline: "The repetitive work, handled while you sleep.",
    description:
      "We map the workflow first, then wire software, scripts and AI directly into it — approvals, orders, inventory, invoicing, reporting — so your team stops copy-pasting between six tabs.",
    capabilities: [
      "Workflow mapping & process redesign",
      "System-to-system integrations & APIs",
      "RPA, scheduled jobs & event-driven flows",
      "Human-in-the-loop approval controls",
    ],
    outcome: "Weeks of manual effort returned to the team every month.",
  },
  {
    title: "Consulting",
    icon: Compass,
    color: "#1E3A8A",
    url: "/services/consulting",
    slug: "consulting",
    tagline: "Architecture, audits and roadmaps that hold up.",
    description:
      "Senior technical leadership on demand: stack audits, architecture reviews, build-vs-buy calls and delivery roadmaps — honest recommendations with a plan your team can actually execute.",
    capabilities: [
      "Technical & stack audits",
      "Solution architecture and design reviews",
      "Build-vs-buy and vendor selection",
      "Delivery roadmaps & team enablement",
    ],
    outcome: "A clear, costed plan — and a team that knows how to run it.",
  },
];

export function solutionBySlug(slug: string): Solution | undefined {
  return SOLUTIONS.find((s) => s.slug === slug);
}
