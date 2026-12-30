const modal = document.createElement("dialog");
modal.classList.add("modal");
modal.setAttribute("data-lenis-prevent", "");
document.body.append(modal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

modal.addEventListener("close", () => {
  modal.querySelectorAll("video").forEach((v) => v.pause());
});

function makeTags(e) {
  const row = document.createElement("div");
  row.classList.add("tags");
  for (const tag of e.tags || []) {
    const pill = document.createElement("span");
    pill.classList.add("tag", `tag-${tag}`);
    pill.textContent = tag;
    row.append(pill);
  }
  return row;
}

function makeCarousel(e) {
  const carousel = document.createElement("div");
  carousel.classList.add("carousel");

  const track = document.createElement("div");
  track.classList.add("carousel-track");

  for (const src of e.images) {
    const isVideo = /\.(mp4|webm|mov)$/i.test(src);
    const slide = document.createElement(isVideo ? "div" : "a");
    slide.classList.add("carousel-slide");

    const media = document.createElement(isVideo ? "video" : "img");
    media.src = src;

    if (isVideo) {
      media.controls = true;
      media.playsInline = true;
      media.preload = "metadata";
    } else {
      media.alt = `Proof for ${e.name}`;
      slide.href = src;
      slide.target = "_blank";
    }

    slide.append(media);
    track.append(slide);
  }
  carousel.append(track);

  const watcher = new IntersectionObserver(
    (items) => {
      for (const item of items) {
        if (!item.isIntersecting) item.target.pause();
      }
    },
    { threshold: 0.5 },
  );
  track.querySelectorAll("video").forEach((v) => watcher.observe(v));

  if (e.images.length > 1) {
    for (const [dir, symbol, label] of [
      [-1, "‹", "Previous"],
      [1, "›", "Next"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.classList.add("carousel-button", dir < 0 ? "prev" : "next");
      button.textContent = symbol;
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => {
        const current = Math.round(track.scrollLeft / track.clientWidth);
        const next = (current + dir + e.images.length) % e.images.length;
        track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
      });
      carousel.append(button);
    }
  }

  return carousel;
}

function openModal(e) {
  const box = document.createElement("div");
  box.classList.add("modal-box");

  const close = document.createElement("button");
  close.classList.add("modal-close");
  close.textContent = "✕";
  close.setAttribute("aria-label", "Close");
  close.addEventListener("click", () => modal.close());

  const title = document.createElement("h2");
  title.textContent = e.name;

  const text = document.createElement("div");
  text.classList.add("markdown");
  text.innerHTML = DOMPurify.sanitize(
    marked.parse(e.details || e.description || "No details yet.", {
      breaks: true,
    }),
  );

  box.append(close, title, makeTags(e), text);
  for (const [label, value] of [
    ["Reported by", e.reportedBy],
    ["Reported in", e.reportedIn],
  ]) {
    if (!value) continue;
    const line = document.createElement("p");
    const heading = document.createElement("strong");
    heading.textContent = `${label}: `;
    line.append(heading, value);
    box.append(line);
  }
  if (e.images.length) box.append(makeCarousel(e));

  modal.replaceChildren(box);
  modal.showModal();
}

function createCard(e) {
  const card = document.createElement("div");
  card.classList.add("unfriendly-card");
  card.dataset.search = [
    e.name,
    e.description,
    e.details,
    e.reportedBy,
    e.reportedIn,
    ...(e.tags || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const skin = document.createElement("iframe");
  skin.classList.add("skin-viewer");
  skin.src = `https://kurojs.github.io/McView3D/embed.html?skin=${encodeURIComponent(e.name)}&width=180&height=288`;
  skin.width = 180;
  skin.height = 288;
  skin.title = `${e.name}'s skin`;
  skin.loading = "lazy";

  const content = document.createElement("div");
  content.classList.add("unfriendly-card-content");
  const title = document.createElement("h2");
  title.textContent = e.name;
  const text = document.createElement("p");
  text.textContent = e.description;
  content.append(title, makeTags(e), text);

  card.append(skin, content);
  if (e.images.length) card.append(makeCarousel(e));

  card.style.cursor = "pointer";
  card.tabIndex = 0;
  card.addEventListener("click", (event) => {
    if (!event.target.closest("a, button, video")) openModal(e);
  });
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target === card) openModal(e);
  });

  return card;
}

fetch("/database/unfriendlies.json", { cache: "no-cache" })
  .then((r) => r.json())
  .then((entries) => {
    const list = document.getElementById("list");
    for (const e of entries) {
      list.append(createCard(e));
    }
  });

const searchInput = document.getElementById("searchInput");

function filterCards() {
  const query = searchInput.value.toLowerCase().trim();

  document.querySelectorAll(".unfriendly-card").forEach((card) => {
    card.classList.toggle("hidden", !card.dataset.search.includes(query));
  });
}

searchInput.addEventListener("input", filterCards);
