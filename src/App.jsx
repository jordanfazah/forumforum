import React, { useEffect, useMemo, useRef, useState } from "react";

const STORE_PREFIX = "axioo_forum_v4_";

const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(STORE_PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Local storage can fail in private windows. The app still works in memory.
    }
  },
};

const CATEGORIES_SEED = [
  {
    id: 1,
    name: "General",
    slug: "general",
    color: "#2563eb",
    description: "Open discussion for forum members and branch teams.",
    readRestricted: false,
    permission: "everyone",
    topicTemplate: "Share context, expected outcome, and any files that help others respond.",
  },
  {
    id: 2,
    name: "Announcements",
    slug: "announcements",
    color: "#059669",
    description: "Official updates, policy notes, and product notices.",
    readRestricted: false,
    permission: "staff",
    topicTemplate: "Use a clear title, effective date, and action required.",
  },
  {
    id: 3,
    name: "Technical Support",
    slug: "technical-support",
    color: "#dc2626",
    description: "Troubleshooting, service flow, warranty cases, and diagnostics.",
    readRestricted: false,
    permission: "members",
    topicTemplate: "Include model, serial pattern, symptoms, steps tried, and photos if possible.",
  },
  {
    id: 4,
    name: "Product Knowledge",
    slug: "product-knowledge",
    color: "#7c3aed",
    description: "Product notes, specs, upgrade guidance, and training material.",
    readRestricted: false,
    permission: "members",
    topicTemplate: "Add product line, revision, source, and compatibility notes.",
  },
  {
    id: 5,
    name: "Drivers and BIOS",
    slug: "drivers-bios",
    color: "#0f766e",
    description: "Driver packages, BIOS versions, firmware updates, and release notes.",
    readRestricted: false,
    permission: "staff",
    topicTemplate: "Include model, OS, version, checksum, and rollback notes.",
  },
  {
    id: 6,
    name: "Lounge",
    slug: "lounge",
    color: "#d97706",
    description: "Casual conversations and community culture.",
    readRestricted: false,
    permission: "members",
    topicTemplate: "",
  },
];

const TOPICS_SEED = [
  {
    id: 1,
    title: "Welcome to the Axioo IT Clinic Forum",
    categoryId: 2,
    author: "admin",
    views: 342,
    replies: 3,
    activity: "2m",
    pinned: true,
    closed: false,
    archived: false,
    tags: ["welcome", "staff"],
    body: "Welcome to the shared workspace for Axioo IT Clinic teams. Use this forum to document fixes, compare service notes, and keep branch knowledge searchable.",
  },
  {
    id: 2,
    title: "WiFi driver update for MyBook Pro 14 on Windows 11",
    categoryId: 5,
    author: "rudi_tech",
    views: 156,
    replies: 2,
    activity: "15m",
    pinned: false,
    closed: false,
    archived: false,
    tags: ["driver", "windows-11"],
    body: "The newest Intel AX201 package is ready for validation on MyBook Pro 14 units. Please record install results and rollback notes here.",
  },
  {
    id: 3,
    title: "Resetting BIOS password on Axioo Pongo G15 units",
    categoryId: 3,
    author: "sari_s",
    views: 891,
    replies: 3,
    activity: "1h",
    pinned: false,
    closed: false,
    archived: false,
    tags: ["bios", "pongo"],
    body: "A branch received a Pongo G15 with an unknown supervisor password. What is the recommended service flow before escalation?",
  },
  {
    id: 4,
    title: "Axioo Pongo G15 Gen 3 complete specification notes",
    categoryId: 4,
    author: "product_team",
    views: 1203,
    replies: 4,
    activity: "2h",
    pinned: false,
    closed: false,
    archived: false,
    tags: ["pongo", "specs"],
    body: "This thread collects current Pongo G15 Gen 3 specification notes, upgrade options, and field FAQs.",
  },
  {
    id: 5,
    title: "New technician introduction from Makassar branch",
    categoryId: 1,
    author: "budi_mks",
    views: 78,
    replies: 1,
    activity: "3h",
    pinned: false,
    closed: false,
    archived: false,
    tags: ["intro"],
    body: "Hello team. I am joining from Makassar branch and will mostly work on notebook repair intake and diagnostics.",
  },
  {
    id: 6,
    title: "ADP warranty claim procedure and required evidence",
    categoryId: 3,
    author: "cs_head",
    views: 567,
    replies: 2,
    activity: "5h",
    pinned: false,
    closed: true,
    archived: false,
    tags: ["warranty"],
    body: "Please use this topic to confirm the current evidence checklist for ADP warranty claims.",
  },
  {
    id: 7,
    title: "Thermal paste recommendations for gaming notebooks",
    categoryId: 6,
    author: "andi_t",
    views: 445,
    replies: 2,
    activity: "8h",
    pinned: false,
    closed: false,
    archived: false,
    tags: ["thermal"],
    body: "Which thermal paste has been reliable for Pongo service units under repeated gaming workloads?",
  },
  {
    id: 8,
    title: "BIOS v2.1.0 stable release notes for Axioo Hype J4",
    categoryId: 5,
    author: "bios_team",
    views: 289,
    replies: 1,
    activity: "1d",
    pinned: false,
    closed: false,
    archived: false,
    tags: ["bios", "hype"],
    body: "BIOS v2.1.0 is now stable for Hype J4 validation units. Add branch feedback and any regressions here.",
  },
];

const USERS_SEED = [
  {
    id: 1,
    username: "admin",
    name: "Administrator",
    email: "admin@axioo.com",
    role: "admin",
    trustLevel: 4,
    status: "active",
    joined: "15 Jan 2024",
    lastSeen: "Just now",
    posts: 45,
    title: "Forum Admin",
    bio: "Maintains forum configuration, member access, and staff workflows.",
    location: "Jakarta",
    website: "https://axioo.co.id",
    permissions: {
      approveUsers: true,
      manageCategories: true,
      manageTopics: true,
      viewStaffLogs: true,
      customizeSite: true,
    },
    preferences: {
      language: "en",
      theme: "system",
      textSize: "normal",
      defaultTopicList: "latest",
      showProfile: true,
      allowDirectMessages: true,
      emailNotifications: true,
      digestEmail: true,
      pushNotifications: false,
      twoFactor: false,
    },
  },
  {
    id: 2,
    username: "senior_tech",
    name: "Senior Technician",
    email: "senior@axioo.com",
    role: "moderator",
    trustLevel: 3,
    status: "active",
    joined: "15 Jan 2024",
    lastSeen: "2h ago",
    posts: 41,
    title: "Service Lead",
    bio: "Ten years of field repair experience, mostly notebook diagnostics.",
    location: "Jakarta",
    website: "",
    permissions: {
      approveUsers: true,
      manageCategories: false,
      manageTopics: true,
      viewStaffLogs: true,
      customizeSite: false,
    },
    preferences: {},
  },
  {
    id: 3,
    username: "rudi_tech",
    name: "Rudi Hartono",
    email: "rudi.h@axioo.com",
    role: "moderator",
    trustLevel: 3,
    status: "active",
    joined: "02 Feb 2024",
    lastSeen: "15m ago",
    posts: 23,
    title: "Driver Specialist",
    bio: "Driver and firmware validation for service branches.",
    location: "Surabaya",
    website: "",
    permissions: {
      approveUsers: false,
      manageCategories: false,
      manageTopics: true,
      viewStaffLogs: true,
      customizeSite: false,
    },
    preferences: {},
  },
  {
    id: 4,
    username: "cs_head",
    name: "Customer Service Lead",
    email: "cs@axioo.com",
    role: "member",
    trustLevel: 2,
    status: "active",
    joined: "15 Jan 2024",
    lastSeen: "5h ago",
    posts: 34,
    title: "Customer Service",
    bio: "Coordinates customer service escalation and warranty notes.",
    location: "Jakarta",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 5,
    username: "tech_guru",
    name: "Tech Guru",
    email: "tech.guru@axioo.com",
    role: "member",
    trustLevel: 2,
    status: "active",
    joined: "18 Mar 2024",
    lastSeen: "1h ago",
    posts: 28,
    title: "Hardware Enthusiast",
    bio: "Enjoys repair documentation and upgrade compatibility testing.",
    location: "Bandung",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 6,
    username: "sari_s",
    name: "Sari Setiawan",
    email: "sari.s@axioo.com",
    role: "member",
    trustLevel: 2,
    status: "active",
    joined: "10 Mar 2024",
    lastSeen: "1h ago",
    posts: 18,
    title: "Branch Technician",
    bio: "Semarang branch technician focused on front-line diagnostics.",
    location: "Semarang",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 7,
    username: "product_team",
    name: "Product Team",
    email: "product@axioo.com",
    role: "member",
    trustLevel: 2,
    status: "active",
    joined: "05 Jan 2024",
    lastSeen: "2h ago",
    posts: 12,
    title: "Product Operations",
    bio: "Publishes product knowledge and field FAQ updates.",
    location: "Jakarta",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 8,
    username: "bios_team",
    name: "BIOS Team",
    email: "bios@axioo.com",
    role: "member",
    trustLevel: 2,
    status: "active",
    joined: "01 Feb 2024",
    lastSeen: "1h ago",
    posts: 15,
    title: "Firmware Team",
    bio: "Firmware validation and BIOS release notes.",
    location: "Jakarta",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 9,
    username: "andi_t",
    name: "Andi Taufik",
    email: "andi.t@axioo.com",
    role: "member",
    trustLevel: 1,
    status: "active",
    joined: "12 May 2024",
    lastSeen: "8h ago",
    posts: 19,
    title: "Gaming Notebook Enthusiast",
    bio: "Testing thermal behavior and repair outcomes.",
    location: "Makassar",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 10,
    username: "budi_mks",
    name: "Budi Santoso",
    email: "budi.mks@axioo.com",
    role: "member",
    trustLevel: 1,
    status: "active",
    joined: "20 Apr 2024",
    lastSeen: "3h ago",
    posts: 6,
    title: "New Technician",
    bio: "New technician from Makassar branch.",
    location: "Makassar",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 11,
    username: "new_user1",
    name: "New User",
    email: "new1@gmail.com",
    role: "member",
    trustLevel: 0,
    status: "pending",
    joined: "29 Jun 2025",
    lastSeen: "Never",
    posts: 0,
    title: "",
    bio: "",
    location: "",
    website: "",
    permissions: {},
    preferences: {},
  },
  {
    id: 12,
    username: "spammer99",
    name: "Spam User",
    email: "spam@random.com",
    role: "member",
    trustLevel: 0,
    status: "suspended",
    joined: "28 Jun 2025",
    lastSeen: "1d ago",
    posts: 3,
    title: "",
    bio: "",
    location: "",
    website: "",
    permissions: {},
    preferences: {},
  },
];

const REPLIES_SEED = {
  1: [
    {
      id: 1,
      author: "rudi_tech",
      body: "Great to have a shared place for branch notes. I will start moving driver validation findings here.",
      created: "5m ago",
      likes: 8,
    },
    {
      id: 2,
      author: "sari_s",
      body: "This will help regional teams a lot. Searchable service history is exactly what we needed.",
      created: "12m ago",
      likes: 5,
    },
    {
      id: 3,
      author: "senior_tech",
      body: "Please keep titles specific and add model names whenever possible. That makes solved topics useful later.",
      created: "20m ago",
      likes: 11,
    },
  ],
  2: [
    {
      id: 1,
      author: "tech_guru",
      body: "Installed on one Windows 11 test unit. WiFi stabilized after reboot and throughput improved.",
      created: "30m ago",
      likes: 6,
    },
    {
      id: 2,
      author: "bios_team",
      body: "Please confirm the chipset before installing. Windows 10 units should stay on the previous package.",
      created: "45m ago",
      likes: 9,
    },
  ],
  3: [
    {
      id: 1,
      author: "senior_tech",
      body: "Start with owner verification and serial validation. If verified, escalate through the service password flow before opening the chassis.",
      created: "1h ago",
      likes: 12,
    },
    {
      id: 2,
      author: "eko_repair",
      body: "When CMOS reset is required, document before and after BIOS settings. Boot order and security state can change.",
      created: "2h ago",
      likes: 7,
    },
    {
      id: 3,
      author: "tech_guru",
      body: "Agree. Also check whether the unit is still covered before any invasive step.",
      created: "3h ago",
      likes: 3,
    },
  ],
};

const LOGS_SEED = [
  {
    id: 1,
    staff: "admin",
    action: "pin_topic",
    target: "Welcome to the Axioo IT Clinic Forum",
    detail: "Pinned topic to the default list.",
    created: "2m ago",
    icon: "ti-pin",
    color: "#d97706",
  },
  {
    id: 2,
    staff: "admin",
    action: "create_category",
    target: "Drivers and BIOS",
    detail: "Created a category for driver and firmware release notes.",
    created: "1h ago",
    icon: "ti-folder",
    color: "#059669",
  },
  {
    id: 3,
    staff: "senior_tech",
    action: "close_topic",
    target: "ADP warranty claim procedure and required evidence",
    detail: "Closed topic after the claim checklist was confirmed.",
    created: "3h ago",
    icon: "ti-lock",
    color: "#7c3aed",
  },
  {
    id: 4,
    staff: "admin",
    action: "trust_level",
    target: "rudi_tech",
    detail: "Updated trust level to Moderator scope.",
    created: "1d ago",
    icon: "ti-shield",
    color: "#2563eb",
  },
  {
    id: 5,
    staff: "admin",
    action: "suspend_user",
    target: "spammer99",
    detail: "Suspended account for spam behavior.",
    created: "2d ago",
    icon: "ti-ban",
    color: "#dc2626",
  },
];

const CHAT_SEED = [
  {
    id: "general",
    name: "General",
    description: "Open team chat",
    unread: 2,
    messages: [
      {
        id: 1,
        author: "rudi_tech",
        body: "Has anyone validated the new MyBook Pro WiFi driver on a fresh Windows 11 install?",
        time: "09:12",
        attachments: [],
      },
      {
        id: 2,
        author: "admin",
        body: "Please add results to the driver topic too. Chat is fast, topics are searchable.",
        time: "09:14",
        attachments: [],
      },
      {
        id: 3,
        author: "sari_s",
        body: "I can test one unit this afternoon and attach the install log here.",
        time: "09:18",
        attachments: [],
      },
    ],
  },
  {
    id: "support",
    name: "Support Desk",
    description: "Escalations and warranty checks",
    unread: 0,
    messages: [
      {
        id: 1,
        author: "cs_head",
        body: "Please review the ADP evidence checklist before the next intake batch.",
        time: "08:42",
        attachments: [],
      },
    ],
  },
  {
    id: "firmware",
    name: "Firmware",
    description: "BIOS and release validation",
    unread: 1,
    messages: [
      {
        id: 1,
        author: "bios_team",
        body: "Hype J4 BIOS v2.1.0 is ready for branch smoke testing.",
        time: "Yesterday",
        attachments: [],
      },
    ],
  },
];

const DRAFTS_SEED = [
  {
    id: 1,
    title: "LCD panel diagnostic checklist",
    categoryId: 3,
    body: "Collect common symptoms, external monitor checks, and cable inspection notes.",
    updated: "1h ago",
  },
];

const ROLE_OPTIONS = [
  ["admin", "Admin"],
  ["moderator", "Moderator"],
  ["member", "Member"],
];

const STATUS_OPTIONS = [
  ["active", "Active"],
  ["pending", "Pending"],
  ["suspended", "Suspended"],
  ["staged", "Staged"],
];

const TRUST_LEVELS = ["New", "Basic", "Member", "Regular", "Leader"];
const AVATAR_COLORS = ["#2563eb", "#dc2626", "#059669", "#d97706", "#7c3aed", "#db2777", "#0f766e"];
const PLATINUM_BRANCHES = [
  ["800", "MAKASSAR"],
  ["801", "MANADO"],
  ["810", "PALEMBANG"],
  ["820", "SAMARINDA"],
  ["821", "BANJARMASIN"],
  ["910", "SURABAYA"],
  ["922", "CAKUNG"],
  ["923", "HARCO"],
  ["930", "BANDUNG KOSAMBI"],
  ["931", "CIREBON"],
  ["950", "SEMARANG"],
  ["960", "YOGYAKARTA"],
  ["970", "DENPASAR"],
  ["990", "MEDAN"],
  ["991", "PEKANBARU"],
];

const DEFAULT_SIGNUP = {
  branchType: "platinum",
  branchCode: "800",
  regionCode: "",
  storeName: "",
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const SITE_SETTINGS_DEFAULT = {
  title: "Axioo Forum",
  site_description: "Internal Technical Sharing",
  contact_email: "admin@axioo.com",
  notification_email: "noreply@axioo-forum.internal",
  logo_url: "",
  logo_small_url: "",
  favicon_url: "",
  login_required: true,
  allow_new_registrations: true,
  must_approve_users: false,
  branch_signup_required: true,
  min_topic_title_length: 15,
  min_post_length: 8,
  max_attachment_size_mb: 25,
  allowed_upload_extensions: "jpg|jpeg|png|webp|gif|mp4|mov|pdf|doc|docx|xls|xlsx|txt|zip",
  allow_uncategorized_topics: false,
  post_menu: "like|reply|copyLink|share|flag|bookmark",
  share_links: "copy|whatsapp|email",
  force_https: true,
  require_2fa_for_staff: false,
  content_security_policy: false,
  rate_limit_new_user_posts: 5,
  default_locale: "id",
  top_menu: "latest|new|top|categories",
  desktop_category_page_style: "categories_and_latest_topics",
  enable_animated_timeline: true,
  enable_rich_menu_animation: true,
  theme_name: "Axioo Internal",
  primary_color: "#d71920",
  accent_color: "#0f766e",
  header_color: "#ffffff",
  custom_css: ".topic-row:hover {\n  background: var(--bg-soft);\n}\n",
  header_html: "",
  email_template_reply: "Halo %{username},\n\n%{from_username} membalas topik %{topic_title}.\n\n%{excerpt}\n\nBuka: %{url}",
};

function nowLabel() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function fileSize(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function branchLabel(user) {
  if (!user?.branchType) return user?.location || "Internal";
  if (user.branchType === "platinum") {
    const branch = PLATINUM_BRANCHES.find(([code]) => code === user.branchCode);
    return `Platinum ${branch ? `${branch[1]} (${branch[0]})` : user.branchCode}`;
  }
  return `Gold ${user.regionCode || "Region"}${user.storeName ? ` - ${user.storeName}` : ""}`;
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isHtmlPost(value = "") {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

function plainTextToHtml(value = "") {
  return escapeHtml(value)
    .split(/\n{2,}/)
    .map((chunk) => `<p>${chunk.replace(/\n/g, "<br />")}</p>`)
    .join("");
}

function sanitizePostHtml(html = "") {
  if (typeof document === "undefined") return html;
  const template = document.createElement("template");
  template.innerHTML = html;
  template.content.querySelectorAll("script, style, iframe, object, embed").forEach((node) => node.remove());
  template.content.querySelectorAll("*").forEach((node) => {
    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith("on") || name === "srcdoc") node.removeAttribute(attr.name);
      if ((name === "href" || name === "src") && value.startsWith("javascript:")) node.removeAttribute(attr.name);
    });
  });
  return template.innerHTML;
}

function htmlToPlainText(value = "") {
  if (!value) return "";
  if (typeof document === "undefined") return value.replace(/<[^>]*>/g, " ");
  const template = document.createElement("template");
  template.innerHTML = value;
  return template.content.textContent || "";
}

function hasComposerContent(html = "") {
  return Boolean(htmlToPlainText(html).trim() || /<(img|video|a)\b/i.test(html));
}

function colorForName(name = "user") {
  const code = name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

function formatViews(value) {
  return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : String(value);
}

function userByName(users, username) {
  return users.find((u) => u.username === username);
}

function categoryById(categories, id) {
  return categories.find((category) => category.id === Number(id));
}

function useClickOutside(ref, onClose, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    const handler = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [enabled, onClose, ref]);
}

function Avatar({ name, size = 32 }) {
  const initials = (name || "NA").slice(0, 2).toUpperCase();
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        minWidth: size,
        background: colorForName(name),
        fontSize: Math.max(10, Math.floor(size * 0.35)),
      }}
    >
      {initials}
    </span>
  );
}

function Button({ children, variant = "default", size = "md", className = "", ...props }) {
  return (
    <button className={`btn btn-${variant} btn-${size} ${className}`} {...props}>
      {children}
    </button>
  );
}

function IconButton({ icon, title, active, className = "", ...props }) {
  return (
    <button className={`icon-btn ${active ? "is-active" : ""} ${className}`} title={title} aria-label={title} {...props}>
      <i className={`ti ${icon}`} />
    </button>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      className={`switch ${checked ? "is-on" : ""}`}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span />
      {label && <strong>{label}</strong>}
    </button>
  );
}

function RoleBadge({ role, trustLevel }) {
  if (role === "admin") return <span className="badge badge-red">Admin</span>;
  if (role === "moderator") return <span className="badge badge-purple">Mod</span>;
  return <span className="badge badge-blue">{TRUST_LEVELS[trustLevel] || "Member"}</span>;
}

function StatusBadge({ status }) {
  const styles = {
    active: "badge-green",
    pending: "badge-amber",
    suspended: "badge-red",
    staged: "badge-slate",
  };
  return <span className={`badge ${styles[status] || "badge-slate"}`}>{status}</span>;
}

function CategoryPill({ category }) {
  if (!category) return null;
  return (
    <span className="category-pill" style={{ color: category.color, background: `${category.color}1a`, borderColor: `${category.color}44` }}>
      <span style={{ background: category.color }} />
      {category.name}
    </span>
  );
}

function EmptyState({ icon = "ti-message-2", title, text }) {
  return (
    <div className="empty-state">
      <i className={`ti ${icon}`} />
      <strong>{title}</strong>
      {text && <p>{text}</p>}
    </div>
  );
}

function Modal({ title, onClose, children, width = 520 }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-panel" style={{ width }}>
        <div className="modal-head">
          <h2>{title}</h2>
          <IconButton icon="ti-x" title="Close" onClick={onClose} />
        </div>
        {children}
      </section>
    </div>
  );
}

function AuthPanel({ mode, setMode, onLogin, onSignup, compact = false }) {
  const [loginForm, setLoginForm] = useState({ identifier: "admin", password: "" });
  const [signupForm, setSignupForm] = useState(DEFAULT_SIGNUP);
  const [error, setError] = useState("");
  const setLogin = (key, value) => setLoginForm((prev) => ({ ...prev, [key]: value }));
  const setSignup = (key, value) => setSignupForm((prev) => ({ ...prev, [key]: value }));
  const selectedBranch = PLATINUM_BRANCHES.find(([code]) => code === signupForm.branchCode);

  const switchMode = (nextMode) => {
    setError("");
    setMode(nextMode);
  };

  const submitLogin = (event) => {
    event.preventDefault();
    const result = onLogin(loginForm.identifier.trim(), loginForm.password);
    if (result?.ok === false) setError(result.error);
  };

  const submitSignup = (event) => {
    event.preventDefault();
    const result = onSignup(signupForm);
    if (result?.ok === false) setError(result.error);
  };

  return (
    <section className={`auth-panel ${compact ? "auth-panel-compact" : ""}`}>
      <div className="auth-tabs" role="tablist" aria-label="Authentication">
        <button type="button" className={mode === "login" ? "is-active" : ""} onClick={() => switchMode("login")}>
          <i className="ti ti-login-2" /> Login
        </button>
        <button type="button" className={mode === "signup" ? "is-active" : ""} onClick={() => switchMode("signup")}>
          <i className="ti ti-user-plus" /> Signup
        </button>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          <i className="ti ti-alert-circle" /> {error}
        </div>
      )}

      {mode === "login" ? (
        <form className="stack" onSubmit={submitLogin}>
          <Field label="Email atau username">
            <input value={loginForm.identifier} onChange={(event) => setLogin("identifier", event.target.value)} autoComplete="username" />
          </Field>
          <Field label="Password" hint="Akun seed seperti admin tetap bisa masuk untuk demo internal.">
            <input value={loginForm.password} type="password" onChange={(event) => setLogin("password", event.target.value)} autoComplete="current-password" />
          </Field>
          <Button type="submit" variant="primary">
            <i className="ti ti-login" /> Masuk Forum
          </Button>
          <button type="button" className="link-btn centered" onClick={() => switchMode("signup")}>
            Belum punya akun cabang? Signup
          </button>
        </form>
      ) : (
        <form className="stack" onSubmit={submitSignup}>
          <div className="branch-toggle" role="radiogroup" aria-label="Branch type">
            <button
              type="button"
              className={signupForm.branchType === "platinum" ? "is-active" : ""}
              onClick={() => setSignup("branchType", "platinum")}
            >
              <i className="ti ti-crown" /> Platinum
            </button>
            <button type="button" className={signupForm.branchType === "gold" ? "is-active" : ""} onClick={() => setSignup("branchType", "gold")}>
              <i className="ti ti-award" /> Gold
            </button>
          </div>

          {signupForm.branchType === "platinum" ? (
            <Field label="Kode cabang Platinum" hint={selectedBranch ? `Cabang: ${selectedBranch[1]}` : "Pilih kode cabang resmi."}>
              <select value={signupForm.branchCode} onChange={(event) => setSignup("branchCode", event.target.value)}>
                {PLATINUM_BRANCHES.map(([code, name]) => (
                  <option key={code} value={code}>
                    {name} ({code})
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <div className="auth-two-col">
              <Field label="Kode wilayah Gold">
                <input value={signupForm.regionCode} onChange={(event) => setSignup("regionCode", event.target.value.toUpperCase())} placeholder="Contoh: JKT-BARAT" />
              </Field>
              <Field label="Nama toko">
                <input value={signupForm.storeName} onChange={(event) => setSignup("storeName", event.target.value)} placeholder="Isi manual" />
              </Field>
            </div>
          )}

          <Field label="Nama lengkap">
            <input value={signupForm.name} onChange={(event) => setSignup("name", event.target.value)} autoComplete="name" />
          </Field>
          <div className="auth-two-col">
            <Field label="Email">
              <input type="email" value={signupForm.email} onChange={(event) => setSignup("email", event.target.value)} autoComplete="email" />
            </Field>
            <Field label="Nomor telepon / WhatsApp">
              <input value={signupForm.phone} onChange={(event) => setSignup("phone", event.target.value)} inputMode="tel" autoComplete="tel" />
            </Field>
          </div>
          <div className="auth-two-col">
            <Field label="Password">
              <input type="password" value={signupForm.password} onChange={(event) => setSignup("password", event.target.value)} autoComplete="new-password" />
            </Field>
            <Field label="Konfirmasi password">
              <input type="password" value={signupForm.confirmPassword} onChange={(event) => setSignup("confirmPassword", event.target.value)} autoComplete="new-password" />
            </Field>
          </div>
          <Button type="submit" variant="primary">
            <i className="ti ti-user-plus" /> Daftar & Masuk
          </Button>
          <button type="button" className="link-btn centered" onClick={() => switchMode("login")}>
            Sudah terdaftar? Login
          </button>
        </form>
      )}
    </section>
  );
}

function AuthGate({ onLogin, onSignup }) {
  const [mode, setMode] = useState("login");

  return (
    <main className="auth-shell">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="brand-mark">
            <i className="ti ti-device-laptop" />
          </span>
          <div>
            <strong>Axioo Forum</strong>
            <small>Internal Technical Sharing</small>
          </div>
        </div>
        <h1>Welcome to Axioo Forum Internal - Technical Sharing</h1>
        <p>Ruang diskusi tertutup untuk Axioo Care Platinum dan Axioo Care Gold. Login diperlukan sebelum melihat topic, chat, arsip teknis, dan knowledge base internal.</p>
        <div className="auth-signal" aria-hidden="true">
          <span className="signal-line signal-line-a" />
          <span className="signal-line signal-line-b" />
          <span className="signal-node signal-node-a">800</span>
          <span className="signal-node signal-node-b">910</span>
          <span className="signal-node signal-node-c">GOLD</span>
          <span className="signal-scan" />
        </div>
      </section>
      <AuthPanel mode={mode} setMode={setMode} onLogin={onLogin} onSignup={onSignup} />
    </main>
  );
}

function LoginModal({ onClose, onLogin, onSignup }) {
  const [mode, setMode] = useState("login");
  return (
    <Modal title={mode === "login" ? "Login" : "Signup"} onClose={onClose} width={560}>
      <AuthPanel mode={mode} setMode={setMode} onLogin={onLogin} onSignup={onSignup} compact />
    </Modal>
  );
}

function SignupModal({ onClose, onSignup, onLogin }) {
  const [mode, setMode] = useState("signup");
  return (
    <Modal title={mode === "signup" ? "Signup" : "Login"} onClose={onClose} width={680}>
      <AuthPanel mode={mode} setMode={setMode} onLogin={onLogin} onSignup={onSignup} compact />
    </Modal>
  );
}

function QuickCategoryModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: "",
    color: "#d71920",
    description: "",
    permission: "members",
    topicTemplate: "",
  });
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const canCreate = form.name.trim() && form.description.trim();

  return (
    <Modal title="Tambah Kategori" onClose={onClose} width={560}>
      <div className="stack">
        <Field label="Nama kategori">
          <input value={form.name} onChange={(event) => set("name", event.target.value)} placeholder="Contoh: Repair Case Sharing" />
        </Field>
        <div className="auth-two-col">
          <Field label="Warna">
            <input type="color" value={form.color} onChange={(event) => set("color", event.target.value)} />
          </Field>
          <Field label="Permission">
            <select value={form.permission} onChange={(event) => set("permission", event.target.value)}>
              <option value="members">Members only</option>
              <option value="staff">Staff can create topics</option>
              <option value="everyone">Everyone registered</option>
              <option value="private">Private staff category</option>
            </select>
          </Field>
        </div>
        <Field label="Deskripsi">
          <textarea value={form.description} onChange={(event) => set("description", event.target.value)} rows={3} />
        </Field>
        <Field label="Template topic">
          <textarea value={form.topicTemplate} onChange={(event) => set("topicTemplate", event.target.value)} rows={3} />
        </Field>
        <div className="modal-actions">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!canCreate} onClick={() => onCreate(form)}>
            <i className="ti ti-folder-plus" /> Tambah Kategori
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function Header({
  loggedIn,
  currentUser,
  currentUserObj,
  siteSettings,
  query,
  setQuery,
  nav,
  onNewTopic,
  onLogin,
  onSignup,
  onLogout,
  onAdmin,
  onChat,
  chatOpen,
}) {
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const menuRef = useRef(null);
  useClickOutside(menuRef, () => setShowProfile(false), showProfile);

  const submitSearch = (event) => {
    if (event.key === "Enter" && query.trim()) nav("search", query.trim());
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="brand" onClick={() => nav("home")}>
          <span className="brand-mark">
            {siteSettings.logo_small_url || siteSettings.logo_url ? (
              <img src={siteSettings.logo_small_url || siteSettings.logo_url} alt={`${siteSettings.title} logo`} />
            ) : (
              <i className="ti ti-device-laptop" />
            )}
          </span>
          <span>
            <strong>{siteSettings.title}</strong>
            <small>{siteSettings.site_description}</small>
          </span>
        </button>

        <div className="header-spacer" />

        {showSearch ? (
          <input
            className="header-search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={submitSearch}
            onBlur={() => !query && setShowSearch(false)}
            placeholder="Search topics..."
          />
        ) : (
          <IconButton icon="ti-search" title="Search" onClick={() => setShowSearch(true)} />
        )}

        {loggedIn ? (
          <>
            <Button variant="primary" className="new-topic-btn" onClick={onNewTopic}>
              <i className="ti ti-plus" /> New Topic
            </Button>
            <IconButton icon="ti-message-circle" title="Open chat" active={chatOpen} onClick={onChat} />
            <div className="profile-anchor" ref={menuRef}>
              <button className="avatar-button" onClick={() => setShowProfile((value) => !value)} aria-label="Open profile menu">
                <Avatar name={currentUser} size={34} />
              </button>
              {showProfile && (
                <ProfileMenu
                  user={currentUserObj}
                  onClose={() => setShowProfile(false)}
                  nav={nav}
                  onAdmin={onAdmin}
                  onLogout={onLogout}
                />
              )}
            </div>
          </>
        ) : (
          <div className="header-auth">
            <Button onClick={onLogin}>Sign In</Button>
            <Button variant="primary" onClick={onSignup}>
              Sign Up
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}

function ProfileMenu({ user, nav, onAdmin, onLogout, onClose }) {
  const item = (icon, label, action, meta) => (
    <button
      className="profile-menu-item"
      onClick={() => {
        action();
        onClose();
      }}
    >
      <i className={`ti ${icon}`} />
      <span>{label}</span>
      {meta && <small>{meta}</small>}
    </button>
  );

  return (
    <div className="profile-menu">
      <div className="profile-menu-head">
        <Avatar name={user?.username || "user"} size={42} />
        <div>
          <strong>{user?.name || "Forum Member"}</strong>
          <span>
            @{user?.username || "member"} - {branchLabel(user)}
          </span>
        </div>
      </div>
      {item("ti-user-cog", "Profile Preferences", () => nav("profileSettings"), "Account, profile, security")}
      {item("ti-bell", "Notifications", () => nav("notifications"), "3 unread")}
      {item("ti-file-pencil", "Drafts", () => nav("drafts"))}
      {item("ti-bookmark", "Bookmarks", () => nav("bookmarks"))}
      <div className="menu-divider" />
      {item("ti-user", "Public Profile", () => nav("profile", user?.username))}
      {user?.role === "admin" && item("ti-settings", "Admin Settings", onAdmin)}
      {item("ti-logout", "Sign Out", onLogout)}
    </div>
  );
}

function ForumSidebar({ categories, selectedCategory, setSelectedCategory, activeTab, setActiveTab, loggedIn, onLogin, onAddCategory }) {
  const tabs = [
    ["latest", "ti-clock", "Latest"],
    ["new", "ti-sparkles", "New"],
    ["top", "ti-chart-bar", "Top"],
    ["categories", "ti-layout-grid", "Categories"],
  ];

  return (
    <aside className="forum-sidebar">
      <nav className="side-nav">
        {tabs.map(([key, icon, label]) => (
          <button key={key} className={activeTab === key ? "is-active" : ""} onClick={() => setActiveTab(key)}>
            <i className={`ti ${icon}`} />
            {label}
          </button>
        ))}
      </nav>

      <section className="sidebar-section">
        <div className="sidebar-section-head">
          <h3>Categories</h3>
          <IconButton icon="ti-folder-plus" title="Tambah kategori" onClick={onAddCategory} />
        </div>
        {categories.map((category) => (
          <button
            key={category.id}
            className={`category-filter ${selectedCategory === category.id ? "is-active" : ""}`}
            onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
            style={{ "--cat": category.color }}
          >
            <span />
            <strong>{category.name}</strong>
          </button>
        ))}
      </section>

      <section className="sidebar-stats">
        {[
          ["Topics", 128],
          ["Posts", 487],
          ["Users", 47],
          ["Online", 12],
        ].map(([label, value]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      {!loggedIn && (
        <section className="signin-card">
          <p>Sign in to reply, bookmark, and join private chats.</p>
          <Button variant="primary" size="sm" onClick={onLogin}>
            Sign In
          </Button>
        </section>
      )}
    </aside>
  );
}

function ForumHome({ topics, categories, users, activeTab, setActiveTab, selectedCategory, setSelectedCategory, nav, bookmarks, toggleBookmark }) {
  const filtered = useMemo(() => {
    let list = topics.filter((topic) => !topic.archived && (!selectedCategory || topic.categoryId === selectedCategory));
    if (activeTab === "new") list = [...list].sort((a, b) => b.id - a.id);
    if (activeTab === "top") list = [...list].sort((a, b) => b.views - a.views);
    if (activeTab === "latest") list = [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id);
    return list;
  }, [activeTab, selectedCategory, topics]);

  if (activeTab === "categories") {
    return <CategoryGrid categories={categories} topics={topics} nav={nav} />;
  }

  return (
    <div className="main-stack">
      <div className="topic-tabs">
        {[
          ["latest", "Latest"],
          ["new", "New"],
          ["top", "Top"],
        ].map(([key, label]) => (
          <button key={key} className={activeTab === key ? "is-active" : ""} onClick={() => setActiveTab(key)}>
            {label}
          </button>
        ))}
        {selectedCategory && (
          <button className="clear-filter" onClick={() => setSelectedCategory(null)}>
            Clear category
          </button>
        )}
      </div>

      <section className="topic-list panel">
        <div className="topic-list-head">
          <span>Topic</span>
          <span>Replies</span>
          <span>Views</span>
          <span>Activity</span>
        </div>
        {filtered.length ? (
          filtered.map((topic) => (
            <TopicRow
              key={topic.id}
              topic={topic}
              category={categoryById(categories, topic.categoryId)}
              author={userByName(users, topic.author)}
              bookmarked={bookmarks.includes(topic.id)}
              toggleBookmark={toggleBookmark}
              nav={nav}
            />
          ))
        ) : (
          <EmptyState title="No topics found" text="Try another category or create the first topic." />
        )}
      </section>
    </div>
  );
}

function TopicRow({ topic, category, author, bookmarked, toggleBookmark, nav }) {
  return (
    <article className="topic-row" onClick={() => nav("topic", topic.id)}>
      <div className="topic-title-cell">
        <div className="topic-title-line">
          {topic.pinned && <i className="ti ti-pin pinned" />}
          {topic.closed && <i className="ti ti-lock closed" />}
          <strong>{topic.title}</strong>
        </div>
        <div className="topic-meta">
          <CategoryPill category={category} />
          <span>by {author?.username || topic.author}</span>
          {topic.tags?.slice(0, 2).map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="topic-author-stack">
        <Avatar name={topic.author} size={24} />
        <span>{topic.replies}</span>
      </div>
      <div>{formatViews(topic.views)}</div>
      <div className="topic-actions">
        <span>{topic.activity}</span>
        <IconButton
          icon={bookmarked ? "ti-bookmark-filled" : "ti-bookmark"}
          title={bookmarked ? "Remove bookmark" : "Bookmark"}
          active={bookmarked}
          onClick={(event) => {
            event.stopPropagation();
            toggleBookmark(topic.id);
          }}
        />
      </div>
    </article>
  );
}

function CategoryGrid({ categories, topics, nav }) {
  return (
    <div className="category-grid">
      {categories.map((category) => {
        const categoryTopics = topics.filter((topic) => topic.categoryId === category.id && !topic.archived);
        return (
          <button key={category.id} className="category-card" onClick={() => nav("home", { categoryId: category.id })} style={{ "--cat": category.color }}>
            <span className="category-stripe" />
            <div>
              <strong>{category.name}</strong>
              <p>{category.description}</p>
              <small>
                {categoryTopics.length} topics · {category.permission}
              </small>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function PostContent({ body }) {
  const html = isHtmlPost(body) ? sanitizePostHtml(body) : plainTextToHtml(body);
  return <div className="rendered-post" dangerouslySetInnerHTML={{ __html: html }} />;
}

function TopicTimeline({ posts, activeIndex, onJump, topic }) {
  const progress = posts.length > 1 ? (activeIndex / (posts.length - 1)) * 100 : 100;

  return (
    <aside className="topic-timeline" aria-label="Topic timeline">
      <div className="timeline-card panel">
        <div className="timeline-count">
          <strong>{activeIndex + 1}</strong>
          <span>of {posts.length}</span>
        </div>
        <div className="timeline-rail">
          <span className="timeline-progress" style={{ height: `${progress}%` }} />
          {posts.map((post, index) => (
            <button
              key={`${post.id}-${index}`}
              type="button"
              className={index === activeIndex ? "is-active" : ""}
              style={{ top: posts.length > 1 ? `${(index / (posts.length - 1)) * 100}%` : "0%" }}
              onClick={() => onJump(index)}
              title={index === 0 ? "Original post" : `Reply ${index}`}
            >
              <span />
            </button>
          ))}
        </div>
        <div className="timeline-meta">
          <span>OP: {topic.author}</span>
          <span>{topic.replies} replies</span>
        </div>
      </div>
    </aside>
  );
}

function TopicDetail({ topicId, topics, setTopics, categories, users, replies, setReplies, currentUser, loggedIn, nav, bookmarks, toggleBookmark, onLogin }) {
  const topic = topics.find((item) => item.id === Number(topicId));
  const [reply, setReply] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [likedPosts, setLikedPosts] = useState({});
  const [flaggedPosts, setFlaggedPosts] = useState({});
  const [shareNotice, setShareNotice] = useState("");
  const [activePostIndex, setActivePostIndex] = useState(0);
  const fileRef = useRef(null);
  const postRefs = useRef([]);

  if (!topic) return <EmptyState icon="ti-file-unknown" title="Topic not found" text="The topic may have been archived or removed." />;

  const category = categoryById(categories, topic.categoryId);
  const posts = [
    {
      id: 0,
      author: topic.author,
      body: topic.body,
      created: topic.activity,
      likes: Math.max(2, Math.floor(topic.views / 120)),
      attachments: topic.attachments || [],
    },
    ...(replies[topic.id] || []),
  ];

  useEffect(() => {
    const nodes = postRefs.current.filter(Boolean);
    if (!nodes.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.dataset.index) setActivePostIndex(Number(visible.target.dataset.index));
      },
      { rootMargin: "-120px 0px -45% 0px", threshold: [0.2, 0.45, 0.75] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [posts.length, topic.id]);

  const postKey = (post) => `${topic.id}-${post.id}`;
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const input = document.createElement("input");
      input.value = text;
      document.body.appendChild(input);
      input.select();
      const ok = document.execCommand("copy");
      input.remove();
      return ok;
    }
  };

  const shareUrl = (post) => `${window.location.origin}${window.location.pathname}#topic-${topic.id}-post-${post.id}`;
  const sharePost = async (post) => {
    const url = shareUrl(post);
    if (navigator.share) {
      try {
        await navigator.share({ title: topic.title, text: post.body ? htmlToPlainText(post.body).slice(0, 140) : topic.title, url });
        setShareNotice("Share sheet dibuka.");
      } catch {
        // User canceled the share sheet.
      }
    } else {
      const ok = await copyText(url);
      setShareNotice(ok ? "Link post disalin." : "Link siap dibagikan.");
    }
    setTimeout(() => setShareNotice(""), 1800);
  };

  const shareTopic = async () => {
    const url = `${window.location.origin}${window.location.pathname}#topic-${topic.id}`;
    const ok = await copyText(url);
    setShareNotice(ok ? "Link topic disalin." : "Link topic siap dibagikan.");
    setTimeout(() => setShareNotice(""), 1800);
  };

  const jumpToPost = (index) => {
    postRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActivePostIndex(index);
  };

  const handleFiles = (files) => {
    Array.from(files || []).forEach((file) => {
      const attachment = {
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        preview: "",
      };
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (event) => setAttachments((prev) => [...prev, { ...attachment, preview: event.target.result }]);
        reader.readAsDataURL(file);
      } else {
        setAttachments((prev) => [...prev, attachment]);
      }
    });
  };

  const submitReply = () => {
    if (!reply.trim() && !attachments.length) return;
    const newReply = {
      id: Date.now(),
      author: currentUser,
      body: reply.trim() || "Shared an attachment.",
      created: "Just now",
      likes: 0,
      attachments,
    };
    setReplies((prev) => ({ ...prev, [topic.id]: [...(prev[topic.id] || []), newReply] }));
    setTopics((prev) => prev.map((item) => (item.id === topic.id ? { ...item, replies: item.replies + 1, activity: "Just now" } : item)));
    setReply("");
    setAttachments([]);
  };

  return (
    <div className="topic-detail">
      <div className="breadcrumb">
        <button onClick={() => nav("home")}>Forum</button>
        <i className="ti ti-chevron-right" />
        <button onClick={() => nav("home", { categoryId: category?.id })}>{category?.name}</button>
      </div>

      <section className="topic-head panel">
        <div>
          <h1>
            {topic.pinned && <i className="ti ti-pin pinned" />}
            {topic.title}
          </h1>
          <div className="topic-meta">
            <CategoryPill category={category} />
            <span>{topic.replies} replies</span>
            <span>{formatViews(topic.views)} views</span>
            <span>{posts.length} participants</span>
          </div>
        </div>
        <div className="topic-head-actions">
          <IconButton
            icon={bookmarks.includes(topic.id) ? "ti-bookmark-filled" : "ti-bookmark"}
            title="Bookmark topic"
            active={bookmarks.includes(topic.id)}
            onClick={() => toggleBookmark(topic.id)}
          />
          <IconButton icon="ti-bell" title="Notification level" />
          <IconButton icon="ti-share" title="Share topic" onClick={shareTopic} />
        </div>
      </section>

      {shareNotice && <div className="share-toast panel">{shareNotice}</div>}

      <div className="topic-body-grid">
        <section className="post-stream">
          {posts.map((post, index) => {
            const key = postKey(post);
            const liked = !!likedPosts[key];
            const flagged = !!flaggedPosts[key];
            return (
              <article
                className={`post panel ${activePostIndex === index ? "is-reading" : ""}`}
                key={`${post.id}-${index}`}
                id={`topic-${topic.id}-post-${post.id}`}
                data-index={index}
                ref={(node) => {
                  postRefs.current[index] = node;
                }}
              >
                <div className="post-avatar">
                  <Avatar name={post.author} size={42} />
                </div>
                <div className="post-body">
                  <div className="post-meta-line">
                    <button onClick={() => nav("profile", post.author)}>{post.author}</button>
                    <RoleBadge role={userByName(users, post.author)?.role} trustLevel={userByName(users, post.author)?.trustLevel} />
                    {index === 0 && <span className="badge badge-blue">OP</span>}
                    <span>{post.created}</span>
                    {flagged && <span className="badge badge-amber">Flagged</span>}
                  </div>
                  <PostContent body={post.body} />
                  {!!post.attachments?.length && <AttachmentList attachments={post.attachments} />}
                  <div className="post-actions">
                    <button
                      className={liked ? "is-active" : ""}
                      onClick={() => setLikedPosts((prev) => ({ ...prev, [key]: !prev[key] }))}
                    >
                      <i className={`ti ${liked ? "ti-heart-filled" : "ti-heart"}`} /> {(post.likes || 0) + (liked ? 1 : 0)}
                    </button>
                    <button onClick={() => setReply((value) => `${value ? `${value}\n\n` : ""}@${post.author} `)}>
                      <i className="ti ti-arrow-back-up" /> Reply
                    </button>
                    <button onClick={() => sharePost(post)}>
                      <i className="ti ti-link" /> Share
                    </button>
                    <button className={flagged ? "is-active" : ""} onClick={() => setFlaggedPosts((prev) => ({ ...prev, [key]: !prev[key] }))}>
                      <i className="ti ti-flag" /> Flag
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
        <TopicTimeline posts={posts} activeIndex={activePostIndex} onJump={jumpToPost} topic={topic} />
      </div>

      {topic.closed ? (
        <div className="panel closed-topic">
          <i className="ti ti-lock" />
          This topic is closed. New replies cannot be added.
        </div>
      ) : loggedIn ? (
        <section className="reply-box panel">
          <div className="reply-top">
            <Avatar name={currentUser} size={36} />
            <textarea value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write a reply..." rows={4} />
          </div>
          {!!attachments.length && <AttachmentList attachments={attachments} removable onRemove={(id) => setAttachments((prev) => prev.filter((item) => item.id !== id))} />}
          <div className="reply-actions">
            <input ref={fileRef} hidden type="file" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip" onChange={(event) => handleFiles(event.target.files)} />
            <IconButton icon="ti-plus" title="Add image or document" onClick={() => fileRef.current?.click()} />
            <span>Images and documents are supported.</span>
            <Button variant="primary" onClick={submitReply}>
              <i className="ti ti-send" /> Reply
            </Button>
          </div>
        </section>
      ) : (
        <section className="panel signin-prompt">
          <p>Sign in to join this discussion.</p>
          <Button variant="primary" onClick={onLogin}>
            Sign In
          </Button>
        </section>
      )}
    </div>
  );
}

function AttachmentList({ attachments, removable, onRemove }) {
  return (
    <div className="attachment-list">
      {attachments.map((attachment) => (
        <div className="attachment-chip" key={attachment.id || attachment.name}>
          {attachment.preview && attachment.type?.startsWith("image/") ? (
            <img src={attachment.preview} alt={attachment.name} />
          ) : attachment.preview && attachment.type?.startsWith("video/") ? (
            <video src={attachment.preview} muted />
          ) : (
            <i className="ti ti-file-text" />
          )}
          <span>
            <strong>{attachment.name}</strong>
            <small>{fileSize(attachment.size)}</small>
          </span>
          {removable && (
            <button onClick={() => onRemove(attachment.id)} aria-label="Remove attachment">
              <i className="ti ti-x" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function TopicComposer({ categories, currentUser, onClose, onPost, onDraft }) {
  const [form, setForm] = useState({ title: "", categoryId: categories[0]?.id || "" });
  const [bodyHtml, setBodyHtml] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPeek, setIsPeek] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const editorRef = useRef(null);
  const uploadRef = useRef(null);
  const imageUploadRef = useRef(null);
  const videoUploadRef = useRef(null);
  const savedRangeRef = useRef(null);
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const syncBody = () => setBodyHtml(editorRef.current?.innerHTML || "");

  const saveSelection = () => {
    const selection = window.getSelection?.();
    if (!selection?.rangeCount || !editorRef.current) return;
    const range = selection.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) savedRangeRef.current = range.cloneRange();
  };

  const restoreSelection = () => {
    editorRef.current?.focus();
    const selection = window.getSelection?.();
    if (selection && savedRangeRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
  };

  const setCaretFromPoint = (event) => {
    if (!editorRef.current) return;
    let range = null;
    if (document.caretRangeFromPoint) {
      range = document.caretRangeFromPoint(event.clientX, event.clientY);
    } else if (document.caretPositionFromPoint) {
      const position = document.caretPositionFromPoint(event.clientX, event.clientY);
      if (position) {
        range = document.createRange();
        range.setStart(position.offsetNode, position.offset);
        range.collapse(true);
      }
    }
    if (range && editorRef.current.contains(range.startContainer)) {
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      savedRangeRef.current = range.cloneRange();
    }
  };

  const insertHtml = (html) => {
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    syncBody();
    saveSelection();
  };

  const runCommand = (command, value = null) => {
    restoreSelection();
    document.execCommand(command, false, value);
    syncBody();
    saveSelection();
  };

  const createLink = () => {
    const url = window.prompt("Paste URL");
    if (!url) return;
    restoreSelection();
    const selection = window.getSelection();
    if (selection?.toString()) {
      document.execCommand("createLink", false, url);
    } else {
      insertHtml(`<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(url)}</a>`);
    }
    syncBody();
  };

  const handleFiles = (files) => {
    Array.from(files || []).forEach((file) => {
      const item = {
        id: `${Date.now()}-${file.name}-${Math.random().toString(16).slice(2)}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        preview: "",
      };

      if (item.type.startsWith("image/") || item.type.startsWith("video/")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const preview = event.target.result;
          const attachment = { ...item, preview, inline: true };
          setAttachments((prev) => [...prev, attachment]);
          if (item.type.startsWith("image/")) {
            insertHtml(
              `<figure class="editor-media"><img src="${preview}" alt="${escapeHtml(item.name)}" /><figcaption>${escapeHtml(item.name)}</figcaption></figure><p><br></p>`,
            );
          } else {
            insertHtml(
              `<figure class="editor-media"><video controls src="${preview}"></video><figcaption>${escapeHtml(item.name)}</figcaption></figure><p><br></p>`,
            );
          }
        };
        reader.readAsDataURL(file);
      } else {
        setAttachments((prev) => [...prev, item]);
        insertHtml(`<p><a class="inline-file" href="#" data-file-name="${escapeHtml(item.name)}"><i class="ti ti-paperclip"></i>${escapeHtml(item.name)}</a></p>`);
      }
    });
  };

  const removeAttachment = (id) => setAttachments((prev) => prev.filter((item) => item.id !== id));
  const currentBody = editorRef.current?.innerHTML || bodyHtml;
  const canPost = form.title.trim() && form.categoryId && hasComposerContent(currentBody);

  const saveDraftAndClose = () => {
    if (form.title.trim() || hasComposerContent(currentBody) || attachments.length) {
      onDraft({ ...form, body: sanitizePostHtml(currentBody), attachments, author: currentUser });
    }
    onClose();
  };

  const toolbar = [
    ["ti-bold", "Bold", () => runCommand("bold")],
    ["ti-italic", "Italic", () => runCommand("italic")],
    ["ti-heading", "Heading", () => runCommand("formatBlock", "H2")],
    ["ti-blockquote", "Quote", () => runCommand("formatBlock", "BLOCKQUOTE")],
    ["ti-list", "Bullet list", () => runCommand("insertUnorderedList")],
    ["ti-list-numbers", "Numbered list", () => runCommand("insertOrderedList")],
    ["ti-code", "Code block", () => insertHtml("<pre><code>paste code here</code></pre><p><br></p>")],
    ["ti-link", "Link", createLink],
    ["ti-table", "Table", () => insertHtml("<table><tbody><tr><th>Item</th><th>Detail</th></tr><tr><td></td><td></td></tr></tbody></table><p><br></p>")],
    ["ti-mood-smile", "Emoji", () => insertHtml(" :) ")],
  ];

  if (isMinimized) {
    return (
      <div className="composer-minimized" role="dialog" aria-label="Minimized composer">
        <button type="button" onClick={() => setIsMinimized(false)}>
          <i className="ti ti-edit" />
          <span>{form.title.trim() || "Create Topic"}</span>
          <small>Draft ready</small>
        </button>
        <IconButton icon="ti-x" title="Close composer" onClick={saveDraftAndClose} />
      </div>
    );
  }

  return (
    <div
      className={`topic-composer-shell ${isFullscreen ? "is-fullscreen" : ""} ${isPeek ? "is-peek" : ""}`}
      role="dialog"
      aria-label="Create topic composer"
    >
      <section className="topic-composer-panel">
        <header className="composer-head">
          <div>
            <strong>Create a new topic</strong>
            <span>Composer Axioo Internal</span>
          </div>
          <div className="composer-window-actions">
            <IconButton icon="ti-layout-sidebar-right-collapse" title="Toggle peek mode" active={isPeek} onClick={() => setIsPeek((value) => !value)} />
            <IconButton
              icon={isFullscreen ? "ti-arrows-minimize" : "ti-arrows-maximize"}
              title={isFullscreen ? "Exit fullscreen composer" : "Enter fullscreen composer"}
              active={isFullscreen}
              onClick={() => setIsFullscreen((value) => !value)}
            />
            <IconButton icon="ti-minus" title="Minimize composer panel" onClick={() => setIsMinimized(true)} />
            <IconButton icon="ti-x" title="Close composer" onClick={saveDraftAndClose} />
          </div>
        </header>

        <div className="composer-meta-row">
          <input value={form.title} onChange={(event) => set("title", event.target.value)} placeholder="Topic title" />
          <select value={form.categoryId} onChange={(event) => set("categoryId", Number(event.target.value))}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="composer-toolbar" role="toolbar" aria-label="Composer toolbar">
          {toolbar.map(([icon, title, action]) => (
            <IconButton key={title} icon={icon} title={title} onMouseDown={(event) => event.preventDefault()} onClick={action} />
          ))}
          <span className="toolbar-divider" />
          <input
            ref={imageUploadRef}
            hidden
            type="file"
            multiple
            accept="image/*"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <input
            ref={videoUploadRef}
            hidden
            type="file"
            multiple
            accept="video/*"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <input
            ref={uploadRef}
            hidden
            type="file"
            multiple
            accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <IconButton icon="ti-photo-plus" title="Insert image" onMouseDown={saveSelection} onClick={() => imageUploadRef.current?.click()} />
          <IconButton icon="ti-video-plus" title="Insert video" onMouseDown={saveSelection} onClick={() => videoUploadRef.current?.click()} />
          <IconButton icon="ti-paperclip" title="Attach file" onMouseDown={saveSelection} onClick={() => uploadRef.current?.click()} />
          <IconButton icon="ti-eye" title="Toggle preview" active={previewOpen} onClick={() => setPreviewOpen((value) => !value)} />
        </div>

        <div className={`composer-workspace ${previewOpen ? "" : "preview-hidden"}`}>
          <div
            ref={editorRef}
            className={`rich-composer-editor ${isDragging ? "is-dragging" : ""}`}
            contentEditable
            suppressContentEditableWarning
            spellCheck
            data-placeholder="Tulis detail topik. Drag gambar ke area ini untuk menaruhnya di posisi teks."
            onInput={syncBody}
            onBlur={saveSelection}
            onKeyUp={saveSelection}
            onMouseUp={saveSelection}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              if (!event.dataTransfer.files.length) return;
              event.preventDefault();
              setCaretFromPoint(event);
              handleFiles(event.dataTransfer.files);
              setIsDragging(false);
            }}
          />
          {previewOpen && (
            <aside className="composer-preview">
              <div className="composer-preview-head">
                <i className="ti ti-eye" /> Preview
              </div>
              {hasComposerContent(currentBody) ? <PostContent body={currentBody} /> : <EmptyState icon="ti-notes" title="Preview kosong" text="Konten akan muncul saat editor diisi." />}
            </aside>
          )}
        </div>

        {!!attachments.length && <AttachmentList attachments={attachments} removable onRemove={removeAttachment} />}

        <footer className="composer-actions">
          <span>
            <i className="ti ti-cloud-upload" /> Images and videos are inserted inline at the cursor position.
          </span>
          <Button onClick={() => onDraft({ ...form, body: sanitizePostHtml(currentBody), attachments, author: currentUser })}>
            <i className="ti ti-device-floppy" /> Save Draft
          </Button>
          <Button variant="primary" disabled={!canPost} onClick={() => onPost({ ...form, body: sanitizePostHtml(currentBody), attachments, author: currentUser })}>
            <i className="ti ti-send" /> Publish Topic
          </Button>
        </footer>
      </section>
    </div>
  );
}

function PublicProfile({ username, users, topics, replies, categories, currentUser, nav }) {
  const user = userByName(users, username);
  const [tab, setTab] = useState("topics");
  if (!user) return <EmptyState icon="ti-user-question" title="User not found" text="This profile is not available." />;

  const userTopics = topics.filter((topic) => topic.author === username && !topic.archived);
  const userReplies = Object.entries(replies).flatMap(([topicId, list]) =>
    list
      .filter((reply) => reply.author === username)
      .map((reply) => ({
        ...reply,
        topicId: Number(topicId),
        topicTitle: topics.find((topic) => topic.id === Number(topicId))?.title || `Topic #${topicId}`,
      })),
  );

  return (
    <div className="profile-page">
      <section className="profile-hero panel">
        <Avatar name={user.username} size={76} />
        <div className="profile-hero-main">
          <div className="profile-title-line">
            <div>
              <h1>{user.name}</h1>
              <span>@{user.username}</span>
            </div>
            <RoleBadge role={user.role} trustLevel={user.trustLevel} />
            {currentUser === username && (
              <Button size="sm" onClick={() => nav("profileSettings")}>
                <i className="ti ti-user-cog" /> Profile Settings
              </Button>
            )}
          </div>
          {user.title && <strong className="profile-title">{user.title}</strong>}
          {user.bio && <p>{user.bio}</p>}
          <div className="profile-facts">
            <span>
              <i className="ti ti-building-store" /> {branchLabel(user)}
            </span>
            {user.location && (
              <span>
                <i className="ti ti-map-pin" /> {user.location}
              </span>
            )}
            <span>Joined {user.joined}</span>
            <span>Last seen {user.lastSeen}</span>
          </div>
        </div>
      </section>

      <section className="panel profile-tabs">
        <div className="tab-strip">
          {[
            ["topics", `Topics ${userTopics.length}`],
            ["replies", `Replies ${userReplies.length}`],
            ["about", "About"],
          ].map(([key, label]) => (
            <button key={key} className={tab === key ? "is-active" : ""} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>
        <div className="tab-content">
          {tab === "topics" &&
            (userTopics.length ? (
              userTopics.map((topic) => (
                <button className="activity-row" key={topic.id} onClick={() => nav("topic", topic.id)}>
                  <strong>{topic.title}</strong>
                  <span>
                    <CategoryPill category={categoryById(categories, topic.categoryId)} /> {topic.replies} replies · {formatViews(topic.views)} views
                  </span>
                </button>
              ))
            ) : (
              <EmptyState title="No topics yet" />
            ))}
          {tab === "replies" &&
            (userReplies.length ? (
              userReplies.map((reply) => (
                <button className="activity-row" key={reply.id} onClick={() => nav("topic", reply.topicId)}>
                  <strong>{reply.topicTitle}</strong>
                  <span>{reply.body.slice(0, 160)}</span>
                </button>
              ))
            ) : (
              <EmptyState title="No replies yet" />
            ))}
          {tab === "about" && (
            <div className="about-grid">
              <span>Email</span>
              <strong>{user.email}</strong>
              <span>Status</span>
              <strong>
                <StatusBadge status={user.status} />
              </strong>
              <span>Trust level</span>
              <strong>{TRUST_LEVELS[user.trustLevel] || "Member"}</strong>
              <span>Posts</span>
              <strong>{user.posts}</strong>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ProfileSettingsPage({ users, setUsers, currentUser, setCurrentUser }) {
  const user = userByName(users, currentUser) || users[0];
  const prefs = {
    language: "en",
    theme: "system",
    textSize: "normal",
    defaultTopicList: "latest",
    showProfile: true,
    allowDirectMessages: true,
    emailNotifications: true,
    digestEmail: true,
    pushNotifications: false,
    twoFactor: false,
    ...(user?.preferences || {}),
  };
  const [tab, setTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    username: user?.username || "",
    name: user?.name || "",
    email: user?.email || "",
    title: user?.title || "",
    bio: user?.bio || "",
    location: user?.location || "",
    website: user?.website || "",
    password: "",
    confirmPassword: "",
    preferences: prefs,
  });
  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setPref = (key, value) => setForm((prev) => ({ ...prev, preferences: { ...prev.preferences, [key]: value } }));

  const save = () => {
    const nextUsername = form.username.trim() || currentUser;
    setUsers((prev) =>
      prev.map((item) =>
        item.username === currentUser
          ? {
              ...item,
              username: nextUsername,
              name: form.name,
              email: form.email,
              title: form.title,
              bio: form.bio,
              location: form.location,
              website: form.website,
              preferences: form.preferences,
            }
          : item,
      ),
    );
    setCurrentUser(nextUsername);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <h1>Profile Preferences</h1>
          <p>Manage your public profile, account details, notifications, and security without entering admin settings.</p>
        </div>
        {saved && <span className="save-pill">Saved</span>}
      </div>

      <section className="profile-settings-head panel">
        <Avatar name={form.username || currentUser} size={72} />
        <div>
          <h2>{form.name || "Forum Member"}</h2>
          <p>@{form.username || currentUser}</p>
          <Button size="sm">
            <i className="ti ti-upload" /> Change Avatar
          </Button>
        </div>
      </section>

      <section className="panel settings-panel">
        <div className="tab-strip">
          {[
            ["profile", "Profile"],
            ["account", "Account"],
            ["preferences", "Preferences"],
            ["notifications", "Notifications"],
            ["security", "Security"],
          ].map(([key, label]) => (
            <button key={key} className={tab === key ? "is-active" : ""} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>

        <div className="settings-body">
          {tab === "profile" && (
            <div className="settings-grid">
              <Field label="Full name">
                <input value={form.name} onChange={(event) => set("name", event.target.value)} />
              </Field>
              <Field label="Title">
                <input value={form.title} onChange={(event) => set("title", event.target.value)} placeholder="Service Lead, Technician, Product Team" />
              </Field>
              <Field label="Location">
                <input value={form.location} onChange={(event) => set("location", event.target.value)} />
              </Field>
              <Field label="Website">
                <input value={form.website} onChange={(event) => set("website", event.target.value)} placeholder="https://..." />
              </Field>
              <Field label="Bio">
                <textarea value={form.bio} onChange={(event) => set("bio", event.target.value)} rows={5} />
              </Field>
            </div>
          )}

          {tab === "account" && (
            <div className="settings-grid">
              <Field label="Username" hint="Changing username updates your profile path and mentions from now on.">
                <input value={form.username} onChange={(event) => set("username", event.target.value)} />
              </Field>
              <Field label="Email">
                <input type="email" value={form.email} onChange={(event) => set("email", event.target.value)} />
              </Field>
              <Field label="New password">
                <input type="password" value={form.password} onChange={(event) => set("password", event.target.value)} />
              </Field>
              <Field label="Confirm password">
                <input type="password" value={form.confirmPassword} onChange={(event) => set("confirmPassword", event.target.value)} />
              </Field>
            </div>
          )}

          {tab === "preferences" && (
            <div className="settings-grid">
              <Field label="Interface language">
                <select value={form.preferences.language} onChange={(event) => setPref("language", event.target.value)}>
                  <option value="en">English</option>
                </select>
              </Field>
              <Field label="Theme">
                <select value={form.preferences.theme} onChange={(event) => setPref("theme", event.target.value)}>
                  <option value="system">Use system setting</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="contrast">High contrast</option>
                </select>
              </Field>
              <Field label="Text size">
                <select value={form.preferences.textSize} onChange={(event) => setPref("textSize", event.target.value)}>
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="large">Large</option>
                </select>
              </Field>
              <Field label="Default topic list">
                <select value={form.preferences.defaultTopicList} onChange={(event) => setPref("defaultTopicList", event.target.value)}>
                  <option value="latest">Latest</option>
                  <option value="top">Top</option>
                  <option value="new">New</option>
                </select>
              </Field>
              <div className="settings-row">
                <span>Show my public profile</span>
                <Switch checked={form.preferences.showProfile} onChange={(value) => setPref("showProfile", value)} />
              </div>
              <div className="settings-row">
                <span>Allow direct messages</span>
                <Switch checked={form.preferences.allowDirectMessages} onChange={(value) => setPref("allowDirectMessages", value)} />
              </div>
            </div>
          )}

          {tab === "notifications" && (
            <div className="settings-grid">
              <div className="settings-row">
                <span>Email notifications for replies and mentions</span>
                <Switch checked={form.preferences.emailNotifications} onChange={(value) => setPref("emailNotifications", value)} />
              </div>
              <div className="settings-row">
                <span>Weekly digest email</span>
                <Switch checked={form.preferences.digestEmail} onChange={(value) => setPref("digestEmail", value)} />
              </div>
              <div className="settings-row">
                <span>Browser push notifications</span>
                <Switch checked={form.preferences.pushNotifications} onChange={(value) => setPref("pushNotifications", value)} />
              </div>
              <Field label="New topic tracking">
                <select>
                  <option>Track after reading for 4 minutes</option>
                  <option>Always watch categories I post in</option>
                  <option>Never auto-track</option>
                </select>
              </Field>
            </div>
          )}

          {tab === "security" && (
            <div className="settings-grid">
              <div className="settings-row">
                <span>Two-factor authentication</span>
                <Switch checked={form.preferences.twoFactor} onChange={(value) => setPref("twoFactor", value)} />
              </div>
              <div className="session-list">
                {[
                  ["Chrome on Windows", "Current session", "192.168.1.10"],
                  ["Safari on iPhone", "1h ago", "114.122.88.202"],
                  ["Firefox on macOS", "2d ago", "10.0.0.45"],
                ].map(([device, last, ip]) => (
                  <div className="session-row" key={device}>
                    <i className="ti ti-device-desktop" />
                    <span>
                      <strong>{device}</strong>
                      <small>
                        {ip} · {last}
                      </small>
                    </span>
                    {last !== "Current session" && <Button size="sm">Log Out</Button>}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="settings-actions">
            <Button variant="primary" onClick={save}>
              <i className="ti ti-device-floppy" /> Save Changes
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function UserAreaPage({ type, topics, categories, drafts, bookmarks, notifications, nav, onDraftEdit }) {
  if (type === "notifications") {
    return (
      <SimplePanel title="Notifications" text="Recent updates from topics, mentions, and staff activity.">
        {notifications.map((item) => (
          <button className="activity-row" key={item.id} onClick={() => item.topicId && nav("topic", item.topicId)}>
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </button>
        ))}
      </SimplePanel>
    );
  }

  if (type === "drafts") {
    return (
      <SimplePanel title="Drafts" text="Continue topics that have not been published yet.">
        {drafts.length ? (
          drafts.map((draft) => (
            <button className="activity-row" key={draft.id} onClick={() => onDraftEdit(draft)}>
              <strong>{draft.title || "Untitled draft"}</strong>
              <span>
                {categoryById(categories, draft.categoryId)?.name || "No category"} · Updated {draft.updated}
              </span>
            </button>
          ))
        ) : (
          <EmptyState title="No drafts" text="Saved topic drafts will appear here." />
        )}
      </SimplePanel>
    );
  }

  const bookmarkedTopics = topics.filter((topic) => bookmarks.includes(topic.id));
  return (
    <SimplePanel title="Bookmarks" text="Topics you saved for later.">
      {bookmarkedTopics.length ? (
        bookmarkedTopics.map((topic) => (
          <button className="activity-row" key={topic.id} onClick={() => nav("topic", topic.id)}>
            <strong>{topic.title}</strong>
            <span>
              <CategoryPill category={categoryById(categories, topic.categoryId)} /> {topic.replies} replies · {formatViews(topic.views)} views
            </span>
          </button>
        ))
      ) : (
        <EmptyState title="No bookmarks yet" text="Use the bookmark icon on a topic to save it." />
      )}
    </SimplePanel>
  );
}

function SimplePanel({ title, text, children }) {
  return (
    <section className="panel simple-page">
      <h1>{title}</h1>
      <p>{text}</p>
      <div className="simple-list">{children}</div>
    </section>
  );
}

function SearchPage({ initialQuery, topics, categories, users, nav }) {
  const [query, setQuery] = useState(initialQuery || "");
  const [categoryId, setCategoryId] = useState("all");
  const [sort, setSort] = useState("relevance");

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return topics
      .filter((topic) => categoryId === "all" || topic.categoryId === Number(categoryId))
      .map((topic) => {
        let score = 0;
        terms.forEach((term) => {
          if (topic.title.toLowerCase().includes(term)) score += 10;
          if (topic.body.toLowerCase().includes(term)) score += 4;
          if (topic.author.toLowerCase().includes(term)) score += 2;
        });
        return { ...topic, score };
      })
      .filter((topic) => topic.score > 0)
      .sort((a, b) => {
        if (sort === "views") return b.views - a.views;
        if (sort === "replies") return b.replies - a.replies;
        return b.score - a.score;
      });
  }, [categoryId, query, sort, topics]);

  return (
    <section className="search-page">
      <div className="page-heading">
        <div>
          <h1>Search</h1>
          <p>Find topics by title, body, or author.</p>
        </div>
      </div>
      <div className="panel search-tools">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search topics, replies, or authors..." />
        <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="relevance">Relevance</option>
          <option value="views">Most views</option>
          <option value="replies">Most replies</option>
        </select>
      </div>
      <section className="panel">
        <div className="panel-title-row">
          <h2>{query ? `${results.length} results` : "Enter a search term"}</h2>
        </div>
        {results.length ? (
          results.map((topic) => (
            <button className="activity-row" key={topic.id} onClick={() => nav("topic", topic.id)}>
              <strong>{topic.title}</strong>
              <span>
                <CategoryPill category={categoryById(categories, topic.categoryId)} /> by {userByName(users, topic.author)?.username || topic.author} · score {topic.score}
              </span>
            </button>
          ))
        ) : (
          <EmptyState title={query ? "No matches" : "Ready when you are"} text={query ? "Try a broader keyword." : "Search will look through topic titles and bodies."} />
        )}
      </section>
    </section>
  );
}

function ChatComposer({ onSend, placeholder = "Message...", compact = false }) {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState([]);
  const fileRef = useRef(null);

  const handleFiles = (files) => {
    Array.from(files || []).forEach((file) => {
      const attachment = {
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        preview: "",
      };
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (event) => setAttachments((prev) => [...prev, { ...attachment, preview: event.target.result }]);
        reader.readAsDataURL(file);
      } else {
        setAttachments((prev) => [...prev, attachment]);
      }
    });
  };

  const send = () => {
    if (!text.trim() && !attachments.length) return;
    onSend(text.trim(), attachments);
    setText("");
    setAttachments([]);
  };

  return (
    <div className={`chat-composer ${compact ? "is-compact" : ""}`}>
      {!!attachments.length && <AttachmentList attachments={attachments} removable onRemove={(id) => setAttachments((prev) => prev.filter((item) => item.id !== id))} />}
      <div className="chat-input-line">
        <input ref={fileRef} hidden type="file" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip" onChange={(event) => handleFiles(event.target.files)} />
        <IconButton icon="ti-plus" title="Add image or document" onClick={() => fileRef.current?.click()} />
        <textarea
          value={text}
          rows={compact ? 1 : 2}
          placeholder={placeholder}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send();
            }
          }}
        />
        <IconButton icon="ti-send" title="Send message" active onClick={send} />
      </div>
    </div>
  );
}

function ChatMessages({ thread, currentUser }) {
  return (
    <div className="chat-messages">
      {thread.messages.map((message) => (
        <div key={message.id} className={`chat-message ${message.author === currentUser ? "is-me" : ""}`}>
          <Avatar name={message.author} size={28} />
          <div>
            <div className="chat-message-meta">
              <strong>{message.author}</strong>
              <span>{message.time}</span>
            </div>
            <p>{message.body}</p>
            {!!message.attachments?.length && <AttachmentList attachments={message.attachments} />}
          </div>
        </div>
      ))}
    </div>
  );
}

function ChatPopup({ chats, setChats, currentUser, onClose, onMaximize }) {
  const [activeId, setActiveId] = useState(chats[0]?.id || "general");
  const [height, setHeight] = useState(460);
  const active = chats.find((thread) => thread.id === activeId) || chats[0];

  const startResize = (event) => {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = height;
    const move = (moveEvent) => {
      const delta = startY - moveEvent.clientY;
      setHeight(Math.max(320, Math.min(window.innerHeight - 96, startHeight + delta)));
    };
    const up = () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
    };
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
  };

  const send = (body, attachments) => {
    setChats((prev) =>
      prev.map((thread) =>
        thread.id === active.id
          ? {
              ...thread,
              messages: [...thread.messages, { id: Date.now(), author: currentUser, body: body || "Shared an attachment.", time: nowLabel(), attachments }],
            }
          : thread,
      ),
    );
  };

  return (
    <section className="chat-popup" style={{ height }}>
      <div className="chat-resize-handle" onMouseDown={startResize}>
        <span />
      </div>
      <div className="chat-popup-head">
        <div>
          <strong>Chat</strong>
          <span>{active?.name}</span>
        </div>
        <div>
          <IconButton icon="ti-maximize" title="Open full chat" onClick={onMaximize} />
          <IconButton icon="ti-x" title="Close chat" onClick={onClose} />
        </div>
      </div>
      <div className="chat-popup-body">
        <aside className="chat-thread-list">
          {chats.map((thread) => (
            <button key={thread.id} className={thread.id === active.id ? "is-active" : ""} onClick={() => setActiveId(thread.id)}>
              <i className="ti ti-message-circle" />
              <span>{thread.name}</span>
              {thread.unread > 0 && <small>{thread.unread}</small>}
            </button>
          ))}
        </aside>
        <div className="chat-thread">
          <ChatMessages thread={active} currentUser={currentUser} />
          <ChatComposer onSend={send} compact />
        </div>
      </div>
    </section>
  );
}

function ChatFullPage({ chats, setChats, currentUser }) {
  const [activeId, setActiveId] = useState(chats[0]?.id || "general");
  const active = chats.find((thread) => thread.id === activeId) || chats[0];
  const send = (body, attachments) => {
    setChats((prev) =>
      prev.map((thread) =>
        thread.id === active.id
          ? {
              ...thread,
              messages: [...thread.messages, { id: Date.now(), author: currentUser, body: body || "Shared an attachment.", time: nowLabel(), attachments }],
            }
          : thread,
      ),
    );
  };

  return (
    <section className="full-chat panel">
      <aside className="full-chat-sidebar">
        <div className="full-chat-title">
          <h1>Chat</h1>
          <IconButton icon="ti-edit" title="New direct message" />
        </div>
        {chats.map((thread) => (
          <button key={thread.id} className={thread.id === active.id ? "is-active" : ""} onClick={() => setActiveId(thread.id)}>
            <Avatar name={thread.name} size={34} />
            <span>
              <strong>{thread.name}</strong>
              <small>{thread.description}</small>
            </span>
            {thread.unread > 0 && <em>{thread.unread}</em>}
          </button>
        ))}
      </aside>
      <main className="full-chat-main">
        <header className="full-chat-head">
          <div>
            <h2>{active.name}</h2>
            <p>{active.description}</p>
          </div>
          <div>
            <IconButton icon="ti-search" title="Search this chat" />
            <IconButton icon="ti-users" title="Members" />
            <IconButton icon="ti-dots" title="More" />
          </div>
        </header>
        <ChatMessages thread={active} currentUser={currentUser} />
        <ChatComposer onSend={send} placeholder={`Message ${active.name}`} />
      </main>
    </section>
  );
}

function AdminShell({
  section,
  setSection,
  onExit,
  currentUser,
  users,
  setUsers,
  categories,
  setCategories,
  topics,
  setTopics,
  logs,
  addLog,
  siteSettings,
  setSiteSettings,
}) {
  const labels = {
    dashboard: "Dashboard",
    users: "Users",
    categories: "Categories",
    topics: "Topics",
    customize: "Customize",
    siteSettings: "Site Settings",
    logs: "Staff Logs",
  };

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="brand admin-brand">
          <span className="brand-mark">
            {siteSettings.logo_small_url || siteSettings.logo_url ? (
              <img src={siteSettings.logo_small_url || siteSettings.logo_url} alt={`${siteSettings.title} logo`} />
            ) : (
              <i className="ti ti-device-laptop" />
            )}
          </span>
          <span>
            <strong>{siteSettings.title} Admin</strong>
            <small>{labels[section]}</small>
          </span>
        </div>
        <div className="header-spacer" />
        <div className="admin-user">
          <Avatar name={currentUser} size={26} />
          <span>{currentUser}</span>
        </div>
        <Button onClick={onExit}>
          <i className="ti ti-arrow-left" /> Forum
        </Button>
      </header>
      <div className="admin-body">
        <AdminSidebar section={section} setSection={setSection} />
        <main className="admin-main">
          {section === "dashboard" && <AdminDashboard users={users} categories={categories} topics={topics} logs={logs} />}
          {section === "users" && <AdminUsers users={users} setUsers={setUsers} addLog={addLog} />}
          {section === "categories" && <AdminCategories categories={categories} setCategories={setCategories} topics={topics} addLog={addLog} />}
          {section === "topics" && <AdminTopics topics={topics} setTopics={setTopics} categories={categories} addLog={addLog} />}
          {section === "customize" && <AdminCustomize addLog={addLog} siteSettings={siteSettings} setSiteSettings={setSiteSettings} />}
          {section === "siteSettings" && <AdminSiteSettings addLog={addLog} siteSettings={siteSettings} setSiteSettings={setSiteSettings} />}
          {section === "logs" && <AdminLogs logs={logs} />}
        </main>
      </div>
    </div>
  );
}

function AdminSidebar({ section, setSection }) {
  const groups = [
    {
      label: "Overview",
      items: [["dashboard", "ti-chart-bar", "Dashboard"]],
    },
    {
      label: "Community",
      items: [
        ["users", "ti-users", "Users"],
        ["categories", "ti-folder", "Categories"],
        ["topics", "ti-message-2", "Topics"],
      ],
    },
    {
      label: "Configuration",
      items: [
        ["customize", "ti-palette", "Customize"],
        ["siteSettings", "ti-settings", "Site Settings"],
        ["logs", "ti-history", "Staff Logs"],
      ],
    },
  ];
  return (
    <aside className="admin-sidebar">
      {groups.map((group) => (
        <section key={group.label}>
          <h3>{group.label}</h3>
          {group.items.map(([key, icon, label]) => (
            <button key={key} className={section === key ? "is-active" : ""} onClick={() => setSection(key)}>
              <i className={`ti ${icon}`} />
              {label}
            </button>
          ))}
        </section>
      ))}
    </aside>
  );
}

function AdminDashboard({ users, categories, topics, logs }) {
  const activeUsers = users.filter((user) => user.status === "active").length;
  const openTopics = topics.filter((topic) => !topic.closed && !topic.archived).length;
  return (
    <div className="admin-stack">
      <div className="page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Community health and operational activity.</p>
        </div>
        <span className="save-pill">Live demo data</span>
      </div>
      <div className="admin-stat-grid">
        {[
          ["Users", users.length, "ti-users", "#2563eb"],
          ["Active users", activeUsers, "ti-activity", "#059669"],
          ["Open topics", openTopics, "ti-message-2", "#7c3aed"],
          ["Categories", categories.length, "ti-folder", "#d97706"],
        ].map(([label, value, icon, color]) => (
          <section className="panel stat-card" key={label}>
            <span style={{ color, background: `${color}1a` }}>
              <i className={`ti ${icon}`} />
            </span>
            <div>
              <strong>{value}</strong>
              <small>{label}</small>
            </div>
          </section>
        ))}
      </div>
      <div className="admin-two-col">
        <section className="panel">
          <div className="panel-title-row">
            <h2>Detailed Stats</h2>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>24h</th>
                <th>7d</th>
                <th>30d</th>
                <th>All</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["New users", 0, 2, 5, users.length],
                ["Topics created", 1, 5, 12, topics.length],
                ["Replies posted", 4, 26, 74, topics.reduce((sum, topic) => sum + topic.replies, 0)],
                ["Likes given", 6, 31, 89, 156],
                ["Page views", 342, 1820, 5640, "-"],
              ].map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td key={`${row[0]}-${index}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel">
          <div className="panel-title-row">
            <h2>Recent Staff Activity</h2>
          </div>
          <div className="log-list compact">
            {logs.slice(0, 5).map((log) => (
              <div className="log-row" key={log.id}>
                <span style={{ color: log.color, background: `${log.color}18` }}>
                  <i className={`ti ${log.icon}`} />
                </span>
                <div>
                  <strong>{log.action}</strong>
                  <small>
                    {log.staff} · {log.created}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function AdminUsers({ users, setUsers, addLog }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selectedId, setSelectedId] = useState(users[0]?.id);
  const selected = users.find((user) => user.id === selectedId) || users[0];
  const [form, setForm] = useState(selected);

  useEffect(() => {
    setForm(selected);
  }, [selected]);

  const filtered = users.filter((user) => {
    const matchQuery = [user.username, user.name, user.email, user.role].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchStatus = status === "all" || user.status === status;
    return matchQuery && matchStatus;
  });

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setPermission = (key, value) => setForm((prev) => ({ ...prev, permissions: { ...(prev.permissions || {}), [key]: value } }));

  const save = () => {
    setUsers((prev) => prev.map((user) => (user.id === form.id ? form : user)));
    addLog("update_user", form.username, `Updated role=${form.role}, status=${form.status}, trust=${form.trustLevel}.`, "ti-user-cog", "#2563eb");
  };

  const quickStatus = (nextStatus) => {
    const next = { ...form, status: nextStatus };
    setForm(next);
    setUsers((prev) => prev.map((user) => (user.id === form.id ? next : user)));
    addLog(`${nextStatus}_user`, form.username, `Changed user status to ${nextStatus}.`, nextStatus === "suspended" ? "ti-ban" : "ti-check", nextStatus === "suspended" ? "#dc2626" : "#059669");
  };

  const addUser = () => {
    const nextId = Math.max(...users.map((user) => user.id)) + 1;
    const username = `member_${nextId}`;
    const newUser = {
      id: nextId,
      username,
      name: "New Member",
      email: `${username}@example.com`,
      role: "member",
      trustLevel: 0,
      status: "pending",
      joined: "Today",
      lastSeen: "Never",
      posts: 0,
      title: "",
      bio: "",
      location: "",
      website: "",
      permissions: {},
      preferences: {},
    };
    setUsers((prev) => [newUser, ...prev]);
    setSelectedId(nextId);
    addLog("create_user", username, "Created a pending demo user.", "ti-user-plus", "#059669");
  };

  return (
    <div className="admin-stack">
      <div className="page-heading">
        <div>
          <h1>Users</h1>
          <p>Configure each member as an admin would in a Discourse-style user screen.</p>
        </div>
        <Button variant="primary" onClick={addUser}>
          <i className="ti ti-user-plus" /> Add User
        </Button>
      </div>
      <div className="admin-layout">
        <section className="panel admin-list-panel">
          <div className="admin-filter-row">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users..." />
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <table className="admin-table selectable">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Posts</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} className={selectedId === user.id ? "is-selected" : ""} onClick={() => setSelectedId(user.id)}>
                  <td>
                    <div className="table-user">
                      <Avatar name={user.username} size={28} />
                      <span>
                        <strong>{user.username}</strong>
                        <small>{user.email}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    <RoleBadge role={user.role} trustLevel={user.trustLevel} />
                  </td>
                  <td>
                    <StatusBadge status={user.status} />
                  </td>
                  <td>{user.posts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel admin-editor">
          <div className="panel-title-row">
            <h2>User Configuration</h2>
            <StatusBadge status={form.status} />
          </div>
          <div className="settings-grid">
            <Field label="Username">
              <input value={form.username || ""} onChange={(event) => set("username", event.target.value)} />
            </Field>
            <Field label="Name">
              <input value={form.name || ""} onChange={(event) => set("name", event.target.value)} />
            </Field>
            <Field label="Email">
              <input value={form.email || ""} onChange={(event) => set("email", event.target.value)} />
            </Field>
            <Field label="Title">
              <input value={form.title || ""} onChange={(event) => set("title", event.target.value)} />
            </Field>
            <Field label="Role">
              <select value={form.role || "member"} onChange={(event) => set("role", event.target.value)}>
                {ROLE_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Trust level">
              <select value={form.trustLevel || 0} onChange={(event) => set("trustLevel", Number(event.target.value))}>
                {TRUST_LEVELS.map((label, index) => (
                  <option key={label} value={index}>
                    {index} - {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select value={form.status || "active"} onChange={(event) => set("status", event.target.value)}>
                {STATUS_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Location">
              <input value={form.location || ""} onChange={(event) => set("location", event.target.value)} />
            </Field>
            <Field label="Bio">
              <textarea value={form.bio || ""} onChange={(event) => set("bio", event.target.value)} rows={4} />
            </Field>
          </div>
          <div className="permissions-grid">
            {[
              ["approveUsers", "Approve users"],
              ["manageCategories", "Manage categories"],
              ["manageTopics", "Manage topics"],
              ["viewStaffLogs", "View staff logs"],
              ["customizeSite", "Customize site"],
            ].map(([key, label]) => (
              <div className="settings-row" key={key}>
                <span>{label}</span>
                <Switch checked={!!form.permissions?.[key]} onChange={(value) => setPermission(key, value)} />
              </div>
            ))}
          </div>
          <div className="editor-actions">
            <Button onClick={() => quickStatus("active")}>Activate</Button>
            <Button onClick={() => quickStatus("suspended")}>Suspend</Button>
            <Button variant="primary" onClick={save}>
              <i className="ti ti-device-floppy" /> Save User
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

function AdminCategories({ categories, setCategories, topics, addLog }) {
  const [selectedId, setSelectedId] = useState(categories[0]?.id);
  const selected = categories.find((category) => category.id === selectedId) || categories[0];
  const [form, setForm] = useState(selected);

  useEffect(() => setForm(selected), [selected]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const save = () => {
    const next = { ...form, slug: form.slug || slugify(form.name) };
    setCategories((prev) => prev.map((category) => (category.id === next.id ? next : category)));
    addLog("update_category", next.name, "Updated category settings.", "ti-folder-cog", next.color);
  };
  const addCategory = () => {
    const nextId = Math.max(...categories.map((category) => category.id)) + 1;
    const next = {
      id: nextId,
      name: "New Category",
      slug: "new-category",
      color: "#2563eb",
      description: "Describe what belongs in this category.",
      readRestricted: false,
      permission: "members",
      topicTemplate: "",
    };
    setCategories((prev) => [...prev, next]);
    setSelectedId(nextId);
    addLog("create_category", next.name, "Created a new category.", "ti-folder-plus", next.color);
  };
  const removeCategory = () => {
    if (topics.some((topic) => topic.categoryId === form.id)) return;
    setCategories((prev) => prev.filter((category) => category.id !== form.id));
    setSelectedId(categories[0]?.id);
    addLog("delete_category", form.name, "Deleted category.", "ti-trash", "#dc2626");
  };

  return (
    <div className="admin-stack">
      <div className="page-heading">
        <div>
          <h1>Categories</h1>
          <p>Manage category names, colors, permissions, and topic templates.</p>
        </div>
        <Button variant="primary" onClick={addCategory}>
          <i className="ti ti-folder-plus" /> Add Category
        </Button>
      </div>
      <div className="admin-layout">
        <section className="panel category-admin-list">
          {categories.map((category) => (
            <button key={category.id} className={selectedId === category.id ? "is-selected" : ""} onClick={() => setSelectedId(category.id)} style={{ "--cat": category.color }}>
              <span />
              <strong>{category.name}</strong>
              <small>{topics.filter((topic) => topic.categoryId === category.id).length} topics</small>
            </button>
          ))}
        </section>
        <section className="panel admin-editor">
          <div className="panel-title-row">
            <h2>Category Settings</h2>
            <CategoryPill category={form} />
          </div>
          <div className="settings-grid">
            <Field label="Name">
              <input value={form.name || ""} onChange={(event) => set("name", event.target.value)} />
            </Field>
            <Field label="Slug">
              <input value={form.slug || ""} onChange={(event) => set("slug", event.target.value)} />
            </Field>
            <Field label="Color">
              <input type="color" value={form.color || "#2563eb"} onChange={(event) => set("color", event.target.value)} />
            </Field>
            <Field label="Permission">
              <select value={form.permission || "members"} onChange={(event) => set("permission", event.target.value)}>
                <option value="everyone">Everyone can see and reply</option>
                <option value="members">Members only</option>
                <option value="staff">Staff can create topics</option>
                <option value="private">Private staff category</option>
              </select>
            </Field>
            <Field label="Description">
              <textarea rows={3} value={form.description || ""} onChange={(event) => set("description", event.target.value)} />
            </Field>
            <Field label="Topic template">
              <textarea rows={5} value={form.topicTemplate || ""} onChange={(event) => set("topicTemplate", event.target.value)} />
            </Field>
          </div>
          <div className="settings-row">
            <span>Restrict read access</span>
            <Switch checked={!!form.readRestricted} onChange={(value) => set("readRestricted", value)} />
          </div>
          <div className="editor-actions">
            <Button disabled={topics.some((topic) => topic.categoryId === form.id)} onClick={removeCategory}>
              Delete Empty Category
            </Button>
            <Button variant="primary" onClick={save}>
              <i className="ti ti-device-floppy" /> Save Category
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

function AdminTopics({ topics, setTopics, categories, addLog }) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [selectedId, setSelectedId] = useState(topics[0]?.id);
  const selected = topics.find((topic) => topic.id === selectedId) || topics[0];
  const [form, setForm] = useState(selected);
  useEffect(() => setForm(selected), [selected]);

  const filtered = topics.filter((topic) => {
    const matchesQuery = [topic.title, topic.author, topic.tags?.join(" ")].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesCategory = categoryId === "all" || topic.categoryId === Number(categoryId);
    return matchesQuery && matchesCategory;
  });

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const save = () => {
    setTopics((prev) => prev.map((topic) => (topic.id === form.id ? { ...form, categoryId: Number(form.categoryId) } : topic)));
    addLog("update_topic", form.title, "Updated topic moderation settings.", "ti-message-cog", "#7c3aed");
  };
  const remove = () => {
    setTopics((prev) => prev.filter((topic) => topic.id !== form.id));
    setSelectedId(topics[0]?.id);
    addLog("delete_topic", form.title, "Deleted topic from admin panel.", "ti-trash", "#dc2626");
  };

  return (
    <div className="admin-stack">
      <div className="page-heading">
        <div>
          <h1>Topics</h1>
          <p>Moderate topic category, visibility, pinned state, and lifecycle.</p>
        </div>
      </div>
      <div className="admin-layout">
        <section className="panel admin-list-panel">
          <div className="admin-filter-row">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search topics..." />
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <table className="admin-table selectable">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Category</th>
                <th>Replies</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((topic) => (
                <tr key={topic.id} className={selectedId === topic.id ? "is-selected" : ""} onClick={() => setSelectedId(topic.id)}>
                  <td>
                    <strong>{topic.title}</strong>
                    <small>by {topic.author}</small>
                  </td>
                  <td>
                    <CategoryPill category={categoryById(categories, topic.categoryId)} />
                  </td>
                  <td>{topic.replies}</td>
                  <td>
                    {topic.closed && <span className="badge badge-purple">Closed</span>}
                    {topic.archived && <span className="badge badge-slate">Archived</span>}
                    {!topic.closed && !topic.archived && <span className="badge badge-green">Open</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel admin-editor">
          <div className="panel-title-row">
            <h2>Topic Controls</h2>
          </div>
          <div className="settings-grid">
            <Field label="Title">
              <input value={form.title || ""} onChange={(event) => set("title", event.target.value)} />
            </Field>
            <Field label="Category">
              <select value={form.categoryId || categories[0]?.id} onChange={(event) => set("categoryId", Number(event.target.value))}>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tags">
              <input value={(form.tags || []).join(", ")} onChange={(event) => set("tags", event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean))} />
            </Field>
            <Field label="Body">
              <textarea rows={5} value={form.body || ""} onChange={(event) => set("body", event.target.value)} />
            </Field>
          </div>
          <div className="permissions-grid">
            {[
              ["pinned", "Pinned"],
              ["closed", "Closed"],
              ["archived", "Archived"],
            ].map(([key, label]) => (
              <div className="settings-row" key={key}>
                <span>{label}</span>
                <Switch checked={!!form[key]} onChange={(value) => set(key, value)} />
              </div>
            ))}
          </div>
          <div className="editor-actions">
            <Button onClick={remove}>Delete Topic</Button>
            <Button variant="primary" onClick={save}>
              <i className="ti ti-device-floppy" /> Save Topic
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

function AdminCustomize({ addLog, siteSettings, setSiteSettings }) {
  const [tab, setTab] = useState("themes");
  const [themes, setThemes] = useState([
    { id: 1, name: "Axioo Internal", description: "Clean internal theme with Axioo red and service teal.", colors: ["#ffffff", "#d71920", "#0f766e"] },
    { id: 2, name: "Service Dark", description: "Dark interface for low-light service environments.", colors: ["#101318", "#f87171", "#5eead4"] },
    { id: 3, name: "High Contrast", description: "Accessible palette with stronger contrast and clear actions.", colors: ["#000000", "#facc15", "#ffffff"] },
    { id: 4, name: "Platinum Desk", description: "Quiet operational palette for high-volume branch support.", colors: ["#f8fafc", "#334155", "#0284c7"] },
  ]);
  const [palette, setPalette] = useState({
    primary_color: siteSettings.primary_color,
    accent_color: siteSettings.accent_color,
    header_color: siteSettings.header_color,
  });
  const [branding, setBranding] = useState({
    title: siteSettings.title,
    site_description: siteSettings.site_description,
    logo_url: siteSettings.logo_url,
    logo_small_url: siteSettings.logo_small_url,
    favicon_url: siteSettings.favicon_url,
  });
  const [css, setCss] = useState(siteSettings.custom_css);
  const [html, setHtml] = useState(siteSettings.header_html);

  const updateSettings = (updates) => setSiteSettings((prev) => ({ ...prev, ...updates }));

  const activateTheme = (id) => {
    const theme = themes.find((item) => item.id === id);
    if (!theme) return;
    updateSettings({
      theme_name: theme.name,
      header_color: theme.colors[0],
      primary_color: theme.colors[1],
      accent_color: theme.colors[2],
    });
    setPalette({ primary_color: theme.colors[1], accent_color: theme.colors[2], header_color: theme.colors[0] });
    addLog("activate_theme", theme.name, "Activated a visual theme.", "ti-palette", "#7c3aed");
  };

  return (
    <div className="admin-stack">
      <div className="page-heading">
        <div>
          <h1>Customize</h1>
          <p>Manage themes, color palettes, logos, CSS/HTML, and email copy.</p>
        </div>
      </div>
      <section className="panel settings-panel">
        <div className="tab-strip">
          {[
            ["themes", "Themes"],
            ["colors", "Colors"],
            ["logos", "Logos"],
            ["code", "CSS/HTML"],
            ["email", "Email Templates"],
          ].map(([key, label]) => (
            <button key={key} className={tab === key ? "is-active" : ""} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>
        <div className="settings-body">
          {tab === "themes" && (
            <div className="theme-grid">
              {themes.map((theme) => (
                <section className="theme-card" key={theme.id}>
                  <div className="theme-preview">
                    {theme.colors.map((color) => (
                      <span key={color} style={{ background: color }} />
                    ))}
                  </div>
                  <strong>{theme.name}</strong>
                  <p>{theme.description}</p>
                  {siteSettings.theme_name === theme.name ? (
                    <span className="badge badge-blue">Active</span>
                  ) : (
                    <Button size="sm" variant="primary" onClick={() => activateTheme(theme.id)}>
                      Activate
                    </Button>
                  )}
                </section>
              ))}
            </div>
          )}
          {tab === "colors" && (
            <div className="settings-grid">
              {Object.entries(palette).map(([key, value]) => (
                <Field label={key.replace(/_/g, " ").replace(/^\w/, (match) => match.toUpperCase())} key={key}>
                  <input type="color" value={value} onChange={(event) => setPalette((prev) => ({ ...prev, [key]: event.target.value }))} />
                </Field>
              ))}
              <Button
                variant="primary"
                onClick={() => {
                  updateSettings(palette);
                  addLog("update_palette", "Color palette", "Updated active color palette.", "ti-color-swatch", "#2563eb");
                }}
              >
                Save Palette
              </Button>
            </div>
          )}
          {tab === "logos" && (
            <div className="settings-grid">
              <Field label="Header title">
                <input value={branding.title} onChange={(event) => setBranding((prev) => ({ ...prev, title: event.target.value }))} />
              </Field>
              <Field label="Header subtitle">
                <input value={branding.site_description} onChange={(event) => setBranding((prev) => ({ ...prev, site_description: event.target.value }))} />
              </Field>
              <Field label="Logo URL">
                <input value={branding.logo_url} onChange={(event) => setBranding((prev) => ({ ...prev, logo_url: event.target.value }))} placeholder="/logo.png or https://..." />
              </Field>
              <Field label="Small logo URL">
                <input
                  value={branding.logo_small_url}
                  onChange={(event) => setBranding((prev) => ({ ...prev, logo_small_url: event.target.value }))}
                  placeholder="/logo-small.png or https://..."
                />
              </Field>
              <Field label="Favicon URL">
                <input value={branding.favicon_url} onChange={(event) => setBranding((prev) => ({ ...prev, favicon_url: event.target.value }))} />
              </Field>
              <div className="logo-preview">{branding.logo_url ? <img src={branding.logo_url} alt="Logo preview" /> : <i className="ti ti-photo-up" />}</div>
              <Button
                variant="primary"
                onClick={() => {
                  updateSettings(branding);
                  addLog("update_branding", branding.title, "Updated header title and logo configuration.", "ti-photo", "#059669");
                }}
              >
                Save Branding
              </Button>
            </div>
          )}
          {tab === "code" && (
            <div className="code-grid">
              <Field label="Custom CSS">
                <textarea value={css} onChange={(event) => setCss(event.target.value)} rows={14} />
              </Field>
              <Field label="Header HTML">
                <textarea value={html} onChange={(event) => setHtml(event.target.value)} rows={14} />
              </Field>
              <Button
                variant="primary"
                onClick={() => {
                  updateSettings({ custom_css: css, header_html: html });
                  addLog("update_custom_code", "CSS/HTML", "Saved custom code.", "ti-code", "#0f766e");
                }}
              >
                Save CSS/HTML
              </Button>
            </div>
          )}
          {tab === "email" && <EmailTemplateEditor addLog={addLog} siteSettings={siteSettings} setSiteSettings={setSiteSettings} />}
        </div>
      </section>
    </div>
  );
}

function EmailTemplateEditor({ addLog, siteSettings, setSiteSettings }) {
  const [template, setTemplate] = useState("reply");
  const [body, setBody] = useState(siteSettings.email_template_reply);
  return (
    <div className="code-grid">
      <Field label="Template">
        <select value={template} onChange={(event) => setTemplate(event.target.value)}>
          <option value="reply">User replied</option>
          <option value="mention">User mentioned</option>
          <option value="digest">Digest</option>
          <option value="signup">Signup confirmation</option>
        </select>
      </Field>
      <Field label="Body">
        <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={12} />
      </Field>
      <Button
        variant="primary"
        onClick={() => {
          setSiteSettings((prev) => ({ ...prev, [`email_template_${template}`]: body }));
          addLog("update_email_template", template, "Saved email template.", "ti-mail-cog", "#7c3aed");
        }}
      >
        Save Template
      </Button>
    </div>
  );
}

const SITE_SETTINGS = {
  required: [
    ["title", "Site title", "text"],
    ["site_description", "Site description", "text"],
    ["contact_email", "Contact email", "text"],
    ["notification_email", "Notification email", "text"],
  ],
  branding: [
    ["logo_url", "Desktop logo URL", "text"],
    ["logo_small_url", "Small logo URL", "text"],
    ["favicon_url", "Favicon URL", "text"],
    ["theme_name", "Active theme name", "text"],
  ],
  login: [
    ["login_required", "Login required", "boolean"],
    ["allow_new_registrations", "Allow new registrations", "boolean"],
    ["must_approve_users", "Admin approval required", "boolean"],
    ["branch_signup_required", "Require branch profile on signup", "boolean"],
  ],
  posting: [
    ["min_topic_title_length", "Minimum topic title length", "number"],
    ["min_post_length", "Minimum post length", "number"],
    ["max_attachment_size_mb", "Maximum attachment size MB", "number"],
    ["allow_uncategorized_topics", "Allow uncategorized topics", "boolean"],
    ["post_menu", "Post menu actions", "text"],
  ],
  uploads: [
    ["allowed_upload_extensions", "Allowed upload extensions", "text"],
    ["max_attachment_size_mb", "Maximum attachment size MB", "number"],
  ],
  sharing: [
    ["share_links", "Share links", "text"],
    ["post_menu", "Post menu actions", "text"],
  ],
  interface: [
    ["top_menu", "Top menu", "text"],
    ["desktop_category_page_style", "Desktop category page style", "text"],
    ["default_locale", "Default locale", "text"],
    ["enable_animated_timeline", "Enable animated topic timeline", "boolean"],
    ["enable_rich_menu_animation", "Enable rich menu animation", "boolean"],
  ],
  security: [
    ["force_https", "Force HTTPS", "boolean"],
    ["require_2fa_for_staff", "Require 2FA for staff", "boolean"],
    ["content_security_policy", "Enable CSP", "boolean"],
    ["rate_limit_new_user_posts", "New user daily post limit", "number"],
  ],
  colors: [
    ["primary_color", "Primary color", "color"],
    ["accent_color", "Accent color", "color"],
    ["header_color", "Header color", "color"],
  ],
};

function AdminSiteSettings({ addLog, siteSettings, setSiteSettings }) {
  const [values, setValues] = useState(siteSettings);
  const [tab, setTab] = useState("required");
  const set = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));
  const save = () => {
    setSiteSettings((prev) => ({ ...prev, ...values }));
    addLog("update_site_settings", "Site Settings", `Saved ${tab} settings.`, "ti-settings", "#2563eb");
  };

  return (
    <div className="admin-stack">
      <div className="page-heading">
        <div>
          <h1>Site Settings</h1>
          <p>Core forum behavior, login, posting, and security options.</p>
        </div>
        <Button variant="primary" onClick={save}>
          <i className="ti ti-device-floppy" /> Save Settings
        </Button>
      </div>
      <section className="panel settings-panel">
        <div className="tab-strip">
          {Object.keys(SITE_SETTINGS).map((key) => (
            <button key={key} className={tab === key ? "is-active" : ""} onClick={() => setTab(key)}>
              {key}
            </button>
          ))}
        </div>
        <div className="settings-body">
          {SITE_SETTINGS[tab].map(([key, label, type]) => (
            <div className="settings-row" key={key}>
              <span>
                <strong>{label}</strong>
                <small>{key}</small>
              </span>
              {type === "boolean" ? (
                <Switch checked={!!values[key]} onChange={(value) => set(key, value)} />
              ) : type === "number" ? (
                <input type="number" value={values[key]} onChange={(event) => set(key, Number(event.target.value))} />
              ) : type === "color" ? (
                <input type="color" value={values[key] || "#d71920"} onChange={(event) => set(key, event.target.value)} />
              ) : (
                <input value={values[key] || ""} onChange={(event) => set(key, event.target.value)} />
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function AdminLogs({ logs }) {
  const [query, setQuery] = useState("");
  const [staff, setStaff] = useState("all");
  const staffOptions = ["all", ...new Set(logs.map((log) => log.staff))];
  const filtered = logs.filter((log) => {
    const matchesQuery = [log.action, log.target, log.detail].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesStaff = staff === "all" || log.staff === staff;
    return matchesQuery && matchesStaff;
  });

  return (
    <div className="admin-stack">
      <div className="page-heading">
        <div>
          <h1>Staff Logs</h1>
          <p>Audit user, category, topic, customization, and settings changes.</p>
        </div>
      </div>
      <section className="panel">
        <div className="admin-filter-row">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search log details..." />
          <select value={staff} onChange={(event) => setStaff(event.target.value)}>
            {staffOptions.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? "All staff" : option}
              </option>
            ))}
          </select>
        </div>
        <div className="log-list">
          {filtered.map((log) => (
            <div className="log-row" key={log.id}>
              <span style={{ color: log.color, background: `${log.color}18` }}>
                <i className={`ti ${log.icon}`} />
              </span>
              <div>
                <strong>{log.action}</strong>
                <p>{log.detail}</p>
                <small>
                  {log.staff} changed {log.target} · {log.created}
                </small>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function App() {
  const [mode, setMode] = useState("forum");
  const [page, setPage] = useState({ name: "home", id: null, extra: null });
  const [activeTab, setActiveTab] = useState("latest");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modal, setModal] = useState(null);
  const [loggedIn, setLoggedIn] = useState(() => store.get("session", false));
  const [currentUser, setCurrentUser] = useState(() => store.get("currentUser", "admin"));
  const [adminSection, setAdminSection] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [chatOpen, setChatOpen] = useState(false);

  const [categories, setCategories] = useState(() => store.get("categories", CATEGORIES_SEED));
  const [topics, setTopics] = useState(() => store.get("topics", TOPICS_SEED));
  const [users, setUsers] = useState(() => store.get("users", USERS_SEED));
  const [replies, setReplies] = useState(() => store.get("replies", REPLIES_SEED));
  const [logs, setLogs] = useState(() => store.get("logs", LOGS_SEED));
  const [chats, setChats] = useState(() => store.get("chats", CHAT_SEED));
  const [bookmarks, setBookmarks] = useState(() => store.get("bookmarks", [1, 3]));
  const [drafts, setDrafts] = useState(() => store.get("drafts", DRAFTS_SEED));
  const [siteSettings, setSiteSettings] = useState(() => store.get("siteSettings", {
    title: "Axioo IT Clinic Forum",
    site_description: "Community & Support Forum",
    logo_url: null,
    logo_small_url: null,
  }));

  useEffect(() => store.set("session", loggedIn), [loggedIn]);
  useEffect(() => store.set("currentUser", currentUser), [currentUser]);
  useEffect(() => store.set("categories", categories), [categories]);
  useEffect(() => store.set("topics", topics), [topics]);
  useEffect(() => store.set("users", users), [users]);
  useEffect(() => store.set("replies", replies), [replies]);
  useEffect(() => store.set("logs", logs), [logs]);
  useEffect(() => store.set("chats", chats), [chats]);
  useEffect(() => store.set("bookmarks", bookmarks), [bookmarks]);
  useEffect(() => store.set("drafts", drafts), [drafts]);
  useEffect(() => store.set("siteSettings", siteSettings), [siteSettings]);

  const currentUserObj = userByName(users, currentUser) || users[0];

  const nav = (name, id = null, extra = null) => {
    if (name === "home") {
      setActiveTab("latest");
      setSelectedCategory(id?.categoryId || null);
      setPage({ name: "home", id: null, extra: id || extra });
    } else {
      setPage({ name, id, extra });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addLog = (action, target, detail, icon = "ti-history", color = "#2563eb") => {
    setLogs((prev) => [
      {
        id: Date.now(),
        staff: currentUser,
        action,
        target,
        detail,
        created: "Just now",
        icon,
        color,
      },
      ...prev,
    ]);
  };

  const login = (identifier, password = "") => {
    const needle = identifier.trim().toLowerCase();
    const existing = users.find((user) => user.username.toLowerCase() === needle || user.email.toLowerCase() === needle);
    if (!existing) return { ok: false, error: "Akun belum terdaftar. Silakan signup sebagai cabang Platinum atau Gold." };
    if (existing.status === "suspended") return { ok: false, error: "Akun ini sedang suspended. Hubungi admin forum." };
    if (existing.password && existing.password !== password) return { ok: false, error: "Password tidak sesuai." };
    setCurrentUser(existing.username);
    setLoggedIn(true);
    setModal(null);
    return { ok: true };
  };

  const signup = (form) => {
    const email = form.email.trim().toLowerCase();
    const name = form.name.trim();
    const phone = form.phone.trim();
    if (!name || !email || !phone || !form.password) return { ok: false, error: "Nama, email, WhatsApp, dan password wajib diisi." };
    if (form.password.length < 6) return { ok: false, error: "Password minimal 6 karakter." };
    if (form.password !== form.confirmPassword) return { ok: false, error: "Konfirmasi password belum sama." };
    if (form.branchType === "platinum" && !form.branchCode) return { ok: false, error: "Pilih kode cabang Platinum." };
    if (form.branchType === "gold" && (!form.regionCode.trim() || !form.storeName.trim())) return { ok: false, error: "Gold wajib mengisi kode wilayah dan nama toko." };
    if (users.some((user) => user.email.toLowerCase() === email)) return { ok: false, error: "Email sudah terdaftar." };
    if (users.some((user) => user.phone === phone)) return { ok: false, error: "Nomor WhatsApp sudah terdaftar." };

    const baseUsername = slugify(email.split("@")[0] || name) || `member-${Date.now()}`;
    let username = baseUsername;
    let suffix = 2;
    while (users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
      username = `${baseUsername}-${suffix}`;
      suffix += 1;
    }
    const branch = PLATINUM_BRANCHES.find(([code]) => code === form.branchCode);
    const nextUser = {
      id: Math.max(...users.map((user) => user.id)) + 1,
      username,
      name,
      email,
      password: form.password,
      phone,
      branchType: form.branchType,
      branchCode: form.branchType === "platinum" ? form.branchCode : "",
      branchName: form.branchType === "platinum" ? branch?.[1] || "" : "",
      regionCode: form.branchType === "gold" ? form.regionCode.trim().toUpperCase() : "",
      storeName: form.branchType === "gold" ? form.storeName.trim() : "",
      role: "member",
      trustLevel: 1,
      status: "active",
      joined: "Today",
      lastSeen: "Just now",
      posts: 0,
      title: form.branchType === "platinum" ? "Axioo Care Platinum" : "Axioo Care Gold",
      bio: "",
      location: form.branchType === "platinum" ? branch?.[1] || "" : form.regionCode.trim().toUpperCase(),
      website: "",
      permissions: {},
      preferences: {},
    };
    setUsers((prev) => [nextUser, ...prev]);
    setCurrentUser(username);
    setLoggedIn(true);
    setModal(null);
    return { ok: true };
  };

  const logout = () => {
    setLoggedIn(false);
    setChatOpen(false);
    nav("home");
  };

  const publishTopic = (draft) => {
    const nextId = Math.max(...topics.map((topic) => topic.id)) + 1;
    const nextTopic = {
      id: nextId,
      title: draft.title,
      categoryId: Number(draft.categoryId),
      author: draft.author,
      views: 0,
      replies: 0,
      activity: "Just now",
      pinned: false,
      closed: false,
      archived: false,
      tags: [],
      body: draft.body,
      attachments: draft.attachments || [],
    };
    setTopics((prev) => [nextTopic, ...prev]);
    setReplies((prev) => ({ ...prev, [nextId]: [] }));
    setModal(null);
    nav("topic", nextId);
  };

  const saveDraft = (draft) => {
    setDrafts((prev) => [{ ...draft, id: Date.now(), updated: "Just now" }, ...prev]);
  };

  const toggleBookmark = (topicId) => {
    setBookmarks((prev) => (prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]));
  };

  const notifications = [
    { id: 1, title: "Mention in BIOS v2.1.0 stable release notes", text: "bios_team mentioned you in Firmware.", topicId: 8 },
    { id: 2, title: "Reply in Welcome to the Axioo IT Clinic Forum", text: "senior_tech replied to a topic you are watching.", topicId: 1 },
    { id: 3, title: "Admin notice", text: "Profile preferences are now available from the avatar menu.", topicId: null },
  ];

  if (!loggedIn) {
    return <AuthGate onLogin={login} onSignup={signup} />;
  }

  if (mode === "admin" && loggedIn) {
    return (
      <AdminShell
        section={adminSection}
        setSection={setAdminSection}
        onExit={() => setMode("forum")}
        currentUser={currentUser}
        users={users}
        setUsers={setUsers}
        categories={categories}
        setCategories={setCategories}
        topics={topics}
        setTopics={setTopics}
        logs={logs}
        addLog={addLog}
      />
    );
  }

  return (
    <div className="app">
      <Header
        loggedIn={loggedIn}
        currentUser={currentUser}
        currentUserObj={currentUserObj}
        siteSettings={siteSettings}
        query={query}
        setQuery={setQuery}
        nav={nav}
        onNewTopic={() => (loggedIn ? setModal("newTopic") : setModal("login"))}
        onLogin={() => setModal("login")}
        onSignup={() => setModal("signup")}
        onLogout={logout}
        onAdmin={() => setMode("admin")}
        onChat={() => setChatOpen((value) => !value)}
        chatOpen={chatOpen}
      />

      <div className="forum-layout">
        <ForumSidebar
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          loggedIn={loggedIn}
          onLogin={() => setModal("login")}
        />
        <main className="forum-main">
          {page.name === "home" && (
            <ForumHome
              topics={topics}
              categories={categories}
              users={users}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              nav={nav}
              bookmarks={bookmarks}
              toggleBookmark={toggleBookmark}
            />
          )}
          {page.name === "topic" && (
            <TopicDetail
              topicId={page.id}
              topics={topics}
              setTopics={setTopics}
              categories={categories}
              users={users}
              replies={replies}
              setReplies={setReplies}
              currentUser={currentUser}
              loggedIn={loggedIn}
              nav={nav}
              bookmarks={bookmarks}
              toggleBookmark={toggleBookmark}
              onLogin={() => setModal("login")}
            />
          )}
          {page.name === "profile" && (
            <PublicProfile username={page.id || currentUser} users={users} topics={topics} replies={replies} categories={categories} currentUser={currentUser} nav={nav} />
          )}
          {page.name === "profileSettings" && <ProfileSettingsPage users={users} setUsers={setUsers} currentUser={currentUser} setCurrentUser={setCurrentUser} />}
          {["notifications", "drafts", "bookmarks"].includes(page.name) && (
            <UserAreaPage
              type={page.name}
              topics={topics}
              categories={categories}
              drafts={drafts}
              bookmarks={bookmarks}
              notifications={notifications}
              nav={nav}
              onDraftEdit={() => setModal("newTopic")}
            />
          )}
          {page.name === "search" && <SearchPage initialQuery={page.id || query} topics={topics} categories={categories} users={users} nav={nav} />}
          {page.name === "chat" && <ChatFullPage chats={chats} setChats={setChats} currentUser={currentUser} />}
        </main>
      </div>

      {chatOpen && (
        <ChatPopup
          chats={chats}
          setChats={setChats}
          currentUser={currentUser}
          onClose={() => setChatOpen(false)}
          onMaximize={() => {
            setChatOpen(false);
            nav("chat");
          }}
        />
      )}

      {modal === "login" && <LoginModal onClose={() => setModal(null)} onLogin={login} onSignup={() => setModal("signup")} />}
      {modal === "signup" && <SignupModal onClose={() => setModal(null)} onSignup={signup} onLogin={() => setModal("login")} />}
      {modal === "newTopic" && (
        <TopicComposer categories={categories} currentUser={currentUser} onClose={() => setModal(null)} onPost={publishTopic} onDraft={saveDraft} />
      )}
    </div>
  );
}

export default App;
