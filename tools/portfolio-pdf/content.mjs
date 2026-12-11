// Wording that only the PDF has.
//
// The website's own texts, projects, achievements and links are read from the
// site when the PDF is built (see build.mjs). This file holds the rest: the
// section labels, and facts the site states in its prose or shows inside its
// project banners rather than as data. Nothing here may say more than the
// site does: every entry with a `source` is checked against the site's text
// on each build, and the build stops if the site no longer says it.

export const SITE_URL = "https://ezraportfolio-eta.vercel.app/";
export const OUTPUT_NAME = "Ezra-Alfa-Anugrahni-Portfolio.pdf";
export const DOCUMENT_LABEL = "Portofolio";

// Section headings: a short English label over the Indonesian title, in the
// "<word> <span>Saya</span>" shape the site uses for its own section titles.
export const SECTIONS = {
  about: { number: "01", label: "About Me" },
  skills: { number: "02", label: "Skills & Expertise", title: "Keahlian <span>Saya</span>" },
  education: { number: "03", label: "Education", title: "Pendidikan <span>Saya</span>" },
  experience: { number: "04", label: "Experience", title: "Pengalaman <span>Saya</span>" },
  projects: { number: "05", label: "My Projects" },
  achievements: { number: "06", label: "Achievements" },
  contact: { number: "07", label: "Contact", title: "Kontak <span>Saya</span>" },
};

// "Saya memiliki pengalaman dalam desain grafis, video editing, content
// creation, serta pengembangan media interaktif." (home page, second paragraph)
export const SKILLS_EXPERIENCED = {
  heading: "Berpengalaman dalam",
  items: [
    { icon: "solid/pen-nib", label: "Desain Grafis", source: "desain grafis" },
    { icon: "solid/film", label: "Video Editing", source: "video editing" },
    { icon: "solid/camera", label: "Content Creation", source: "content creation" },
    { icon: "solid/gamepad", label: "Pengembangan Media Interaktif", source: "pengembangan media interaktif" },
  ],
};

// "Saya juga aktif mengeksplorasi UI/UX design, pengembangan aplikasi, dan
// pemanfaatan AI ..." (home page) and "... pengembangan website, aplikasi,
// dan pemanfaatan Artificial Intelligence (AI)." (about section)
export const SKILLS_EXPLORING = {
  heading: "Aktif mengeksplorasi",
  items: [
    { icon: "solid/object-group", label: "UI/UX Design", source: "UI/UX design" },
    { icon: "solid/code", label: "Pengembangan Website & Aplikasi", source: "pengembangan website, aplikasi" },
    { icon: "solid/robot", label: "Pemanfaatan Artificial Intelligence (AI)", source: "pemanfaatan Artificial Intelligence (AI)" },
  ],
};

// "... ketertarikan pada bidang multimedia kreatif, desain visual, dan
// teknologi digital." (home page, first paragraph)
export const INTERESTS = [
  { label: "Multimedia kreatif", source: "multimedia kreatif" },
  { label: "Desain visual", source: "desain visual" },
  { label: "Teknologi digital", source: "teknologi digital" },
];

// "... mahasiswa S1 Sistem Informasi Universitas Amikom Yogyakarta ..."
export const EDUCATION = {
  degree: "S1 Sistem Informasi",
  school: "Universitas Amikom Yogyakarta",
  status: "Mahasiswa",
  source: "mahasiswa S1 Sistem Informasi Universitas Amikom Yogyakarta",
};

// Platform names; the labels on download links are the ones the site's
// download menu shows.
export const PLATFORMS = [
  { key: "mac", icon: "brands/apple", name: "macOS", label: "macOS (.dmg)" },
  { key: "windows", icon: "brands/windows", name: "Windows", label: "Windows (.exe)" },
  { key: "android", icon: "brands/android", name: "Android", label: "Android (.apk)" },
];

// Text printed inside each project's banner image (assets/img/projects/),
// keyed by the image's file name. Copied as written there, so it can be
// selected and read at any zoom; the description itself comes from the site's
// project data when it has one.
export const PROJECT_BANNER_TEXT = {
  "sagi-worship": {
    features: ["Presentasi", "Lagu", "Media", "Playlist"],
  },
  "laptop-health-check": {
    tagline: "Hardware Diagnostic Software",
    features: ["Hardware Diagnostics", "Interactive Testing", "Security Check", "Portable Application", "Report Generator", "100% Offline"],
  },
  "clean-smart": {
    features: ["Sisa Aplikasi", "Cache Sistem", "File Duplikat", "File Besar"],
  },
  "social-saver": {
    tagline: "Social Media Downloader",
    features: ["Unduh Video", "Unduh Gambar", "Konversi ke Audio (MP3)"],
  },
  "7kaih-aba": {
    tagline: "Media Pembelajaran Interaktif untuk Pengenalan 7 Kebiasaan Anak Indonesia Hebat",
    features: ["3 Kategori Permainan", "Materi 7 Kebiasaan", "Untuk Anak TK (3–5 Tahun)"],
  },
  "ar-mamalia": {
    tagline: "Game Edukasi Interaktif Pengenalan Hewan Mamalia Berbasis Augmented Reality (AR)",
    features: ["AR Learning", "Pengenalan Hewan Mamalia", "Game Edukasi Interaktif", "Bilingual (ID/EN)"],
  },
  jgar: {
    tagline: "Aplikasi Informasi & Media Interaktif Jenang Gemi",
    features: ["AR Experience", "Video Content", "Informasi Produk", "Kategori Produk"],
  },
};

// Social networks, recognised by the host of the links in the site's hero.
export const SOCIAL_NETWORKS = [
  { host: "instagram.com", name: "Instagram", icon: "brands/instagram" },
  { host: "tiktok.com", name: "TikTok", icon: "brands/tiktok" },
  // The profile's address has no readable name: a label stands in for it,
  // alone (handle) or next to the word "Facebook" (value).
  { host: "facebook.com", name: "Facebook", icon: "brands/facebook", handle: "Profil Facebook", value: "Lihat profil", keepQuery: true },
];

// Small fixed labels.
export const LABELS = {
  cover: "Sampul",
  profile: "Profil Singkat",
  name: "Nama",
  role: "Peran",
  education: "Pendidikan",
  interests: "Minat",
  website: "Website",
  platforms: "Platform proyek",
  activities: "Kompetisi & kegiatan",
  seeOnWebsite: "Lihat di website",
  download: "Unduh Aplikasi",
  otherCategories: "Kategori lainnya",
  projects: "proyek",
  statProjects: "Aplikasi & game",
  statWins: "Juara lomba",
  statScholarship: "Beasiswa",
  statCertificates: "Sertifikat",
};
