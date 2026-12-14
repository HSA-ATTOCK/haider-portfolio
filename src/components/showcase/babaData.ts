import {
  BarChart3,
  Globe,
  Handshake,
  Headset,
  Landmark,
  Megaphone,
  Palette,
  PenLine,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export const agents: { name: string; icon: LucideIcon }[] = [
  { name: "Research Analyst", icon: Search },
  { name: "Website Builder", icon: Globe },
  { name: "Writer", icon: PenLine },
  { name: "Finance Analyst", icon: Landmark },
  { name: "Data Analyst", icon: BarChart3 },
  { name: "Marketing & SEO", icon: Megaphone },
  { name: "QA Reviewer", icon: ShieldCheck },
  { name: "Mobile App Builder", icon: Smartphone },
  { name: "Sales & Outreach", icon: Handshake },
  { name: "UI/UX Designer", icon: Palette },
  { name: "Customer Support", icon: Headset },
  { name: "Legal Drafter", icon: Scale },
  { name: "Social Media", icon: Share2 },
  { name: "HR & Recruiting", icon: UsersRound },
];

type AgentStep = { agent: string; doing: string };

export const jobs: {
  label: string;
  request: string;
  steps: AgentStep[];
  approval: string;
  done: string;
}[] = [
  {
    label: "Build a website",
    request: "Build a website for my café and put it online.",
    steps: [
      { agent: "UI/UX Designer", doing: "plans the layout and colours" },
      { agent: "Writer", doing: "writes the menu and pages" },
      { agent: "Website Builder", doing: "builds the website" },
      { agent: "QA Reviewer", doing: "checks every page" },
    ],
    approval: "The website is ready. Put it live?",
    done: "Approved. The website goes live.",
  },
  {
    label: "Find new leads",
    request: "Find ten companies that need our service and email them.",
    steps: [
      { agent: "Research Analyst", doing: "finds the companies" },
      { agent: "Sales & Outreach", doing: "picks the best leads" },
      { agent: "Writer", doing: "writes a personal email to each one" },
      { agent: "QA Reviewer", doing: "checks every email" },
    ],
    approval: "Ten emails are ready. Send them?",
    done: "Approved. The emails are sent.",
  },
  {
    label: "Make a sales report",
    request: "Turn last week's orders into a report for my team.",
    steps: [
      { agent: "Data Analyst", doing: "reads the order spreadsheet" },
      { agent: "Finance Analyst", doing: "finds the trends" },
      { agent: "Writer", doing: "writes the report" },
      { agent: "QA Reviewer", doing: "checks the numbers" },
    ],
    approval: "The report is ready. Email it to your team?",
    done: "Approved. The report is on its way.",
  },
  {
    label: "Answer customers",
    request: "Reply to this week's customer emails using our returns policy.",
    steps: [
      { agent: "Customer Support", doing: "sorts the inbox" },
      { agent: "Legal Drafter", doing: "checks the returns policy" },
      { agent: "Writer", doing: "drafts each reply" },
      { agent: "QA Reviewer", doing: "checks every reply" },
    ],
    approval: "The replies are ready. Send them?",
    done: "Approved. The replies are sent.",
  },
];

export const tools = [
  "Gmail",
  "Slack",
  "Google Drive",
  "HubSpot",
  "Shopify",
  "Google Calendar",
  "Stripe",
  "Notion",
  "PostgreSQL",
  "Salesforce",
  "QuickBooks",
  "GitHub",
  "Airtable",
  "MySQL",
  "Mailchimp",
  "Zendesk",
  "Xero",
  "Any REST API",
];

export const abilities = [
  {
    title: "Makes finished things",
    text: "Websites with a live preview, iPhone and Android apps, and Word, PDF, PowerPoint and Excel files.",
  },
  {
    title: "Works while you sleep",
    text: "Saved workflows run every day, week or month, or the moment another system calls them.",
  },
  {
    title: "Asks before it acts",
    text: "Emails, calendar events and other sensitive actions wait for a person to approve them.",
  },
  {
    title: "Stays on budget",
    text: "Every task has a spending cap. Baba pauses when it gets there and asks to continue.",
  },
  {
    title: "Keeps data private",
    text: "Each business has its own workspace, with team roles, encrypted keys and two-step sign-in.",
  },
  {
    title: "Shows its work",
    text: "A full history of what each agent did, the tools it used and what it produced.",
  },
];

export const babaSkills = [
  "Multi-agent orchestration",
  "Human-in-the-loop approvals",
  "Semantic vector search",
  "Real-time response streaming",
  "OAuth 2.0 integrations",
  "Row-level security",
  "Role-based access control",
  "Encrypted credential storage",
  "Event-driven webhooks",
  "Infrastructure as code",
  "CI/CD pipelines",
];

export const fitSkills = [
  "Multimodal AI",
  "AI form analysis from video",
  "Long-term AI memory",
  "Offline-first architecture",
  "Background data sync",
  "Service workers",
  "WebAssembly barcode scanning",
  "Web push notifications",
  "Two-factor authentication",
  "Row-level security",
  "API rate limiting",
];
