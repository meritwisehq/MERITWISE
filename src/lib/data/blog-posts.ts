export type BlogDesk =
  | "Careers"
  | "Technology"
  | "Design"
  | "Data"
  | "Certification";

export interface BlogArticleSection {
  heading?: string;
  paragraphs: string[];
  pullQuote?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  standfirst: string;
  desk: BlogDesk;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTimeMinutes: number;
  coverImage?: string;
  coverAlt?: string;
  coverCaption?: string;
  coverMonogram?: string;
  featured?: boolean;
  editorsPick?: boolean;
  mostReadRank?: number;
  takeaways: string[];
  sections: BlogArticleSection[];
}

export const BLOG_DESKS: readonly BlogDesk[] = [
  "Careers",
  "Technology",
  "Design",
  "Data",
  "Certification",
] as const;

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    slug: "proof-over-paper-how-hiring-managers-evaluate-skills",
    title: "Proof Over Paper: How Hiring Managers Actually Evaluate Self-Taught Talent",
    standfirst:
      "Inside the quiet shift from résumé pedigree to verifiable skill assessments, readable project artefacts, and transparent grading standards across Indian product teams.",
    desk: "Careers",
    author: "MERITWISE Editorial",
    authorRole: "Career Research Desk",
    publishedAt: "2027-01-01",
    readTimeMinutes: 7,
    coverImage: "/covers/sql-for-data-analysis.webp",
    coverAlt: "Editorial data analysis desk visual representing structured career evaluation",
    coverCaption: "Structured work samples increasingly outweigh generic course completion badges.",
    featured: true,
    mostReadRank: 1,
    takeaways: [
      "Recruiters spend less time reading course titles and more time scanning verifiable outcomes.",
      "Passing a timed, graded assessment signals retention far better than passive video hours.",
      "A single public verification link reduces friction during background checks and shortlisting.",
    ],
    sections: [
      {
        paragraphs: [
          "For years, online learning suffered from a credibility gap. Millions of learners completed video playlists and collected glossy PDFs that proved little more than browser uptime. Hiring managers noticed quickly, and the value of unverified completion certificates quietly collapsed.",
          "Today, engineering leaders, design directors, and analytics managers ask a simpler question: can this candidate demonstrate the core skill under realistic constraints? That shift has changed both how learners prepare and how credentials need to be structured.",
        ],
      },
      {
        heading: "Why assessment rigor matters more than catalogue size",
        paragraphs: [
          "A certificate carries weight only when an employer understands what it took to earn it. Clear pass thresholds, structured question banks, and transparent retakes turn a credential from a marketing graphic into an academic record.",
          "When every issued credential resolves to a permanent public verification page—complete with issue date, course classification, and credential ID—shortlisting teams can confirm authenticity in seconds without back-and-forth emails.",
        ],
        pullQuote:
          "A credential should behave like a ledger entry: permanent, inspectable, and impossible to inflate.",
      },
      {
        heading: "Pairing structured learning with practical artefacts",
        paragraphs: [
          "The strongest applicants combine two forms of proof: a verifiable baseline (proving breadth and discipline across the curriculum) and a compact artefact (showing personal judgment on an ambiguous problem). Neither replaces the other; together they compress hiring risk.",
          "For learners entering competitive roles across Bengaluru, Hyderabad, Pune, and remote teams, clarity beats volume. Focus on fewer subjects, finish the graded assessment properly, and link directly to verifiable proof in your portfolio and LinkedIn profile.",
        ],
      },
    ],
  },
  {
    slug: "interface-typography-that-reads-like-a-broadsheet",
    title: "Interface Typography That Reads Like a Modern Broadsheet",
    standfirst:
      "How disciplined scale, optical tracking, and hairline rhythm separate calm, authoritative product interfaces from noisy template layouts.",
    desk: "Design",
    author: "Design Studio",
    authorRole: "MERITWISE Editorial",
    publishedAt: "2026-12-28",
    readTimeMinutes: 6,
    coverImage: "/covers/interface-typography.webp",
    coverAlt: "Editorial layout composition exploring typography hierarchy and spacing",
    coverCaption: "High-contrast serif display faces pair best with disciplined sans-serif body grids.",
    editorsPick: true,
    mostReadRank: 2,
    takeaways: [
      "Constrain line lengths to 60–72 characters so long-form reading stays effortless.",
      "Let contrast in size, weight, and spacing carry hierarchy before reaching for extra color.",
      "Pair expressive serif headlines with crisp geometric or humanist sans-serif UI text.",
    ],
    sections: [
      {
        paragraphs: [
          "Great editorial publications have solved digital hierarchy for decades without neon gradients or crowded cards. Open a well-set magazine page and your eye instantly knows where to start, what deserves five seconds, and what invites ten minutes of reading.",
          "Bringing that discipline into software begins with restraint: limit your font pairing to two clear voices, give headlines tighter negative tracking as they grow, and let generous whitespace act as a structural element.",
        ],
      },
      {
        heading: "The 680-pixel rule for reading comfort",
        paragraphs: [
          "Wide screens tempt designers to stretch paragraphs edge to edge. When a line crosses 85 characters, readers lose track of the return sweep and abandon the page. Anchoring body prose around 65–72 characters preserves reading cadence on every display size.",
          "Use thin hairline rules to separate sections instead of enclosing every block in a rounded rectangle. Hairlines create unmistakable structure while keeping the canvas airy.",
        ],
        pullQuote:
          "Typography is not decoration added at the end—it is the primary architecture of attention.",
      },
      {
        heading: "Testing dark and light modes with equal rigor",
        paragraphs: [
          "High-contrast serifs can feel harsh in pure #000000 black or blinding in pure #FFFFFF white. Warm porcelain light surfaces (#F8F8F6) paired with soft obsidian dark canvases (#090909) reduce eye fatigue while keeping metallic accents calm and understated.",
        ],
      },
    ],
  },
  {
    slug: "accessibility-is-craft-not-a-checklist",
    title: "Accessibility Is Craft, Not a Post-Launch Checklist",
    standfirst:
      "Keyboard navigation, focus traps, semantic headings, and readable contrast are the invisible hallmarks of engineering maturity.",
    desk: "Technology",
    author: "Engineering Desk",
    authorRole: "Frontend Architecture",
    publishedAt: "2026-12-22",
    readTimeMinutes: 5,
    coverImage: "/covers/accessible-web-interfaces.webp",
    coverAlt: "Accessible web interface engineering concept",
    coverCaption: "Intentional focus management makes complex web tools effortless for keyboard users.",
    editorsPick: true,
    mostReadRank: 3,
    takeaways: [
      "Every modal dialog must trap Tab focus, handle Escape cleanly, and return focus to its trigger.",
      "Keyboard shortcuts like ⌘K and / dramatically accelerate power users and assistive workflows alike.",
      "Semantic roles (combobox, listbox, option) give screen readers clear state transitions.",
    ],
    sections: [
      {
        paragraphs: [
          "Most teams treat accessibility as an audit ticket filed two days before launch. Yet the very details that make a product accessible—predictable keyboard shortcuts, crisp focus rings, clear contrast ratios—are the same details that make it feel unmistakably fast and well-built for everyone.",
          "Consider a command palette. Visually it is just an input and a list. Under the hood, making it genuinely dependable requires trapping focus, scrolling the active row into view on arrow presses, supporting two-step Escape to clear before closing, and announcing the selected option via aria-activedescendant.",
        ],
      },
      {
        heading: "Respecting pointer, keyboard, and screen-reader users equally",
        paragraphs: [
          "When focus silently slips behind a modal overlay, or disappears off-screen while pressing the down arrow, trust evaporates. Small structural invariants—like ensuring every interactive element is reachable by keyboard and visibly highlighted on focus-visible—raise the entire quality floor of an application.",
        ],
        pullQuote:
          "Software feels expensive when nothing surprises the person driving it with a keyboard.",
      },
    ],
  },
  {
    slug: "sql-habits-that-separate-analysts-from-query-writers",
    title: "Five SQL Habits That Separate Analysts From Query Writers",
    standfirst:
      "Readable CTEs, grain awareness, and defensive null handling turn fragile spreadsheets into trustworthy business intelligence.",
    desk: "Data",
    author: "Curriculum Desk",
    authorRole: "Analytics & SQL",
    publishedAt: "2026-12-18",
    readTimeMinutes: 6,
    coverImage: "/blog/sql-habits.jpg",
    coverAlt: "Minimalist travertine workspace desk with laptop, brushed brass lamp, and charcoal notebook",
    coverCaption: "Disciplined query structure turns raw tables into clear, auditable insight.",
    editorsPick: true,
    mostReadRank: 4,
    takeaways: [
      "Always state the grain of a table before writing your first JOIN.",
      "Prefer named Common Table Expressions over deeply nested subqueries.",
      "Validate row counts before and after every join to catch silent fan-out errors.",
    ],
    sections: [
      {
        paragraphs: [
          "Anyone can memorize SELECT, WHERE, and GROUP BY in a weekend. What separates a dependable analyst from someone copying snippets is discipline around data grain—knowing exactly what a single row represents before combining tables.",
          "A single unexamined many-to-many join can double revenue totals without throwing a syntax error. Experienced analysts check row counts at every transformation boundary and use CTEs to document their reasoning step by step.",
        ],
      },
      {
        heading: "Write queries for the colleague debugging them at midnight",
        paragraphs: [
          "Clear column aliases, consistent capitalization, and explicit null coalescing make complex metrics auditable. When leadership asks why a cohort dipped in October, clean SQL lets you verify the answer in minutes instead of untangling cryptic inline subqueries.",
        ],
      },
    ],
  },
  {
    slug: "inside-qr-verifiable-credentials",
    title: "Inside QR-Verifiable Credentials: Anatomy of a Trustworthy Certificate",
    standfirst:
      "Why ambiguity-free Base32 codes, server-generated PDFs, and permanent verification routes protect both learners and employers.",
    desk: "Certification",
    author: "Assessment Board",
    authorRole: "Academic Integrity",
    publishedAt: "2026-12-12",
    readTimeMinutes: 5,
    coverImage: "/blog/qr-credentials.jpg",
    coverAlt: "Archival warm-ivory paper with embossed antique-gold seal on matte obsidian slate",
    coverCaption: "Every issued certificate pairs archival print quality with instant public verification.",
    mostReadRank: 5,
    takeaways: [
      "Ambiguity-free character sets eliminate confusion between 0/O and 1/I when typing IDs manually.",
      "Server-rendered vector PDFs stay crisp in print and embed live scannable verification QR codes.",
      "Public verification pages should load instantly with no login wall for employers.",
    ],
    sections: [
      {
        paragraphs: [
          "Fraudulent certificates are trivial to produce with any image editor. Changing a name or date on a static screenshot takes thirty seconds. The only real defense is cryptographic or database-backed verification hosted on an authoritative domain.",
          "At MERITWISE, every issued certificate receives a non-sequential credential code drawn from an ambiguity-free Base32 alphabet in the format MW-XXXX-XXXX-XXXX. Each code resolves directly to a public verification record—no login required—so employers can confirm recipient name, course title, and issue date immediately.",
        ],
      },
      {
        heading: "Design for both screen sharing and archival print",
        paragraphs: [
          "Vector A4 landscape PDFs ensure crisp typography at any zoom level, whether attached to a job application email or framed on a wall. Embedding the verification QR code directly on the issued document bridges physical and digital verification in a single scan.",
        ],
        pullQuote:
          "Trust is built when verification takes fewer clicks than suspicion.",
      },
    ],
  },
  {
    slug: "building-a-sustainable-self-paced-study-rhythm",
    title: "Building a Sustainable Self-Paced Study Rhythm",
    standfirst:
      "Short, repeatable daily sessions consistently beat weekend cramming when preparing for practical technical assessments.",
    desk: "Careers",
    author: "MERITWISE Editorial",
    authorRole: "Learner Insights",
    publishedAt: "2026-12-06",
    readTimeMinutes: 4,
    coverImage: "/blog/study-rhythm.jpg",
    coverAlt: "Sunlit oak study desk with ceramic espresso cup, linen hardcover books, and open journal",
    coverCaption: "Calm, repeatable daily sessions outperform weekend cramming over time.",
    takeaways: [
      "Anchor a 35-minute focused session to an existing daily routine rather than waiting for free weekends.",
      "Take brief active-recall notes in your own words at the end of each module.",
      "Review mistakes immediately after practice quizzes before moving forward.",
    ],
    sections: [
      {
        paragraphs: [
          "Self-paced courses fail not because the material is impossible, but because freedom without structure quietly turns into procrastination. Without a live lecture calendar, the hardest skill to build is consistency.",
          "Learners who finish strong treat study time like a calm daily appointment: thirty-five uninterrupted minutes with notifications silenced, a clear stopping point, and a short summary note written before closing the tab.",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getRelatedPosts(currentSlug: string, desk: BlogDesk, limit = 3): BlogPost[] {
  const sameDesk = BLOG_POSTS.filter((p) => p.slug !== currentSlug && p.desk === desk);
  const others = BLOG_POSTS.filter((p) => p.slug !== currentSlug && p.desk !== desk);
  return [...sameDesk, ...others].slice(0, limit);
}

export function formatJournalDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00+05:30`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}
