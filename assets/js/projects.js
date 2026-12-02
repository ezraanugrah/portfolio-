// Categories and projects for "My Projects".
//
// CATEGORIES are the cards on the home page, in order. Each card opens
// category.html?c=<key>, which lists that category's projects.
// Titles here are Indonesian; the English ones are in i18n.js ("projects.<key>").
// buttons: which buttons each project shows, "web" (Website) and/or "app"
// (Unduh Aplikasi); both when left out.
// locked: true shows the card greyed out with a lock ("coming soon") and
// keeps its page closed; remove it when the category is ready.
const CATEGORIES = [
  { key: "web", icon: "fa-code", title: "💻 Pengembangan Web &amp; Aplikasi", buttons: ["app"] },
  { key: "game", icon: "fa-gamepad", title: "🎮 Game &amp; Media Interaktif", buttons: ["app"] },
  { key: "uiux", icon: "fa-object-group", title: "🎨 Desain UI/UX", locked: true },
  { key: "multimedia", icon: "fa-photo-film", title: "🎬 Multimedia Kreatif", locked: true },
  { key: "business", icon: "fa-lightbulb", title: "💼 Bisnis &amp; Inovasi", locked: true },
];

// To add a project, copy one { ... } block into the right category:
//   title : project name (used as the image's alt text)
//   description : optional { id: "...", en: "..." }, shown in the box while
//           there is no image
//   image : preview image path, e.g. "assets/img/projects/my-app.png"
//           (leave "" to show the empty preview box)
//   web   : website link, or "" if there is none
//   app   : the app file visitors can download: a file kept in this site,
//           e.g. "assets/apps/my-app.apk", or a direct download link
//           (such as a GitHub release file); "" if there is none.
//           For several versions, list them (any of mac, windows, android):
//           { mac: "assets/apps/App.dmg", windows: "assets/apps/App.exe" }
//           and the button opens a small menu to pick one.
//   webLocked / appLocked : true keeps that button locked ("coming soon")
//           even when its link or files are set
//
// A link left as "" shows its button greyed out as "not available yet".
// A category with more than one project shows them in a slider.
const PROJECTS = {
  web: [
    {
      title: "SAGI WORSHIP - Worship Presentation Software",
      image: "assets/img/projects/sagi-worship.webp",
      web: "https://sagi-worship.vercel.app/",
      // Website button is switched off for now; set to false to open it.
      webLocked: true,
      // Desktop versions built from tools/sagi-worship-mac and tools/sagi-worship-windows.
      app: {
        mac: "assets/apps/SAGI-WORSHIP.dmg",
        windows: "assets/apps/SAGI-WORSHIP.exe",
      },
      // Downloads are switched off for now; set to false to open them.
      appLocked: true,
    },
    {
      title: "Laptop Health Check",
      description: {
        id: "Aplikasi diagnostik kesehatan laptop.",
        en: "A laptop health diagnostic app.",
      },
      image: "assets/img/projects/laptop-health-check.webp",
      web: "https://laptop-health-check.vercel.app/",
      // Mac version (Intel and Apple Silicon); add windows: "...exe" when it's ready.
      app: {
        mac: "assets/apps/LaptopHealthCheck-0.1.0-universal.dmg",
      },
    },
    {
      title: "Clean Smart - Storage Cleaner Application",
      image: "assets/img/projects/clean-smart.webp",
      web: "",
      // Mac version 1.1.0 (Intel and Apple Silicon, macOS 14 or newer).
      app: {
        mac: "assets/apps/CleanSmart-1.1.0.dmg",
      },
    },
    {
      title: "Social Saver",
      description: {
        id: "Website untuk menyimpan video dan foto dari postingan publik Instagram, TikTok, dan Pinterest.",
        en: "A website for saving videos and photos from public Instagram, TikTok and Pinterest posts.",
      },
      image: "assets/img/projects/social-saver.webp",
      web: "https://save-vid-six.vercel.app/",
      // Android app that shows the site; built from tools/social-saver-android.
      app: {
        android: "assets/apps/SocialSaver-1.0-android.apk",
      },
    },
  ],
  game: [
    {
      title: "7KAIH'ABA",
      image: "assets/img/projects/7kaih-aba.webp",
      // Files are too big for the site, so they live in a GitHub release.
      app: {
        mac: "https://github.com/ezraanugrah/portfolio-/releases/download/7kaih-aba-v1.0/7KAIHABA-1.0-mac.dmg",
        windows: "https://github.com/ezraanugrah/portfolio-/releases/download/7kaih-aba-v1.0/7KAIHABA-1.0-win.exe",
        android: "https://github.com/ezraanugrah/portfolio-/releases/download/7kaih-aba-v1.0/7KAIHABA-1.0-android.apk",
      },
    },
    {
      title: "Game ARMamalia",
      image: "assets/img/projects/ar-mamalia.webp",
      app: {
        android: "https://github.com/ezraanugrah/portfolio-/releases/download/ar-mamalia/ARMamalia-android.apk",
      },
    },
    {
      title: "JGAR",
      image: "assets/img/projects/jgar.webp",
      app: {
        android: "https://github.com/ezraanugrah/portfolio-/releases/download/jgar/JGAR-android.apk",
      },
    },
  ],
  uiux: [],
  multimedia: [],
  business: [],
};

(function () {
  // Indonesian is the default text; i18n.js (loaded after this file) reads it
  // from the page and swaps in English using the same data-i18n keys.
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (name === "html") node.innerHTML = value;
      else node.setAttribute(name, value);
    }
    children.forEach((child) => node.appendChild(child));
    return node;
  }

  // ---- Home page: category cards ----

  function categoryCard(category) {
    const icon = el("div", { class: "projects-card-box__icons" }, [
      el("i", { class: `fa-solid ${category.icon}`, "aria-hidden": "true" }),
    ]);
    const title = el("div", { class: "projects-card-box__desc" }, [
      el("h4", { "data-i18n": `projects.${category.key}`, html: category.title }),
    ]);

    if (category.locked) {
      // Not ready yet: shown, but not a link.
      return el("div", {
        class: "projects-card-box is-locked",
        "aria-disabled": "true",
        title: "Segera hadir",
        "data-i18n-title": "projects.locked",
      }, [
        el("i", { class: "fa-solid fa-lock projects-card-box__lock", "aria-hidden": "true" }),
        icon,
        title,
        el("div", { class: "projects-card-box__more" }, [
          el("i", { class: "fa-solid fa-lock", "aria-hidden": "true" }),
          el("span", { "data-i18n": "projects.locked", html: "Segera hadir" }),
        ]),
      ]);
    }

    return el("a", { class: "projects-card-box", href: `category.html?c=${category.key}` }, [
      icon,
      title,
      el("div", { class: "projects-card-box__more" }, [
        el("span", { "data-i18n": "projects.open", html: "Lihat Proyek" }),
        el("i", { class: "fa-solid fa-arrow-right", "aria-hidden": "true" }),
      ]),
    ]);
  }

  const cardList = document.getElementById("projectCategories");
  if (cardList) {
    CATEGORIES.forEach((category) => cardList.appendChild(categoryCard(category)));
  }

  // ---- Category page: projects of one category ----

  // A greyed-out button with a lock: the link exists but isn't open yet.
  function lockedButton(i18nKey, label) {
    return el(
      "span",
      {
        class: "project-item__link is-disabled",
        "aria-disabled": "true",
        title: "Segera hadir",
        "data-i18n-title": "projects.locked",
      },
      [
        el("i", { class: "fa-solid fa-lock", "aria-hidden": "true" }),
        el("span", { "data-i18n": i18nKey, html: label }),
      ]
    );
  }

  function linkButton(url, icon, i18nKey, label, download = false) {
    const content = [
      el("i", { class: `fa-solid ${icon}`, "aria-hidden": "true" }),
      el("span", { "data-i18n": i18nKey, html: label }),
    ];
    if (url) {
      // Website links open in a new tab; app files are downloaded.
      const attrs = download
        ? { class: "project-item__link", href: url, download: "" }
        : { class: "project-item__link", href: url, target: "_blank", rel: "noopener" };
      return el("a", attrs, content);
    }
    return el(
      "span",
      {
        class: "project-item__link is-disabled",
        "aria-disabled": "true",
        title: "Belum tersedia",
        "data-i18n-title": "projects.unavailable",
      },
      content
    );
  }

  // Download options shown when a project has more than one app file.
  const PLATFORMS = [
    { key: "mac", icon: "fa-apple", label: "macOS (.dmg)" },
    { key: "windows", icon: "fa-windows", label: "Windows (.exe)" },
    { key: "android", icon: "fa-android", label: "Android (.apk)" },
  ];

  function downloadButton(app, locked) {
    const label = ["projects.btnApp", "Unduh Aplikasi"];
    if (locked) return lockedButton(...label);
    if (!app || typeof app === "string") {
      return linkButton(app, "fa-download", ...label, true);
    }

    const options = PLATFORMS.filter((p) => app[p.key]).map((p) =>
      el("a", { class: "project-item__menu-item", role: "menuitem", href: app[p.key], download: "" }, [
        el("i", { class: `fa-brands ${p.icon}`, "aria-hidden": "true" }),
        el("span", {}, [document.createTextNode(p.label)]),
      ])
    );
    const menu = el("div", { class: "project-item__menu", role: "menu" }, options);
    menu.hidden = true;
    const toggle = el(
      "button",
      { type: "button", class: "project-item__link", "aria-haspopup": "menu", "aria-expanded": "false" },
      [
        el("i", { class: "fa-solid fa-download", "aria-hidden": "true" }),
        el("span", { "data-i18n": label[0], html: label[1] }),
        el("i", { class: "fa-solid fa-chevron-up project-item__caret", "aria-hidden": "true" }),
      ]
    );
    const wrapper = el("div", { class: "project-item__download" }, [menu, toggle]);

    const setOpen = (open) => {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(menu.hidden));
    options.forEach((option) => option.addEventListener("click", () => setOpen(false)));
    document.addEventListener("click", (event) => {
      if (!wrapper.contains(event.target)) setOpen(false);
    });
    wrapper.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.focus();
      }
    });
    return wrapper;
  }

  // English text for project descriptions; i18n.js adds these to its dictionary.
  window.PORTFOLIO_I18N = window.PORTFOLIO_I18N || {};

  function descriptionText(project) {
    if (!project.description) return null;
    const key = `project.${project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.desc`;
    window.PORTFOLIO_I18N[key] = project.description.en;
    const node = el("span", { class: "project-item__desc", "data-i18n": key });
    node.textContent = project.description.id;
    return node;
  }

  function projectItem(project, index, total, category) {
    const buttons = category.buttons || ["web", "app"];
    // Without an image, the box shows the project name and description.
    const description = descriptionText(project);
    const preview = project.image
      ? el("img", { src: project.image, alt: project.title, loading: "lazy" })
      : el("div", { class: "project-item__placeholder" }, [
          el("i", { class: "fa-regular fa-image", "aria-hidden": "true" }),
          el("span", { class: "project-item__name" }, [document.createTextNode(project.title)]),
          ...(description ? [description] : []),
        ]);

    return el("article", {
      class: "project-item",
      role: "group",
      "aria-roledescription": "slide",
      "aria-label": `${project.title} (${index + 1} / ${total})`,
    }, [
      el("div", { class: "project-item__preview" }, [preview]),
      el("div", { class: "project-item__links" }, [
        ...(buttons.includes("web")
          ? [
              project.webLocked
                ? lockedButton("projects.btnWeb", "Website")
                : linkButton(project.web, "fa-globe", "projects.btnWeb", "Website"),
            ]
          : []),
        ...(buttons.includes("app") ? [downloadButton(project.app, project.appLocked)] : []),
      ]),
    ]);
  }

  // Slider: one project per slide. Swipe or scroll sideways on touchpads and
  // phones; arrow buttons, dots and the keyboard arrows work everywhere.
  function projectCarousel(items, category) {
    const slides = items.map((project, i) => projectItem(project, i, items.length, category));
    const track = el(
      "div",
      { class: "project-carousel__track", tabindex: "0", "aria-label": category.title.replace(/&amp;/g, "&") },
      slides
    );
    const carousel = el(
      "div",
      { class: "project-carousel", role: "region", "aria-roledescription": "carousel" },
      [track]
    );
    if (items.length < 2) return carousel;

    carousel.classList.add("has-nav");

    const navButton = (dir, icon, key, label) =>
      el(
        "button",
        {
          type: "button",
          class: `project-carousel__nav project-carousel__nav--${dir}`,
          title: label,
          "aria-label": label,
          "data-i18n-title": key,
          "data-i18n-aria": key,
        },
        [el("i", { class: `fa-solid ${icon}`, "aria-hidden": "true" })]
      );
    const prev = navButton("prev", "fa-chevron-left", "projects.prev", "Proyek sebelumnya");
    const next = navButton("next", "fa-chevron-right", "projects.next", "Proyek berikutnya");

    // The arrows sit on the preview box; this overlay has the box's shape.
    carousel.appendChild(el("div", { class: "project-carousel__overlay" }, [prev, next]));

    const dots = slides.map((_, i) =>
      el("button", {
        type: "button",
        class: "project-carousel__dot",
        "aria-label": `${i + 1} / ${slides.length}`,
      })
    );
    carousel.appendChild(el("div", { class: "project-carousel__dots" }, dots));

    let current = 0;

    function goTo(index) {
      const i = Math.max(0, Math.min(slides.length - 1, index));
      track.scrollTo({ left: slides[i].offsetLeft, behavior: "smooth" });
    }

    function update() {
      // Distance between two slides; 0 until the slider has been laid out.
      const step = slides[1].offsetLeft - slides[0].offsetLeft;
      const index = step > 0 ? Math.round(track.scrollLeft / step) : 0;
      current = Math.max(0, Math.min(slides.length - 1, index));
      dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === current)));
      prev.disabled = current === 0;
      next.disabled = current === slides.length - 1;
    }

    prev.addEventListener("click", () => goTo(current - 1));
    next.addEventListener("click", () => goTo(current + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(current - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(current + 1);
      }
    });

    let frame = 0;
    track.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    });
    window.addEventListener("resize", update);
    update();

    return carousel;
  }

  const page = document.getElementById("categoryPage");
  if (page) {
    const key = new URLSearchParams(location.search).get("c");
    const category = CATEGORIES.find((c) => c.key === key);
    if (!category || category.locked) {
      location.replace("index.html#projects");
      return;
    }

    const items = PROJECTS[category.key] || [];
    const body = items.length
      ? projectCarousel(items, category)
      : el("p", {
          class: "project-panel__empty",
          "data-i18n": "projects.empty",
          html: "Proyek untuk kategori ini segera hadir.",
        });

    page.append(
      el("a", { class: "category-page__back", href: "index.html#projects" }, [
        el("i", { class: "fa-solid fa-arrow-left", "aria-hidden": "true" }),
        el("span", { "data-i18n": "projects.back", html: "Kembali ke Proyek" }),
      ]),
      el("div", { class: "category-page__icon" }, [
        el("i", { class: `fa-solid ${category.icon}`, "aria-hidden": "true" }),
      ]),
      el("h2", {
        class: "category-page__title",
        "data-i18n": `projects.${category.key}`,
        html: category.title,
      }),
      body
    );
  }
})();
