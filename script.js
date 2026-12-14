(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealTargets = document.querySelectorAll(".channel-card,.project-card,.feature-art,.feature-copy,.social-card,.update-card,.closing-section");
  if (!reduced && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold: .12, rootMargin: "0px 0px -35px 0px"});
    revealTargets.forEach((el, index) => {
      el.classList.add("reveal");
      el.style.transitionDelay = (index % 3) * 85 + "ms";
      observer.observe(el);
    });
  } else revealTargets.forEach(el => el.classList.add("in-view"));
  const bar = document.querySelector(".topbar");
  let lastY = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY || 0;
    if (bar) {
      bar.style.background = y > 35 ? "rgba(10,22,53,.88)" : "rgba(13,27,64,.68)";
      bar.style.borderColor = y > 35 ? "rgba(192,211,255,.32)" : "rgba(192,211,255,.25)";
    }
    lastY = y;
  }, {passive:true});
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) { event.preventDefault(); target.scrollIntoView({behavior: reduced ? "auto" : "smooth"}); }
    });
  });
})();