// Language switcher: Indonesian (default) <-> English.
//
// The Indonesian text lives in index.html and is read from the page when it
// loads, so only the English text is kept here. Every element marked with
// data-i18n="key" gets its content from the matching key below, and
// data-i18n-title="key" does the same for the element's tooltip, and
// data-i18n-aria="key" for its screen-reader label (aria-label).
(function () {
  const STORAGE_KEY = "portfolio-lang";

  const en = {
    "meta.title": "EzraAlfa - Portfolio",

    "nav.home": "Home",
    "nav.about": "About",
    "nav.achievements": "Achievements",
    "nav.projects": "Projects",

    "hero.greeting": "Hi, There!",
    "hero.greetingTitle": "Hello, How are you?",
    "hero.title": "I'm <span>Ezra Alfa Anugrahni</span>",
    "hero.p1":
      "I am an undergraduate Information Systems student at Universitas Amikom Yogyakarta with an interest in creative multimedia, visual design, and digital technology.",
    "hero.p2":
      "I have experience in graphic design, video editing, content creation, and interactive media development. I am also actively exploring UI/UX design, app development, and the use of AI to support creative processes and digital product development.",
    "hero.portfolio": "Download Portfolio",
    "hero.cv": "Download CV",
    "hero.cvSoon": "Coming soon",
    "hero.p3":
      "I enjoy combining creativity and technology to turn ideas into work that is engaging, functional, and meaningful. As an adaptable and curious person, I am open to feedback, collaboration, and opportunities to keep learning and growing.",

    "about.label": "About Me",
    "about.title": "I am a <span>Creative Developer</span>",
    "about.p1":
      "Hi! I'm Ezra Alfa Anugrahni, an undergraduate Information Systems student at Universitas Amikom Yogyakarta with an interest in creative multimedia, visual design, and digital technology development.",
    "about.p2":
      "I enjoy combining creativity and technology through graphic design, video editing, UI/UX design, and building interactive media and applications. I am also actively exploring website and app development and the use of Artificial Intelligence (AI).",
    "about.p3":
      "With strong curiosity and a passion for learning, I strive to turn ideas into digital work that is engaging, functional, and meaningful. Through this portfolio, I want to share my journey, my experiences, and the work I have created.",

    "achievements.title": "My <span>Achievements</span>",
    "achv.photos": "Photos",
    "achv.certificates": "Certificates",
    "achv.enlarge": "Click to enlarge",
    "achv.prevPhoto": "Previous photo",
    "achv.nextPhoto": "Next photo",
    "achv.prevCert": "Previous certificate",
    "achv.nextCert": "Next certificate",
    "achv.close": "Close",

    "projects.title": "My <span>Projects</span>",
    "projects.web": "💻 Web &amp; Application Development",
    "projects.game": "🎮 Game &amp; Interactive Media",
    "projects.uiux": "🎨 UI/UX Design",
    "projects.multimedia": "🎬 Creative Multimedia",
    "projects.business": "💼 Business &amp; Innovation",
    "projects.open": "View Projects",
    "projects.back": "Back to Projects",
    "projects.btnWeb": "Website",
    "projects.btnApp": "Download App",
    "projects.unavailable": "Not available yet",
    "projects.locked": "Coming soon",
    "projects.prev": "Previous project",
    "projects.next": "Next project",
    "projects.empty": "Projects in this category are coming soon.",

    "footer.copyright":
      "Copyright &copy; 2023 - EzraAlfaAnugrahni - All Rights Reserved.",
    "footer.theme1": "Theme 1",
    "footer.theme2": "Theme 2",
  };

  // Extra English text registered by other scripts (project descriptions).
  Object.assign(en, window.PORTFOLIO_I18N || {});

  const textNodes = document.querySelectorAll("[data-i18n]");
  const titleNodes = document.querySelectorAll("[data-i18n-title]");
  const ariaNodes = document.querySelectorAll("[data-i18n-aria]");

  const id = { "meta.title": document.title };
  textNodes.forEach((el) => (id[el.dataset.i18n] = el.innerHTML.trim()));
  titleNodes.forEach((el) => (id[el.dataset.i18nTitle] = el.title));
  ariaNodes.forEach((el) => (id[el.dataset.i18nAria] = el.getAttribute("aria-label")));

  const dictionaries = { id, en };

  const toggle = document.getElementById("langToggle");
  const toggleLabel = toggle.querySelector(".lang-toggle__label");

  function applyLanguage(lang) {
    const dict = dictionaries[lang];

    textNodes.forEach((el) => {
      const value = dict[el.dataset.i18n];
      if (value !== undefined) el.innerHTML = value;
    });
    titleNodes.forEach((el) => {
      const value = dict[el.dataset.i18nTitle];
      if (value !== undefined) el.title = value;
    });
    ariaNodes.forEach((el) => {
      const value = dict[el.dataset.i18nAria];
      if (value !== undefined) el.setAttribute("aria-label", value);
    });

    document.title = dict["meta.title"];
    document.documentElement.lang = lang;

    // The button names the language it switches to.
    const next = lang === "id" ? "en" : "id";
    const hint = lang === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia";
    toggleLabel.textContent = next.toUpperCase();
    toggle.setAttribute("aria-label", hint);
    toggle.title = hint;
    toggle.dataset.lang = lang;

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Storage can be blocked (private mode); the switch still works.
    }
  }

  toggle.addEventListener("click", () => {
    applyLanguage(toggle.dataset.lang === "id" ? "en" : "id");
  });

  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (e) {}
  applyLanguage(saved === "en" ? "en" : "id");
})();
