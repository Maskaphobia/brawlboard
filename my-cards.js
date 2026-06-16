const brawlerShelf = document.querySelector("#brawlerShelf");
const brawlerSelect = document.querySelector("#builderBrawler");
const previewArt = document.querySelector("#previewArt");
const previewFace = document.querySelector("#previewFace");
const previewName = document.querySelector("#previewName");
const previewTagline = document.querySelector("#previewTagline");
const previewCosmetics = document.querySelector("#previewCosmetics");
const previewRank = document.querySelector("#previewRank");
const previewPin = document.querySelector("#previewPin");
const cardTypeButtons = document.querySelectorAll("[data-card-type]");

const builderState = {
  type: "brawler",
  brawlers: [],
  selectedId: null,
};

function selectedBrawler() {
  return builderState.brawlers.find((brawler) => String(brawler.id) === String(builderState.selectedId)) || builderState.brawlers[0];
}

function setCardType(type) {
  builderState.type = type;
  cardTypeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.cardType === type);
  });
  renderPreview();
}

function renderPreview() {
  const brawler = selectedBrawler();
  if (!brawler) {
    return;
  }

  previewArt.style.setProperty("--rarity-color", brawler.rarityColor);
  previewRank.textContent = builderState.type === "default" ? "D" : "1";
  previewPin.textContent = builderState.type === "default" ? "ME" : "PIN";
  previewName.textContent = builderState.type === "default" ? "lucios" : brawler.name;
  previewTagline.textContent =
    builderState.type === "default"
      ? `Default Battle Card inspired by ${brawler.name}.`
      : `${brawler.rarity} ${brawler.className} card customization.`;

  if (brawler.imageUrl) {
    const image = document.createElement("img");
    image.src = brawler.imageUrl;
    image.alt = brawler.name;
    previewFace.replaceChildren(image);
    previewFace.classList.add("has-brawler-image");
  } else {
    previewFace.textContent = brawler.name[0];
  }

  const cosmetics = [
    brawler.rarity,
    brawler.gadgets[0]?.name || "Gadget slot",
    brawler.starPowers[0]?.name || "Star Power slot",
  ];

  previewCosmetics.replaceChildren(
    ...cosmetics.map((item) => {
      const span = document.createElement("span");
      span.textContent = item;
      return span;
    }),
  );
}

function createBrawlerTile(brawler) {
  const tile = document.createElement("button");
  tile.className = "brawler-tile";
  tile.type = "button";
  tile.dataset.brawlerId = brawler.id;

  const art = document.createElement("div");
  art.className = "tiny-art";
  art.style.setProperty("--rarity-color", brawler.rarityColor);
  if (brawler.iconUrl) {
    const image = document.createElement("img");
    image.src = brawler.iconUrl;
    image.alt = "";
    image.loading = "lazy";
    art.append(image);
  } else {
    art.textContent = brawler.name[0];
  }

  const copy = document.createElement("div");
  const title = document.createElement("h3");
  const description = document.createElement("p");
  title.textContent = brawler.name;
  description.textContent = `${brawler.rarity} ${brawler.className}. ${brawler.gadgets.length} gadgets, ${brawler.starPowers.length} star powers.`;
  copy.append(title, description);
  tile.append(art, copy);

  tile.addEventListener("click", () => {
    builderState.selectedId = brawler.id;
    brawlerSelect.value = brawler.id;
    renderShelf();
    renderPreview();
  });
  return tile;
}

function renderShelf() {
  brawlerShelf.replaceChildren(...builderState.brawlers.map(createBrawlerTile));
  brawlerShelf.querySelectorAll(".brawler-tile").forEach((tile) => {
    tile.classList.toggle("selected", String(tile.dataset.brawlerId) === String(builderState.selectedId));
  });
}

async function initBuilder() {
  builderState.brawlers = await window.BrawlBoardData.getBrawlers();
  builderState.selectedId = builderState.brawlers[0]?.id;

  brawlerSelect.replaceChildren(
    ...builderState.brawlers.map((brawler) => new Option(brawler.name, brawler.id)),
  );
  brawlerSelect.addEventListener("change", (event) => {
    builderState.selectedId = event.target.value;
    renderShelf();
    renderPreview();
  });

  cardTypeButtons.forEach((button) => {
    button.addEventListener("click", () => setCardType(button.dataset.cardType));
  });

  renderShelf();
  renderPreview();
}

initBuilder();
