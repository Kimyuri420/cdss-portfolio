(() => {
  const profileButton = document.querySelector("#profile-open");
  const profile = document.querySelector("#profile-popup");
  profileButton?.addEventListener("click", () => {
    if (profile?.showModal) profile.showModal();
  });
  profile?.addEventListener("click", (event) => {
    if (event.target !== profile) return;
    const bounds = profile.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) profile.close();
  });

  const pauseWhenOffscreen = (video) => {
    if (!("IntersectionObserver" in window)) return;
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    visibility.observe(video);
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll(".demo-video, .app-demo-video").forEach(pauseWhenOffscreen);

  document.querySelectorAll("[data-demo-chapters]").forEach((chapters) => {
    const video = document.getElementById(chapters.dataset.demoChapters);
    if (!(video instanceof HTMLVideoElement)) return;

    chapters.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target?.closest?.("[data-demo-start]");
      if (!link || video.readyState < 1) return;
      const start = Number(link.dataset.demoStart);
      if (!Number.isFinite(start) || start < 0 || start >= video.duration) return;

      event.preventDefault();
      video.currentTime = start;
      video.scrollIntoView({ block: "center", behavior: "instant" });
      video.focus({ preventScroll: true });
      video.play().catch(() => {});
    });
  });

  document.querySelectorAll("[data-cases]").forEach((group) => {
    const tabList = group.querySelector(".case-tabs");
    const tabs = Array.from(tabList.querySelectorAll("[data-case]"));
    const panels = tabs.map((tab) => document.getElementById(tab.dataset.case));
    if (!tabs.length || panels.some((panel) => !panel)) return;

    tabList.setAttribute("role", "tablist");
    tabList.setAttribute("aria-orientation", "horizontal");

    const showcase = group.classList.contains("showcase");
    const select = (index, moveFocus = false, fromLink = false) => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (!selected && showcase) panels[i].querySelector("video")?.pause();
        panels[i].hidden = !selected;
      });
      if (showcase && !fromLink) {
        history.replaceState(history.state, "", "#" + panels[index].id);
      }
      if (moveFocus) tabs[index].focus();
    };

    tabs.forEach((tab, i) => {
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panels[i].id);
      panels[i].setAttribute("role", "tabpanel");
      panels[i].setAttribute("aria-labelledby", tab.id);
      panels[i].tabIndex = 0;
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowLeft") next = (i + tabs.length - 1) % tabs.length;
        else if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        select(next, true);
      });
    });
    if (showcase) {
      const syncProject = () => {
        const hash = location.hash;
        const index = panels.findIndex(panel => "#" + panel.id === (hash === "#demo" ? "#work" : hash));
        if (index >= 0 || !hash) select(Math.max(index, 0), false, true);
        else if (!group.classList.contains("is-enhanced")) select(0, false, true);
      };
      window.addEventListener("hashchange", syncProject);
      document.querySelectorAll('a[href="#siteflow"], a[href="#work"]').forEach(link => {
        link.addEventListener("click", event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          select(panels.findIndex(panel => "#" + panel.id === link.hash), false, true);
        });
      });
      syncProject();
    } else {
      select(0);
    }
    group.classList.add("is-enhanced");
    tabList.hidden = false;
  });

  const mast = document.getElementById("mast");
  const darkSection = document.querySelector("[data-dark-section]");
  if (mast && darkSection) {
    let pending = false;
    const setMastTheme = () => {
      const bounds = darkSection.getBoundingClientRect();
      const threshold = mast.getBoundingClientRect().bottom;
      mast.classList.toggle("is-dark", bounds.top < threshold && bounds.bottom > threshold);
      pending = false;
    };
    const onViewportChange = () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(setMastTheme);
      }
    };
    setMastTheme();
    window.addEventListener("scroll", onViewportChange, { passive: true });
    window.addEventListener("resize", onViewportChange);
  }

  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting) {
          target.classList.add("revealed");
          reveal.unobserve(target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));
  }
})();
