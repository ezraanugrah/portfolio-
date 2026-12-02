// "Prestasi" (achievements) section at the bottom of the home page.
//
// Two rows that line up: my photos on top (all the same size) and my
// certificates below (all the same height), each with a short caption.
// Both rows scroll sideways. Clicking a photo or certificate shows it large.
//
// Fields (texts are { id: "...", en: "..." }):
//   badge, title, event, date : caption texts (date and event are optional)
//   type        : "winner", "scholarship" or "participant" (badge colour)
//   photo       : event photo, 4:3 -> photo row (optional)
//   certificate : certificate image -> certificate row (optional)
//   certificateSize : its [width, height] in pixels, so the row is laid out
//                 correctly before the image has loaded
//   link        : optional { href, id, en } link under the certificate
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
    certificate: "assets/img/achievements/arcadia-2026-cert.jpg",
    certificateSize: [779, 1100],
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
    certificateSize: [779, 1100],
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
    certificateSize: [779, 1100],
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
    certificateSize: [779, 1100],
  },
  {
    key: "study-usa-2023",
    type: "participant",
    badge: { id: "Peserta", en: "Participant" },
    title: { id: "Sosialisasi Study in USA Scholarship", en: "Study in USA Scholarship Info Session" },
    event: { id: "Universitas Amikom Yogyakarta", en: "Universitas Amikom Yogyakarta" },
    date: { id: "Desember 2023", en: "December 2023" },
    certificate: "assets/img/achievements/study-usa-2023-cert.jpg",
    certificateSize: [1300, 975],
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
    certificateSize: [850, 1100],
  },
];

(function () {
  const root = document.getElementById("achievementList");
  if (!root) return;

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

  function caption(item, withLink) {
    const k = `achv.${item.key}`;
    const figcaption = el("figcaption", { class: "achv-caption" }, [
      text("span", `achv-badge achv-badge--${item.type}`, `${k}.badge`, item.badge),
      text("h3", "achv-caption__title", `${k}.title`, item.title),
      text("p", "achv-caption__event", `${k}.event`, item.event),
      text("p", "achv-caption__date", `${k}.date`, item.date),
    ]);
    if (withLink && item.link) {
      window.PORTFOLIO_I18N[`${k}.link`] = item.link.en;
      figcaption.appendChild(el("a", { class: "achv-caption__link", href: item.link.href }, [
        el("span", { "data-i18n": `${k}.link`, text: item.link.id }),
        el("i", { class: "fa-solid fa-arrow-right", "aria-hidden": "true" }),
      ]));
    }
    return figcaption;
  }

  /** One photo or certificate with its caption; clicking the image shows it large. */
  function tile(kind, item, src) {
    const figure = el("figure", { class: `achv-tile achv-tile--${kind}` });
    const img = el("img", { src, alt: item.title.id, loading: "lazy" });
    if (kind === "certificate" && item.certificateSize) {
      img.width = item.certificateSize[0];
      img.height = item.certificateSize[1];
    }
    const button = el("button", {
      type: "button",
      class: "achv-tile__image",
      title: "Klik untuk memperbesar",
      "data-i18n-title": "achv.enlarge",
    }, [img]);
    figure.append(button, caption(item, kind === "certificate"));
    button.addEventListener("click", () => openLightbox(src, figure, button));
    return figure;
  }

  function row(kind, icon, labelKey, label, prevKey, prevLabel, nextKey, nextLabel, tiles) {
    const track = el("div", { class: "achv-track" }, tiles);

    const navButton = (dir, faIcon, key, text) =>
      el("button", {
        type: "button",
        class: `achv-nav achv-nav--${dir}`,
        title: text,
        "aria-label": text,
        "data-i18n-title": key,
        "data-i18n-aria": key,
      }, [el("i", { class: `fa-solid ${faIcon}`, "aria-hidden": "true" })]);
    const prev = navButton("prev", "fa-chevron-left", prevKey, prevLabel);
    const next = navButton("next", "fa-chevron-right", nextKey, nextLabel);

    const header = el("div", { class: "achv-row__header" }, [
      el("h3", { class: "achv-row__title" }, [
        el("i", { class: `fa-solid ${icon}`, "aria-hidden": "true" }),
        el("span", { "data-i18n": labelKey, text: label }),
      ]),
      el("div", { class: "achv-row__nav" }, [prev, next]),
    ]);

    const step = () => {
      const first = track.firstElementChild;
      return first ? first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
    };
    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

    function updateArrows() {
      const max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
      // Nothing to scroll: hide the arrows.
      header.classList.toggle("is-static", max <= 0);
    }
    let frame = 0;
    track.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateArrows);
    });
    window.addEventListener("resize", updateArrows);
    track.querySelectorAll("img").forEach((img) => img.addEventListener("load", updateArrows));

    const section = el("div", { class: `achv-row achv-row--${kind}` }, [header, track]);
    root.appendChild(section);
    updateArrows();
  }

  row(
    "photo", "fa-camera", "achv.photos", "Foto",
    "achv.prevPhoto", "Foto sebelumnya", "achv.nextPhoto", "Foto berikutnya",
    ACHIEVEMENTS.filter((a) => a.photo).map((a) => tile("photo", a, a.photo))
  );
  row(
    "certificate", "fa-award", "achv.certificates", "Sertifikat",
    "achv.prevCert", "Sertifikat sebelumnya", "achv.nextCert", "Sertifikat berikutnya",
    ACHIEVEMENTS.filter((a) => a.certificate).map((a) => tile("certificate", a, a.certificate))
  );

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

  function openLightbox(src, figure, opener) {
    const title = figure.querySelector(".achv-caption__title");
    const event = figure.querySelector(".achv-caption__event");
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
