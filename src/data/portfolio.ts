export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  year: string;
  summary: string;
  problem: string;
  architecture: string;
  highlights: string[];
  metrics: string[];
  stack: string[];
  accentColor: string;
  githubUrl: string;
  liveUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  domain: string;
  duration: string;
  location: string;
  projectTitle?: string;
  badge?: string;
  highlights: string[];
  skills: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  tokenPrefix: string;
  items: {
    name: string;
    color: string;
  }[];
}

export const dharamveerData = {
  workspaceName: "dharamveer-a.fig",
  profile: {
    name: "Dharamveer A",
    handle: "Dharamveer-A",
    role: "Third-Year Computer Science Engineering Student",
    availability: "Open to AI/ML & Software Engineering Internships",
    headline:
      "Building practical AI/ML pipelines, computer vision systems, and backend workflows.",
    summary:
      "Aspiring AI/ML Engineer and third-year B.E. CSE student at KPRIET with hands-on internship experience in NLP, Computer Vision, and Odoo ERP development—backed by 455+ DSA problems solved on LeetCode.",
    location: "Tirupur / Coimbatore, India",
    phone: "+91 80725 54750",
    email: "dharamveer4750@gmail.com",
    college: "KPR Institute of Engineering and Technology, Coimbatore",
    degree: "B.E. Computer Science Engineering",
    rollId: "24CS048",
    languages: ["English", "Hindi", "Tamil"],
    links: {
      github: "https://github.com/Dharamveer-A",
      linkedin: "https://linkedin.com/in/dharamveer-a-985665328",
      leetcode: "https://leetcode.com/u/_dharamveer_a_/",
      devfolio: "https://devfolio.co/@DharamveerA",
      leetcodeRepo: "https://github.com/Dharamveer-A/Leetcode",
    },
  },

  stickyNotes: [
    {
      id: "note-1",
      text: "SnapClass (SmartAttendance): +15% faster real-time OpenCV face detection inference.",
      author: "CV Highlight",
      bg: "rgba(220, 38, 38, 0.08)",
      border: "rgba(239, 68, 68, 0.35)",
      rotate: -2,
    },
    {
      id: "note-2",
      text: "455 LeetCode problems solved with 365 Days + 200 Days (2025 & 2026) streak badges.",
      author: "DSA Streak",
      bg: "rgba(161, 161, 170, 0.08)",
      border: "rgba(161, 161, 170, 0.3)",
      rotate: 1.8,
    },
  ],

  swarmAgents: [
    { id: "ada", name: "Ada", color: "#EF4444", tool: "cross" as const },
    { id: "linus", name: "Linus", color: "#F87171", tool: "ibeam" as const },
    { id: "grace", name: "Grace", color: "#A1A1AA", tool: "pen" as const },
    { id: "alan", name: "Alan", color: "#DC2626", tool: "cross" as const },
    { id: "maya", name: "Maya", color: "#E4E4E7", tool: "arrow" as const },
    { id: "ken", name: "Ken", color: "#FCA5A5", tool: "cross" as const },
    { id: "hedy", name: "Hedy", color: "#71717A", tool: "ibeam" as const },
    { id: "tim", name: "Tim", color: "#B91C1C", tool: "arrow" as const },
  ],

  projects: [
    {
      id: "smart-attendance",
      name: "AI Powered SmartAttendance",
      subtitle: "SnapClass · A-2",
      category: "Computer Vision & Cloud",
      year: "2026",
      summary:
        "Real-time facial recognition attendance system using OpenCV, MediaPipe landmarks, vector embeddings, and Supabase cloud persistence.",
      problem:
        "Manual classroom roll calls waste instructional time and fail to scale cleanly across large cohorts without laggy detection pipelines.",
      architecture:
        "Combines MediaPipe facial landmark alignment with OpenCV preprocessing (+15% inference speed improvement) and face-recognition vector embeddings in Python, served through a Streamlit UI backed by Supabase.",
      highlights: [
        "Implemented real-time face detection with OpenCV, improving inference speed by 15%.",
        "Leveraged vector embeddings for accurate identification and classroom scalability.",
        "Documented system architecture and performance benchmarks in technical deployment reports.",
      ],
      metrics: ["+15% Inference Speed", "Vector Embeddings", "Live Streamlit App"],
      stack: ["Python", "OpenCV", "MediaPipe", "Scikit-learn", "Streamlit", "Supabase"],
      accentColor: "#EF4444",
      githubUrl: "https://github.com/Dharamveer-A/A-2",
      liveUrl: "https://a-2-created-by-dharamveer.streamlit.app",
    },
    {
      id: "telecloud",
      name: "TeleCloud",
      subtitle: "MTProto Encrypted Cloud Drive",
      category: "Full-Stack TypeScript",
      year: "2026",
      summary:
        "Self-hosted personal cloud drive built on Telegram's MTProto API with a Google Drive-style explorer, Forum Topic sync, and AES-256-GCM encryption.",
      problem:
        "Traditional cloud drives impose strict storage limits and recurring monthly fees while scattering file organization across chat threads.",
      architecture:
        "TypeScript monorepo pairing an Express + SQLite backend (with Telegram MTProto session encryption and automated Saved Messages DB backups) with a React/Vite/Tailwind PWA explorer.",
      highlights: [
        "Maps cloud directories directly to Telegram Supergroup Forum Topics automatically.",
        "Supports AES-256-GCM encrypted folders, thumbnail caching, and public link sharing.",
        "Includes HEIC conversion, streaming archive downloads, and Google Drive migration scripts.",
      ],
      metrics: ["AES-256-GCM Folders", "MTProto Sync", "Express + React PWA"],
      stack: ["TypeScript", "React", "Express", "SQLite", "Tailwind CSS", "Telegram MTProto"],
      accentColor: "#A1A1AA",
      githubUrl: "https://github.com/Dharamveer-A/Telecloud",
    },
    {
      id: "skillgap-ai",
      name: "SkillGapAI",
      subtitle: "Resume vs JD NLP Analyzer",
      category: "NLP & Analytics",
      year: "2026",
      summary:
        "Infosys Springboard NLP platform analyzing resumes against job descriptions using spaCy extraction, similarity matching, and GitHub integration.",
      problem:
        "Students and applicants struggle to spot concrete technical and soft skill mismatches across dense multi-format resumes and job postings.",
      architecture:
        "Parses PDF, DOCX, and TXT files via pdfplumber and python-docx, runs spaCy NLP skill extraction alongside GitHub profile enrichment, and renders Plotly heatmaps with exportable PDF/DOCX/CSV reports.",
      highlights: [
        "Built during Infosys Springboard AI / NLP Domain internship.",
        "Extracts technical and soft skills via spaCy with category-wise match rates.",
        "Generates automated upskilling recommendations and visual comparison charts.",
      ],
      metrics: ["PDF / DOCX / TXT", "spaCy NLP", "Exportable Reports"],
      stack: ["Python", "spaCy", "Streamlit", "Plotly", "Pandas", "pdfplumber"],
      accentColor: "#F87171",
      githubUrl: "https://github.com/Dharamveer-A/SkillGapAi",
    },
    {
      id: "uniora",
      name: "Uniora",
      subtitle: "AI Verification & Dashboard",
      category: "FastAPI + GenAI Vision",
      year: "2026",
      summary:
        "Modular FastAPI platform integrating Google GenAI Vision document verification, schemes ingestion pipelines, and Supabase-backed authentication.",
      problem:
        "Document verification and public scheme discovery workflows often rely on slow manual checks across fragmented web portals.",
      architecture:
        "Structured backend in FastAPI & Pydantic with Google GenAI Vision verification services, httpx ingestion workers, and Supabase authentication/database modules.",
      highlights: [
        "Integrates Google GenAI Vision (`google-genai`) for automated document verification.",
        "Implements Supabase authentication, structured dashboard views, and schemes ingestion.",
        "Cleanly modularized across auth, backend, common, dashboard, and features layers.",
      ],
      metrics: ["FastAPI Backend", "GenAI Vision", "Supabase Auth"],
      stack: ["Python", "FastAPI", "Google GenAI", "Supabase", "Pydantic", "JavaScript"],
      accentColor: "#DC2626",
      githubUrl: "https://github.com/Dharamveer-A/Uniora-Project-Code-Confidential",
    },
  ] satisfies ProjectItem[],

  experiences: [
    {
      id: "otibro",
      role: "Odoo Development Intern",
      company: "Otibro Techni Pvt Ltd",
      domain: "Technical Team · ERP & Backend",
      duration: "Dec 2025 – Feb 2026",
      location: "Tiruppur, India",
      badge: "Verified Internship Certificate",
      highlights: [
        "Customized Odoo ERP by managing ORM models, custom fields, and functional wizards.",
        "Designed user interface elements using XML tags and relational database modeling to streamline business workflows.",
        "Completed Technical Team term (29 Dec 2025 – 29 Jan 2026) exceeding delivery expectations.",
      ],
      skills: ["Odoo ERP", "Python ORM", "Wizards", "XML UI", "Database Modeling"],
    },
    {
      id: "infosys",
      role: "AI / NLP Domain Intern",
      company: "Infosys Springboard",
      domain: "Artificial Intelligence / NLP",
      duration: "Dec 2025 – Jan 2026",
      location: "Remote",
      projectTitle: "SkillGapAI — Resume vs Job Description Analyzer",
      highlights: [
        "Built an NLP system for resume and job-description analysis using keyword extraction and similarity matching.",
        "Generated automated skill-gap reports, interactive analytics, and improvement recommendations in Python.",
      ],
      skills: ["Python", "NLP", "spaCy", "Similarity Matching", "Streamlit"],
    },
  ] satisfies ExperienceItem[],

  leetcode: {
    username: "_dharamveer_a_",
    totalSolved: 455,
    acceptedSubmissions: 801,
    ranking: "#265,017",
    breakdown: [
      { label: "Easy", count: 290, color: "#A1A1AA" },
      { label: "Medium", count: 161, color: "#F87171" },
      { label: "Hard", count: 4, color: "#DC2626" },
    ],
    badges: [
      "365 Days Badge",
      "200 Days Badge 2026",
      "200 Days Badge 2025",
      "100 Days Badge 2026",
      "Introduction to Pandas",
    ],
  },

  skillGroups: [
    {
      id: "languages",
      title: "Languages & Databases",
      tokenPrefix: "lang",
      items: [
        { name: "C++", color: "#EF4444" },
        { name: "Python", color: "#A1A1AA" },
        { name: "C", color: "#71717A" },
        { name: "TypeScript", color: "#F87171" },
        { name: "SQL (MySQL / Postgres)", color: "#D4D4D8" },
      ],
    },
    {
      id: "ml",
      title: "AI / ML & Data",
      tokenPrefix: "ml",
      items: [
        { name: "OpenCV & MediaPipe", color: "#DC2626" },
        { name: "Vector Embeddings", color: "#F87171" },
        { name: "Scikit-learn & spaCy", color: "#A1A1AA" },
        { name: "NumPy & Pandas", color: "#71717A" },
        { name: "Matplotlib & Streamlit", color: "#EF4444" },
      ],
    },
    {
      id: "tools",
      title: "Systems & Engineering",
      tokenPrefix: "ops",
      items: [
        { name: "FastAPI & Express", color: "#EF4444" },
        { name: "React & Next.js", color: "#D4D4D8" },
        { name: "Odoo ERP & XML", color: "#F87171" },
        { name: "Git / GitHub & Docker", color: "#A1A1AA" },
        { name: "DSA, OOP & Agile", color: "#DC2626" },
      ],
    },
  ] satisfies SkillGroup[],
};
