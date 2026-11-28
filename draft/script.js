/* ==========================================================================
   BLEND EVENTS & MARKETING — VANILLA JAVASCRIPT INTERACTIONS
   Pure Vanilla JS (ES6+) | Zero External Frameworks
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Utility: Toast Notification System
  ------------------------------------------------------------------------ */
  function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.setAttribute("role", "status");

    const textSpan = document.createElement("span");
    textSpan.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.innerHTML = "&times;";

    toast.append(textSpan, closeBtn);
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    const dismiss = () => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 400);
    };

    closeBtn.addEventListener("click", dismiss);
    setTimeout(dismiss, 4200);
  }

  /* ------------------------------------------------------------------------
     2. Header Latest Work Mini Ticker
  ------------------------------------------------------------------------ */
  function initHeaderTicker() {
    const track = document.getElementById("headerTickerTrack");
    const prevBtn = document.getElementById("tickerPrev");
    const nextBtn = document.getElementById("tickerNext");
    if (!track) return;

    const slides = track.querySelectorAll(".ticker-slide");
    if (!slides.length) return;

    let currentIndex = 0;
    let autoplayTimer = null;

    const updateSlide = (index) => {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
    };

    const resetAutoplay = () => {
      if (autoplayTimer) clearInterval(autoplayTimer);
      if (!prefersReducedMotion) {
        autoplayTimer = setInterval(() => updateSlide(currentIndex + 1), 3500);
      }
    };

    prevBtn?.addEventListener("click", () => {
      updateSlide(currentIndex - 1);
      resetAutoplay();
    });

    nextBtn?.addEventListener("click", () => {
      updateSlide(currentIndex + 1);
      resetAutoplay();
    });

    resetAutoplay();
  }

  /* ------------------------------------------------------------------------
     3. Sticky Header, Smooth Scroll & Active Nav State
  ------------------------------------------------------------------------ */
  function initHeaderAndScroll() {
    const header = document.getElementById("siteHeader");
    const scrollProgressBtn = document.getElementById("scrollProgress");
    const progressCircle = scrollProgressBtn?.querySelector("circle");
    const navLinks = document.querySelectorAll(".nav-link[data-section]");
    const sections = Array.from(document.querySelectorAll("section[id], footer[id]"));

    const radius = progressCircle ? progressCircle.r.baseVal.value : 17;
    const circumference = 2 * Math.PI * radius;

    if (progressCircle) {
      progressCircle.style.strokeDasharray = `${circumference}`;
      progressCircle.style.strokeDashoffset = `${circumference}`;
    }

    let lastScrollY = window.scrollY;

    const onScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

      // Sticky header shows smoothly after scrolling down past header or scrolling back up
      if (header) {
        if (scrollY > 110 && scrollY <= lastScrollY) {
          header.classList.add("is-fixed");
        } else if (scrollY <= 40) {
          header.classList.remove("is-fixed");
        } else if (scrollY > 260 && scrollY > lastScrollY) {
          header.classList.remove("is-fixed");
        }
      }
      lastScrollY = scrollY;

      // Scroll progress ring + Back-to-Top visibility
      if (scrollProgressBtn && progressCircle && docHeight > 0) {
        const progress = Math.min(Math.max(scrollY / docHeight, 0), 1);
        progressCircle.style.strokeDashoffset = `${circumference * (1 - progress)}`;
        scrollProgressBtn.classList.toggle("active", scrollY > 240);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Smooth scrolling for all internal hash links
    document.addEventListener("click", (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;

      const targetId = anchor.getAttribute("href").slice(1);
      if (!targetId) return;

      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();
      closeMobileNav();

      const headerOffset = 68;
      const topPos = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, topPos),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });

    // Back-to-top buttons
    document.querySelectorAll(".scroll-top-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    });

    // Active nav highlighting on scroll (closest section at viewport top)
    const updateActiveNav = () => {
      if (!sections.length || !navLinks.length) return;
      const scrollMarker = window.scrollY + 140;
      let currentId = sections[0].id;

      for (const sec of sections) {
        if (sec.offsetTop <= scrollMarker) {
          currentId = sec.id;
        }
      }

      const matched = document.querySelector(`.nav-link[data-section="${currentId}"]`);
      if (matched) {
        navLinks.forEach((link) => link.classList.remove("active"));
        matched.classList.add("active");
      }
    };

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer & Dropdown Accordions
  ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById("menuBtn");
  const menuClose = document.getElementById("menuClose");
  const headerNav = document.getElementById("headerNav");
  const navBackdrop = document.getElementById("navBackdrop");

  function openMobileNav() {
    headerNav?.classList.add("open");
    navBackdrop?.classList.add("show");
    document.body.classList.add("menu-open");
    menuBtn?.setAttribute("aria-expanded", "true");
  }

  function closeMobileNav() {
    headerNav?.classList.remove("open");
    navBackdrop?.classList.remove("show");
    document.body.classList.remove("menu-open");
    menuBtn?.setAttribute("aria-expanded", "false");
  }

  function initMobileNav() {
    menuBtn?.addEventListener("click", openMobileNav);
    menuClose?.addEventListener("click", closeMobileNav);
    navBackdrop?.addEventListener("click", closeMobileNav);

    // Dropdown toggles on mobile / keyboard
    document.querySelectorAll(".dropdown-trigger").forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        if (window.innerWidth < 1200) {
          e.preventDefault();
          const parentLi = trigger.closest(".has-dropdown");
          if (!parentLi) return;
          const isOpen = parentLi.classList.toggle("is-open");
          trigger.setAttribute("aria-expanded", String(isOpen));
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMobileNav();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Pure Vanilla JS 3D Purple Wireframe Sphere (#ball-3d)
  ------------------------------------------------------------------------ */
  function initWireframeSphere() {
    const canvas = document.getElementById("ball-3d");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 360;
    let height = 360;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth || 360;
      height = parent.clientHeight || 360;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const latSteps = 14;
    const lonSteps = 20;
    let rotY = 0.25;
    let rotX = 0.25;
    let targetRotX = 0.25;
    let targetRotY = 0;

    canvas.parentElement?.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRotY = nx * 1.4;
      targetRotX = ny * 1.2 + 0.25;
    });

    const project = (x, y, z, radius) => {
      // Rotate around X
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;

      // Rotate around Y
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x2 = x * cosY + z1 * sinY;
      const z2 = -x * sinY + z1 * cosY;

      const fov = 4.2;
      const scale = fov / (fov - z2);
      return {
        px: width / 2 + x2 * radius * scale,
        py: height / 2 + y1 * radius * scale,
        depth: z2,
      };
    };

    const drawSphere = () => {
      ctx.clearRect(0, 0, width, height);
      const radius = Math.min(width, height) * 0.36;

      ctx.strokeStyle = "rgba(155, 92, 255, 0.85)";
      ctx.lineWidth = 1;

      // Latitude rings
      for (let i = 1; i < latSteps; i++) {
        const phi = (i / latSteps) * Math.PI - Math.PI / 2;
        const r = Math.cos(phi);
        const y = Math.sin(phi);

        ctx.beginPath();
        for (let j = 0; j <= lonSteps; j++) {
          const theta = (j / lonSteps) * Math.PI * 2;
          const pt = project(r * Math.cos(theta), y, r * Math.sin(theta), radius);
          if (j === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        }
        ctx.stroke();
      }

      // Longitude meridians
      for (let j = 0; j < lonSteps; j++) {
        const theta = (j / lonSteps) * Math.PI * 2;
        ctx.beginPath();
        for (let i = 0; i <= latSteps * 2; i++) {
          const phi = (i / (latSteps * 2)) * Math.PI - Math.PI / 2;
          const r = Math.cos(phi);
          const y = Math.sin(phi);
          const pt = project(r * Math.cos(theta), y, r * Math.sin(theta), radius);
          if (i === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        }
        ctx.stroke();
      }
    };

    let autoAngle = 0;
    const animate = () => {
      if (!prefersReducedMotion) {
        autoAngle += 0.0045;
      }
      rotY += (autoAngle + targetRotY - rotY) * 0.06;
      rotX += (targetRotX - rotX) * 0.06;
      drawSphere();
      if (!prefersReducedMotion) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Animations & Word-by-Word Fill Typography
  ------------------------------------------------------------------------ */
  function initScrollReveal() {
    // Wrap words in .scroll-reveal-text paragraphs
    const textBlocks = document.querySelectorAll(".scroll-reveal-text");
    textBlocks.forEach((block) => {
      const words = block.textContent.trim().split(/\s+/);
      block.innerHTML = words
        .map((word) => `<span class="reveal-word">${word}</span>`)
        .join(" ");
    });

    // Observe card/element reveal
    const revealEls = document.querySelectorAll(".reveal-up, .reveal-fade");
    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    // Progressive word lighting on scroll (Hero subcopy stays crisp from load)
    const updateWordFill = () => {
      const vh = window.innerHeight;
      textBlocks.forEach((block) => {
        const words = block.querySelectorAll(".reveal-word");
        if (!words.length) return;

        if (prefersReducedMotion || block.classList.contains("hero-subcopy")) {
          words.forEach((w) => w.classList.add("lit"));
          return;
        }

        const rect = block.getBoundingClientRect();
        // Progress from when top enters 92% viewport until top reaches 30%
        const progress = Math.min(Math.max((vh * 0.92 - rect.top) / (rect.height + vh * 0.38), 0), 1);
        const litCount = Math.floor(progress * (words.length + 1));

        words.forEach((word, idx) => {
          word.classList.toggle("lit", idx < litCount);
        });
      });
    };

    window.addEventListener("scroll", updateWordFill, { passive: true });
    updateWordFill();
  }

  /* ------------------------------------------------------------------------
     7. Animated Counters (18+, 250+, 98%)
  ------------------------------------------------------------------------ */
  function initCounters() {
    const counters = Array.from(document.querySelectorAll(".counter[data-target]"));
    if (!counters.length) return;

    const started = new WeakSet();

    const animateCounter = (el) => {
      if (started.has(el)) return;
      started.add(el);

      const target = Number(el.dataset.target);
      if (Number.isNaN(target)) return;

      if (prefersReducedMotion) {
        el.textContent = String(target);
        return;
      }

      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(eased * target));
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = String(target);
        }
      };

      requestAnimationFrame(step);
    };

    const checkCountersInView = () => {
      const vh = window.innerHeight;
      counters.forEach((el) => {
        if (started.has(el)) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh) {
          animateCounter(el);
        }
      });
    };

    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05 }
      );
      counters.forEach((c) => counterObserver.observe(c));
    }

    window.addEventListener("scroll", checkCountersInView, { passive: true });
    checkCountersInView();
  }

  /* ------------------------------------------------------------------------
     8. Blog Heart Likes & Portfolio / Article Modal Preview
  ------------------------------------------------------------------------ */
  function initBlogAndModal() {
    // Heart toggle updates like count
    document.querySelectorAll(".heart-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest("article");
        const countEl = card?.querySelector(".like-count");
        const svg = btn.querySelector("svg");
        const isLiked = btn.classList.toggle("liked");
        btn.setAttribute("aria-pressed", String(isLiked));

        if (svg) {
          svg.setAttribute("fill", isLiked ? "currentColor" : "none");
        }

        if (countEl) {
          const base = Number(countEl.dataset.count || countEl.textContent) || 0;
          const next = isLiked ? base + 1 : Math.max(0, base - 1);
          countEl.dataset.count = String(next);
          countEl.textContent = String(next);
        }
      });
    });

    // Lightbox / Info Modal
    const modal = document.getElementById("infoModal");
    const modalBackdrop = document.getElementById("modalBackdrop");
    const modalCloseBtn = document.getElementById("modalCloseBtn");
    const modalCta = document.getElementById("modalCta");
    const modalCategory = document.getElementById("modalCategory");
    const modalTitle = document.getElementById("modalTitle");
    const modalImage = document.getElementById("modalImage");
    const modalDescription = document.getElementById("modalDescription");

    if (!modal) return;

    const openModal = ({ category, title, imageSrc, imageAlt, description }) => {
      modalCategory.textContent = category;
      modalTitle.textContent = title;
      modalDescription.textContent = description;

      if (imageSrc) {
        modalImage.src = imageSrc;
        modalImage.alt = imageAlt || title;
        modalImage.hidden = false;
      } else {
        modalImage.hidden = true;
      }

      modal.hidden = false;
      document.body.classList.add("modal-open");
      modalCloseBtn?.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
    };

    modalBackdrop?.addEventListener("click", closeModal);
    modalCloseBtn?.addEventListener("click", closeModal);
    modalCta?.addEventListener("click", closeModal);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });

    // Open modal on portfolio card click or Enter key
    document.querySelectorAll(".portfolio-card").forEach((card) => {
      const triggerOpen = () => {
        const title = card.querySelector("h3")?.textContent?.trim() || "Creative Campaign";
        const category = card.querySelector(".portfolio-cat")?.textContent?.trim() || "Featured Work";
        const img = card.querySelector("img");
        openModal({
          category,
          title,
          imageSrc: img?.src || "",
          imageAlt: img?.alt || title,
          description: `Blend Events & Marketing partnered on "${title}" to deliver omnichannel creative direction, high-converting social media assets, and measurable audience growth across digital touchpoints.`,
        });
      };

      card.addEventListener("click", triggerOpen);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerOpen();
        }
      });
    });

    // Open modal on blog Read More / title click
    document.querySelectorAll(".article-open").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const card = link.closest("article");
        const title = link.dataset.title || link.textContent.trim();
        const img = card?.querySelector("img");
        const date = card?.querySelector(".blog-meta li")?.textContent?.trim() || "Mar 2026";
        openModal({
          category: `Editorial Insight • ${date}`,
          title,
          imageSrc: img?.src || "",
          imageAlt: img?.alt || title,
          description:
            "Great advertising blends sharp audience psychology with unmistakable visual storytelling. In this playbook, our creative directors break down hook structures, paid social testing frameworks, and cohesive brand identity systems that maximize return on ad spend.",
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Custom Interactive Service Select Dropdown
  ------------------------------------------------------------------------ */
  function initCustomSelect() {
    const customSelect = document.getElementById("customServiceSelect");
    const nativeSelect = document.getElementById("contactService");
    if (!customSelect || !nativeSelect) return;

    const trigger = customSelect.querySelector(".select-trigger");
    const labelSpan = customSelect.querySelector(".select-label");
    const options = customSelect.querySelectorAll(".select-options li");

    const closeDropdown = () => {
      customSelect.classList.remove("open");
      trigger?.setAttribute("aria-expanded", "false");
    };

    trigger?.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !customSelect.classList.contains("open");
      customSelect.classList.toggle("open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    options.forEach((opt) => {
      opt.addEventListener("click", () => {
        const val = opt.dataset.value || "";
        nativeSelect.value = val;
        nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));

        if (labelSpan) labelSpan.textContent = opt.textContent;
        customSelect.classList.add("has-value");
        options.forEach((o) => o.classList.remove("selected"));
        opt.classList.add("selected");
        closeDropdown();
      });
    });

    document.addEventListener("click", (e) => {
      if (!customSelect.contains(e.target)) {
        closeDropdown();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDropdown();
    });
  }

  /* ------------------------------------------------------------------------
     10. Newsletter & Contact Form Validation + Feedback
  ------------------------------------------------------------------------ */
  function initForms() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Newsletter form
    const newsletterForm = document.getElementById("newsletterForm");
    const newsletterInput = document.getElementById("newsletterEmail");
    const newsletterFeedback = document.getElementById("newsletterFeedback");

    newsletterForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailVal = newsletterInput?.value.trim() || "";

      if (!emailRegex.test(emailVal)) {
        if (newsletterFeedback) {
          newsletterFeedback.textContent = "Please enter a valid email address.";
          newsletterFeedback.className = "field-feedback is-error";
        }
        showToast("Please enter a valid email address.", "error");
        newsletterInput?.focus();
        return;
      }

      if (newsletterFeedback) {
        newsletterFeedback.textContent = "Subscribed! Watch your inbox for our latest creative briefs.";
        newsletterFeedback.className = "field-feedback is-success";
      }
      showToast("Thanks for subscribing to our newsletter!", "success");
      newsletterForm.reset();
    });

    // Contact inquiry form
    const contactForm = document.getElementById("contactForm");
    const statusBanner = document.getElementById("contactFormStatus");
    if (!contactForm) return;

    const fields = {
      name: {
        input: document.getElementById("contactName"),
        error: document.getElementById("errorName"),
        validate: (v) => (v.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
      },
      email: {
        input: document.getElementById("contactEmail"),
        error: document.getElementById("errorEmail"),
        validate: (v) => (emailRegex.test(v.trim()) ? "" : "Please enter a valid email address."),
      },
      phone: {
        input: document.getElementById("contactPhone"),
        error: document.getElementById("errorPhone"),
        validate: (v) => {
          const digits = v.replace(/\D/g, "");
          return digits.length >= 7 ? "" : "Please enter a valid phone number.";
        },
      },
      service: {
        input: document.getElementById("contactService"),
        error: document.getElementById("errorService"),
        validate: (v) => (v.trim() !== "" ? "" : "Please select a service."),
      },
      message: {
        input: document.getElementById("contactMessage"),
        error: document.getElementById("errorMessage"),
        validate: (v) => (v.trim().length >= 10 ? "" : "Please share at least 10 characters about your project."),
      },
    };

    const validateField = (key) => {
      const field = fields[key];
      if (!field || !field.input) return true;
      const errMsg = field.validate(field.input.value);
      const wrapper = field.input.closest(".floating-field");

      if (field.error) field.error.textContent = errMsg;
      wrapper?.classList.toggle("has-error", Boolean(errMsg));
      return !errMsg;
    };

    // Live error clearing on user edit
    Object.keys(fields).forEach((key) => {
      const inp = fields[key].input;
      inp?.addEventListener("input", () => validateField(key));
      inp?.addEventListener("change", () => validateField(key));
    });

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      let allValid = true;
      Object.keys(fields).forEach((key) => {
        if (!validateField(key)) allValid = false;
      });

      if (!allValid) {
        if (statusBanner) {
          statusBanner.className = "form-status-banner is-error";
          statusBanner.textContent = "Please review the highlighted fields before submitting.";
        }
        showToast("Please complete all required fields accurately.", "error");
        return;
      }

      const clientName = fields.name.input.value.trim();
      const selectedService = fields.service.input.value;

      if (statusBanner) {
        statusBanner.className = "form-status-banner is-success";
        statusBanner.textContent = `Thank you, ${clientName}! Your ${selectedService} inquiry has been received. Our creative team will reach out within 24 hours.`;
      }

      showToast("Inquiry submitted successfully!", "success");
      contactForm.reset();

      // Reset custom select UI state
      const customSelect = document.getElementById("customServiceSelect");
      const labelSpan = customSelect?.querySelector(".select-label");
      customSelect?.classList.remove("has-value");
      customSelect?.querySelectorAll(".select-options li").forEach((li) => li.classList.remove("selected"));
      if (labelSpan) labelSpan.textContent = "Service";

      Object.keys(fields).forEach((key) => {
        fields[key].input?.closest(".floating-field")?.classList.remove("has-error");
        if (fields[key].error) fields[key].error.textContent = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Initialize All Modules on DOMContentLoaded
  ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("currentYear");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    initHeaderTicker();
    initHeaderAndScroll();
    initMobileNav();
    initWireframeSphere();
    initScrollReveal();
    initCounters();
    initBlogAndModal();
    initCustomSelect();
    initForms();
  });
})();
