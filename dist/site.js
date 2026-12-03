(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("has-js");

  // Keep each page's existing structure; this only animates elements as they enter view.
  const revealTargets = document.querySelectorAll(
    ".profile-note-card, .section-kicker, .intro-grid, .section-heading, .info-card, .theme-card, .portfolio-heading, .teaser, .article > *, .original-theme-card, .autumn-opening, .site-footer > *"
  );
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
  });

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealTargets.forEach((element) => observer.observe(element));
  }

  // Content stays in simple UTF-8 text files. Blank lines become paragraphs.
  const contentTasks = [...document.querySelectorAll("[data-content-file]")].map(async (element) => {
    const file = element.dataset.contentFile.split("/").map(encodeURIComponent).join("/");
    let response;
    for (const url of [`/api/content/${file}`, `/content/${file}`]) {
      try {
        const candidate = await fetch(url, { cache: "no-cache" });
        if (candidate.ok && (candidate.headers.get("content-type") || "").includes("text/plain")) { response = candidate; break; }
      } catch (_) { /* Static hosting uses the direct .txt URL below. */ }
    }
    if (!response) return;
    const text = (await response.text()).trim();
    if (!text) return;
    if (element.dataset.contentMode === "paragraphs") {
      const blocks = text.split(/\n\s*\n/).map((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph.replace(/\s*\n\s*/g, " ").trim();
        if (p.textContent.startsWith("——") || p.textContent.startsWith("「")) p.classList.add("closing");
        return p;
      });
      if (element.tagName === "P") {
        const classes = [...element.classList];
        if (classes.length) blocks.forEach((block) => block.classList.add(...classes));
        element.replaceWith(...blocks);
      } else {
        element.replaceChildren(...blocks);
      }
    } else if (element.dataset.contentMode === "list") {
      element.replaceChildren(...text.split(/\n+/).map((item) => {
        const tag = document.createElement("span");
        tag.textContent = item.trim();
        return tag;
      }));
    } else {
      element.textContent = text.replace(/\s*\n\s*/g, " ").trim();
    }
  });

  // Letter-by-letter title entrance mirrors the original animated wordmark.
  const title = document.querySelector(".hero h1");
  const animateTitle = () => {
    if (!title || reducedMotion) return;
    const words = title.textContent.trim();
    title.setAttribute("aria-label", words);
    title.textContent = "";
    [...words].forEach((letter, index) => {
      const part = document.createElement("span");
      part.className = "hero-letter";
      part.textContent = letter;
      part.style.setProperty("--letter-index", index);
      part.setAttribute("aria-hidden", "true");
      title.append(part);
    });
  };
  Promise.all(contentTasks).then(animateTitle);

  // Same-origin history is used when available; direct visits fall back to Home.
  document.querySelectorAll("[data-back]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const previous = document.referrer;
      if (previous && new URL(previous).origin === window.location.origin && previous !== window.location.href) {
        event.preventDefault();
        window.history.back();
      }
    });
  });

  // Gentle depth movement on the existing hero image; no layout dimensions change.
  const hero = document.querySelector(".hero");
  if (hero && !reducedMotion) {
    let scheduled = false;
    window.addEventListener("scroll", () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        const offset = Math.min(window.scrollY * 0.16, 110);
        hero.style.setProperty("--hero-shift", `${offset}px`);
        scheduled = false;
      });
    }, { passive: true });
  }

  // On compact layouts, preserve the Wix horizontal card row with Comfort Zone centered.
  const infoTrack = document.querySelector(".circle-section .info-grid");
  const comfortCard = infoTrack?.querySelector(".info-card:nth-child(2)");
  const compactCards = window.matchMedia("(max-width: 850px)");
  const centerComfortCard = () => {
    if (!infoTrack || !comfortCard || !compactCards.matches) return;
    const trackBox = infoTrack.getBoundingClientRect();
    const cardBox = comfortCard.getBoundingClientRect();
    infoTrack.scrollLeft += cardBox.left - trackBox.left - (trackBox.width - cardBox.width) / 2;
  };
  if (infoTrack && comfortCard) {
    window.requestAnimationFrame(centerComfortCard);
    window.addEventListener("resize", () => window.requestAnimationFrame(centerComfortCard), { passive: true });
  }

  // Compact menu control keeps the original page routes available from every view.
  const menuButton = document.querySelector(".menu-toggle");
  if (menuButton) {
    const menu = document.createElement("nav");
    menu.className = "site-menu";
    menu.id = menuButton.getAttribute("aria-controls") || "site-menu";
    menu.setAttribute("aria-label", "網站目錄");
    menu.innerHTML = '<a href="/themes/">零散筆記</a><a href="/portfolio/">作品集</a>';
    document.body.append(menu);
    const closeMenu = () => { menu.classList.remove("is-open"); menuButton.setAttribute("aria-expanded", "false"); };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
    });
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
    document.addEventListener("click", (event) => { if (!menu.contains(event.target) && !menuButton.contains(event.target)) closeMenu(); });
  }

  // Small pointer tilt on the optional quote card, disabled for touch/reduced motion.
  const quoteCard = document.querySelector(".quote-card");
  if (quoteCard && !reducedMotion && window.matchMedia("(hover: hover)").matches) {
    quoteCard.addEventListener("pointermove", (event) => {
      const box = quoteCard.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      quoteCard.style.setProperty("--tilt-x", `${-y * 5}deg`);
      quoteCard.style.setProperty("--tilt-y", `${x * 6}deg`);
    });
    quoteCard.addEventListener("pointerleave", () => {
      quoteCard.style.setProperty("--tilt-x", "0deg");
      quoteCard.style.setProperty("--tilt-y", "0deg");
    });
  }
})();
