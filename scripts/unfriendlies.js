const modal = document.createElement("dialog");
modal.classList.add("modal");
modal.setAttribute("data-lenis-prevent", "");
document.body.append(modal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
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

  const text = document.createElement("p");
  text.textContent = e.details || e.description || "No details yet.";
  text.style.whiteSpace = "pre-line";

  box.append(close, title, makeTags(e), text);

  for (const src of e.images) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = `Proof for ${e.name}`;
    box.append(img);
  }

  modal.replaceChildren(box);
  modal.showModal();
}

function createCard(e) {
  const card = document.createElement("div");
  card.classList.add("unfriendly-card");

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

  const gallery = document.createElement("div");
  gallery.classList.add("unfriendly-card-images");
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

  card.append(skin, content, gallery);

  card.style.cursor = "pointer";
  card.tabIndex = 0;
  card.addEventListener("click", (event) => {
    if (!event.target.closest("a")) openModal(e);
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
