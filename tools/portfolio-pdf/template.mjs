// Turns the content read from the website into the print document: one
// <section class="page"> per A4 page, styled by portfolio.css.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./content.mjs";

const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
const ICON_DIR = path.join(TOOL_DIR, "node_modules/@fortawesome/fontawesome-free/svgs");
const FONT_URL = "/tools/portfolio-pdf/node_modules/@fontsource/poppins/files";
const FONT_WEIGHTS = [400, 500, 600, 700];

const esc = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A Font Awesome icon (the set the website uses) as inline SVG, so it stays
 *  sharp and adds no stray characters to copied text. */
function icon(name, cls = "") {
  const svg = fs.readFileSync(path.join(ICON_DIR, `${name}.svg`), "utf8");
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
  const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join("");
  return `<svg class="ic ${cls}" viewBox="${viewBox}" aria-hidden="true">${paths}</svg>`;
}

const siteUrl = (relative) => new URL(relative, C.SITE_URL).href;
const spanText = (html) => (html.match(/<span>(.*?)<\/span>/) || [])[1] || "";
const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&copy;/g, "©");
// Category titles start with an emoji on the site; the PDF shows the
// category's icon instead.
const withoutEmoji = (html) => html.replace(/^[^\p{L}\p{N}&]+/u, "");
const normalize = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
const pad = (n) => String(n).padStart(2, "0");

function link(href, content, cls = "") {
  return `<a ${cls ? `class="${cls}" ` : ""}href="${esc(href)}">${content}</a>`;
}

/** "A · B · C", each item kept whole and each dot kept with the item before it. */
const dotted = (items) =>
  items.map((item, i) => `<span>${esc(item)}${i < items.length - 1 ? " ·" : ""}</span>`).join(" ");

function sectionHead(section, titleHtml, aside = "") {
  return `
    <header class="sec">
      <div class="sec__main">
        <p class="sec__label"><span>${section.number}</span>${esc(section.label)}</p>
        <h2 class="sec__title">${titleHtml}</h2>
      </div>
      ${aside ? `<div class="sec__aside">${aside}</div>` : ""}
    </header>
    <div class="sec__rule"></div>`;
}

function badge(item) {
  return `<span class="badge badge--${item.type}">${esc(item.badge.id)}</span>`;
}

export function renderDocument(site) {
  const t = site.text;
  const name = spanText(t["hero.title"]);
  const role = spanText(t["about.title"]);
  const siteHost = new URL(C.SITE_URL).host;

  const openCategories = site.categories.filter((c) => !c.locked);
  const lockedCategories = site.categories.filter((c) => c.locked);
  const projectCount = openCategories.reduce((sum, c) => sum + (site.projects[c.key] || []).length, 0);
  const winners = site.achievements.filter((a) => a.type === "winner");
  const scholarships = site.achievements.filter((a) => a.type === "scholarship");
  const photos = site.achievements.filter((a) => a.photo);
  const certificates = site.achievements.filter((a) => a.certificate);
  // Competitions and events; the scholarship is shown with the studies.
  const activities = site.achievements.filter((a) => a.type !== "scholarship");

  // Platforms the projects are published for, in the site's menu order.
  const usedPlatforms = new Set(["web"]);
  openCategories.forEach((c) =>
    (site.projects[c.key] || []).forEach((p) => {
      if (p.app && typeof p.app === "object") Object.keys(p.app).forEach((k) => usedPlatforms.add(k));
    })
  );

  const socials = site.socials
    .map((href) => {
      const url = new URL(href);
      const network = C.SOCIAL_NETWORKS.find((n) => url.host.endsWith(n.host));
      if (!network) return null;
      // Share-tracking parameters are dropped; the profile address stays.
      if (!network.keepQuery) url.search = "";
      const handle = network.handle || "@" + url.pathname.split("/").filter(Boolean)[0].replace(/^@/, "");
      return { ...network, href: url.href, handle };
    })
    .filter(Boolean);

  const contacts = [
    { name: C.LABELS.website, icon: "solid/globe", href: C.SITE_URL, handle: siteHost },
    ...socials,
  ];

  // The site's mark with the document's name: opens the cover and the last page.
  const brand = `<div class="cover__brand">
      <span class="logo"><img src="/assets/img/favicon.png" alt="" data-dpi="300"></span>
      <span class="cover__brand-text">${esc(C.DOCUMENT_LABEL)}</span>
    </div>`;

  // ---------- 1. Cover ----------
  const cover = () => `
    <div class="cover__ring cover__ring--a" data-deco></div>
    <div class="cover__ring cover__ring--b" data-deco></div>

    ${brand}

    <div class="cover__main">
      <p class="cover__hello">${t["hero.greeting"]}</p>
      <h1 class="cover__name">${t["hero.title"]}</h1>
      <p class="cover__role">${icon("solid/wand-magic-sparkles")}${esc(role)}</p>
      <p class="cover__intro">${t["hero.p1"]}</p>
    </div>

    <div class="cover__bottom">
      <div class="stats">
        <div class="stat"><b>${projectCount}</b><span>${esc(C.LABELS.statProjects)}</span></div>
        <div class="stat"><b>${winners.length}</b><span>${esc(C.LABELS.statWins)}</span></div>
        <div class="stat"><b>${scholarships.length}</b><span>${esc(C.LABELS.statScholarship)}</span></div>
        <div class="stat"><b>${certificates.length}</b><span>${esc(C.LABELS.statCertificates)}</span></div>
      </div>
      <div class="cover__contacts">
        ${contacts.map((c) => link(c.href, `<i>${icon(c.icon)}</i><span>${esc(c.handle)}</span>`, "cover__contact")).join("")}
      </div>
    </div>`;

  // ---------- 2. About + skills ----------
  const skillGroup = (group, cls) => `
    <div class="skills__group">
      <h3 class="kicker">${esc(group.heading)}</h3>
      <div class="skills__tiles ${cls}">
        ${group.items.map((s) => `<div class="skill"><i>${icon(s.icon)}</i><span>${esc(s.label)}</span></div>`).join("")}
      </div>
    </div>`;

  const platformNames = [
    usedPlatforms.has("web") ? { icon: "solid/globe", name: "Web" } : null,
    ...C.PLATFORMS.filter((p) => usedPlatforms.has(p.key)),
  ].filter(Boolean);

  const about = () => `
    <section class="block" id="about" data-outline="${esc(plain(t["about.label"]))}">
      ${sectionHead(C.SECTIONS.about, t["about.title"])}
      <div class="about">
        <div class="about__text">
          <p>${t["about.p1"]}</p>
          <p>${t["about.p2"]}</p>
          <p>${t["about.p3"]}</p>
        </div>
        <aside class="profile">
          <h3 class="kicker">${esc(C.LABELS.profile)}</h3>
          <dl>
            <dt>${esc(C.LABELS.name)}</dt><dd>${esc(name)}</dd>
            <dt>${esc(C.LABELS.role)}</dt><dd>${esc(role)}</dd>
            <dt>${esc(C.LABELS.education)}</dt><dd>${esc(C.EDUCATION.degree)}<br>${esc(C.EDUCATION.school)}</dd>
            <dt>${esc(C.LABELS.interests)}</dt><dd>${C.INTERESTS.map((i) => esc(i.label)).join("<br>")}</dd>
          </dl>
        </aside>
      </div>
    </section>

    <section class="block" id="skills" data-outline="${esc(plain(C.SECTIONS.skills.title))}">
      ${sectionHead(C.SECTIONS.skills, C.SECTIONS.skills.title)}
      ${skillGroup(C.SKILLS_EXPERIENCED, "skills__tiles--4")}
      ${skillGroup(C.SKILLS_EXPLORING, "skills__tiles--3")}
      <div class="platforms">
        <h3 class="kicker">${esc(C.LABELS.platforms)}</h3>
        <div class="platforms__list">
          ${platformNames.map((p) => `<span class="pill pill--plain">${icon(p.icon)}${esc(p.name)}</span>`).join("")}
        </div>
      </div>
    </section>`;

  // ---------- 3. Education + experience ----------
  const scholarshipCard = (item) => `
    <article class="card card--side">
      ${badge(item)}
      <h3 class="card__title">${esc(item.title.id)}</h3>
      ${item.event ? `<p class="card__meta">${esc(item.event.id)}</p>` : ""}
      ${item.date ? `<p class="card__meta">${esc(item.date.id)}</p>` : ""}
    </article>`;

  const activityRow = (item) => {
    // "Februari 2026 · Karya: Game AR Mamalia" -> the date, then a note.
    const [date, ...notes] = item.date ? item.date.id.split(" · ") : [];
    return `
      <li class="row">
        <div class="row__badge">${badge(item)}</div>
        <div class="row__body">
          <div class="row__head">
            <h4 class="row__title">${esc(item.title.id)}</h4>
            ${date ? `<p class="row__date">${esc(date)}</p>` : ""}
          </div>
          ${item.event ? `<p class="row__meta">${esc(item.event.id)}</p>` : ""}
          ${notes.length ? `<p class="row__note">${esc(notes.join(" · "))}</p>` : ""}
        </div>
      </li>`;
  };

  const education = () => `
    <section class="block" id="education" data-outline="${esc(plain(C.SECTIONS.education.title))}">
      ${sectionHead(C.SECTIONS.education, C.SECTIONS.education.title)}
      <div class="education">
        <article class="card degree">
          <i class="degree__icon">${icon("solid/graduation-cap")}</i>
          <div class="degree__text">
            <span class="pill pill--plain pill--small">${esc(C.EDUCATION.status)}</span>
            <h3 class="card__title">${esc(C.EDUCATION.degree)}</h3>
            <p class="degree__school">${esc(C.EDUCATION.school)}</p>
          </div>
        </article>
        ${scholarships.map(scholarshipCard).join("")}
      </div>
    </section>

    <section class="block" id="experience" data-outline="${esc(plain(C.SECTIONS.experience.title))}">
      ${sectionHead(C.SECTIONS.experience, C.SECTIONS.experience.title)}
      <p class="lead">${t["hero.p2"]}</p>
      <h3 class="kicker kicker--spaced">${esc(C.LABELS.activities)}</h3>
      <ol class="rows">${activities.map(activityRow).join("")}</ol>
    </section>`;

  // ---------- 4-5. Projects ----------
  const awardFor = (project) =>
    winners.find((a) => [a.title, a.event, a.date].some((v) => v && normalize(v.id).includes(normalize(project.title))));

  const lockedPill = () => `<span class="pill pill--locked">${icon("solid/lock")}${t["projects.locked"]}</span>`;

  function projectLinks(project, category) {
    const buttons = category.buttons || ["web", "app"];
    const parts = [];
    if (buttons.includes("web")) {
      if (project.webLocked) parts.push(lockedPill());
      else if (project.web) parts.push(link(project.web, `${icon("solid/globe")}${esc(C.LABELS.website)}`, "pill"));
    }
    if (buttons.includes("app")) {
      if (project.appLocked) parts.push(lockedPill());
      else if (typeof project.app === "string" && project.app) {
        parts.push(link(siteUrl(project.app), `${icon("solid/download")}${esc(C.LABELS.download)}`, "pill"));
      } else if (project.app) {
        C.PLATFORMS.filter((p) => project.app[p.key]).forEach((p) =>
          parts.push(link(siteUrl(project.app[p.key]), `${icon(p.icon)}${esc(p.name)}`, "pill"))
        );
      }
    }
    return parts.join("");
  }

  function projectCard(project, category) {
    const key = path.basename(project.image).replace(/\.\w+$/, "");
    const banner = C.PROJECT_BANNER_TEXT[key] || {};
    const [title, ...rest] = project.title.split(" - ");
    const tagline = rest.join(" - ") || banner.tagline || "";
    const award = awardFor(project);
    return `
      <article class="project">
        <img class="project__image" src="/${esc(project.image)}" alt="${esc(project.title)}" data-dpi="300">
        <div class="project__body">
          ${award ? `<p class="project__award"><span class="badge badge--winner">${icon("solid/trophy")}${esc(award.badge.id)} · ${esc(award.event.id.split(" · ")[0])}</span></p>` : ""}
          <h3 class="project__title">${esc(title)}</h3>
          ${tagline ? `<p class="project__tagline">${esc(tagline)}</p>` : ""}
          ${project.description ? `<p class="project__desc">${esc(project.description.id)}</p>` : ""}
          ${banner.features && banner.features.length ? `<p class="project__features">${dotted(banner.features)}</p>` : ""}
          <div class="project__links">
            <p class="project__links-label">${icon("solid/download")}${esc(C.LABELS.download)}</p>
            <div class="project__pills" data-one-line>${projectLinks(project, category)}</div>
          </div>
        </div>
      </article>`;
  }

  const lockedTile = () => `
    <article class="project project--locked">
      <div class="project__body">
        <p class="kicker">${esc(C.LABELS.otherCategories)}</p>
        <h3 class="project__title">${t["projects.locked"]}</h3>
        <ul class="locked">
          ${lockedCategories
            .map(
              (c) => `<li>
                <i>${icon(c.icon.replace(/^fa-/, "solid/"))}</i>
                <span>${withoutEmoji(c.title)}</span>
                ${icon("solid/lock", "locked__lock")}
              </li>`
            )
            .join("")}
        </ul>
      </div>
    </article>`;

  const projectsPage = (category, isLast) => {
    const items = site.projects[category.key] || [];
    const aside = `
      <p class="sec__category"><i>${icon(category.icon.replace(/^fa-/, "solid/"))}</i>${withoutEmoji(category.title)}</p>
      ${link(siteUrl(`category.html?c=${category.key}`), `${items.length} ${esc(C.LABELS.projects)} · ${esc(C.LABELS.seeOnWebsite)}${icon("solid/arrow-up-right-from-square")}`, "sec__more")}`;
    return `
      <section class="block block--fill" id="projects-${category.key}" data-outline="${esc(plain(t["projects.title"]) + " — " + plain(withoutEmoji(category.title)))}">
        ${sectionHead(C.SECTIONS.projects, t["projects.title"], aside)}
        <div class="grid">
          ${items.map((p) => projectCard(p, category)).join("")}
          ${isLast && lockedCategories.length ? lockedTile() : ""}
        </div>
      </section>`;
  };

  // ---------- 6-7. Achievements ----------
  // Under a certificate only the event's name is repeated; its full line is
  // in the Experience list (and the certificate itself shows the rest).
  const caption = (item, { compact = false, withLink = false } = {}) => `
    <figcaption class="tile__caption">
      ${badge(item)}
      <h3 class="tile__title">${esc(item.title.id)}</h3>
      ${item.event ? `<p class="tile__meta">${esc(compact ? item.event.id.split(" · ")[0] : item.event.id)}</p>` : ""}
      ${item.date ? `<p class="tile__date">${esc(item.date.id)}</p>` : ""}
      ${withLink && item.link ? link(siteUrl(item.link.href), `${esc(item.link.id)}${icon("solid/arrow-right")}`, "tile__link") : ""}
    </figcaption>`;

  const photosPage = () => `
    <section class="block block--fill" id="achievements" data-outline="${esc(plain(t["achievements.title"]) + " — " + plain(t["achv.photos"]))}">
      ${sectionHead(C.SECTIONS.achievements, t["achievements.title"], `<p class="sec__category"><i>${icon("solid/camera")}</i>${t["achv.photos"]}</p>`)}
      <div class="grid grid--even">
        ${photos
          .map(
            (a) => `<figure class="tile tile--photo">
              <img src="/${esc(a.photo)}" alt="${esc(a.title.id)}">
              ${caption(a)}
            </figure>`
          )
          .join("")}
      </div>
    </section>`;

  // Certificates sit in rows of three; within a row they share one height,
  // each as wide as its own shape needs (as in the site's certificate row).
  const certificateRows = [];
  for (let i = 0; i < certificates.length; i += 3) certificateRows.push(certificates.slice(i, i + 3));

  const certificatesPage = () => `
    <section class="block block--fill" id="certificates" data-outline="${esc(plain(t["achievements.title"]) + " — " + plain(t["achv.certificates"]))}">
      ${sectionHead(C.SECTIONS.achievements, t["achievements.title"], `<p class="sec__category"><i>${icon("solid/award")}</i>${t["achv.certificates"]}</p>`)}
      ${certificateRows
        .map(
          (row) => `<div class="certs">
            ${row
              .map((a) => {
                const [w, h] = a.certificateSize || [779, 1100];
                return `<figure class="tile tile--cert" style="--ratio:${(w / h).toFixed(4)}">
                  <img src="/${esc(a.certificate)}" alt="${esc(a.title.id)}" style="aspect-ratio:${w}/${h}">
                  ${caption(a, { compact: true, withLink: true })}
                </figure>`;
              })
              .join("")}
          </div>`
        )
        .join("")}
    </section>`;

  // ---------- 8. Contact ----------
  const contact = () => `
    <div class="cover__ring cover__ring--a" data-deco></div>
    <div class="cover__ring cover__ring--b" data-deco></div>
    ${brand}
    <section class="block contact" id="contact" data-outline="${esc(plain(C.SECTIONS.contact.title))}">
      ${sectionHead(C.SECTIONS.contact, C.SECTIONS.contact.title)}
      <p class="lead lead--large">${t["hero.p3"]}</p>
      <div class="contact__grid">
        ${contacts
          .map((c) =>
            link(
              c.href,
              `<i>${icon(c.icon)}</i>
               <span class="contact__text"><b>${esc(c.name)}</b><span>${esc(c.value || c.handle)}</span></span>
               ${icon("solid/arrow-up-right-from-square", "contact__go")}`,
              "contact__card"
            )
          )
          .join("")}
      </div>
    </section>
    <div class="closing">
      <p>${t["footer.copyright"]}</p>
    </div>`;

  const pages = [
    { cls: "cover", body: cover(), footer: false, outline: C.LABELS.cover },
    { body: about() },
    { body: education() },
    ...openCategories.map((c, i) => ({ body: projectsPage(c, i === openCategories.length - 1) })),
    { body: photosPage() },
    { body: certificatesPage() },
    { cls: "back", body: contact() },
  ];

  const fonts = FONT_WEIGHTS.map(
    (w) => `@font-face{font-family:"Poppins";font-style:normal;font-weight:${w};font-display:block;src:url("${FONT_URL}/poppins-latin-${w}-normal.woff2") format("woff2");}`
  ).join("\n");

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)} — ${esc(C.DOCUMENT_LABEL)}</title>
<meta name="author" content="${esc(name)}">
<meta name="description" content="${esc(plain(t["hero.p1"]))}">
<style>${fonts}</style>
<link rel="stylesheet" href="/tools/portfolio-pdf/portfolio.css">
</head>
<body>
${pages
  .map(
    (p, i) => `<section class="page ${p.cls || ""}" data-page="${i + 1}"${p.outline ? ` data-outline="${esc(p.outline)}"` : ""}>
  <div class="page__body">${p.body}</div>
  ${p.footer === false ? "" : `<footer class="page__footer"><span>${esc(name)} · ${esc(C.DOCUMENT_LABEL)}</span><span>${pad(i + 1)} / ${pad(pages.length)}</span></footer>`}
</section>`
  )
  .join("\n")}
</body>
</html>`;

  // Everything content.mjs says the site states, for build.mjs to verify.
  const sources = [
    ...C.SKILLS_EXPERIENCED.items,
    ...C.SKILLS_EXPLORING.items,
    ...C.INTERESTS,
    C.EDUCATION,
  ].map((entry) => entry.source);

  const details = {
    title: `${name} — ${C.DOCUMENT_LABEL}`,
    author: name,
    subject: `${C.DOCUMENT_LABEL} ${role}`,
    creator: siteHost,
    language: "id",
  };

  return { html, pageCount: pages.length, sources, weights: FONT_WEIGHTS, details };
}
