const cards = [
  { id: "lucios-colt", player: "lucios", brawler: "Colt", style: "ranked", title: "Gold chaos enjoyer", rank: "I", pin: "GG", cosmetic: ["01", "PIN"], likes: 248, colorClass: "art-colt" },
  { id: "mei-piper", player: "mei", brawler: "Piper", style: "cute", title: "Heart pin collector", rank: "III", pin: "HI", cosmetic: ["03", "WINK"], likes: 191, colorClass: "art-piper" },
  { id: "root-spike", player: "root", brawler: "Spike", style: "meme", title: "Silent threat layout", rank: "II", pin: "...", cosmetic: ["02", "CACT"], likes: 312, colorClass: "art-spike" },
  { id: "zero-edgar", player: "zero", brawler: "Edgar", style: "rare", title: "Dark profile flex", rank: "V", pin: "NO", cosmetic: ["05", "RARE"], likes: 154, colorClass: "art-edgar" },
  { id: "quill-colette", player: "quill", brawler: "Colette", style: "cute", title: "Scrapbook shelf", rank: "IV", pin: "OK", cosmetic: ["04", "LOVE"], likes: 221, colorClass: "art-colette" },
  { id: "arc-bibi", player: "arc", brawler: "Bibi", style: "rare", title: "Bubblegum bruiser", rank: "II", pin: "BOP", cosmetic: ["02", "BAT"], likes: 179, colorClass: "art-bibi" },
  { id: "niko-colt", player: "niko", brawler: "Colt", style: "meme", title: "Twin pistols, tiny pin", rank: "I", pin: "LOL", cosmetic: ["01", "MEME"], likes: 265, colorClass: "art-colt" },
  { id: "sol-piper", player: "sol", brawler: "Piper", style: "ranked", title: "Clean ranked frame", rank: "VI", pin: "EZ", cosmetic: ["06", "AIM"], likes: 334, colorClass: "art-piper" },
  { id: "rhea-colette", player: "rhea", brawler: "Colette", style: "rare", title: "Collector badge wall", rank: "V", pin: "WOW", cosmetic: ["05", "BOOK"], likes: 288, colorClass: "art-colette" },
  { id: "jax-edgar", player: "jax", brawler: "Edgar", style: "meme", title: "Edgy but organized", rank: "III", pin: "BRB", cosmetic: ["03", "SCF"], likes: 176, colorClass: "art-edgar" },
];

const state = {
  brawler: "all",
  style: "all",
  search: "",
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

function filteredCards() {
  return cards.filter((card) => {
    const haystack = `${card.player} ${card.brawler} ${card.title}`.toLowerCase();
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
  art.classList.add(card.colorClass);
  node.querySelector(".rank-badge").textContent = card.rank;
  node.querySelector(".pin-bubble").textContent = card.pin;
  node.querySelector(".brawler-face").textContent = card.brawler[0];
  node.querySelector(".player-name").textContent = `${card.player}#${card.likes}`;
  node.querySelector(".tagline").textContent = `${card.brawler} - ${card.title}`;
  node.querySelector(".mini-cosmetics").replaceChildren(
    ...card.cosmetic.map((item) => {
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

renderCards();
