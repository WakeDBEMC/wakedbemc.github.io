const cardsNav = document.querySelector(".cards-nav");
let target = 0;

cardsNav.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;

    const max = cardsNav.scrollWidth - cardsNav.clientWidth;
    const from = gsap.isTweening(cardsNav) ? target : cardsNav.scrollLeft;
    const atStart = from <= 0 && delta < 0;
    const atEnd = from >= max - 1 && delta > 0;

    if (max <= 0 || atStart || atEnd) return;

    e.preventDefault();
    e.stopPropagation();

    target = gsap.utils.clamp(0, max, from + delta);
    gsap.to(cardsNav, {
      scrollLeft: target,
      duration: 0.6,
      ease: "power3.out",
      overwrite: true,
    });
  },
  { passive: false },
);
