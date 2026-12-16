/**
 * DigitalVerto Footer Interactions, Dynamic Year, Cursor Glow & Scroll Reveal
 * Independent vanilla JavaScript.
 */
(function () {
  "use strict";

  function initDvFooter() {
    var footerRoot = document.getElementById("dvFooterRoot");
    if (!footerRoot) {
      return;
    }

    if (footerRoot.getAttribute("data-dv-initialized") === "true") {
      return;
    }
    footerRoot.setAttribute("data-dv-initialized", "true");

    // Optional single-point logo configuration via data-dv-logo-src on #dvFooterRoot
    var configuredLogoSrc = footerRoot.getAttribute("data-dv-logo-src");
    var footerLogoImg = document.getElementById("dvFooterLogoImg");
    if (configuredLogoSrc && footerLogoImg) {
      footerLogoImg.setAttribute("src", configuredLogoSrc);
    }

    // Dynamic copyright year
    var yearEl = document.getElementById("dvFooterYear");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    // Progressive Scroll Reveal scoped to footer [data-dv-reveal] elements
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var revealTargets = footerRoot.querySelectorAll("[data-dv-reveal]");

    if (!prefersReducedMotion && revealTargets.length && typeof window.IntersectionObserver === "function") {
      document.documentElement.classList.add("dv-footer-reveal-enabled");

      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );

      revealTargets.forEach(function (el) {
        observer.observe(el);
      });
    }

    // Cursor-tracking spotlight art & border glow across footer
    var canHover = !window.matchMedia || window.matchMedia("(hover: hover)").matches;
    if (!prefersReducedMotion && canHover) {
      var glowCards = Array.prototype.slice.call(
        footerRoot.querySelectorAll(".dv-footer-bottom")
      );
      var pointerRaf = null;
      var lastPointerX = 0;
      var lastPointerY = 0;

      function updateFooterGlow() {
        pointerRaf = null;
        var rootRect = footerRoot.getBoundingClientRect();
        footerRoot.style.setProperty("--dv-fx", (lastPointerX - rootRect.left).toFixed(1) + "px");
        footerRoot.style.setProperty("--dv-fy", (lastPointerY - rootRect.top).toFixed(1) + "px");

        for (var i = 0; i < glowCards.length; i++) {
          var card = glowCards[i];
          var rect = card.getBoundingClientRect();
          card.style.setProperty("--dv-cx", (lastPointerX - rect.left).toFixed(1) + "px");
          card.style.setProperty("--dv-cy", (lastPointerY - rect.top).toFixed(1) + "px");
        }
      }

      footerRoot.addEventListener("mousemove", function (event) {
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        footerRoot.classList.add("is-pointer-active");
        if (!pointerRaf) {
          pointerRaf = window.requestAnimationFrame(updateFooterGlow);
        }
      }, { passive: true });

      footerRoot.addEventListener("mouseleave", function () {
        footerRoot.classList.remove("is-pointer-active");
      });
    }

    // Newsletter validation & submission hook
    var newsletterForm = document.getElementById("dvFooterNewsletterForm");
    var emailInput = document.getElementById("dvFooterNewsletterEmail");
    var statusEl = document.getElementById("dvFooterNewsletterStatus");

    if (!newsletterForm || !emailInput || !statusEl) {
      return;
    }

    emailInput.addEventListener("input", function () {
      if (statusEl.classList.contains("is-error")) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-error");
      }
    });

    newsletterForm.addEventListener("submit", function (event) {
      var value = emailInput.value.trim();
      var isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      if (!isValidEmail) {
        event.preventDefault();
        statusEl.textContent = "Please enter a valid email address.";
        statusEl.classList.remove("is-success");
        statusEl.classList.add("is-error");
        emailInput.focus();
        return;
      }

      statusEl.classList.remove("is-error", "is-success");
      statusEl.textContent = "";

      // Allow an external handler to intercept via `dv:newsletterSubmit`
      var submitEvent = new CustomEvent("dv:newsletterSubmit", {
        bubbles: true,
        cancelable: true,
        detail: {
          email: value,
          form: newsletterForm,
          statusEl: statusEl
        }
      });

      var shouldContinue = newsletterForm.dispatchEvent(submitEvent);
      if (!shouldContinue) {
        event.preventDefault();
        return;
      }

      // If a form action URL is configured, allow native POST submission
      var actionAttr = (newsletterForm.getAttribute("action") || "").trim();
      var hasConfiguredAction = actionAttr !== "" && actionAttr !== "#";

      if (!hasConfiguredAction) {
        event.preventDefault();
        statusEl.textContent = "Newsletter handler is not connected yet.";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDvFooter);
  } else {
    initDvFooter();
  }
})();
