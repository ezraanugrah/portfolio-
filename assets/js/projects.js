// Projects shown under each category in "My Projects".
//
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
  const cards = [...document.querySelectorAll(".projects-card-box[data-category]")];
  const container = document.getElementById("projectPanels");
  if (!cards.length || !container) return;

  // Indonesian is the default text in the page; i18n.js (loaded after this
  // file) reads it from here and swaps in English using the same data-i18n keys.
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (name === "html") node.innerHTML = value;
      else node.setAttribute(name, value);
    }
    children.forEach((child) => node.appendChild(child));
    return node;
  }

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

  const panels = {};

  cards.forEach((card) => {
    const key = card.dataset.category;
    const heading = card.querySelector("h4");
    const items = PROJECTS[key] || [];

    const body = items.length
      ? el("div", { class: "project-grid" }, items.map(projectItem))
      : el("p", {
          class: "project-panel__empty",
          "data-i18n": "projects.empty",
          html: "Proyek untuk kategori ini segera hadir.",
        });

    const panel = el(
      "div",
      { class: "project-panel", id: `panel-${key}`, role: "tabpanel", "aria-labelledby": `tab-${key}` },
      [
        el("h3", {
          class: "project-panel__title",
          "data-i18n": heading.dataset.i18n,
          html: heading.innerHTML,
        }),
        body,
      ]
    );
    panel.hidden = true;
    container.appendChild(panel);
    panels[key] = panel;

    // The category cards act as tabs for these panels.
    card.id = `tab-${key}`;
    card.setAttribute("role", "tab");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-controls", panel.id);
  });

  cards[0].parentElement.setAttribute("role", "tablist");

  function select(key, fromUser) {
    cards.forEach((card) => {
      const active = card.dataset.category === key;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([k, panel]) => (panel.hidden = k !== key));

    // On phones the cards are stacked, so bring the opened list into view.
    if (fromUser && window.matchMedia("(max-width: 768px)").matches) {
      panels[key].scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => select(card.dataset.category, true));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(card.dataset.category, true);
      }
    });
  });

  select(cards[0].dataset.category, false);
})();
