export interface LegalDocument {
  slug: string;
  title: string;
  category: "Core" | "Privacy & Data" | "Payments & Redressal" | "Academic & IP";
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}

/**
 * 19 plain-English India-specific legal draft documents (§14).
 * Explicitly marked DRAFT — zero fabricated operator identity, GST number,
 * grievance officer name, physical address, or approval date.
 */
export const LEGAL_DOCUMENTS: readonly LegalDocument[] = [
  {
    slug: "terms",
    title: "Terms of Use",
    category: "Core",
    summary: "Rules governing all-inclusive paid course enrollment, included assessments, credential issuance, and acceptable conduct on meritwise.in.",
    sections: [
      { heading: "Scope & Independent Brand", body: "These draft Terms govern your use of MERITWISE (https://meritwise.in). Final legal operator entity name, registered address, and governing jurisdiction confirmation must be populated by the operator and reviewed by qualified Indian legal counsel prior to commercial launch." },
      { heading: "All-Inclusive Paid Enrollment", body: "Published MERITWISE courses require a single INR payment prior to accessing protected educational content, including video lessons, audio briefings, PDF notes, presentation slides, resources, final assessment, reassessment under course policy, and verifiable Certificate of Completion upon passing." },
      { heading: "Account Integrity", body: "Sign-in is provided via Google OAuth through Supabase Auth. You are responsible for maintaining control of your Google account and providing an accurate legal name before requesting credential issuance." },
    ],
  },
  {
    slug: "legal-information",
    title: "Legal Information & Operator Disclosure",
    category: "Core",
    summary: "Mandatory corporate, tax, and contact disclosures placeholder awaiting verified operator approval.",
    sections: [
      { heading: "Operator Identity (Pending Approval)", body: "Legal entity name, registration details (if applicable), registered Indian address, GST registration status (if applicable), and authorized contact channels will be published here following legal review prior to commercial launch." },
      { heading: "No False Affiliation", body: "MERITWISE is an independent online learning platform. It does not claim affiliation with any government body, university, or statutory regulator unless documented in writing." },
    ],
  },
  {
    slug: "disclaimer",
    title: "Educational Disclaimer",
    category: "Core",
    summary: "No guaranteed pass, college credit, accreditation, or employment outcome.",
    sections: [
      { heading: "No Guaranteed Outcomes", body: "Self-paced completion and certification assessments verify observed progress and assessment performance on MERITWISE material only. They do not guarantee job placement, academic credit, government recognition, or examination success outside this platform." },
      { heading: "Third-Party Media Availability", body: "Videos are embedded from YouTube Unlisted and PDFs from Google Drive. MERITWISE does not control external uptime, ads, or regional network filters applied by third-party platforms." },
    ],
  },
  {
    slug: "acceptable-use",
    title: "Acceptable Use Policy",
    category: "Core",
    summary: "Permitted and prohibited uses of learning content, APIs, and verification services.",
    sections: [
      { heading: "Prohibited Conduct", body: "You must not attempt to bypass assessment timers, access private answer keys, scrape personal profiles, manipulate playback progress signals, probe unpublished routes, or forge verification codes." },
      { heading: "Enforcement", body: "Violations may result in invalidated attempts, revoked credentials (preserving audit records), or suspended access with an appeal path via /support." },
    ],
  },
  {
    slug: "code-of-conduct",
    title: "Learner Code of Conduct",
    category: "Core",
    summary: "Expectations for respectful reviews, support tickets, and community participation.",
    sections: [
      { heading: "Respectful Participation", body: "Reviews, public skill passports, and support messages must remain truthful, constructive, and free from harassment, impersonation, hate speech, or spam." },
    ],
  },
  {
    slug: "promotional-terms",
    title: "Promotional, Coupon & Voucher Terms",
    category: "Core",
    summary: "Rules for discounts, college-scoped offers, referral codes, and complimentary vouchers.",
    sections: [
      { heading: "Fair Offer Rules", body: "Every coupon specifies its validity window, course scope, maximum cap, and global/per-learner limit. Offers do not stack accidentally and carry no cash exchange value. No false urgency or deceptive countdown timers are used." },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    category: "Privacy & Data",
    summary: "Plain-English mapping of personal data collected, lawful purposes, vendors, and rights under applicable Indian law including phased DPDP commencement.",
    sections: [
      { heading: "Data Collected", body: "When you sign in via Google OAuth, we store your account identifier, display name, optional certificate name, optional college/city/state, learning progress intervals, assessment attempts, purchase references (no raw card/UPI credentials), and issued credential records." },
      { heading: "Service Providers", body: "Infrastructure relies on Supabase (PostgreSQL, Auth, private Storage), Vercel (hosting), Cloudflare R2 (audio), YouTube (embedded video), Google Drive (PDF previews), Razorpay (payments), and Resend (strictly 2 transactional emails)." },
      { heading: "Your Rights", body: "You may request access, correction, data export, consent withdrawal, or account deletion via /settings or /account-deletion. Optional analytics remain off until consented." },
    ],
  },
  {
    slug: "cookie-policy",
    title: "Cookie & Local Storage Policy",
    category: "Privacy & Data",
    summary: "Essential session storage vs optional preferences with equal accept/reject controls.",
    sections: [
      { heading: "Essential Storage", body: "Authentication cookies (Supabase SSR), theme preference, and a user-scoped IndexedDB retry queue for unsent progress batches operate strictly to deliver requested features." },
      { heading: "No Invasive Recording", body: "MERITWISE never records sessions during payments, assessments, or private form entry." },
    ],
  },
  {
    slug: "childrens-privacy",
    title: "Children's Privacy Notice",
    category: "Privacy & Data",
    summary: "Age eligibility and verifiable parental consent safeguards awaiting operator determination.",
    sections: [
      { heading: "Audience Age Determination", body: "Before enabling data collection from minors under applicable Indian law (including DPDP Act provisions as commenced), the operator must approve the minimum age policy and parental-consent workflow." },
    ],
  },
  {
    slug: "account-deletion",
    title: "Account Deletion Policy",
    category: "Privacy & Data",
    summary: "How to delete your profile, what is erased, and statutory retention exceptions.",
    sections: [
      { heading: "Request & Retention", body: "Requests submitted in Settings are tracked via a durable status record. Personal profile data is removed or anonymized upon completion, while immutable financial ledger records and revoked/issued credential lineage records may be retained strictly to comply with tax, audit, and anti-fraud obligations." },
    ],
  },
  {
    slug: "accessibility",
    title: "Accessibility Statement",
    category: "Privacy & Data",
    summary: "Commitment to WCAG 2.2 AA across desktop, tablet, mobile, keyboard, and reduced-motion preferences.",
    sections: [
      { heading: "Measures Implemented", body: "MERITWISE includes skip links, semantic landmarks, 44px minimum touch targets, visible focus rings, tabular numerals, reduced-motion and reduced-transparency fallbacks, table alternatives for analytics charts, and keyboard navigation for the golden streak calendar." },
      { heading: "Feedback & Accommodations", body: "Report accessibility barriers or request assessment accommodations through /contact or /support." },
    ],
  },
  {
    slug: "payment-policy",
    title: "Payment Policy",
    category: "Payments & Redressal",
    summary: "Transparent INR pricing, Razorpay Checkout security, pending verification, and complimentary vouchers.",
    sections: [
      { heading: "Server-Authoritative Pricing", body: "All fees are computed server-side in integer INR paise from the active course version. Browser callbacks alone never unlock assessment access; captured status is verified server-side against Razorpay signatures and webhooks." },
      { heading: "Two-Email Notice", body: "Successfully captured purchases send exactly one receipt email. Failed or cancelled attempts send no product email." },
    ],
  },
  {
    slug: "refund-policy",
    title: "Refund & Cancellation Policy",
    category: "Payments & Redressal",
    summary: "Eligibility for duplicate captures, verified technical failures, and refund review timelines.",
    sections: [
      { heading: "Duplicate Captures & Failures", body: "If a duplicate capture occurs for the same purchase, it is automatically flagged for refund review without granting duplicate entitlements. Verified platform failures preventing assessment access are eligible for review and refund." },
      { heading: "Statutory Rights", body: "Nothing in this draft policy restricts statutory consumer rights available under Indian consumer protection law. Operator-approved cancellation windows and gateway settlement timelines must be finalized before commercial launch." },
    ],
  },
  {
    slug: "shipping-delivery",
    title: "Shipping & Digital Delivery Policy",
    category: "Payments & Redressal",
    summary: "Digital delivery only — no physical goods or courier shipping.",
    sections: [
      { heading: "Instant Digital Fulfillment", body: "MERITWISE offers digital assessments and downloadable PDF/PNG certificates only. Upon verified payment capture, assessment access unlocks immediately in your account. Upon passing, your Certificate of Completion is generated asynchronously and stored in /certificates." },
    ],
  },
  {
    slug: "grievance",
    title: "Grievance Redressal Policy",
    category: "Payments & Redressal",
    summary: "Structured complaint ticketing with configured 48-hour acknowledgement and one-month redress targets.",
    sections: [
      { heading: "Grievance Officer (Pending Appointment)", body: "The verified name, designation, and official contact details of the designated Grievance Officer will be published here prior to commercial launch in accordance with applicable Indian e-commerce rules." },
      { heading: "Tracking & Timelines", body: "Filing a grievance creates a non-guessable ticket reference tracked in-app, targeting acknowledgement within 48 hours and resolution within one month." },
    ],
  },
  {
    slug: "certification-policy",
    title: "Certification Policy",
    category: "Academic & IP",
    summary: "Issuance, recipient name accuracy, public verification privacy, corrections, and revocations.",
    sections: [
      { heading: "Credential Lifecycle", body: "Learning completion, payment, assessment pass, and credential issuance are distinct permanent events. Certificates carry a non-sequential public verification code and QR code linked strictly to https://meritwise.in/verify/{code}." },
      { heading: "Revocation & Reissues", body: "Name corrections supersede the prior certificate while preserving full audit history. Confirmed fraud or integrity violations may lead to revocation with an appeal channel." },
    ],
  },
  {
    slug: "assessment-policy",
    title: "Assessment Policy",
    category: "Academic & IP",
    summary: "Default 25-question, 30-minute, 70% pass threshold and free retry cooldown rules.",
    sections: [
      { heading: "Standard Format", body: "Default assessments sample 25 approved four-option questions with balanced topic coverage, 30-minute server-enforced timer, no negative marking, and a 70% pass threshold (18/25 passes, 17/25 does not pass). Policy snapshots freeze at order creation." },
    ],
  },
  {
    slug: "academic-integrity",
    title: "Academic Integrity Policy",
    category: "Academic & IP",
    summary: "Fair testing expectations, prohibited cheating behaviours, and appeals.",
    sections: [
      { heading: "Independent Completion", body: "Assessments must be completed independently without sharing exam prompts, extracting answer banks, or automating submissions. Suspected breaches are reviewed fairly with an opportunity to appeal." },
    ],
  },
  {
    slug: "intellectual-property",
    title: "Intellectual Property & Copyright Policy",
    category: "Academic & IP",
    summary: "Protection of MERITWISE brand marks, original course material, and takedown procedure.",
    sections: [
      { heading: "Brand & Content Rights", body: "The MERITWISE name, silhouette mark with detached golden dot, certificate layouts, and original course materials belong to MERITWISE or respective licensors. Submit copyright notices with clear proof via /support (category: copyright)." },
    ],
  },
];

export function getLegalDocBySlug(slug: string): LegalDocument | null {
  return LEGAL_DOCUMENTS.find((d) => d.slug === slug) ?? null;
}
