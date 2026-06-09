/* Shared interactions for SRC Sports Academy */
(function ($) {
  "use strict";

  const body = document.body;
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".nav-toggle");
  const mainNav = document.querySelector(".main-nav");
  const topButton = document.querySelector(".back-to-top");
  const yearSpan = document.querySelector("[data-current-year]");
  const popup = document.querySelector(".success-popup");

  const showPopup = function (message) {
    if (!popup) {
      return;
    }
    popup.textContent = message;
    popup.classList.add("show");
    window.setTimeout(function () {
      popup.classList.remove("show");
    }, 3200);
  };

  const markActiveLink = function () {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".main-nav a").forEach(function (link) {
      const linkFile = link.getAttribute("href").split("/").pop();
      if (linkFile === currentFile) {
        link.classList.add("active-link");
      }
    });
  };

  const updateCounter = function () {
    const counterTarget = document.querySelector("[data-visitor-count]");
    if (!counterTarget) {
      return;
    }
    const storageKey = "src-sports-academy-visits";
    const existingCount = parseInt(localStorage.getItem(storageKey) || "0", 10);
    const newCount = existingCount + 1;
    localStorage.setItem(storageKey, String(newCount));
    counterTarget.textContent = newCount.toLocaleString();
  };

  const handleScroll = function () {
    const offset = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", offset > 30);
    }
    if (topButton) {
      topButton.classList.toggle("visible", offset > 420);
    }
  };

  const revealObserver = function () {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  };

  const bindFaq = function () {
    document.querySelectorAll(".faq-button").forEach(function (button) {
      button.addEventListener("click", function () {
        const item = button.closest(".faq-item");
        const expanded = item.classList.toggle("open");
        button.setAttribute("aria-expanded", String(expanded));
      });
    });
  };

  const bindCountdowns = function () {
    const cards = document.querySelectorAll("[data-countdown]");
    if (!cards.length) {
      return;
    }

    const tick = function () {
      cards.forEach(function (card) {
        const targetDate = new Date(card.getAttribute("data-countdown")).getTime();
        const diff = targetDate - Date.now();
        const days = card.querySelector("[data-days]");
        const hours = card.querySelector("[data-hours]");
        const mins = card.querySelector("[data-minutes]");

        if (diff <= 0) {
          days.textContent = "0";
          hours.textContent = "0";
          mins.textContent = "0";
          return;
        }

        days.textContent = Math.floor(diff / (1000 * 60 * 60 * 24));
        hours.textContent = Math.floor((diff / (1000 * 60 * 60)) % 24);
        mins.textContent = Math.floor((diff / (1000 * 60)) % 60);
      });
    };

    tick();
    window.setInterval(tick, 60000);
  };

  const validateForm = function (form) {
    let valid = true;
    form.querySelectorAll(".error-message").forEach(function (msg) {
      msg.textContent = "";
    });
    form.querySelectorAll(".input-error").forEach(function (field) {
      field.classList.remove("input-error");
    });

    form.querySelectorAll("[data-required]").forEach(function (field) {
      if (!field.value.trim()) {
        valid = false;
        field.classList.add("input-error");
        const error = field.parentElement.querySelector(".error-message");
        if (error) {
          error.textContent = "This field is required.";
        }
      }
    });

    const emailField = form.querySelector('input[type="email"]');
    if (emailField && emailField.value.trim()) {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim());
      if (!emailOk) {
        valid = false;
        emailField.classList.add("input-error");
        emailField.parentElement.querySelector(".error-message").textContent = "Enter a valid email address.";
      }
    }

    const password = form.querySelector('input[name="password"]');
    const confirmPassword = form.querySelector('input[name="confirm-password"]');
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      valid = false;
      confirmPassword.classList.add("input-error");
      confirmPassword.parentElement.querySelector(".error-message").textContent = "Passwords do not match.";
    }

    const captcha = form.querySelector("[data-captcha]");
    if (captcha && captcha.value.trim() !== "7") {
      valid = false;
      captcha.classList.add("input-error");
      captcha.parentElement.querySelector(".error-message").textContent = "Please answer the CAPTCHA correctly.";
    }

    return valid;
  };

  const bindForms = function () {
    document.querySelectorAll("[data-form-type]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validateForm(form)) {
          return;
        }

        const kind = form.getAttribute("data-form-type");
        const message = kind === "booking"
          ? "Booking request received. A confirmation email-style response has been simulated."
          : "Registration submitted successfully. Welcome to SRC Sports Academy.";

        form.reset();
        showPopup(message);
      });
    });
  };

  const bindMenu = function () {
    if (!menuToggle || !mainNav) {
      return;
    }
    menuToggle.addEventListener("click", function () {
      const isOpen = menuToggle.classList.toggle("active");
      mainNav.classList.toggle("open", isOpen);
      body.classList.toggle("menu-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuToggle.classList.remove("active");
        mainNav.classList.remove("open");
        body.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  };

  const bindScroll = function () {
    if (topButton) {
      topButton.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    window.addEventListener("scroll", handleScroll);
    handleScroll();
  };

  const bindSearchFilters = function () {
    const homepageInput = $("#sport-search");
    homepageInput.on("input", function () {
      const query = $(this).val().toLowerCase().trim();
      $("[data-filter-item]").each(function () {
        const text = $(this).data("filterItem").toLowerCase();
        $(this).toggleClass("hidden-card", query.length && !text.includes(query));
      });
    });

    const blogInput = $("#blog-search");
    blogInput.on("input", function () {
      const query = $(this).val().toLowerCase().trim();
      $(".blog-search-card").each(function () {
        const text = $(this).data("search").toLowerCase();
        $(this).toggleClass("hidden-card", query.length && !text.includes(query));
      });
    });
  };

  $(function () {
    body.classList.add("is-loading");
    window.setTimeout(function () {
      body.classList.remove("is-loading");
      document.querySelector(".site-loader")?.classList.add("hidden");
    }, 900);

    if (yearSpan) {
      yearSpan.textContent = new Date().getFullYear();
    }

    bindMenu();
    bindScroll();
    bindSearchFilters();
    bindFaq();
    bindCountdowns();
    bindForms();
    revealObserver();
    markActiveLink();
    updateCounter();
  });
})(jQuery);
