(() => {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  }, {threshold:.12});
  document.querySelectorAll(".channel-card,.latest-card,.spotlight-art,.spotlight-copy,.social-row,.update-card,.closing-section").forEach(el => {
    el.classList.add("reveal");
    io.observe(el);
  });
})();