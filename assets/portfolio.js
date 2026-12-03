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

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("[data-demo-src]").forEach((demo) => {
    if (!demo.dataset.demoSrc) return;
    const player = demo.querySelector("video");
    const cover = demo.querySelector(".demo-cover");
    const status = demo.querySelector("[data-demo-status]");
    let resume = true;
    let failed = false;

    player.addEventListener("error", () => {
      failed = true;
      player.hidden = true;
      cover.hidden = false;
      status.textContent = "영상을 불러올 수 없습니다.";
    }, { once: true });

    const openPlayer = () => {
      player.src = demo.dataset.demoSrc;
      player.hidden = false;
      cover.hidden = true;
      status.textContent = demo.dataset.demoLabel || "팀 프로젝트 시연 영상";
    };

    if (demo.hasAttribute("data-demo-manual")) {
      const disclosure = demo.closest("details");
      const sync = () => {
        if (!disclosure?.open) player.pause();
        else if (!failed && !player.hasAttribute("src")) openPlayer();
      };
      disclosure?.addEventListener("toggle", sync);
      sync();
      if ("IntersectionObserver" in window) {
        const visibility = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) player.pause();
        });
        visibility.observe(demo);
      }
      return;
    }

    if ("IntersectionObserver" in window) {
      const visibility = new IntersectionObserver(([entry]) => {
        if (failed) return;
        if (entry.intersectionRatio < .3) {
          if (player.hasAttribute("src")) resume = !player.paused;
          if (!player.paused) player.pause();
          return;
        }
        if (!player.hasAttribute("src")) openPlayer();
        if (resume && !reducedMotion.matches) player.play().catch(() => {});
      }, { threshold: .3 });
      visibility.observe(demo);
    } else {
      openPlayer();
    }
  });

  document.querySelectorAll("[data-inline-viewer]").forEach((viewer) => {
    const layer = viewer.querySelector("[data-viewer-layer]");
    const overlay = viewer.querySelector("[data-viewer-overlay]");
    const toggle = viewer.querySelector("[data-viewer-overlay-toggle]");
    const scale = viewer.querySelector("[data-viewer-scale]");
    const zoomIn = viewer.querySelector('[data-viewer-zoom="in"]');
    const zoomOut = viewer.querySelector('[data-viewer-zoom="out"]');
    let step = 0;
    const update = () => {
      const zoom = (1 + step * .2).toFixed(1);
      layer.setAttribute("transform", `translate(210 110) scale(${zoom}) translate(-210 -110)`);
      scale.textContent = `${zoom}×`;
      zoomOut.disabled = step === 0;
      zoomIn.disabled = step === 4;
    };
    zoomIn.addEventListener("click", () => { step += 1; update(); });
    zoomOut.addEventListener("click", () => { step -= 1; update(); });
    toggle.addEventListener("change", () => overlay.toggleAttribute("hidden", !toggle.checked));
    update();
    viewer.querySelector("[data-demo-controls]").hidden = false;
  });

  document.querySelectorAll("[data-patient-demo]").forEach((demo) => {
    const form = demo.querySelector("[data-patient-query]");
    const record = demo.querySelector("[data-patient-record]");
    const status = demo.querySelector("[data-patient-status]");
    form.hidden = false;
    record.hidden = true;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const found = form.elements.patient.value.trim().toUpperCase() === "DEMO-001";
      record.hidden = !found;
      status.textContent = found ? "조회 결과 1건" : "찾은 환자가 없습니다. DEMO-001을 입력해 보세요.";
    });
  });

  document.querySelectorAll("[data-consultation-demo]").forEach((demo) => {
    const states = ["검토 대기", "검토 중", "답변 완료"];
    const nextLabels = ["검토 시작", "답변 등록", "답변 등록"];
    const status = demo.querySelector("[data-consultation-status]");
    const next = demo.querySelector("[data-consultation-next]");
    let step = 0;
    const update = () => {
      status.textContent = states[step];
      next.textContent = nextLabels[step];
      next.disabled = step === states.length - 1;
    };
    next.addEventListener("click", () => { step += 1; update(); });
    demo.querySelector("[data-consultation-reset]").addEventListener("click", () => { step = 0; update(); });
    demo.querySelector("[data-demo-controls]").hidden = false;
  });

  document.querySelectorAll("[data-cases]").forEach((group) => {
    const tabList = group.querySelector(".case-tabs");
    const tabs = Array.from(tabList.querySelectorAll("[data-case]"));
    const panels = tabs.map((tab) => document.getElementById(tab.dataset.case));
    if (!tabs.length || panels.some((panel) => !panel)) return;

    const narrow = window.matchMedia("(max-width: 47rem)");
    const syncOrientation = () => tabList.setAttribute("aria-orientation", narrow.matches ? "horizontal" : "vertical");
    tabList.setAttribute("role", "tablist");
    syncOrientation();
    narrow.addEventListener?.("change", syncOrientation);

    const select = (index, moveFocus = false) => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
      });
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
        const prevKey = narrow.matches ? "ArrowLeft" : "ArrowUp";
        const nextKey = narrow.matches ? "ArrowRight" : "ArrowDown";
        if (event.key === prevKey) next = (i + tabs.length - 1) % tabs.length;
        else if (event.key === nextKey) next = (i + 1) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        select(next, true);
      });
    });
    select(0);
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
