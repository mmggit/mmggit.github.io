// assets/js/components.js
// Injects shared structural components (navbar, footer, mobile CTA) into every page.
// This eliminates duplicated HTML across all pages.

// GA4 cross-domain linking to OptiMantra. The Tag Manager container doesn't carry
// the Google tag's domain list, so set it here, before the container loads.
window.dataLayer = window.dataLayer || [];
(function () { window.dataLayer.push(arguments); })("set", "linker", { domains: ["oviwellness.com", "optimantra.com"] });

// Google Tag Manager | Mack Media Group — loads site-wide; do not remove.
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-N75755JZ');
// End Google Tag Manager

(function () {
  "use strict";

  // Service pages (services/) and generated blog post pages (blog/) sit one folder below the site root.
  const isSubpage = typeof OVI_SERVICE_ID !== "undefined" || typeof OVI_BLOG_PAGE !== "undefined";
  const prefix = isSubpage ? "../" : "";

  // -------------------------------------------------------------------------
  // NAVBAR
  // -------------------------------------------------------------------------
  // 7274768966 or (727) 476-8966 -> 727-476-8966, for tap-to-call links
  const dashedPhone = (value) =>
    String(value || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");

  function renderNavbar() {
    const root = document.getElementById("navbar-root");
    if (!root) return;

    const nav = window.clinicData?.navigation || [];
    const isEs = window.OVI_I18N?.currentLang === "es";
    const isHome = document.body.classList.contains("home-v3");
    const bookLabel = isEs ? "Reservar Consulta" : "Book Your Consultation";
    const homeLabel = isEs ? "Inicio" : "Home";
    const resolve = (href) => {
      if (!href) return "#";
      if (/^(https?:|mailto:|tel:|#|\/)/.test(href)) return href;
      return prefix + href;
    };
    const ext = (href) => (/^https?:/.test(href || "") ? ' target="_blank" rel="noopener noreferrer"' : "");

    const desktopItems = nav
      .map((item) => {
        if (item.dropdown) {
          const subs = item.dropdown
            .map((s) => `<li><a href="${prefix}services/${s.href}">${s.label}</a></li>`)
            .join("");
          return `<li class="has-menu" data-menu><button type="button" class="menu-trigger" aria-expanded="false" aria-controls="treatments-menu">${item.label}</button><ul class="submenu" id="treatments-menu">${subs}</ul></li>`;
        }
        return `<li><a href="${resolve(item.href)}"${ext(item.href)}>${item.label}</a></li>`;
      })
      .join("");
    const mobileItems = nav
      .map((item) =>
        item.dropdown
          ? `<li class="m-has-sub"><button type="button" class="m-sub-toggle" aria-expanded="false" aria-controls="m-sub">${item.label}<svg class="chev" width="11" height="7" viewBox="0 0 11 7" aria-hidden="true" focusable="false"><path d="M1 1l4.5 4.5L10 1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><ul class="m-sub" id="m-sub" hidden>${item.dropdown.map((s) => `<li><a href="${prefix}services/${s.href}">${s.label}</a></li>`).join("")}</ul></li>`
          : `<li><a href="${resolve(item.href)}"${ext(item.href)}>${item.label}</a></li>`,
      )
      .join("");

    const flag = isEs
      ? `<img src="${prefix}assets/images/home/flag-es.svg" width="32" height="32" alt="" class="lang-flag"><span class="lang-code">ES</span>`
      : `<img src="${prefix}assets/images/home/flag-us.webp" width="32" height="32" alt="" class="lang-flag"><span class="lang-code">US</span>`;

    if (!document.getElementById("header-v3-css")) {
      const l = document.createElement("link");
      l.id = "header-v3-css";
      l.rel = "stylesheet";
      l.href = prefix + "assets/css/header-v3.css?v=1.1";
      document.head.appendChild(l);
    }

    root.innerHTML = `
            <header class="site-header" data-header>
                <div class="header-bar">
                    <a class="brand" href="${prefix || "/"}" aria-label="OVI Wellness home">
                        <img src="${prefix}assets/images/home/icons/logo.svg" width="239" height="86" alt="OVI Wellness">
                    </a>

                    <nav class="primary-nav" aria-label="Main navigation">
                        <ul>
                            <li><a href="${prefix || "/"}"${isHome ? ' aria-current="page"' : ""}>${homeLabel}</a></li>
                            ${desktopItems}
                        </ul>
                    </nav>

                    <div class="header-actions">
                        <div class="lang" data-menu>
                            <button type="button" class="lang-trigger menu-trigger" aria-expanded="false" aria-controls="lang-menu" aria-label="${isEs ? "ES, seleccionar idioma" : "US, select language"}">
                                ${flag}
                                <svg class="chev" width="11" height="7" viewBox="0 0 11 7" aria-hidden="true" focusable="false"><path d="M1 1l4.5 4.5L10 1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                            </button>
                            <ul class="submenu lang-menu" id="lang-menu">
                                <li><button type="button" data-lang="en">English</button></li>
                                <li><button type="button" data-lang="es">Español</button></li>
                            </ul>
                        </div>
                        <a class="call-btn" href="tel:727-476-8966" aria-label="${isEs ? "Llámenos" : "Call OVI Wellness"}">
                            <img src="${prefix}assets/images/home/icons/nav-call.svg" width="42" height="42" alt="">
                        </a>
                        <a class="btn btn-gold header-cta" href="#consultation">${bookLabel}</a>
                        <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">
                            <span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>
                            <span class="close-x" aria-hidden="true">X</span>
                        </button>
                    </div>
                </div>

                <nav class="mobile-menu" id="mobile-menu" aria-label="Mobile navigation" hidden>
                    <ul>
                        <li><a href="${prefix || "/"}"${isHome ? ' aria-current="page"' : ""}>${homeLabel}</a></li>
                        ${mobileItems}
                    </ul>
                    <a class="btn btn-gold" href="#consultation">${bookLabel}</a>
                </nav>
            </header>
        `;

    const start = () => window.OVI_initHeader && window.OVI_initHeader();
    if (window.OVI_initHeader) start();
    else {
      const sc = document.createElement("script");
      sc.src = prefix + "assets/js/core/header-v3.js?v=1.1";
      sc.onload = start;
      document.body.appendChild(sc);
    }
  }

  // -------------------------------------------------------------------------
  // FOOTER + MOBILE STICKY CTA
  // -------------------------------------------------------------------------
  function renderFooter() {
    const root = document.getElementById("footer-root");
    if (!root) return;

    const c = window.clinicData?.contact;
    if (!c) {
      console.error("Clinic contact data is missing!");
      return;
    }

    const isEs = window.OVI_I18N?.currentLang === "es";
    const ctaBtnText = isEs ? "Reservar Consulta" : "Secure Your Consultation";
    const readyTitle = isEs
      ? "¿Listo para Transformar su Salud?"
      : "Ready to Transform Your Health?";
    const readyDesc = isEs
      ? "Dé el primer paso hacia su revitalización. Reserve su consulta para que nuestros expertos diseñen su protocolo personalizado."
      : "Take the first step towards a revitalized you. Book your consultation to have our medical experts design your personalized protocol.";
    const ourServicesTitle = isEs ? "Nuestros Servicios" : "Our Services";
    const clinicInfoTitle = isEs
      ? "Información de la Clínica"
      : "Clinic Information";

    const disclaimerTitle = isEs ? "Aviso Médico:" : "Medical Disclaimer:";
    const disclaimerText = isEs
      ? "Todo el contenido proporcionado en este sitio web —incluidos texto, gráficos, imágenes, testimonios y otros materiales— es solo para fines informativos y educativos y no constituye asesoramiento médico, diagnóstico o tratamiento. El acceso o revisión de esta información no crea una relación clínico-paciente.<br><br>Los tratamientos con receta y los planes de atención personalizados se administran estrictamente tras una evaluación directa y exhaustiva por parte de un proveedor de atención médica licenciado. No ignore el asesoramiento médico profesional ni demore en buscar tratamiento a causa de algo que haya leído en este sitio. Consulte siempre a un médico calificado sobre cualquier condición o tratamiento médico.<br><br><strong>Aviso de Medicamentos Compuestos:</strong> Los medicamentos compuestos no están aprobados por la FDA. La FDA no revisa los medicamentos compuestos en cuanto a seguridad, eficacia o calidad antes de su comercialización. Estos productos son preparados por una farmacia con licencia para pacientes individuales cuando un profesional clínico con licencia determina que un producto aprobado por la FDA no satisface las necesidades clínicas específicas de ese paciente. Su disponibilidad está sujeta a la elegibilidad clínica, la ley aplicable y la dispensación de la farmacia."
      : "All content provided on this website—including text, graphics, images, testimonials, and other materials—is for informational and educational purposes only and does not constitute medical advice, diagnosis, or treatment. Accessing or reviewing this information does not create a clinician-patient relationship.<br><br>Prescription treatments and personalized care plans are provided strictly following a direct, thorough evaluation and diagnostic review by a licensed healthcare provider. Do not disregard professional medical advice, delay seeking treatment, or make decisions regarding your health based solely on the contents of this site. Always consult a qualified physician or healthcare professional regarding any medical condition, treatment, or health opinion expressed herein.<br><br><strong>Compounded Medication Disclosure:</strong> Compounded medications are not FDA-approved. The FDA does not review compounded medications for safety, effectiveness, or quality before they are marketed. These products are prepared by a licensed pharmacy for individual patients when a licensed clinician determines that an FDA-approved product does not meet that patient’s specific clinical needs. Availability is subject to clinical eligibility, applicable law, and pharmacy fulfillment.";

    const copyrightText = isEs
      ? "&copy; 2026 OVI Wellness. Todos los derechos reservados."
      : "&copy; 2026 OVI Wellness. All rights reserved.";

    const legalPrivacy = isEs ? "Política de Privacidad" : "Privacy Policy";
    const legalTerms = isEs ? "Términos y Condiciones" : "Terms & Conditions";
    const legalHipaa = isEs ? "Aviso de HIPAA" : "HIPAA Notice";
    const legalMedical = isEs ? "Aviso Médico" : "Medical Disclaimer";
    const legalSms = isEs
      ? "Divulgación de Consentimiento SMS"
      : "SMS Consent Disclosure";
    const legalTelehealth = isEs
      ? "Divulgación de Telesalud"
      : "Telehealth Disclosure";
    const legalFinancing = isEs
      ? "Divulgación de Financiamiento"
      : "Financing Disclosure";
    const legalForm = isEs
      ? "Descargo de Consentimiento de Formulario"
      : "Form Consent Disclaimer";
    const legalResults = isEs ? "Descargo de Resultados" : "Results Disclaimer";

    const footerServices = (window.clinicData?.navigation?.[0]?.dropdown || []).filter((s) => s && s.href && s.label);
    const disclaimerParas = disclaimerText.split(/ (?=Prescription treatments|Los tratamientos con receta)/);
    const fdaData = window.clinicData?.i18nComponents?.disclosures || {};
    const fdaTitle = isEs ? (fdaData.fdaTitle || "Divulgación de Medicamentos Compuestos:") : "Compounded Medication Disclosure:";
    const fdaText = fdaData.fdaText || "Compounded medications are not FDA-approved. The FDA does not review compounded medications for safety, effectiveness, or quality before they are marketed. These products are prepared by a licensed pharmacy for individual patients when a licensed clinician determines that an FDA-approved product does not meet that patient’s specific clinical needs.";
    if (!document.getElementById("footer-v3-css")) {
      const l = document.createElement("link");
      l.id = "footer-v3-css";
      l.rel = "stylesheet";
      l.href = prefix + "assets/css/footer-v3.css?v=1.1";
      document.head.appendChild(l);
    }

    root.innerHTML = `
            <footer class="site-footer" id="consultation">
                <div class="container">
                    <div class="footer-top">
                        <a class="brand" href="${prefix || "./"}" aria-label="OVI Wellness home"><img src="${prefix}assets/images/home/icons/logo.svg" width="239" height="86" alt="OVI Wellness" loading="lazy"></a>
                        <a href="https://stpetebeachvacationrentals.net/" target="_blank" rel="noopener noreferrer"><img class="vibe-badge" src="${prefix}assets/images/home/vibe-checked-badge.svg" width="126" height="55" alt="Vibe Checked" loading="lazy"></a>
                    </div>

                    <div class="footer-cols">
                        <section class="f-clinic" aria-labelledby="f-clinic-title">
                            <h2 id="f-clinic-title">${clinicInfoTitle}</h2>
                            <ul class="info-list">
                                <li><img src="${prefix}assets/images/home/icons/f-pin.svg" width="19" height="28" alt=""><p><strong>${isEs ? "Dirección:" : "Address:"}</strong><br><a href="${c.address.mapUrl || "https://maps.app.goo.gl/SFCiAXwWWKjuANvf8"}" target="_blank" rel="noopener noreferrer">${(c.address.street || "").replace(/,+$/, "")}<br>${(c.address.city || "").replace(/,+$/, "")}, ${c.address.state} ${c.address.zip}</a></p></li>
                                <li><img src="${prefix}assets/images/home/icons/f-phone.svg?v=2" width="26" height="26" alt=""><p><strong>${isEs ? "Teléfono:" : "Phone:"}</strong> <a href="tel:${dashedPhone(c.phone)}">${c.phone}</a></p></li>
                                <li><img src="${prefix}assets/images/home/icons/f-mail.svg?v=2" width="26" height="20" alt=""><p><strong>Email:</strong> <a href="mailto:${c.email}">${c.email}</a></p></li>
                            </ul>
                            <div class="f-seal"><a href="https://www.legitscript.com/websites/?checker_keywords=oviwellness.com" target="_blank" rel="noopener noreferrer" title="Verify LegitScript Approval for www.oviwellness.com"><img src="https://static.legitscript.com/seals/52327309.png" alt="Verify Approval for www.oviwellness.com" width="73" height="79" loading="lazy"></a></div>
                        </section>

                        <section class="f-services" aria-labelledby="f-services-title">
                            <h2 id="f-services-title">${ourServicesTitle}</h2>
                            <ul class="svc-list">${footerServices.map((s) => `<li><a href="${prefix}services/${s.href}">${s.label}</a></li>`).join("")}</ul>
                        </section>

                        <section class="f-hours" aria-labelledby="f-hours-title">
                            <h2 id="f-hours-title">${isEs ? "Horario de Atención" : "Hours of Operation"}</h2>
                            <div class="hours-row">
                                <img src="${prefix}assets/images/home/icons/f-clock.svg" width="26" height="26" alt="">
                                <p>${isEs ? "<strong>Horario de Atención:</strong><br>Lunes - Jueves:<br>10:00 AM - 5:00 PM<br>Viernes - Domingo: <strong>Cerrado</strong>" : "<strong>Hours of Operation:</strong><br>Monday - Thursday:<br>10:00 AM - 5:00 PM<br>Friday - Sunday: <strong>Closed</strong>"}</p>
                            </div>
                            <h2 class="follow-title">${isEs ? "Síganos" : "Follow Us"}</h2>
                            <ul class="social">
                                ${c?.socials?.facebook ? `<li><a href="${c.socials.facebook.url}" target="_blank" rel="noopener noreferrer" aria-label="OVI Wellness on Facebook"><img src="${prefix}assets/images/home/icons/f-fb.svg" width="15" height="28" alt=""></a></li>` : ""}
                                ${c?.socials?.instagram ? `<li><a href="${c.socials.instagram.url}" target="_blank" rel="noopener noreferrer" aria-label="OVI Wellness on Instagram"><img src="${prefix}assets/images/home/icons/f-ig.svg" width="21" height="21" alt=""></a></li>` : ""}
                            </ul>
                        </section>

                        <section class="f-map" aria-labelledby="f-map-title">
                            <h2 id="f-map-title">${isEs ? "Ubíquenos" : "Locate Us"}</h2>
                            <iframe title="Map showing OVI Wellness at 5029 Central Ave, St. Petersburg, FL" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3527.2797!2d-82.704386!3d27.771276!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88c2e326912c3f67%3A0x62e28e7652a7247!2sOVI%20Wellness!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
                        </section>
                    </div>

                    <div class="legal">
                        <p><strong>${disclaimerTitle}</strong></p>
                        ${disclaimerParas.map((t) => `<p>${t}</p>`).join("")}
                        <p class="legal-gap"><strong>${fdaTitle}</strong></p>
                        <p>${fdaText}</p>
                        <p class="legal-gap"><strong>${isEs ? "Área de servicio:" : "Service Area:"}</strong> ${isEs ? "OVI Wellness brinda atención en persona en nuestra clínica en 5029 Central Ave, St. Petersburg, Florida, y por telesalud a pacientes con una dirección válida en Florida." : "OVI Wellness provides care in person at our clinic at 5029 Central Ave, St. Petersburg, Florida, and by telehealth to patients with a valid Florida address."}</p>
                        <p class="legal-gap"><strong>Optimal Vitality Institute, LLC d/b/a OVI Wellness</strong><br><span class="light">${isEs ? "Con licencia en el Estado de Florida" : "Licensed in the State of Florida"}</span></p>
                    </div>

                    <div class="footer-bottom">
                        <p>${copyrightText}</p>
                        <p><a href="${prefix}legal#privacy">${legalPrivacy}</a><span aria-hidden="true">&bull;</span><a href="${prefix}legal#hipaa">${legalHipaa}</a></p>
                    </div>
                </div>
            </footer>

            ${document.body.classList.contains("home-v3") ? "" : `<div id="mobile-sticky-cta" class="d-lg-none position-fixed bottom-0 start-0 w-100 p-3" style="z-index: 1040; pointer-events: none;">
                <a href="#consultation" class="btn cta-btn w-100 py-3 shadow-lg fs-6 fw-bold text-uppercase d-flex align-items-center justify-content-center" style="border-radius: 50px; pointer-events: auto; letter-spacing: 1px;">
                    <i class="fas fa-calendar-check me-2"></i>
                </a>
            </div>`}
        `;
  }

  // -------------------------------------------------------------------------
  // CLINICAL DISCLOSURES
  // -------------------------------------------------------------------------
  function populateDisclosures() {
    const data = window.clinicData?.i18nComponents?.disclosures;
    if (!data) return;
    const setEl = (selector, text) => {
      const el = document.querySelector(selector);
      if (el && text) el.innerHTML = text;
    };
    setEl('[data-i18n="disclosures.title"]', data.title);
    setEl('[data-i18n="disclosures.intro"]', data.intro);
    setEl('[data-i18n="disclosures.physicianTitle"]', data.physicianTitle);
    setEl('[data-i18n="disclosures.physicianText"]', data.physicianText);
    setEl('[data-i18n="disclosures.diagnosticTitle"]', data.diagnosticTitle);
    setEl('[data-i18n="disclosures.diagnosticText"]', data.diagnosticText);
    setEl('[data-i18n="disclosures.disclaimerTitle"]', data.disclaimerTitle);
    setEl('[data-i18n="disclosures.disclaimerText"]', data.disclaimerText);
  }

  function renderDisclosures() {
    const root = document.getElementById("disclosures-root");
    if (!root) return;

    fetch(`${prefix}assets/components/disclosures.html`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load disclosures component");
        return res.text();
      })
      .then((html) => {
        root.innerHTML = html;
        populateDisclosures();
      })
      .catch((err) => console.error(err));
  }

  // -------------------------------------------------------------------------
  // LOCAL SCHEMA INJECTION (DRY)
  // -------------------------------------------------------------------------
  function injectLocalSchema() {
    const path = window.location.pathname.toLowerCase();
    // Matches "/st-pete", "/st-pete/" and "/st-pete.html" alike
    const page = path
      .replace(/\.html$/, "")
      .replace(/\/+$/, "")
      .split("/")
      .pop();
    let schemaKey = null;
    if (path.includes("/blog/")) {
      // A blog post whose address happens to match a location name is not a location page.
    } else if (page === "st-pete") {
      schemaKey = "stPete";
    } else if (page === "tampa") {
      schemaKey = "tampa";
    }

    const loc = window.clinicData?.locations?.[schemaKey];
    const c = window.clinicData?.contact;

    if (schemaKey && loc && c) {
      // Build the full schema by merging base clinic properties with page-specific ones
      const fullSchema = {
        "@context": "https://schema.org",
        "@type": "MedicalClinic",
        name: loc.name,
        alternateName: "OVI Wellness",
        description: loc.description,
        url: loc.url,
        telephone: c.phone,
        image: "https://oviwellness.com/assets/images/photos/team-group.jpg",
        address: {
          "@type": "PostalAddress",
          streetAddress: c.address.street,
          addressLocality: c.address.city,
          addressRegion: c.address.state,
          postalCode: c.address.zip,
          addressCountry: "US",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 27.7725,
          longitude: -82.6347,
        },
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

      if (document.getElementById("ovi-local-schema")) return;
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "ovi-local-schema";
      script.text = JSON.stringify(fullSchema);
      document.head.appendChild(script);
    }
  }

  // -------------------------------------------------------------------------
  // SITE SCHEMA (JSON-LD)
  // One shared MedicalClinic entity (@id) plus the two providers on the home and team pages,
  // and a FAQPage built from the FAQs the page itself shows (home + service pages). Service pages also get a
  // WebSite, MedicalWebPage, Service and BreadcrumbList plus the clinic, so each page names who offers the service.
  // Location pages (/tampa, /st-pete) keep their own schema from injectLocalSchema().
  // -------------------------------------------------------------------------
  const SITE_URL = "https://oviwellness.com";
  const CLINIC_ID = SITE_URL + "/#clinic";

  function plainText(html) {
    const el = document.createElement("div");
    el.innerHTML = html == null ? "" : String(html);
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  // "Monday - Thursday" + "10:00 AM - 5:00 PM" (English or Spanish) -> OpeningHoursSpecification
  function openingHoursFrom(hours) {
    const DAYS = [
      ["Monday", "lunes"], ["Tuesday", "martes"], ["Wednesday", "miercoles"], ["Thursday", "jueves"],
      ["Friday", "viernes"], ["Saturday", "sabado"], ["Sunday", "domingo"],
    ];
    const fold = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    const dayIndex = (name) => DAYS.findIndex(([en, es]) => fold(name) === fold(en) || fold(name) === es);
    const to24 = (t) => {
      const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(t);
      if (!m) return null;
      let h = parseInt(m[1], 10) % 12;
      if (m[3].toUpperCase() === "PM") h += 12;
      return String(h).padStart(2, "0") + ":" + m[2];
    };
    const specs = [];
    (hours || []).forEach((row) => {
      if (!row || /closed|cerrado/i.test(row.time || "")) return;
      const parts = String(row.days || "").split(/\s*[-–]\s*/);
      const a = dayIndex(parts[0]);
      const z = parts.length > 1 ? dayIndex(parts[1]) : a;
      const [opens, closes] = String(row.time || "").split(/\s*[-–]\s*/).map(to24);
      if (a < 0 || z < a || !opens || !closes) return;
      specs.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: DAYS.slice(a, z + 1).map(([en]) => en),
        opens,
        closes,
      });
    });
    return specs;
  }

  function clinicEntity(data) {
    const c = data.contact;
    const home = data.pages && data.pages.home && data.pages.home.seo;
    const coords = /!2d(-?\d+\.\d+)!3d(-?\d+\.\d+)/.exec((c.address && c.address.mapEmbedUrl) || "");
    const served = ((data.locations && data.locations.stPete && data.locations.stPete.areaServed) || []).map((name) => ({
      "@type": /county|condado/i.test(name) ? "AdministrativeArea" : "City",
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
    if (home && home.description) entity.description = home.description;
    if (coords) entity.geo = { "@type": "GeoCoordinates", latitude: parseFloat(coords[2]), longitude: parseFloat(coords[1]) };
    if (c.address.mapUrl) entity.hasMap = c.address.mapUrl;
    if (served.length) entity.areaServed = served;
    const hours = openingHoursFrom(c.hours);
    if (hours.length) entity.openingHoursSpecification = hours;
    if (sameAs.length) entity.sameAs = sameAs;
    return entity;
  }

  // Dr. Craig and Sean Worix, matched by their photo file name so the order in team.json does not matter.
  // The type is Physician for both; Sean's job title and credential (PA-C) state what he actually is.
  function physicianEntities(data) {
    const team = data.team || [];
    const people = [
      { key: "craig", member: team.find((m) => /craig/i.test(m.image || "")) },
      { key: "worix", member: team.find((m) => /worix/i.test(m.image || "")) },
    ].filter((x) => x.member);
    return people.map(({ key, member }) => {
      const creds = (member.associations || []).reduce((out, a) => {
        if (/nccpa/i.test(a)) {
          out.push({
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "certification",
            name: member.credentials,
            recognizedBy: { "@type": "Organization", name: a.replace(/\s*\(.*\)\s*$/, "") },
          });
        } else if (/board|consejo|certif/i.test(a)) {
          out.push({ "@type": "EducationalOccupationalCredential", credentialCategory: "certification", name: a });
        }
        return out;
      }, []);
      const hasPrefix = /^dr\.?\s/i.test(member.name);
      const name = member.name
        .replace(/^dr\.?\s+/i, "")
        .replace(new RegExp(",\\s*" + String(member.credentials || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"), "")
        .trim();
      const person = {
        "@type": "Physician",
        "@id": SITE_URL + "/team#" + key,
        name,
        jobTitle: member.role,
        worksFor: { "@id": CLINIC_ID },
        url: SITE_URL + "/team",
      };
      if (hasPrefix) person.honorificPrefix = "Dr.";
      if (member.credentials) person.honorificSuffix = member.credentials;
      if (member.bio) person.description = plainText(member.bio);
      if (member.image) person.image = SITE_URL + "/" + member.image.replace(/^\//, "");
      if (creds.length) person.hasCredential = creds;
      return person;
    });
  }

  // FAQPage from the FAQ list the page renders (same source, same text, tags stripped).
  function faqSchema(faqs) {
    const items = (faqs || [])
      .map((f) => ({ q: plainText(f.question), a: plainText(f.answer) }))
      .filter((x) => x.q && x.a);
    if (!items.length) return null;
    return {
      "@type": "FAQPage",
      mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
    };
  }

  // Duplicate pages (e.g. specialty-labs, canonical to advanced-labs) must not repeat FAQ markup.
  function isCanonicalPage() {
    const link = document.querySelector('link[rel="canonical"]');
    if (!link) return true;
    try {
      const norm = (p) => p.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
      return norm(new URL(link.href).pathname) === norm(window.location.pathname);
    } catch (e) {
      return true;
    }
  }

  // Service pages: the page, the service it describes, a breadcrumb and the site, next to the clinic and FAQPage.
  // Everything here repeats what the page itself says (title, description, service name); no ratings, prices or drug data.
  // A few service pages belong to their own Google Business Profile listing (own suite and map pin).
  // Describe that place on the page's Service, so it matches the address the page shows.
  function serviceChannel() {
    const c = (window.clinicData && window.clinicData.contact) || {};
    const page = window.location.pathname.toLowerCase().replace(/\.html$/, "").replace(/\/+$/, "").split("/").pop();
    const over = (c.locationOverrides || {})[page];
    if (!over || !c.address) return {};
    const street = ((c.address.street || "").replace(/,+$/, "") + " " + (over.suite || "")).trim();
    return {
      availableChannel: {
        "@type": "ServiceChannel",
        serviceLocation: {
          "@type": "Place",
          name: over.listingName,
          address: {
            "@type": "PostalAddress",
            streetAddress: street,
            addressLocality: c.address.city,
            addressRegion: c.address.state,
            postalCode: c.address.zip,
            addressCountry: "US",
          },
          hasMap: over.mapUrl,
        },
      },
    };
  }

  function servicePageNodes(svc, clinic) {
    const link = document.querySelector('link[rel="canonical"]');
    const pageUrl = (link && link.href) || SITE_URL + window.location.pathname.replace(/\.html$/, "");
    const lang = window.OVI_I18N && window.OVI_I18N.currentLang === "es" ? "es" : "en";
    const name = svc.tabLabel || plainText(svc.title);
    const websiteId = SITE_URL + "/#website";
    const webPageId = pageUrl + "#webpage";
    const serviceId = pageUrl + "#service";
    const breadcrumbId = pageUrl + "#breadcrumb";
    return [
      { "@type": "WebSite", "@id": websiteId, name: "OVI Wellness", url: SITE_URL + "/", publisher: { "@id": CLINIC_ID } },
      {
        "@type": "MedicalWebPage",
        "@id": webPageId,
        url: pageUrl,
        name: svc.pageTitle,
        description: svc.pageDescription,
        inLanguage: lang,
        isPartOf: { "@id": websiteId },
        about: { "@id": serviceId },
        breadcrumb: { "@id": breadcrumbId },
        publisher: { "@id": CLINIC_ID },
      },
      {
        "@type": "Service",
        "@id": serviceId,
        name,
        serviceType: name,
        url: pageUrl,
        description: svc.pageDescription,
        provider: { "@id": CLINIC_ID },
        areaServed: clinic.areaServed,
        ...serviceChannel(),
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: lang === "es" ? "Inicio" : "Home", item: SITE_URL + "/" },
          { "@type": "ListItem", position: 2, name, item: pageUrl },
        ],
      },
    ];
  }

  function injectSiteSchema() {
    const data = window.clinicData;
    if (!data || !data.contact || document.getElementById("ovi-site-schema")) return;
    const path = window.location.pathname.toLowerCase().replace(/\.html$/, "").replace(/\/+$/, "");
    const page = path.split("/").pop();
    if (path.includes("/blog/") || page === "st-pete" || page === "tampa") return;

    const isHome = path === "" || page === "index";
    const isTeam = page === "team";
    const isService = typeof OVI_SERVICE_ID !== "undefined";
    if (!isHome && !isTeam && !isService) return;

    const graph = [];
    // The clinic itself is written into the page HTML at build time (scripts/build-clinic-schema.js) so crawlers
    // that do not run JavaScript see the real phone number. When that block is there, do not repeat it here.
    const hasStaticClinic = !!document.getElementById("ovi-clinic-schema");
    if (isHome || isTeam) {
      const clinic = clinicEntity(data);
      const doctors = physicianEntities(data);
      if (doctors.length) clinic.employee = doctors.map((d) => ({ "@id": d["@id"] }));
      graph.push(...(hasStaticClinic ? [] : [clinic]), ...doctors);
    }
    if (isService && isCanonicalPage()) {
      const svc = (data.services || []).find((s) => s.id === OVI_SERVICE_ID);
      if (svc) {
        const clinic = clinicEntity(data);
        graph.push(...(hasStaticClinic ? [] : [clinic]), ...servicePageNodes(svc, clinic));
      }
      const faq = faqSchema((svc && svc.faqs) || data.faqs);
      if (faq) graph.push(faq);
    } else if (isHome && isCanonicalPage()) {
      const faq = faqSchema(data.faqs);
      if (faq) graph.push(faq);
    }
    if (!graph.length) return;

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "ovi-site-schema";
    script.text = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
    document.head.appendChild(script);
  }

  function initNavbarBehavior() {
    // Mobile Menu Auto-Close on nav link click
    const offcanvasElement = document.getElementById("mobileMenu");
    let offcanvasInstance = null;
    if (offcanvasElement && typeof bootstrap !== "undefined") {
      offcanvasInstance =
        bootstrap.Offcanvas.getOrCreateInstance(offcanvasElement);
    }
    document
      .querySelectorAll("a.nav-link, a.cta-btn, .hormone-cta a, .navbar-brand")
      .forEach((link) => {
        link.addEventListener("click", function (event) {
          if (this.getAttribute("href") === "#") {
            event.preventDefault();
            return;
          }
          if (
            this.hash !== "" &&
            offcanvasElement &&
            offcanvasElement.classList.contains("show") &&
            offcanvasInstance
          ) {
            offcanvasInstance.hide();
          }
        });
      });

    // Auto-close mobile menu when clicking any link inside it (using event delegation to survive dynamic innerHTML updates)
    if (offcanvasElement && offcanvasInstance) {
      offcanvasElement.addEventListener("click", function (e) {
        const link = e.target.closest("a");
        if (!link) return;
        if (
          link.classList.contains("mobile-drill-open") ||
          link.classList.contains("mobile-drill-back")
        ) {
          return; // Don't close when navigating drill-down menus
        }
        if (link.getAttribute("href") === "#") {
          return;
        }
        offcanvasInstance.hide();
      });
    }

    // Navbar Scroll Effect
    const navbar = document.querySelector(".navbar");
    if (navbar) {
      function handleNavbarScroll() {
        navbar.classList.toggle(
          "scrolled-nav",
          (window.scrollY || document.documentElement.scrollTop) > 50,
        );
      }
      window.addEventListener("scroll", handleNavbarScroll);
      handleNavbarScroll();
    }
  }

  // -------------------------------------------------------------------------
  // DYNAMIC CONTACT INJECTION
  // -------------------------------------------------------------------------
  function injectContactInfo() {
    const c = window.clinicData?.contact;
    if (!c) return;

    document.querySelectorAll('[data-global-contact="phone"]').forEach((el) => {
      el.innerHTML = `<i class="fas fa-phone-alt me-2"></i> ${c.phone}`;
      if (el.tagName === "A") el.href = "tel:" + dashedPhone(c.phone);
    });

    const isEs = window.OVI_I18N?.currentLang === "es";
    document.querySelectorAll('[data-global-contact="email"]').forEach((el) => {
      const label = isEs
        ? "Enviar Correo al Equipo Clínico"
        : "Email Clinical Team";
      // Preserve icon if already in innerHTML (e.g. cta.html has <i> before the slot)
      const icon = el.querySelector("i");
      if (icon) {
        el.innerHTML = "";
        el.appendChild(icon);
        el.innerHTML += ` ${label}`;
      } else {
        el.innerHTML = `<i class="fas fa-envelope me-2"></i> ${label}`;
      }
      if (el.tagName === "A") el.href = "mailto:" + c.email;
    });

    // Resolve data-i18n location.* labels injected by location.html component
    const loc = window.clinicData?.location;
    if (loc) {
      document
        .querySelectorAll('[data-i18n="location.sectionTitle"]')
        .forEach((el) => {
          el.textContent = loc.sectionTitle || "";
        });
      document
        .querySelectorAll('[data-i18n="location.clinicName"]')
        .forEach((el) => {
          el.textContent = loc.clinicName || "";
        });
      document
        .querySelectorAll('[data-i18n="location.labelAddress"]')
        .forEach((el) => {
          el.textContent = loc.labelAddress || "";
        });
      document
        .querySelectorAll('[data-i18n="location.labelHours"]')
        .forEach((el) => {
          el.textContent = loc.labelHours || "";
        });
      document
        .querySelectorAll('[data-i18n="location.labelContact"]')
        .forEach((el) => {
          el.textContent = loc.labelContact || "";
        });
      document
        .querySelectorAll('[data-i18n="location.getDirections"]')
        .forEach((el) => {
          el.textContent = loc.getDirections || "";
        });
    }

    populateDisclosures();
  }

  // -------------------------------------------------------------------------
  // DYNAMIC CONSULTATION MODAL & MULTI-STEP LOGIC
  // -------------------------------------------------------------------------
  function initConsultationModal() {
    // 1. Create and inject modal container to document body if it doesn't exist
    if (document.getElementById("consultationModal")) return;

    // Intercept clicks to any #consultation button and open external booking link
    const BOOKING_URL =
      "https://www.optimantra.com/optimus/patient/patientaccess/prospects?pid=a2poUjdvMUpIY0I1S3ZSY2ZUaFRjZz09";
    // GA4 cross-domain tracking only decorates real links, on mousedown. Give it a
    // temporary one and read back the URL with its _gl parameter. The buttons keep
    // href="#consultation" because the Tag Manager booking trigger matches on it.
    function withAnalyticsLinker(url) {
      const link = document.createElement("a");
      link.href = url;
      link.hidden = true;
      document.body.appendChild(link);
      link.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      const decorated = link.href;
      link.remove();
      return decorated;
    }

    document.addEventListener("click", function (e) {
      const targetLink = e.target.closest('a[href="#consultation"]');
      if (targetLink) {
        e.preventDefault();
        window.open(withAnalyticsLinker(BOOKING_URL), "_blank", "noopener,noreferrer");
      }
    });

    // Pages that don't load Bootstrap (the homepage) only need the booking link above.
    if (typeof bootstrap === "undefined") return;

    const modalHTML = `
        <div class="modal fade" id="consultationModal" tabindex="-1" aria-labelledby="consultationModalLabel" aria-hidden="true" data-bs-backdrop="static">
          <div class="modal-dialog modal-dialog-centered modal-md">
            <div class="modal-content">
              <div class="modal-header border-0 d-flex justify-content-between align-items-center pb-2">
                <h5 class="modal-title font-family-bebas text-uppercase text-white" id="consultationModalLabel" style="font-size: 1.25rem; letter-spacing: 1px;">Request Your Consultation</h5>
                <button type="button" class="btn-close btn-close-white shadow-none" data-bs-dismiss="modal" aria-label="Close" style="font-size: 0.8rem;"></button>
              </div>
              <div class="modal-body pt-0">
                <!-- Step Indicators -->
                <div class="form-step-indicators">
                  <div class="step-dot active" data-step="1"></div>
                  <div class="step-dot" data-step="2"></div>
                  <div class="step-dot" data-step="3"></div>
                </div>

                <form id="consultationForm" novalidate>
                  <input type="hidden" name="access_key" value="">
                  <input type="hidden" name="subject" value="New Consultation Lead from OVI Wellness">
                  <input type="hidden" name="from_name" value="OVI Website Lead Capture">

                  <!-- STEP 1: Treatment Interest -->
                  <div class="modal-step active" data-step="1">
                    <h6 class="text-white-50 text-uppercase fw-bold mb-3" style="font-size: 0.75rem; letter-spacing: 1px;">Step 1: What are you interested in?</h6>
                    <div class="interest-grid mb-3">
                      <div class="interest-card" data-interest="Hormone Optimization (TRT)">
                        <i class="fas fa-syringe"></i>
                        <span>Hormone Optimization</span>
                      </div>
                      <div class="interest-card" data-interest="Medical Weight Loss">
                        <i class="fas fa-weight-scale"></i>
                        <span>Weight Loss</span>
                      </div>
                      <div class="interest-card" data-interest="Peptide Therapy">
                        <i class="fas fa-vial"></i>
                        <span>Peptides</span>
                      </div>
                      <div class="interest-card" data-interest="IV Therapy">
                        <i class="fas fa-kit-medical"></i>
                        <span>IV Therapy</span>
                      </div>
                      <div class="interest-card" data-interest="Skin Aesthetics">
                        <i class="fas fa-magic"></i>
                        <span>Aesthetics</span>
                      </div>
                      <div class="interest-card" data-interest="Regenerative Medicine">
                        <i class="fas fa-heartbeat"></i>
                        <span>Regenerative Medicine</span>
                      </div>
                    </div>
                    <!-- Hidden input to store chosen interest -->
                    <input type="hidden" name="treatment_interest" id="input-treatment-interest" required>
                    <div class="text-danger small d-none mb-3" id="step1-error">Please select a treatment interest to continue.</div>
                    
                    <div class="d-flex justify-content-end mt-4">
                      <button type="button" class="btn btn-primary btn-modal-action px-4 py-2" id="next-to-step2" style="background-color: var(--primary-color); border: 0; color: #1b1b1b;">Continue</button>
                    </div>
                  </div>

                  <!-- STEP 2: Contact Info -->
                  <div class="modal-step" data-step="2">
                    <h6 class="text-white-50 text-uppercase fw-bold mb-3" style="font-size: 0.75rem; letter-spacing: 1px;">Step 2: Tell us how to reach you</h6>
                    
                    <div class="mb-3 text-start">
                      <label for="leadName" class="form-label small text-white-50 text-uppercase mb-1">Full Name</label>
                      <input type="text" class="form-control bg-dark text-white border-secondary shadow-none" id="leadName" name="name" placeholder="John Doe" required style="border-radius: 6px;">
                    </div>
                    <div class="mb-3 text-start">
                      <label for="leadEmail" class="form-label small text-white-50 text-uppercase mb-1">Email Address</label>
                      <input type="email" class="form-control bg-dark text-white border-secondary shadow-none" id="leadEmail" name="email" placeholder="john@example.com" required style="border-radius: 6px;">
                    </div>
                    <div class="mb-3 text-start">
                      <label for="leadPhone" class="form-label small text-white-50 text-uppercase mb-1">Phone Number</label>
                      <input type="tel" class="form-control bg-dark text-white border-secondary shadow-none" id="leadPhone" name="phone" placeholder="(727) 555-0199" required style="border-radius: 6px;">
                    </div>

                    <div class="text-danger small d-none mb-3" id="step2-error">Please fill out all contact fields with valid information.</div>

                    <div class="d-flex justify-content-between mt-4">
                      <button type="button" class="btn btn-outline-secondary text-white border-secondary btn-modal-action px-4 py-2" id="prev-to-step1">Back</button>
                      <button type="button" class="btn btn-primary btn-modal-action px-4 py-2" id="next-to-step3" style="background-color: var(--primary-color); border: 0; color: #1b1b1b;">Continue</button>
                    </div>
                  </div>

                  <!-- STEP 3: Special Offer & Consent -->
                  <div class="modal-step" data-step="3">
                    <h6 class="text-white-50 text-uppercase fw-bold mb-3" style="font-size: 0.75rem; letter-spacing: 1px;">Step 3: Select Offer & Confirm</h6>
                    
                    <div class="p-3 bg-dark bg-opacity-25 rounded border border-secondary mb-3 text-start">
                      <div class="form-check mb-2">
                        <input class="form-check-input" type="radio" name="welcome_offer" id="offerFree" value="Consultation Request" checked>
                        <label class="form-check-label text-white small" for="offerFree">
                          Consultation Request
                        </label>
                      </div>
                    </div>

                    <div class="form-check mb-3 text-start">
                      <input class="form-check-input" type="checkbox" id="smsOptIn" name="sms_consent" value="Yes">
                      <label class="form-check-label text-white-50" for="smsOptIn" style="font-size: 0.72rem; line-height: 1.4;">
                        I agree to receive automated messages, updates, or text alerts regarding my inquiry from OVI Wellness at the number provided above. Consent is not a condition of purchase. Message/data rates apply. Message frequency varies. View our <a href="${prefix}legal#privacy" target="_blank" rel="noopener noreferrer" class="text-primary text-decoration-none">Privacy Policy</a>.
                      </label>
                      <div class="text-danger small d-none mt-1" id="step3-error">You must accept the SMS consent disclosure to continue.</div>
                    </div>

                    <div class="d-flex justify-content-between mt-4">
                      <button type="button" class="btn btn-outline-secondary text-white border-secondary btn-modal-action px-4 py-2" id="prev-to-step2">Back</button>
                      <button type="submit" class="btn btn-primary btn-modal-action px-4 py-2" id="submitFormBtn" style="background-color: var(--primary-color); border: 0; color: #1b1b1b;">Secure Offer & Book</button>
                    </div>
                  </div>

                  <!-- SUCCESS STEP -->
                  <div class="modal-step" data-step="success">
                    <div class="success-card">
                      <div class="success-icon-wrapper">
                        <i class="fas fa-check"></i>
                      </div>
                      <h4 class="text-white font-family-bebas text-uppercase mb-3">Offer Secured!</h4>
                      <p class="text-white-50 small mb-4" style="line-height: 1.6;">Thank you for reaching out to OVI Wellness. We've received your request for a <span class="text-white" id="success-chosen-service">consultation</span> and your welcome offer.</p>
                      <p class="text-primary fw-semibold mb-0" style="font-size: 0.85rem;"><i class="fas fa-sms me-2"></i> Our clinical team will text or call you shortly to schedule.</p>
                    </div>
                    <div class="d-flex justify-content-center mt-3">
                      <button type="button" class="btn btn-outline-secondary text-white border-secondary btn-modal-action px-4 py-2" data-bs-dismiss="modal">Close</button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        `;

    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = modalHTML;
    const modalElement = tempDiv.firstElementChild;
    document.body.appendChild(modalElement);

    const bootstrapModal = new bootstrap.Modal(modalElement);

    const form = document.getElementById("consultationForm");
    const steps = form.querySelectorAll(".modal-step");
    const dots = document.querySelectorAll(".step-dot");
    const inputInterest = document.getElementById("input-treatment-interest");
    const interestCards = form.querySelectorAll(".interest-card");

    let currentStep = 1;

    function showStep(stepNum) {
      steps.forEach((step) => {
        if (step.getAttribute("data-step") === String(stepNum)) {
          step.classList.add("active");
        } else {
          step.classList.remove("active");
        }
      });

      dots.forEach((dot) => {
        const dotStep = parseInt(dot.getAttribute("data-step"));
        if (dotStep === stepNum) {
          dot.classList.add("active");
          dot.classList.remove("completed");
        } else if (dotStep < stepNum) {
          dot.classList.remove("active");
          dot.classList.add("completed");
        } else {
          dot.classList.remove("active", "completed");
        }
      });

      currentStep = stepNum;
    }

    function resetForm() {
      form.reset();
      currentStep = 1;
      interestCards.forEach((card) => card.classList.remove("selected"));
      inputInterest.value = "";

      document.getElementById("step1-error").classList.add("d-none");
      document.getElementById("step2-error").classList.add("d-none");
      document.getElementById("step3-error").classList.add("d-none");

      showStep(1);

      const submitBtn = document.getElementById("submitFormBtn");
      submitBtn.disabled = false;
      submitBtn.innerHTML = "Secure Offer & Book";
    }

    interestCards.forEach((card) => {
      card.addEventListener("click", function () {
        this.classList.toggle("selected");

        const selectedCards = Array.from(interestCards).filter((c) =>
          c.classList.contains("selected"),
        );
        const selectedValues = selectedCards.map((c) =>
          c.getAttribute("data-interest"),
        );
        inputInterest.value = selectedValues.join(", ");

        if (selectedValues.length > 0) {
          document.getElementById("step1-error").classList.add("d-none");
        } else {
          inputInterest.value = "";
        }
      });
    });

    document
      .getElementById("next-to-step2")
      .addEventListener("click", function () {
        if (!inputInterest.value) {
          document.getElementById("step1-error").classList.remove("d-none");
          return;
        }
        showStep(2);
      });

    document
      .getElementById("next-to-step3")
      .addEventListener("click", function () {
        const name = document.getElementById("leadName");
        const email = document.getElementById("leadEmail");
        const phone = document.getElementById("leadPhone");
        const step2Error = document.getElementById("step2-error");

        let isValid = true;
        if (!name.value.trim()) isValid = false;
        if (!email.value.trim() || !email.value.includes("@")) isValid = false;
        if (!phone.value.trim() || phone.value.replace(/\D/g, "").length < 10)
          isValid = false;

        if (!isValid) {
          step2Error.classList.remove("d-none");
          return;
        }

        step2Error.classList.add("d-none");
        showStep(3);
      });

    document
      .getElementById("prev-to-step1")
      .addEventListener("click", () => showStep(1));
    document
      .getElementById("prev-to-step2")
      .addEventListener("click", () => showStep(2));

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      // SMS opt-in is optional now, so no need to require it
      step3Error.classList.add("d-none");

      const submitBtn = document.getElementById("submitFormBtn");
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Securing...';

      const formData = new FormData(form);

      const selectedVal = inputInterest.value;
      const successText = selectedVal.includes(",")
        ? `consultation for: ${selectedVal}`
        : `${selectedVal} consultation`;
      document.getElementById("success-chosen-service").innerText = successText;

      try {
        console.warn(
          "Form submission: HIPAA-capable CRM endpoint not yet configured. Data captured locally only.",
        );
        console.log("Form data:", Object.fromEntries(formData.entries()));

        steps.forEach((step) => step.classList.remove("active"));
        const successStep = form.querySelector(
          '.modal-step[data-step="success"]',
        );
        successStep.classList.add("active");
        dots.forEach((dot) => dot.classList.add("completed"));
      } catch (err) {
        console.error("Submission error:", err);
        submitBtn.disabled = false;
        submitBtn.innerHTML = "Secure Offer & Book";
        const errorMsg =
          form.querySelector("#step3-error") || document.createElement("div");

        const leadName =
          document.getElementById("leadName")?.value || "Patient";
        const leadPhone = document.getElementById("leadPhone")?.value || "";
        const service = inputInterest.value || "General Consultation";
        const subject = encodeURIComponent(`Inquiry from ${leadName}`);
        const body = encodeURIComponent(
          `Name: ${leadName}\nPhone: ${leadPhone}\nService: ${service}\n\nI am interested in booking a consultation.`,
        );

        errorMsg.innerHTML = `Something went wrong. Please try again or <a href="mailto:info@oviwellness.com?subject=${subject}&body=${body}" class="text-primary fw-bold text-decoration-underline" style="color:var(--primary-color) !important;">email us directly</a>.`;
        errorMsg.className = "text-danger small mt-2 text-center";
        errorMsg.id = "submit-error-msg";
        if (!form.querySelector("#submit-error-msg")) submitBtn.after(errorMsg);
      }
    });
  }

  // -------------------------------------------------------------------------
  // INIT — render components only after i18n/clinicData is ready
  // -------------------------------------------------------------------------
  // renderNavbar() and renderFooter() depend on window.clinicData.contact,
  // which is populated asynchronously by i18n.js fetching global.json.
  // DOMContentLoaded fires before that fetch completes, so we must wait for
  // the i18nLoaded event instead.  The once-flag prevents double execution
  // if clinicData is already populated by the time this script runs.
  var _componentsRendered = false;

  // CallRail - MMG. Loaded last so the number swap sees the phone numbers
  // rendered into the navbar, footer and contact slots above.
  function loadCallRail() {
    var script = document.createElement("script");
    script.type = "text/javascript";
    script.src = "https://cdn.callrail.com/companies/171158122/f1c2da7205062a31fcc8/12/swap.js";
    document.body.appendChild(script);
  }

  // The first page of this visit, with its address parameters (campaign tags, click IDs) and the referring site,
  // kept for the contact form. Session storage only: it is cleared when the tab closes and nothing is sent anywhere.
  (function rememberLanding() {
    try {
      if (!sessionStorage.getItem("ovi_landing")) {
        sessionStorage.setItem("ovi_landing", JSON.stringify({ url: location.href, referrer: document.referrer || "" }));
      }
    } catch (e) {
      /* storage can be blocked; the form then falls back to the contact page's own address */
    }
  })();

  function initComponents() {
    if (_componentsRendered) return;
    _componentsRendered = true;
    renderNavbar();
    renderFooter();
    renderDisclosures();
    // Wait until every data file is loaded: the contact data arrives before the locations data, so running
    // this straight away could find no location data and silently skip the schema.
    (window.oviI18nPromise || Promise.resolve()).then(injectLocalSchema);
    // Wait until every data file is loaded (the contact data arrives before the team/services/faqs data).
    (window.oviI18nPromise || Promise.resolve()).then(injectSiteSchema);
    initNavbarBehavior();
    initConsultationModal();
    injectContactInfo();
    loadCallRail();
  }

  document.addEventListener("DOMContentLoaded", function () {
    // If clinicData is already populated (i18nLoaded already fired), run now.
    if (window.clinicData && window.clinicData.contact) {
      initComponents();
    }
    // Always register the i18nLoaded listener as a safety net.
    document.addEventListener("i18nLoaded", initComponents);
  });

  document.addEventListener("componentsLoaded", function () {
    // Re-run after components inject new DOM nodes that may contain contact slots.
    injectContactInfo();
  });
})();
