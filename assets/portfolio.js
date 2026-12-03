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
      openPlayer();
      pauseWhenOffscreen(player);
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

  document.querySelectorAll(".app-demo-video").forEach(pauseWhenOffscreen);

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
