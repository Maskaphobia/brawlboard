const OFFICIAL_BRAWLERS_PROXY_URL = "/api/brawlers";
const BRAWLIFY_BRAWLERS_API_URL = "https://api.brawlify.com/v1/brawlers";
const BRAWLER_CACHE_KEY = "brawlboardBrawlersV2";
const BRAWLER_CACHE_MAX_AGE = 1000 * 60 * 60 * 12;

const fallbackBrawlers = [
  { id: 16000000, name: "Shelly", imageUrl: "", rarity: "Starting", rarityColor: "#94d7ff", className: "Damage Dealer", gadgets: [], starPowers: [] },
  { id: 16000001, name: "Colt", imageUrl: "", rarity: "Rare", rarityColor: "#68fd58", className: "Damage Dealer", gadgets: [], starPowers: [] },
  { id: 16000002, name: "Bull", imageUrl: "", rarity: "Rare", rarityColor: "#68fd58", className: "Tank", gadgets: [], starPowers: [] },
  { id: 16000003, name: "Brock", imageUrl: "", rarity: "Rare", rarityColor: "#68fd58", className: "Marksman", gadgets: [], starPowers: [] },
  { id: 16000004, name: "Rico", imageUrl: "", rarity: "Super Rare", rarityColor: "#5ab3ff", className: "Damage Dealer", gadgets: [], starPowers: [] },
  { id: 16000005, name: "Spike", imageUrl: "", rarity: "Legendary", rarityColor: "#fff11e", className: "Damage Dealer", gadgets: [], starPowers: [] },
];

function normalizeBrawler(brawler) {
  return {
    id: brawler.id,
    name: brawler.name,
    imageUrl: brawler.imageUrl2 || brawler.imageUrl || brawler.imageUrl3 || "",
    iconUrl: brawler.imageUrl3 || brawler.imageUrl2 || brawler.imageUrl || "",
    rarity: brawler.rarity?.name || "Unknown",
    rarityColor: brawler.rarity?.color || "#ffe15a",
    className: brawler.class?.name || "Unknown",
    gadgets: (brawler.gadgets || []).filter((item) => item.released !== false),
    starPowers: (brawler.starPowers || []).filter((item) => item.released !== false),
  };
}

function normalizeOfficialBrawler(brawler, assetBrawler) {
  return {
    id: brawler.id,
    name: brawler.name,
    imageUrl: assetBrawler?.imageUrl2 || assetBrawler?.imageUrl || assetBrawler?.imageUrl3 || "",
    iconUrl: assetBrawler?.imageUrl3 || assetBrawler?.imageUrl2 || assetBrawler?.imageUrl || "",
    rarity: assetBrawler?.rarity?.name || "Official API",
    rarityColor: assetBrawler?.rarity?.color || "#ffe15a",
    className: assetBrawler?.class?.name || "Brawler",
    gadgets: brawler.gadgets || [],
    starPowers: brawler.starPowers || [],
  };
}

function readCachedBrawlers() {
  try {
    const cached = JSON.parse(localStorage.getItem(BRAWLER_CACHE_KEY) || "null");
    if (!cached || Date.now() - cached.savedAt > BRAWLER_CACHE_MAX_AGE) {
      return null;
    }
    return cached.brawlers;
  } catch {
    return null;
  }
}

function writeCachedBrawlers(brawlers) {
  localStorage.setItem(
    BRAWLER_CACHE_KEY,
    JSON.stringify({
      savedAt: Date.now(),
      brawlers,
    }),
  );
}

async function getBrawlers() {
  const cached = readCachedBrawlers();
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(BRAWLIFY_BRAWLERS_API_URL);
    if (!response.ok) {
      throw new Error(`Brawler API returned ${response.status}`);
    }
    const data = await response.json();
    const brawlers = (data.list || [])
      .filter((brawler) => brawler.released !== false)
      .map(normalizeBrawler)
      .sort((a, b) => a.name.localeCompare(b.name));
    writeCachedBrawlers(brawlers);
    return brawlers;
  } catch (error) {
    console.warn("Using fallback brawler data:", error);
    return fallbackBrawlers;
  }
}

async function getOfficialBrawlers() {
  const isLocalServer = window.location.protocol === "http:" || window.location.protocol === "https:";
  if (!isLocalServer) {
    throw new Error("Official API proxy requires the local server.");
  }

  const [officialResponse, assetResponse] = await Promise.all([
    fetch(OFFICIAL_BRAWLERS_PROXY_URL),
    fetch(BRAWLIFY_BRAWLERS_API_URL),
  ]);

  if (!officialResponse.ok) {
    throw new Error(`Official Brawl Stars API returned ${officialResponse.status}`);
  }

  const officialData = await officialResponse.json();
  const assetData = assetResponse.ok ? await assetResponse.json() : { list: [] };
  const assetsByName = new Map((assetData.list || []).map((brawler) => [brawler.name.toLowerCase(), brawler]));

  return (officialData.items || [])
    .map((brawler) => normalizeOfficialBrawler(brawler, assetsByName.get(brawler.name.toLowerCase())))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function getBestBrawlers() {
  try {
    const officialBrawlers = await getOfficialBrawlers();
    writeCachedBrawlers(officialBrawlers);
    return officialBrawlers;
  } catch (error) {
    console.warn("Official Brawl Stars API unavailable, using public brawler data:", error);
    return getBrawlers();
  }
}

window.BrawlBoardData = {
  getBrawlers: getBestBrawlers,
};
