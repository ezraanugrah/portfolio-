// Categories and projects for "My Projects".
//
// CATEGORIES are the cards on the home page, in order. Each card opens
// category.html?c=<key>, which lists that category's projects.
// Titles here are Indonesian; the English ones are in i18n.js ("projects.<key>").
const CATEGORIES = [
  { key: "web", icon: "fa-code", title: "💻 Pengembangan Web &amp; Aplikasi" },
  { key: "game", icon: "fa-gamepad", title: "🎮 Game &amp; Media Interaktif" },
  { key: "uiux", icon: "fa-object-group", title: "🎨 Desain UI/UX" },
  { key: "multimedia", icon: "fa-photo-film", title: "🎬 Multimedia Kreatif" },
  { key: "business", icon: "fa-lightbulb", title: "💼 Bisnis &amp; Inovasi" },
];

// To add a project, copy one { ... } block into the right category:
//   title : project name (used as the image's alt text)
//   image : preview image path, e.g. "assets/img/projects/my-app.png"
//           (leave "" to show the empty preview box)
//   web   : website link, or "" if there is none
//   app   : app link (Play Store, App Store, APK download...), or "" if none
//
// A link left as "" shows its button greyed out as "not available yet".
const PROJECTS = {
  web: [
    // Placeholder so the layout is visible; replace with real projects.
    { title: "Contoh Proyek", image: "", web: "", app: "" },
  ],
  game: [],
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
    return el("a", { class: "projects-card-box", href: `category.html?c=${category.key}` }, [
      el("div", { class: "projects-card-box__icons" }, [
        el("i", { class: `fa-solid ${category.icon}`, "aria-hidden": "true" }),
      ]),
      el("div", { class: "projects-card-box__desc" }, [
        el("h4", { "data-i18n": `projects.${category.key}`, html: category.title }),
      ]),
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

  function linkButton(url, icon, i18nKey, label) {
    const content = [
      el("i", { class: `fa-solid ${icon}`, "aria-hidden": "true" }),
      el("span", { "data-i18n": i18nKey, html: label }),
    ];
    if (url) {
      return el(
        "a",
        { class: "project-item__link", href: url, target: "_blank", rel: "noopener" },
        content
      );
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

  function projectItem(project) {
    const preview = project.image
      ? el("img", { src: project.image, alt: project.title, loading: "lazy" })
      : el("div", { class: "project-item__placeholder" }, [
          el("i", { class: "fa-regular fa-image", "aria-hidden": "true" }),
          el("span", { "data-i18n": "projects.preview", html: "Pratinjau proyek" }),
        ]);

    return el("article", { class: "project-item", "aria-label": project.title }, [
      el("div", { class: "project-item__preview" }, [preview]),
      el("div", { class: "project-item__links" }, [
        linkButton(project.web, "fa-globe", "projects.btnWeb", "Lihat Website"),
        linkButton(project.app, "fa-mobile-screen", "projects.btnApp", "Lihat Aplikasi"),
      ]),
    ]);
  }

  const page = document.getElementById("categoryPage");
  if (page) {
    const key = new URLSearchParams(location.search).get("c");
    const category = CATEGORIES.find((c) => c.key === key);
    if (!category) {
      location.replace("index.html#projects");
      return;
    }

    const items = PROJECTS[category.key] || [];
    const body = items.length
      ? el("div", { class: "project-grid" }, items.map(projectItem))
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
