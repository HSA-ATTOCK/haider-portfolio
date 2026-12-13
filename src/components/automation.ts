import {
  BookOpen,
  Building2,
  CalendarCheck,
  Bell,
  Brain,
  Clock,
  Database,
  Filter,
  Globe,
  Inbox,
  ListPlus,
  Mail,
  MessageCircle,
  PenLine,
  Send,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

const CYAN = "#22e8f5";
const VIOLET = "#8b5cf6";
const MAGENTA = "#ff2fd0";

export type NodeId =
  | "form" | "whatsapp" | "inbox"
  | "collect" | "ai" | "knowledge" | "company" | "score"
  | "book" | "alert" | "write" | "check" | "list" | "wait"
  | "send" | "crm";

export type WorkflowNode = {
  label: string;
  icon: LucideIcon;
  color: string;
  /** Position along the flow, and to the side of it. */
  at: [along: number, side: number];
  big?: boolean;
};

export const nodes: Record<NodeId, WorkflowNode> = {
  form: { label: "Website form", icon: Globe, color: CYAN, at: [-10.5, -3.2] },
  whatsapp: { label: "WhatsApp", icon: MessageCircle, color: CYAN, at: [-10.5, 0] },
  inbox: { label: "Email inbox", icon: Inbox, color: CYAN, at: [-10.5, 3.2] },
  collect: { label: "Clean data", icon: Filter, color: CYAN, at: [-7.4, 0] },
  ai: { label: "AI reads it", icon: Brain, color: VIOLET, at: [-4.2, 0], big: true },
  knowledge: { label: "Knowledge base", icon: BookOpen, color: VIOLET, at: [-4.2, -3.4] },
  company: { label: "Company lookup", icon: Building2, color: VIOLET, at: [-4.2, 3.4] },
  score: { label: "Score and route", icon: ListPlus, color: MAGENTA, at: [-1, 0] },
  book: { label: "Book a call", icon: CalendarCheck, color: MAGENTA, at: [2.2, -3.4] },
  alert: { label: "Alert team", icon: Bell, color: MAGENTA, at: [5.4, -3.4] },
  write: { label: "AI writes reply", icon: PenLine, color: VIOLET, at: [2.2, 0], big: true },
  check: { label: "Quality check", icon: ShieldCheck, color: VIOLET, at: [5.4, 0] },
  list: { label: "Tips list", icon: Mail, color: CYAN, at: [2.2, 3.4] },
  wait: { label: "Wait 3 days", icon: Clock, color: CYAN, at: [5.4, 3.4] },
  send: { label: "Send email", icon: Send, color: CYAN, at: [8.2, 1.7] },
  crm: { label: "Update CRM", icon: Database, color: MAGENTA, at: [10.8, -1.2] },
};

export const links: [NodeId, NodeId][] = [
  ["form", "collect"],
  ["whatsapp", "collect"],
  ["inbox", "collect"],
  ["collect", "ai"],
  ["ai", "knowledge"],
  ["ai", "company"],
  ["ai", "score"],
  ["score", "book"],
  ["score", "write"],
  ["score", "list"],
  ["book", "alert"],
  ["write", "check"],
  ["check", "write"], // retry loop
  ["list", "wait"],
  ["check", "send"],
  ["wait", "send"],
  ["alert", "crm"],
  ["send", "crm"],
];

export type LeadType = "hot" | "warm" | "cold";

export type Lead = {
  name: string;
  message: string;
  color: string;
  steps: { node: NodeId; result: string }[];
};

/** Example runs. Each one takes a different path through the workflow. */
export const leads: Record<LeadType, Lead> = {
  hot: {
    name: "Hot lead",
    message: "Can we talk today? I need this live by Friday.",
    color: "#ff8be6",
    steps: [
      { node: "whatsapp", result: "New WhatsApp message received" },
      { node: "collect", result: "Number checked, duplicates removed" },
      { node: "ai", result: "Understood: urgent, ready to start" },
      { node: "score", result: "Scored 92 out of 100, sent to Hot" },
      { node: "book", result: "Call booked in the next free slot" },
      { node: "alert", result: "Team alerted with a short summary" },
      { node: "crm", result: "CRM updated, run complete" },
    ],
  },
  warm: {
    name: "Warm lead",
    message: "What would a chatbot for my shop cost?",
    color: "#b79bff",
    steps: [
      { node: "form", result: "New website form received" },
      { node: "collect", result: "Name and email tidied up" },
      { node: "ai", result: "Understood: asking about price" },
      { node: "score", result: "Scored 64 out of 100, sent to Warm" },
      { node: "write", result: "Drafted using the knowledge base" },
      { node: "check", result: "Failed: no price range. Sent back" },
      { node: "write", result: "Reply rewritten with a price range" },
      { node: "check", result: "Passed: clear, polite and accurate" },
      { node: "send", result: "Reply emailed" },
      { node: "crm", result: "CRM updated, run complete" },
    ],
  },
  cold: {
    name: "Cold lead",
    message: "Just looking around for now.",
    color: "#7df3fb",
    steps: [
      { node: "inbox", result: "New email received" },
      { node: "collect", result: "Signature and contact details read" },
      { node: "ai", result: "Understood: early research" },
      { node: "score", result: "Scored 21 out of 100, sent to Cold" },
      { node: "list", result: "Added to the tips list" },
      { node: "wait", result: "Waited 3 days (sped up here)" },
      { node: "send", result: "Friendly follow-up emailed" },
      { node: "crm", result: "CRM updated, run complete" },
    ],
  },
};
