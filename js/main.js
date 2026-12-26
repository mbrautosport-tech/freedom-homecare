/* ============================================================
   FREEDOM HOMECARE — site behaviour + request form
   ============================================================
   Rose's email is set below (OWNER_EMAIL). The form submits
   via FormSubmit.co (no account / key needed — see README.md)
   and Rose receives an email for every request, with the
   visitor's name, phone, and email so she can reply.

   First submission triggers a one-time activation email from
   FormSubmit that Rose must click to confirm.

   Safety nets: every lead is also saved in the visitor's
   browser (localStorage), and if the email service is ever
   unreachable the visitor is offered a pre-filled email
   instead — so a lead is never silently lost.
   ============================================================ */
const OWNER_EMAIL = "freedomhomecareaz@gmail.com"; // Rose's inbox — form submissions are emailed here

const FORM_SUBJECT = "New care request — Freedom Homecare website";

/* ---------- Mobile navigation ---------- */
const navToggle = document.getElementById("navToggle");
const siteNav = document.getElementById("siteNav");
if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const open = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  siteNav.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

/* ---------- Footer year ---------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------- Request form (3-step funnel) ---------- */
const form = document.getElementById("careForm");
if (form) {
  const steps = Array.from(form.querySelectorAll(".form-step"));
  const backBtn = document.getElementById("backBtn");
  const nextBtn = document.getElementById("nextBtn");
  const submitBtn = document.getElementById("submitBtn");
  const progressBar = document.getElementById("progressBar");
  const progressLabel = document.getElementById("progressLabel");
  const successBox = document.getElementById("formSuccess");
  const successActions = document.getElementById("formSuccessActions");
  const stepTitles = ["Who needs care?", "A little more detail", "How can Rose reach you?"];

  let currentStep = 1;

  function showStep(n) {
    currentStep = n;
    steps.forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
    backBtn.hidden = n === 1;
    nextBtn.hidden = n === steps.length;
    submitBtn.hidden = n !== steps.length;
    progressBar.style.width = (n / steps.length) * 100 + "%";
    progressLabel.textContent = `Step ${n} of ${steps.length} — ${stepTitles[n - 1]}`;
    const first = steps[n - 1].querySelector("input, select, textarea");
    if (first) first.focus({ preventScroll: true });
  }

  /* --- validation helpers --- */
  function setError(field, message) {
    const wrap = field.closest(".field");
    if (!wrap) return;
    const err = wrap.querySelector(".field-error");
    field.setAttribute("aria-invalid", "true");
    if (err) { err.textContent = message; err.classList.add("visible"); }
  }
  function clearError(field) {
    const wrap = field.closest(".field");
    if (!wrap) return;
    const err = wrap.querySelector(".field-error");
    field.removeAttribute("aria-invalid");
    if (err) { err.textContent = ""; err.classList.remove("visible"); }
  }
  function clearGroupError(name) {
    const first = form.querySelector(`[name="${name}"]`);
    if (first) clearError(first);
  }

  // Clear an error as soon as the visitor fixes the field.
  form.addEventListener("input", (e) => {
    if (e.target.matches("input, select, textarea")) clearError(e.target);
  });
  form.addEventListener("change", (e) => {
    if (e.target.type === "checkbox" || e.target.type === "radio") clearGroupError(e.target.name);
  });

  function validateStep(n) {
    let valid = true;
    const stepEl = steps[n - 1];

    if (n === 1) {
      const careFor = stepEl.querySelector("#careFor");
      if (!careFor.value) { setError(careFor, "Please choose who this care is for."); valid = false; }

      const careType = stepEl.querySelectorAll('input[name="careType"]:checked');
      const firstCare = stepEl.querySelector('input[name="careType"]');
      if (careType.length === 0) { setError(firstCare, "Please choose at least one type of care."); valid = false; }

      const city = stepEl.querySelector("#city");
      if (!city.value.trim()) { setError(city, "Please tell us the city or area."); valid = false; }

      const timeline = stepEl.querySelector("#timeline");
      if (!timeline.value) { setError(timeline, "Please choose when care is needed."); valid = false; }
    }

    if (n === 2) {
      const message = stepEl.querySelector("#message");
      if (message.value.trim().length < 10) {
        setError(message, "Please share a few details (at least a sentence or two).");
        valid = false;
      }
    }

    if (n === 3) {
      const yourName = stepEl.querySelector("#yourName");
      if (!yourName.value.trim()) { setError(yourName, "Please enter your name."); valid = false; }

      const phone = stepEl.querySelector("#phone");
      if (!phone.value.trim() || phone.value.replace(/\D/g, "").length < 7) {
        setError(phone, "Please enter a valid phone number."); valid = false;
      }

      const email = stepEl.querySelector("#email");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        setError(email, "Please enter a valid email address."); valid = false;
      }

      const contactPref = stepEl.querySelector('input[name="contactPref"]:checked');
      const firstPref = stepEl.querySelector('input[name="contactPref"]');
      if (!contactPref) { setError(firstPref, "Please choose how Rose should contact you."); valid = false; }

      const consent = stepEl.querySelector("#consent");
      if (!consent.checked) { setError(consent, "Please agree so Rose can contact you about care."); valid = false; }
    }

    if (!valid) {
      const firstInvalid = stepEl.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
    }
    return valid;
  }

  nextBtn.addEventListener("click", () => {
    if (validateStep(currentStep)) showStep(currentStep + 1);
  });
  backBtn.addEventListener("click", () => showStep(currentStep - 1));

  /* --- collect the lead --- */
  function collectLead() {
    const data = new FormData(form);
    const get = (k) => (data.get(k) || "").toString().trim();
    const getAll = (k) => data.getAll(k).map(String).join(", ");
    return {
      submittedAt: new Date().toISOString(),
      careFor: get("careFor"),
      lovedOneName: get("lovedOneName"),
      careType: getAll("careType"),
      city: get("city"),
      timeline: get("timeline"),
      situation: get("message"),
      schedule: get("schedule") || "Not specified",
      budget: get("budget") || "Not specified",
      howHeard: get("howHeard") || "Not specified",
      yourName: get("yourName"),
      relationship: get("relationship") || "Not specified",
      phone: get("phone"),
      email: get("email"),
      contactPref: get("contactPref"),
      bestTime: get("bestTime") || "Any time",
    };
  }

  function leadToEmailBody(lead) {
    return [
      "New care request from the Freedom Homecare website:",
      "",
      `Care for: ${lead.careFor}${lead.lovedOneName ? " — " + lead.lovedOneName : ""}`,
      `Type of care: ${lead.careType}`,
      `City / area: ${lead.city}`,
      `When needed: ${lead.timeline}`,
      "",
      "Situation:",
      lead.situation,
      "",
      `Preferred schedule: ${lead.schedule}`,
      `Budget range: ${lead.budget}`,
      `How they heard about us: ${lead.howHeard}`,
      "",
      "— Contact details —",
      `Name: ${lead.yourName}`,
      `Relationship: ${lead.relationship}`,
      `Phone: ${lead.phone}`,
      `Email: ${lead.email}`,
      `Preferred contact: ${lead.contactPref} (${lead.bestTime})`,
    ].join("\n");
  }

  function showSuccess(lead) {
    form.hidden = true;
    successBox.hidden = false;
    successActions.innerHTML = "";

    if (!OWNER_EMAIL) {
      // Temporary path while Rose's email doesn't exist yet:
      // offer the visitor a pre-filled email they can send,
      // addressed to OWNER_EMAIL once it's set.
      const mailto = document.createElement("a");
      mailto.className = "btn btn-primary";
      mailto.href = "mailto:" + encodeURIComponent(OWNER_EMAIL) +
        "?subject=" + encodeURIComponent(FORM_SUBJECT) +
        "&body=" + encodeURIComponent(leadToEmailBody(lead));
      mailto.textContent = "Send this request from your email app";
      successActions.appendChild(mailto);
    }
    successBox.focus({ preventScroll: true });
  }

  /* --- submission --- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    // Honeypot filled = bot. Pretend it worked, send nothing.
    if (document.getElementById("honeypot").value) { showSuccess(collectLead()); return; }

    const lead = collectLead();
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    // Always keep a local copy so a lead is never lost in the browser.
    try {
      const saved = JSON.parse(localStorage.getItem("fh_leads") || "[]");
      saved.push(lead);
      localStorage.setItem("fh_leads", JSON.stringify(saved));
    } catch (_) { /* storage unavailable — email path still works */ }

    if (OWNER_EMAIL) {
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(OWNER_EMAIL)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            _subject: FORM_SUBJECT,
            _template: "table",
            ...lead,
          }),
        });
        if (!res.ok) throw new Error("FormSubmit responded " + res.status);
        showSuccess(lead);
        return;
      } catch (_) {
        // Fall through to the visitor's own email app so the lead isn't lost.
        showSuccess(lead);
        const mailto = document.createElement("a");
        mailto.className = "btn btn-primary";
        mailto.href = "mailto:" + encodeURIComponent(OWNER_EMAIL) +
          "?subject=" + encodeURIComponent(FORM_SUBJECT) +
          "&body=" + encodeURIComponent(leadToEmailBody(lead));
        mailto.textContent = "Send this request from your email app";
        successActions.prepend(mailto);
        return;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Request to Rose";
      }
    }

    // No email configured yet — show success with the email-app fallback.
    submitBtn.disabled = false;
    submitBtn.textContent = "Send Request to Rose";
    showSuccess(lead);
  });

  document.getElementById("sendAnotherBtn").addEventListener("click", () => {
    form.reset();
    successBox.hidden = true;
    form.hidden = false;
    showStep(1);
    form.scrollIntoView({ behavior: "smooth" });
  });

  showStep(1);
}
