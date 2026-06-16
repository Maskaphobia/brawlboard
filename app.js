const samplePlayers = ["lucios", "mei", "root", "zero", "quill", "arc", "niko", "sol", "rhea", "jax", "mika", "nova"];
const sampleStyles = ["ranked", "cute", "rare", "meme"];
const samplePins = ["GG", "HI", "WOW", "OK", "EZ", "LOL", "PIN", "BOP"];
const sampleTitles = [
  "Battle Card flex",
  "Ranked frame idea",
  "Pin-first layout",
  "Clean cosmetic shelf",
  "Rare icon setup",
  "Profile card draft",
];

const state = {
  brawler: "all",
  style: "all",
  search: "",
  cards: [],
  saved: new Set(JSON.parse(localStorage.getItem("brawlboardSaved") || "[]")),
  liked: new Set(JSON.parse(localStorage.getItem("brawlboardLiked") || "[]")),
};

const grid = document.querySelector("#cardsGrid");
const resultCount = document.querySelector("#resultCount");
const template = document.querySelector("#cardTemplate");
const brawlerFilter = document.querySelector("#brawlerFilter");
const styleFilter = document.querySelector("#styleFilter");
const searchInput = document.querySelector("#searchInput");

function persist() {
  localStorage.setItem("brawlboardSaved", JSON.stringify([...state.saved]));
  localStorage.setItem("brawlboardLiked", JSON.stringify([...state.liked]));
}

function makeCardsFromBrawlers(brawlers) {
  return brawlers.map((brawler, index) => {
    const firstGadget = brawler.gadgets[0]?.name || "Gadget";
    const firstStarPower = brawler.starPowers[0]?.name || "Star Power";
    return {
      id: `brawler-${brawler.id}`,
      player: samplePlayers[index % samplePlayers.length],
      brawler: brawler.name,
      style: sampleStyles[index % sampleStyles.length],
      title: sampleTitles[index % sampleTitles.length],
      rank: String((index % 5) + 1),
      pin: samplePins[index % samplePins.length],
      cosmetic: [brawler.rarity, firstGadget, firstStarPower],
      likes: 120 + ((index * 37) % 280),
      imageUrl: brawler.imageUrl,
      rarityColor: brawler.rarityColor,
      className: brawler.className,
    };
  });
}

function buildBrawlerFilter(brawlers) {
  const options = [
    new Option("All", "all"),
    ...brawlers.map((brawler) => new Option(brawler.name, brawler.name)),
  ];
  brawlerFilter.replaceChildren(...options);
}

function filteredCards() {
  return state.cards.filter((card) => {
    const haystack = `${card.player} ${card.brawler} ${card.title} ${card.className}`.toLowerCase();
    const matchesBrawler = state.brawler === "all" || card.brawler === state.brawler;
    const matchesStyle = state.style === "all" || card.style === state.style;
    const matchesSearch = haystack.includes(state.search.toLowerCase().trim());
    return matchesBrawler && matchesStyle && matchesSearch;
  });
}

function createCard(card) {
  const node = template.content.firstElementChild.cloneNode(true);
  const art = node.querySelector(".card-art");
  const save = node.querySelector(".save-action");
  const like = node.querySelector(".like-action");
  const face = node.querySelector(".brawler-face");

  art.style.setProperty("--rarity-color", card.rarityColor);
  node.querySelector(".rank-badge").textContent = card.rank;
  node.querySelector(".pin-bubble").textContent = card.pin;

  if (card.imageUrl) {
    const image = document.createElement("img");
    image.src = card.imageUrl;
    image.alt = card.brawler;
    image.loading = "lazy";
    face.replaceChildren(image);
    face.classList.add("has-brawler-image");
  } else {
    face.textContent = card.brawler[0];
  }

  node.querySelector(".player-name").textContent = `${card.player}#${card.likes}`;
  node.querySelector(".tagline").textContent = `${card.brawler} - ${card.title}`;
  node.querySelector(".mini-cosmetics").replaceChildren(
    ...card.cosmetic.slice(0, 3).map((item) => {
      const span = document.createElement("span");
      span.textContent = item;
      return span;
    }),
  );

  save.classList.toggle("active", state.saved.has(card.id));
  like.classList.toggle("active", state.liked.has(card.id));
  save.addEventListener("click", () => {
    toggleSet(state.saved, card.id);
    persist();
    renderCards();
  });
  like.addEventListener("click", () => {
    toggleSet(state.liked, card.id);
    persist();
    renderCards();
  });
  return node;
}

function toggleSet(set, id) {
  if (set.has(id)) {
    set.delete(id);
  } else {
    set.add(id);
  }
}

function renderCards() {
  const visible = filteredCards();
  grid.replaceChildren(...visible.map(createCard));
  resultCount.textContent = `${visible.length} ${visible.length === 1 ? "card" : "cards"}`;
}

brawlerFilter.addEventListener("change", (event) => {
  state.brawler = event.target.value;
  renderCards();
});

styleFilter.addEventListener("change", (event) => {
  state.style = event.target.value;
  renderCards();
});

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderCards();
});

async function init() {
  resultCount.textContent = "Loading brawlers";
  const brawlers = await window.BrawlBoardData.getBrawlers();
  state.cards = makeCardsFromBrawlers(brawlers);
  buildBrawlerFilter(brawlers);
  renderCards();
}

init();
