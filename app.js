const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

// ====== KONFIG ======
const MAIN_PHONE_NUMBER = "+48500000000"; // <- zmień na swój
const AUTO_CALL_ON_MOBILE = false;        // <- ustaw true jeśli chcesz, żeby na telefonie CTA od razu dzwoniło

// Year
$("#year").textContent = new Date().getFullYear();

// Sticky header
const topbar = $("#topbar");
const onScroll = () => topbar.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile drawer
const menuBtn = $("#menuBtn");
const drawer = $("#menuDrawer");

const toggleDrawer = (force) => {
  const open = force ?? drawer.hasAttribute("hidden");
  if (open) drawer.removeAttribute("hidden");
  else drawer.setAttribute("hidden", "");
  menuBtn.setAttribute("aria-expanded", String(open));
};

menuBtn?.addEventListener("click", () => toggleDrawer());
$$("[data-drawer-link]").forEach(a => a.addEventListener("click", () => toggleDrawer(false)));
window.addEventListener("resize", () => { if (window.innerWidth > 760) toggleDrawer(false); });

// Scroll spy
const sections = ["#onas", "#uslugi", "#realizacje", "#kontakt"].map(id => $(id)).filter(Boolean);
const navLinks = $$("[data-link]");
const setActive = (id) => navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === id));

const spy = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) setActive("#" + e.target.id); });
}, { rootMargin: "-40% 0px -55% 0px", threshold: 0.01 });

sections.forEach(s => spy.observe(s));

// Reveal
const revealEls = $$(".reveal");
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      revealIO.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => { if (!el.classList.contains("in")) revealIO.observe(el); });

// Offer card hover
// const offerCards = $$("#offerCards .card");
// offerCards.forEach(c => {
//   c.addEventListener("mouseenter", () => {
//     offerCards.forEach(x => x.classList.remove("active"));
//     c.classList.add("active");
//   });
//   c.addEventListener("focusin", () => {
//     offerCards.forEach(x => x.classList.remove("active"));
//     c.classList.add("active");
//   });
// });

// Lens parallax
const lens = $("#lens");
const hero = $("#home");
let raf = null;

const parallax = (ev) => {
  if (!lens || !hero) return;
  const r = hero.getBoundingClientRect();
  const x = (ev.clientX - r.left) / r.width - 0.5;
  const y = (ev.clientY - r.top) / r.height - 0.5;
  const px = Math.max(-14, Math.min(14, x * 18));
  const py = Math.max(-14, Math.min(14, y * 18));
  lens.style.setProperty("--px", px + "px");
  lens.style.setProperty("--py", py + "px");
};

hero?.addEventListener("mousemove", (ev) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (raf) cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => parallax(ev));
}, { passive: true });

hero?.addEventListener("mouseleave", () => {
  if (!lens) return;
  lens.style.setProperty("--px", "0px");
  lens.style.setProperty("--py", "0px");
});

// Toast
const toast = $("#toast");
const showToast = (text = "OK ✅") => {
  toast.textContent = text;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
};

// ===== Modal =====
const modal = $("#modal");
const backdrop = $("#backdrop");
const closeModalBtn = $("#closeModal");
const openBtns = $$(".js-open-modal");

const isMobileLike = () => {
  // dotyk + mały ekran = dość bezpieczne wykrycie telefonu
  return window.matchMedia("(max-width: 760px)").matches || "ontouchstart" in window;
};

const openModal = () => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  toggleDrawer(false);
  setTimeout(() => $("#mName")?.focus(), 0);
};

const closeModal = () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};

openBtns.forEach(btn => btn.addEventListener("click", () => {
  if (AUTO_CALL_ON_MOBILE && isMobileLike()) {
    // uruchamia dialer
    window.location.href = `tel:${MAIN_PHONE_NUMBER}`;
    return;
  }
  openModal();
}));

backdrop?.addEventListener("click", closeModal);
closeModalBtn?.addEventListener("click", closeModal);

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
});

// ===== Form validation (modal pełny) =====
const basicValidate = (form) => {
  const name = form.querySelector("[name='name']");
  const email = form.querySelector("[name='email']");
  const msg = form.querySelector("[name='msg']");
  const problems = [];

  if (name && name.value.trim().length < 3) problems.push("Podaj imię i nazwisko.");
  if (email && email.value.trim().length < 5) problems.push("Podaj email.");
  if (msg && msg.value.trim().length < 8) problems.push("Napisz krótką wiadomość.");

  if (problems.length) {
    showToast(problems[0]);
    const card = form.closest(".formCard");
    card?.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
      { duration: 260, easing: "ease-out" }
    );
    return false;
  }
  return true;
};

$("#modalForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!basicValidate(e.currentTarget)) return;
  showToast("Wysłano (demo) ✅");
  e.currentTarget.reset();
  closeModal();
});

// Callback forms (sekcja + modal)
const wireCallback = (formSel, inputSel) => {
  const form = $(formSel);
  const input = $(inputSel);

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = (input?.value || "").trim();
    const digits = phone.replace(/\D/g, "");

    if (digits.length < 7) {
      showToast("Podaj poprawny numer telefonu.");
      form.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
        { duration: 260, easing: "ease-out" }
      );
      return;
    }

    showToast("Dzięki! Oddzwonimy ✅ (demo)");
    form.reset();
  });
};

wireCallback("#callbackForm", "#callbackPhone");
wireCallback("#callbackFormModal", "#callbackPhoneModal");

// Privacy demo
$("#privacy")?.addEventListener("click", (e) => {
  e.preventDefault();
  showToast("Podłącz stronę polityki prywatności ✍️");
});