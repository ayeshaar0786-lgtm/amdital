const STORAGE_KEY = "am-applications";

const form = document.getElementById("contact-form");
const thankYou = document.getElementById("thank-you");
const responseList = document.getElementById("response-list");
const responseCount = document.getElementById("response-count");
const clearButton = document.getElementById("clear-responses");
const year = document.getElementById("year");
const navToggle = document.querySelector(".nav-toggle");
const navigation = document.getElementById("site-nav");

if (year) year.textContent = String(new Date().getFullYear());

function readApplications() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function writeApplications(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function digitsOnly(value) {
  return value.replace(/\D/g, "");
}

function isValidPhone(value) {
  const digits = digitsOnly(value);
  return /^\+?[0-9\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
}

function setError(id, message) {
  const node = document.getElementById(id);
  if (node) node.textContent = message;
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderResponses() {
  const items = readApplications();

  if (responseCount) {
    responseCount.textContent = items.length
      ? `${items.length} application${items.length === 1 ? "" : "s"}`
      : "No applications yet";
  }

  if (!responseList) return;

  if (!items.length) {
    responseList.innerHTML =
      '<div class="response-empty">Apply with the form above. The confirmation and the message will appear here.</div>';
    return;
  }

  responseList.innerHTML = items
    .map((item) => {
      return `
        <article class="response-card">
          <div class="response-top">
            <h3>${escapeHtml(item.name)}</h3>
            <time datetime="${escapeHtml(item.submittedAt)}">${escapeHtml(formatWhen(item.submittedAt))}</time>
          </div>
          <div class="response-tags">
            <span>${escapeHtml(item.country)}</span>
            <span>${escapeHtml(item.website)}</span>
            <span>${escapeHtml(item.packageName || "Not sure yet")}</span>
          </div>
          <p>${escapeHtml(item.email)} · ${escapeHtml(item.phone)}</p>
          <p class="response-message">${escapeHtml(item.message)}</p>
        </article>
      `;
    })
    .join("");
}

function whatsAppLink(item) {
  const text = [
    "New website application for AM",
    `Name: ${item.name}`,
    `Country: ${item.country}`,
    `Email: ${item.email}`,
    `Phone: ${item.phone}`,
    `Website: ${item.website}`,
    `Package: ${item.packageName}`,
    `Message: ${item.message}`,
  ].join("\n");

  return `https://wa.me/923226026388?text=${encodeURIComponent(text)}`;
}

function showThankYou(item) {
  if (!thankYou || !form) return;

  thankYou.innerHTML = `
    <p class="eyebrow">Response</p>
    <h3>Thank you, ${escapeHtml(item.name)}.</h3>
    <p>Your application is in. AM will contact you on ${escapeHtml(item.phone)}. You can also reach the studio on 0322 6026388.</p>
    <div class="thank-meta">
      <span>${escapeHtml(item.website)} · ${escapeHtml(item.packageName)}</span>
      <span>${escapeHtml(item.country)}</span>
      <span>${escapeHtml(item.message)}</span>
    </div>
    <a class="button" href="${whatsAppLink(item)}" target="_blank" rel="noopener noreferrer">Send a copy on WhatsApp <span>→</span></a>
  `;

  form.hidden = true;
  thankYou.hidden = false;
  thankYou.scrollIntoView({ behavior: "smooth", block: "center" });
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const country = document.getElementById("country").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const website = document.getElementById("website").value.trim();
    const packageName = document.getElementById("package").value.trim();
    const message = document.getElementById("message").value.trim();

    const nameOk = name.length >= 2;
    const countryOk = country.length >= 2;
    const emailOk = document.getElementById("email").checkValidity();
    const phoneOk = isValidPhone(phone);
    const websiteOk = website.length > 0;
    const messageOk = message.length >= 8;

    setError("name-error", nameOk ? "" : "Please enter your name.");
    setError("country-error", countryOk ? "" : "Please enter your country.");
    setError("email-error", emailOk ? "" : "Please enter a valid email.");
    setError(
      "phone-error",
      phoneOk ? "" : "Use a real number with country code, for example +44 7700 900123."
    );
    setError("website-error", websiteOk ? "" : "Choose the website you need.");
    setError("message-error", messageOk ? "" : "Write a short message, at least a sentence.");

    if (!nameOk || !countryOk || !emailOk || !phoneOk || !websiteOk || !messageOk) return;

    const submitButton = form.querySelector("button[type='submit']");
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    const application = {
      name,
      country,
      email,
      phone,
      website,
      packageName,
      message,
      submittedAt: new Date().toISOString(),
    };

    window.setTimeout(() => {
      const items = readApplications();
      items.unshift(application);
      writeApplications(items);
      renderResponses();
      showThankYou(application);
    }, 450);
  });
}

if (clearButton) {
  clearButton.addEventListener("click", () => {
    const items = readApplications();
    if (!items.length) return;
    const confirmed = window.confirm("Clear every application saved on this browser?");
    if (!confirmed) return;
    writeApplications([]);
    renderResponses();
  });
}

if (navToggle && navigation) {
  navToggle.addEventListener("click", () => {
    const open = navigation.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    const icon = navToggle.querySelector("i");
    if (icon) {
      icon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    }
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navigation.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      const icon = navToggle.querySelector("i");
      if (icon) icon.className = "fa-solid fa-bars";
    }
  });
}

const revealItems = document.querySelectorAll(".reveal-on-scroll");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => {
    item.classList.add("reveal-ready");
    observer.observe(item);
  });
}

renderResponses();

const progress = document.querySelector(".scroll-progress");

function updateProgress() {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  progress.style.width = `${Math.min(Math.max(ratio, 0), 1) * 100}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();