// "Prestasi" (achievements) section on the home page.
//
// Each achievement is a tall card: photo on top, then the title, then the
// certificate. Cards sit in one row that scrolls sideways. Clicking a photo
// or certificate shows it large.
//
// Fields (texts are { id: "...", en: "..." }):
//   badge, title, event, date : card texts (date and event are optional)
//   type        : "winner", "scholarship" or "participant" (badge colour)
//   photo       : event photo, 4:3 (optional)
//   certificate : certificate image (optional)
//   link        : optional { href, id, en } button, e.g. to the winning project
const ACHIEVEMENTS = [
  {
    key: "arcadia-2026",
    type: "winner",
    badge: { id: "Juara 3", en: "3rd Place" },
    title: { id: "Media Interaktif & AR/VR", en: "Interactive Media & AR/VR" },
    event: {
      id: "ARCADIA 2026 · Fakultas Ilmu Komputer, Universitas Amikom Yogyakarta",
      en: "ARCADIA 2026 · Faculty of Computer Science, Universitas Amikom Yogyakarta",
    },
    date: { id: "Februari 2026 · Karya: Game AR Mamalia", en: "February 2026 · Entry: AR Mamalia game" },
    photo: "assets/img/achievements/arcadia-2026-photo.jpg",
    certificate: "assets/img/achievements/arcadia-2026-cert.jpg",
    link: { href: "category.html?c=game", id: "Lihat proyek", en: "View project" },
  },
  {
    key: "pimaposma-2025",
    type: "winner",
    badge: { id: "Juara 2", en: "2nd Place" },
    title: { id: "Lomba UI/UX · Tim Duokom", en: "UI/UX Competition · Team Duokom" },
    event: { id: "PIMAPOSMA 2025 · Universitas Amikom Yogyakarta", en: "PIMAPOSMA 2025 · Universitas Amikom Yogyakarta" },
    date: { id: "30 November – 1 Desember 2025", en: "30 November – 1 December 2025" },
    photo: "assets/img/achievements/pimaposma-2025-photo.jpg",
    certificate: "assets/img/achievements/pimaposma-2025-cert.jpg",
  },
  {
    key: "gemasi-2025",
    type: "winner",
    badge: { id: "Juara 3", en: "3rd Place" },
    title: { id: "Kategori UI/UX · KlikPusApp", en: "UI/UX Category · KlikPusApp" },
    event: {
      id: "Gemasi 2025 – Empowering Innovation · S1 Sistem Informasi, Universitas Amikom Yogyakarta",
      en: "Gemasi 2025 – Empowering Innovation · Information Systems, Universitas Amikom Yogyakarta",
    },
    date: { id: "Januari 2025", en: "January 2025" },
    photo: "assets/img/achievements/gemasi-2025-photo.jpg",
    certificate: "assets/img/achievements/gemasi-2025-cert.jpg",
  },
  {
    key: "ercomm-2025",
    type: "winner",
    badge: { id: "Juara 3", en: "3rd Place" },
    title: { id: "Marketing Plan", en: "Marketing Plan" },
    event: { id: "ERCOMM Festival 2025", en: "ERCOMM Festival 2025" },
    photo: "assets/img/achievements/ercomm-2025-photo.jpg",
  },
  {
    key: "beasiswa",
    type: "scholarship",
    badge: { id: "Beasiswa", en: "Scholarship" },
    title: { id: "Mahasiswa Berprestasi", en: "Outstanding Student" },
    event: { id: "Universitas Amikom Yogyakarta", en: "Universitas Amikom Yogyakarta" },
    photo: "assets/img/achievements/beasiswa-photo.jpg",
  },
  {
    key: "pimaposma-2024",
    type: "participant",
    badge: { id: "Peserta", en: "Participant" },
    title: { id: "Lomba Poster", en: "Poster Competition" },
    event: { id: "PIMAPOSMA 2024 · Universitas Amikom Yogyakarta", en: "PIMAPOSMA 2024 · Universitas Amikom Yogyakarta" },
    date: { id: "26 – 28 November 2024", en: "26 – 28 November 2024" },
    certificate: "assets/img/achievements/pimaposma-2024-cert.jpg",
  },
  {
    key: "study-usa-2023",
    type: "participant",
    badge: { id: "Peserta", en: "Participant" },
    title: { id: "Sosialisasi Study in USA Scholarship", en: "Study in USA Scholarship Info Session" },
    event: { id: "Universitas Amikom Yogyakarta", en: "Universitas Amikom Yogyakarta" },
    date: { id: "Desember 2023", en: "December 2023" },
    certificate: "assets/img/achievements/study-usa-2023-cert.jpg",
  },
  {
    key: "stadium-general-2023",
    type: "participant",
    badge: { id: "Peserta", en: "Participant" },
    title: {
      id: "Stadium General: Transformasi Digital Pariwisata dengan Virtual Experience",
      en: "Stadium General: Digital Transformation of Tourism with Virtual Experience",
    },
    event: {
      id: "Program Studi Sistem Informasi, Universitas Amikom Yogyakarta",
      en: "Information Systems Study Program, Universitas Amikom Yogyakarta",
    },
    date: { id: "9 November 2023", en: "9 November 2023" },
    certificate: "assets/img/achievements/stadium-general-2023-cert.jpg",
  },
];

(function () {
  const list = document.getElementById("achievementList");
  if (!list) return;

  // English texts go to i18n.js (loaded after this file) through the same
  // dictionary hook the project descriptions use.
  window.PORTFOLIO_I18N = window.PORTFOLIO_I18N || {};

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) {
      if (name === "text") node.textContent = value;
      else node.setAttribute(name, value);
    }
    children.forEach((child) => child && node.appendChild(child));
    return node;
  }

  /** Element showing a bilingual text: Indonesian now, English via i18n.js. */
  function text(tag, cls, key, value) {
    if (!value) return null;
    window.PORTFOLIO_I18N[key] = value.en;
    return el(tag, { class: cls, "data-i18n": key, text: value.id });
  }

  function zoomable(cls, src, alt, item) {
    const button = el("button", {
      type: "button",
      class: cls,
      title: "Klik untuk memperbesar",
      "data-i18n-title": "achv.enlarge",
    }, [el("img", { src, alt, loading: "lazy" })]);
    button.addEventListener("click", () => openLightbox(src, item, button));
    return button;
  }

  function card(item) {
    const k = `achv.${item.key}`;
    const card = el("article", { class: "achv-card", "data-key": item.key });

    if (item.photo) card.appendChild(zoomable("achv-card__photo", item.photo, item.title.id, card));

    const body = el("div", { class: "achv-card__body" }, [
      text("span", `achv-badge achv-badge--${item.type}`, `${k}.badge`, item.badge),
      text("h3", "achv-card__title", `${k}.title`, item.title),
      text("p", "achv-card__event", `${k}.event`, item.event),
      text("p", "achv-card__date", `${k}.date`, item.date),
    ]);
    if (item.link) {
      window.PORTFOLIO_I18N[`${k}.link`] = item.link.en;
      body.appendChild(el("a", { class: "achv-card__link", href: item.link.href }, [
        el("span", { "data-i18n": `${k}.link`, text: item.link.id }),
        el("i", { class: "fa-solid fa-arrow-right", "aria-hidden": "true" }),
      ]));
    }
    card.appendChild(body);

    if (item.certificate) {
      card.appendChild(el("div", { class: "achv-card__cert" }, [
        el("p", { class: "achv-card__cert-label" }, [
          el("i", { class: "fa-solid fa-award", "aria-hidden": "true" }),
          el("span", { "data-i18n": "achv.certificate", text: "Sertifikat" }),
        ]),
        zoomable("achv-card__cert-image", item.certificate, `Sertifikat ${item.title.id}`, card),
      ]));
    }
    return card;
  }

  ACHIEVEMENTS.forEach((item) => list.appendChild(card(item)));

  // ---- Sideways scrolling with arrow buttons ----

  const navButton = (dir, icon, key, label) => {
    const button = el("button", {
      type: "button",
      class: `achv-nav achv-nav--${dir}`,
      title: label,
      "aria-label": label,
      "data-i18n-title": key,
      "data-i18n-aria": key,
    }, [el("i", { class: `fa-solid ${icon}`, "aria-hidden": "true" })]);
    return button;
  };
  const prev = navButton("prev", "fa-chevron-left", "achv.prev", "Prestasi sebelumnya");
  const next = navButton("next", "fa-chevron-right", "achv.next", "Prestasi berikutnya");
  list.parentElement.insertBefore(el("div", { class: "achv-toolbar" }, [prev, next]), list);

  const step = () => {
    const first = list.querySelector(".achv-card");
    return first ? first.offsetWidth + parseFloat(getComputedStyle(list).columnGap || 0) : list.clientWidth;
  };
  prev.addEventListener("click", () => list.scrollBy({ left: -step(), behavior: "smooth" }));
  next.addEventListener("click", () => list.scrollBy({ left: step(), behavior: "smooth" }));

  function updateArrows() {
    const max = list.scrollWidth - list.clientWidth - 2;
    prev.disabled = list.scrollLeft <= 2;
    next.disabled = list.scrollLeft >= max;
  }
  let frame = 0;
  list.addEventListener("scroll", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(updateArrows);
  });
  window.addEventListener("resize", updateArrows);
  updateArrows();

  // ---- Large view of a photo or certificate ----

  const lightboxImage = el("img", { class: "achv-lightbox__image", alt: "" });
  const lightboxCaption = el("p", { class: "achv-lightbox__caption" });
  const closeButton = el("button", {
    type: "button",
    class: "achv-lightbox__close",
    title: "Tutup",
    "aria-label": "Tutup",
    "data-i18n-title": "achv.close",
    "data-i18n-aria": "achv.close",
  }, [el("i", { class: "fa-solid fa-xmark", "aria-hidden": "true" })]);
  const lightbox = el("div", { class: "achv-lightbox", role: "dialog", "aria-modal": "true" }, [
    closeButton,
    el("figure", { class: "achv-lightbox__figure" }, [lightboxImage, lightboxCaption]),
  ]);
  lightbox.hidden = true;
  document.body.appendChild(lightbox);

  let returnFocus = null;

  function openLightbox(src, cardEl, opener) {
    const title = cardEl.querySelector(".achv-card__title");
    const event = cardEl.querySelector(".achv-card__event");
    lightboxImage.src = src;
    lightboxImage.alt = title ? title.textContent : "";
    lightboxCaption.textContent = [title, event].filter(Boolean).map((n) => n.textContent).join(" — ");
    lightbox.hidden = false;
    document.documentElement.classList.add("achv-lightbox-open");
    returnFocus = opener;
    closeButton.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    document.documentElement.classList.remove("achv-lightbox-open");
    if (returnFocus) returnFocus.focus();
  }

  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
})();
