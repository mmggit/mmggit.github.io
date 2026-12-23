#!/usr/bin/env node
/**
 * build-clinic-schema.js
 *
 * Writes the clinic's structured data (name, address, phone, hours) straight into the HTML of the
 * pages that carry it, so search engines and map services see the real phone number even when they
 * do not run JavaScript. Without this the data only existed after components.js ran in the browser.
 *
 *   node scripts/build-clinic-schema.js
 *
 * Source of truth: assets/js/i18n/en/global.json (contact), pages/home.json (description) and
 * locations.json (service area). Run it after changing any of those. The GitHub Action runs it too.
 *
 * Pages: home, team and every service page get a "MedicalClinic" block (id ovi-clinic-schema);
 * components.js then leaves the clinic out of its own graph and only adds the page-specific parts.
 * /st-pete and /tampa get their full location schema (id ovi-local-schema), which components.js
 * already treats as "done" when it finds it.
 *
 * The block sits between "<!-- clinic-schema:start -->" and "<!-- clinic-schema:end -->" in <head>,
 * so running the script again replaces it instead of adding a second copy.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const I18N = path.join(ROOT, "assets", "js", "i18n", "en");
const SITE_URL = "https://oviwellness.com";
const CLINIC_ID = SITE_URL + "/#clinic";
const START = "<!-- clinic-schema:start -->";
const END = "<!-- clinic-schema:end -->";

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const global_ = readJson(path.join(I18N, "global.json"));
const home = readJson(path.join(I18N, "pages", "home.json"));
const locations = readJson(path.join(I18N, "locations.json"));
const c = global_.contact;

// Same hours logic as components.js (openingHoursFrom), English only.
function openingHoursFrom(hours) {
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const to24 = (t) => {
    const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(t);
    if (!m) return null;
    let h = parseInt(m[1], 10) % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    return String(h).padStart(2, "0") + ":" + m[2];
  };
  const specs = [];
  (hours || []).forEach((row) => {
    if (!row || /closed/i.test(row.time || "")) return;
    const parts = String(row.days || "").split(/\s*[-–]\s*/);
    const a = DAYS.findIndex((d) => d.toLowerCase() === parts[0].trim().toLowerCase());
    const z = parts.length > 1 ? DAYS.findIndex((d) => d.toLowerCase() === parts[1].trim().toLowerCase()) : a;
    const [opens, closes] = String(row.time || "").split(/\s*[-–]\s*/).map(to24);
    if (a < 0 || z < a || !opens || !closes) return;
    specs.push({ "@type": "OpeningHoursSpecification", dayOfWeek: DAYS.slice(a, z + 1), opens, closes });
  });
  return specs;
}

function clinicEntity(withEmployees) {
  const coords = /!2d(-?\d+\.\d+)!3d(-?\d+\.\d+)/.exec((c.address && c.address.mapEmbedUrl) || "");
  const served = ((locations.stPete && locations.stPete.areaServed) || []).map((name) => ({
    "@type": /county/i.test(name) ? "AdministrativeArea" : "City",
    name,
  }));
  const sameAs = Object.values(c.socials || {}).map((s) => s && s.url).filter(Boolean);
  const entity = {
    "@type": "MedicalClinic",
    "@id": CLINIC_ID,
    name: "OVI Wellness",
    url: SITE_URL + "/",
    telephone: c.phone,
    email: c.email,
    image: SITE_URL + "/assets/images/photos/team-group.jpg",
    logo: SITE_URL + "/assets/images/icons/logo.svg",
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address.street,
      addressLocality: c.address.city,
      addressRegion: c.address.state,
      postalCode: c.address.zip,
      addressCountry: "US",
    },
    priceRange: "$$",
    medicalSpecialty: "Endocrine",
  };
  if (home.seo && home.seo.description) entity.description = home.seo.description;
  if (coords) entity.geo = { "@type": "GeoCoordinates", latitude: parseFloat(coords[2]), longitude: parseFloat(coords[1]) };
  if (c.address.mapUrl) entity.hasMap = c.address.mapUrl;
  if (served.length) entity.areaServed = served;
  const hours = openingHoursFrom(c.hours);
  if (hours.length) entity.openingHoursSpecification = hours;
  if (sameAs.length) entity.sameAs = sameAs;
  if (withEmployees) entity.employee = [{ "@id": SITE_URL + "/team#craig" }, { "@id": SITE_URL + "/team#worix" }];
  return entity;
}

// Same fields as injectLocalSchema() in components.js.
function localEntity(loc) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: loc.name,
    alternateName: "OVI Wellness",
    description: loc.description,
    url: loc.url,
    telephone: c.phone,
    image: SITE_URL + "/assets/images/photos/team-group.jpg",
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address.street,
      addressLocality: c.address.city,
      addressRegion: c.address.state,
      postalCode: c.address.zip,
      addressCountry: "US",
    },
    geo: { "@type": "GeoCoordinates", latitude: 27.7725, longitude: -82.6347 },
    areaServed: loc.areaServed,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "10:00",
      closes: "17:00",
    },
    priceRange: "$$",
    medicalSpecialty: "Endocrinology",
  };
}

const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const block = (id, obj) => `${START}\n    <script type="application/ld+json" id="${id}">${json(obj)}</script>\n    ${END}`;

const targets = [
  { file: "index.html", html: () => block("ovi-clinic-schema", { "@context": "https://schema.org", "@graph": [clinicEntity(true)] }) },
  { file: "team.html", html: () => block("ovi-clinic-schema", { "@context": "https://schema.org", "@graph": [clinicEntity(true)] }) },
  { file: "st-pete.html", html: () => block("ovi-local-schema", localEntity(locations.stPete)) },
  { file: "tampa.html", html: () => block("ovi-local-schema", localEntity(locations.tampa)) },
];
const servicesDir = path.join(ROOT, "services");
for (const f of fs.readdirSync(servicesDir)) {
  if (!f.endsWith(".html")) continue;
  targets.push({ file: "services/" + f, html: () => block("ovi-clinic-schema", { "@context": "https://schema.org", "@graph": [clinicEntity(false)] }) });
}

let changed = 0;
for (const t of targets) {
  const p = path.join(ROOT, t.file);
  if (!fs.existsSync(p)) continue;
  const raw = fs.readFileSync(p, "utf8");
  const crlf = raw.includes("\r\n");
  let html = raw.replace(/\r\n/g, "\n");
  // A page that redirects elsewhere has no use for it.
  if (/location\.replace/.test(html) && !/OVI_SERVICE_ID/.test(html)) continue;
  const fresh = t.html();
  const re = new RegExp(START.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[\\s\\S]*?" + END.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (re.test(html)) html = html.replace(re, () => fresh);
  else if (/<\/head>/i.test(html)) html = html.replace(/(\n?)([ \t]*)<\/head>/i, (m, nl, ind) => `\n    ${fresh}\n${ind}</head>`);
  else { console.warn("no </head> in " + t.file); continue; }
  if (crlf) html = html.replace(/\n/g, "\r\n");
  if (html !== raw) {
    fs.writeFileSync(p, html);
    changed++;
    console.log("updated", t.file);
  }
}
console.log(changed ? `build-clinic-schema: ${changed} page(s) updated` : "build-clinic-schema: nothing to update");
