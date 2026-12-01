// Cada enlace del menú apunta al #id de una sección. Los destinos inexistentes se ignoran.
(() => {
  const menu = document.querySelector(".site-header__nav");
  const indicator = menu?.querySelector(".site-header__indicator");
  if (!indicator) return;

  const linksSelector = 'a[href^="#"]';
  const page = document.scrollingElement;
  const scrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  let targets = [];
  let activeLink = null;
  let sectionObserver;
  let pendingScroll;
  let scrollTimer;
  let atEnd = isAtPageEnd();

  function sectionForHash(hash) {
    const fragment = hash.slice(1);
    try {
      return document.getElementById(decodeURIComponent(fragment));
    } catch {
      return document.getElementById(fragment);
    }
  }

  function positionIndicator() {
    if (!activeLink) return;

    const menuRect = menu.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    indicator.style.setProperty("--indicator-x", `${linkRect.left - menuRect.left}px`);
    indicator.style.setProperty("--indicator-y", `${linkRect.top - menuRect.top + linkRect.height / 2}px`);
    indicator.style.setProperty("--indicator-w", `${linkRect.width}px`);
  }

  function activate(target) {
    const link = target?.link ?? null;
    if (activeLink !== link) {
      activeLink?.classList.remove("is-active");
      activeLink?.removeAttribute("aria-current");
      link?.classList.add("is-active");
      link?.setAttribute("aria-current", "true");
      activeLink = link;
    }

    indicator.hidden = !activeLink;
    positionIndicator();
  }

  function isAtPageEnd() {
    const maxScroll = page.scrollHeight - page.clientHeight;
    return maxScroll > 0 && window.scrollY >= maxScroll - 1;
  }

  function visibleTarget() {
    if (isAtPageEnd()) return targets.at(-1);

    const center = page.clientHeight / 2;
    let nearest;
    let nearestDistance = Infinity;
    for (const target of targets) {
      const { top, bottom } = target.section.getBoundingClientRect();
      const distance = Math.max(top - center, center - bottom, 0);
      if (distance < nearestDistance) {
        nearest = target;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  function followScroll() {
    if (!pendingScroll) activate(visibleTarget());
  }

  function observeSections() {
    sectionObserver?.disconnect();
    // Los márgenes verticales en porcentaje se calculan sobre el ancho.
    const inset = Math.max(0, Math.floor((page.clientHeight - 2) / 2));
    sectionObserver = new IntersectionObserver(followScroll, {
      rootMargin: `-${inset}px 0px -${inset}px 0px`,
    });

    for (const { section } of targets) sectionObserver.observe(section);
  }

  function refreshTargets(initial = false) {
    const next = [];
    for (const link of menu.querySelectorAll(linksSelector)) {
      const section = sectionForHash(link.getAttribute("href"));
      if (section?.matches("section")) next.push({ link, section });
    }

    if (!initial && next.length === targets.length && next.every(({ link, section }, index) => {
      return link === targets[index].link && section === targets[index].section;
    })) return;

    targets = next;
    observeSections();

    if (initial) {
      const fragment = sectionForHash(window.location.hash);
      const target = targets.find(({ section }) => section === fragment);
      const navigation = performance.getEntriesByType("navigation")[0];
      if (target && navigation?.type === "navigate") {
        prepareScroll(target);
      } else {
        activate(target ?? visibleTarget());
      }
    } else if (pendingScroll && !targets.some(({ link }) => link === pendingScroll.link)) {
      finishScroll();
    } else {
      followScroll();
    }
  }

  function prepareScroll(target) {
    activate(target);
    window.clearTimeout(scrollTimer);

    const maxScroll = page.scrollHeight - page.clientHeight;
    const targetTop = window.scrollY + target.section.getBoundingClientRect().top;
    const top = Math.min(maxScroll, Math.max(0, targetTop));
    if (Math.abs(window.scrollY - top) <= 1) {
      pendingScroll = null;
      return;
    }

    pendingScroll = { link: target.link, top };
    scrollTimer = window.setTimeout(finishScroll, 1200);
  }

  function finishScroll() {
    pendingScroll = null;
    window.clearTimeout(scrollTimer);
    followScroll();
  }

  function interruptScroll() {
    if (!pendingScroll) return;
    finishScroll();
  }

  menu.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest(linksSelector);
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;

    const target = targets.find((item) => item.link === link);
    if (!target) {
      event.preventDefault();
      return;
    }

    // El enlace conserva la navegación nativa, el hash y el historial.
    prepareScroll(target);
  });

  if ("onscrollend" in document) {
    document.addEventListener("scrollend", () => {
      if (!pendingScroll || Math.abs(window.scrollY - pendingScroll.top) <= 2) finishScroll();
    });
  }

  window.addEventListener("scroll", () => {
    const reachedEnd = isAtPageEnd();
    if (reachedEnd === atEnd) return;
    atEnd = reachedEnd;
    followScroll();
  }, { passive: true });

  window.addEventListener("wheel", interruptScroll, { passive: true });
  window.addEventListener("touchmove", interruptScroll, { passive: true });
  window.addEventListener("keydown", (event) => {
    if (!event.defaultPrevented && scrollKeys.has(event.key)) interruptScroll();
  });
  window.addEventListener("resize", () => {
    positionIndicator();
    observeSections();
  });

  const menuSize = new ResizeObserver(positionIndicator);
  menuSize.observe(menu);
  const fontsReady = document.fonts.ready.then(positionIndicator);

  const menuContent = new MutationObserver(() => refreshTargets());
  menuContent.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["href", "id"],
  });

  refreshTargets(true);
  window.addEventListener("pageshow", () => {
    followScroll();
    fontsReady.then(() => requestAnimationFrame(() => {
      followScroll();
      requestAnimationFrame(() => menu.classList.add("is-ready"));
    }));
  });
})();
