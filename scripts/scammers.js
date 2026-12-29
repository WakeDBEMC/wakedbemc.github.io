fetch("/database/scammers.json", { cache: "no-cache" })
  .then((r) => r.json())
  .then((entries) => {
    for (const e of entries) {
      const card = document.createElement("div");
      const card_content = document.createElement("div");
      const title = document.createElement("h2");
      const text = document.createElement("p");
      title.textContent = e.name;
      text.textContent = e.description;
      card_content.classList.add("scammer-card-content");
      card_content.append(title, text);
      card.append(card_content);
      const skin = document.createElement("iframe");
      skin.classList.add("skin-viewer");
      skin.src = `https://kurojs.github.io/McView3D/embed.html?skin=${encodeURIComponent(e.name)}&width=180&height=288`;
      skin.width = 180;
      skin.height = 288;
      skin.title = `${e.name}'s skin`;
      skin.loading = "lazy";
      card.prepend(skin);
      card.classList.add("scammer-card");
      const gallery = document.createElement("div");
      gallery.classList.add("scammer-card-images");
      for (const src of e.images) {
        const link = document.createElement("a");
        link.href = src;
        link.target = "_blank";
        const img = document.createElement("img");
        img.src = src;
        img.alt = e.name;
        link.append(img);
        gallery.append(link);
      }
      card.append(gallery);
      document.getElementById("list").append(card);
    }
  });

const cardsNav = document.getElementById("list");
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
