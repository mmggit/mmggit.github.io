/**
 * Contact form relay (Google Apps Script)
 *
 * Receives the "Request a Consultation" form from oviwellness.com/contact and emails it.
 * The email is sent FROM the Google account that deploys this script (agency@mackmediagroup.com)
 * TO the address saved in the script property RECIPIENT. Nothing is stored; the script only sends mail.
 *
 * Set up (signed in as agency@mackmediagroup.com):
 *  1. Go to script.google.com > New project. Paste this whole file over the starter code.
 *  2. Project Settings (gear) > Script properties > Add property:
 *       RECIPIENT = the address that should receive requests
 *     Use sam@mackmediagroup.com while testing, then change the value to info@oviwellness.com.
 *     No code change is needed to switch.
 *     Optional lead copy: add the property COPY_TO (for example leadsmackmediagroup@gmail.com).
 *     That address gets a separate, shorter email with name, email, phone, where they heard about us and
 *     the marketing details (first page, referrer, UTM tags, click IDs), but never the interest or note.
 *     To change what it sees, add COPY_FIELDS, a comma list of:
 *     name,email,phone,interest,source,note,page,landing,referrer,utm,clickids.
 *     Leave COPY_TO out, or empty, for no copy.
 *     Optional spam check: add RECAPTCHA_SECRET (the secret key of a reCAPTCHA v3 pair from
 *     google.com/recaptcha/admin) and put the matching site key in contact.html. Requests with a low
 *     score are rejected. Leave it out, or empty, to skip the check. The first redeploy after adding
 *     this asks you to approve one more permission (connecting to an external service).
 *  3. Deploy > New deployment > type "Web app":
 *       Execute as: Me (agency@mackmediagroup.com)
 *       Who has access: Anyone
 *     Approve the permission to send email when asked.
 *  4. Copy the Web app URL (ends in /exec) and set it as CONTACT_ENDPOINT in contact.html.
 *
 * After editing the script later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
 *
 * Privacy: the interest and note fields can reveal health information, and ordinary email is not a
 * HIPAA-secure channel. Use this for testing, or only after confirming with OVI's compliance contact
 * that email is acceptable (for example, a Google Workspace BAA and encrypted delivery).
 */

var MAX = {
  name: 120, email: 160, phone: 40, interest: 120, source: 120, note: 600,
  page: 900, landing: 900, referrer: 500,
  utm_source: 150, utm_medium: 150, utm_campaign: 200, utm_term: 200, utm_content: 200,
  gclid: 250, msclkid: 250, fbclid: 250
};

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    // Spam checks: a hidden field real visitors never fill in, and a form that was submitted too fast.
    if (data.website) return reply({ ok: true });
    if (data.elapsed !== undefined && Number(data.elapsed) < 3) return reply({ ok: true });

    // reCAPTCHA v3: checked only when the RECAPTCHA_SECRET property is set. The secret never leaves this script.
    var secret = PropertiesService.getScriptProperties().getProperty("RECAPTCHA_SECRET");
    if (secret && secret.trim()) {
      var verdict = JSON.parse(UrlFetchApp.fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "post",
        payload: { secret: secret.trim(), response: clean(data.recaptcha, 4000) },
        muteHttpExceptions: true
      }).getContentText());
      if (!verdict.success || verdict.action !== "contact" || Number(verdict.score) < 0.5) {
        return reply({ ok: false, error: "Verification failed." });
      }
    }

    var f = {};
    Object.keys(MAX).forEach(function (k) { f[k] = clean(data[k], MAX[k]); });

    if (!f.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) || f.phone.replace(/\D/g, "").length < 10) {
      return reply({ ok: false, error: "Please check your name, email and phone number." });
    }

    var recipient = PropertiesService.getScriptProperties().getProperty("RECIPIENT");
    if (!recipient) return reply({ ok: false, error: "Not configured." });

    var lines = [
      "New consultation request from the OVI Wellness website",
      "",
      "Name: " + f.name,
      "Email: " + f.email,
      "Phone: " + f.phone,
      "Primary interest: " + (f.interest || "(not given)"),
      "Heard about us: " + (f.source || "(not given)"),
      "Note or preferred times: " + (f.note || "(none)"),
      "",
      "Sent: " + new Date().toString()
    ].concat(attribution(f));

    var mail = {
      to: recipient,
      replyTo: f.email,
      name: "OVI Wellness Website",
      subject: "New consultation request: " + f.name,
      body: lines.join("\n")
    };
    MailApp.sendEmail(mail);

    // Optional limited copy for lead tracking. It is a separate email, not a CC, so the person who gets
    // it sees only the fields listed in COPY_FIELDS (default: name, email, phone and where they heard
    // about us) and never the interest or the note.
    var props = PropertiesService.getScriptProperties();
    var copyTo = (props.getProperty("COPY_TO") || "").trim();
    if (copyTo) {
      var wanted = (props.getProperty("COPY_FIELDS") || "name,email,phone,source,landing,referrer,utm,clickids").split(",");
      var labels = { name: "Name", email: "Email", phone: "Phone", interest: "Primary interest", source: "Heard about us", note: "Note or preferred times" };
      var copyLines = ["New consultation request (lead copy)", ""];
      wanted.forEach(function (k) {
        k = k.trim();
        if (labels[k]) copyLines.push(labels[k] + ": " + (f[k] || "(not given)"));
        else if (k === "page" || k === "landing" || k === "referrer" || k === "utm" || k === "clickids") copyLines = copyLines.concat(attribution(f, k));
      });
      copyLines.push("", "Sent: " + new Date().toString());
      try {
        MailApp.sendEmail({ to: copyTo, name: "OVI Wellness Website", subject: "New lead: " + f.name, body: copyLines.join("\n") });
      } catch (copyErr) { /* the main email already went out, so a problem with the copy must not fail the form */ }
    }
    return reply({ ok: true });
  } catch (err) {
    console.error(String((err && err.stack) || err));
    // While troubleshooting, set the script property DEBUG to 1 to see the real error in the reply.
    var debugOn = PropertiesService.getScriptProperties().getProperty("DEBUG") === "1";
    return reply({ ok: false, error: debugOn ? String((err && err.message) || err) : "Something went wrong." });
  }
}

// Run this once from the editor (pick "authorize" in the function list, click Run) to approve every
// permission the form needs, including connecting to Google's reCAPTCHA service.
function authorize() {
  UrlFetchApp.fetch("https://www.google.com/recaptcha/api/siteverify", { method: "post", muteHttpExceptions: true });
  MailApp.getRemainingDailyQuota();
}

// Where the request came from. With no group given it returns every line that has a value.
function attribution(f, only) {
  var out = [];
  function add(group, label, value) { if (value && (!only || only === group)) out.push(label + ": " + value); }
  add("page", "Contact page address", f.page);
  add("landing", "First page this visit", f.landing);
  add("referrer", "Referred by", f.referrer);
  add("utm", "UTM source", f.utm_source);
  add("utm", "UTM medium", f.utm_medium);
  add("utm", "UTM campaign", f.utm_campaign);
  add("utm", "UTM term", f.utm_term);
  add("utm", "UTM content", f.utm_content);
  add("clickids", "Google click ID", f.gclid);
  add("clickids", "Microsoft click ID", f.msclkid);
  add("clickids", "Facebook click ID", f.fbclid);
  return out.length && !only ? [""].concat(out) : out;
}

function clean(value, max) {
  return String(value == null ? "" : value).replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
