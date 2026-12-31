export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://meritwise.in";

export const PRODUCTION_ORIGIN = "https://meritwise.in";

export const OPERATOR_ORIGIN = "https://axiomis.in";

export const BRAND = {
  name: "MERITWISE",
  operator: "AXIOMIS TECHNOLOGIES",
  tagline: "MERITWISE — A Product of AXIOMIS TECHNOLOGIES.",
  description:
    "MERITWISE is a digital learning and professional certification platform owned and operated by AXIOMIS TECHNOLOGIES.",
  footer: "MERITWISE is a product of AXIOMIS TECHNOLOGIES.",
  copyright: "© 2027 AXIOMIS TECHNOLOGIES. All rights reserved.",
  productURL: "https://meritwise.in",
  operatorURL: "https://axiomis.in",
  locale: "en-IN",
  currency: "INR",
  timeZone: "Asia/Kolkata",
  colors: {
    obsidian: "#101011",
    graphite: "#252527",
    porcelain: "#F5F5F7",
    ivory: "#F8F5EF",
    gold: "#BD9953",
    champagne: "#E8D5A3",
    deepGold: "#78591F",
  },
} as const;

export const ALLOWED_MAIL_EVENTS = ["payment_captured", "certificate_issued"] as const;
export type AllowedMailEvent = (typeof ALLOWED_MAIL_EVENTS)[number];

export const DEFAULT_ASSESSMENT_POLICY = {
  questionsPerAttempt: 25,
  recommendedBankSize: 25,
  passPercent: 70,
  durationMinutes: 30,
  cooldownMinutes: 30,
  maxChoices: 4,
  correctChoicesPerQuestion: 1,
  unlimitedAttempts: true,
  negativeMarking: false,
  completionThreshold: 0.9,
} as const;

export const CLASSIFICATION_BANDS = [
  { minPercent: 95, label: "Gold Distinction" },
  { minPercent: 85, label: "Distinction" },
  { minPercent: 75, label: "First Class" },
  { minPercent: 70, label: "Pass" },
] as const;

export type StaffRole =
  | "super_admin"
  | "admin"
  | "course_manager"
  | "editor"
  | "assessment_manager"
  | "credential_manager"
  | "finance"
  | "support"
  | "marketing"
  | "analytics_viewer";

export const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: "Super Admin (Owner)",
  admin: "Administrator",
  course_manager: "Course Manager",
  editor: "Content Editor",
  assessment_manager: "Assessment Manager",
  credential_manager: "Credential Manager",
  finance: "Finance & Ledger",
  support: "Support & Grievance",
  marketing: "Marketing & SEO",
  analytics_viewer: "Read-only Analytics",
};

export type Capability =
  | "catalogue:write"
  | "catalogue:publish"
  | "curriculum:write"
  | "import:run"
  | "people:read"
  | "people:manage"
  | "assessment:write"
  | "assessment:answers_read"
  | "credential:design"
  | "credential:revoke"
  | "finance:read"
  | "finance:refund"
  | "cms:write"
  | "support:manage"
  | "staff:manage"
  | "settings:write"
  | "analytics:read"
  | "automations:manage";

export const ROLE_CAPABILITIES: Record<StaffRole, readonly Capability[]> = {
  super_admin: [
    "catalogue:write",
    "catalogue:publish",
    "curriculum:write",
    "import:run",
    "people:read",
    "people:manage",
    "assessment:write",
    "assessment:answers_read",
    "credential:design",
    "credential:revoke",
    "finance:read",
    "finance:refund",
    "cms:write",
    "support:manage",
    "staff:manage",
    "settings:write",
    "analytics:read",
    "automations:manage",
  ],
  admin: [
    "catalogue:write",
    "catalogue:publish",
    "curriculum:write",
    "import:run",
    "people:read",
    "people:manage",
    "assessment:write",
    "credential:design",
    "credential:revoke",
    "finance:read",
    "cms:write",
    "support:manage",
    "analytics:read",
    "automations:manage",
  ],
  course_manager: ["catalogue:write", "catalogue:publish", "curriculum:write", "import:run", "analytics:read"],
  editor: ["catalogue:write", "curriculum:write", "cms:write"],
  assessment_manager: ["assessment:write", "assessment:answers_read", "import:run", "analytics:read"],
  credential_manager: ["credential:design", "credential:revoke", "people:read", "analytics:read"],
  finance: ["finance:read", "finance:refund", "analytics:read"],
  support: ["people:read", "support:manage"],
  marketing: ["cms:write", "analytics:read"],
  analytics_viewer: ["analytics:read"],
};

export function hasCapability(role: StaffRole | null | undefined, cap: Capability): boolean {
  if (!role) return false;
  return ROLE_CAPABILITIES[role].includes(cap);
}

export const STREAK_COLORS_LIGHT = [
  "#EBEBEB",
  "#F6EBCB",
  "#EBD495",
  "#DDBB65",
  "#C9A227",
  "#987414",
] as const;

export const STREAK_COLORS_DARK = [
  "#252525",
  "#493D22",
  "#786029",
  "#AD8936",
  "#D4AF37",
  "#F5D77B",
] as const;
