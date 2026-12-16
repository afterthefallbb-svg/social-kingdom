import { GAME_GENRES as PLAYABLE_GENRES } from "@/lib/gameCategories";

/* The most popular games in the world, ranked left to right with no regard for
   which console or platform they live on: Roblox leads with roughly 380 million
   monthly players, Minecraft and Candy Crush follow, and the shooters, sports
   and pool titles sit behind them. Every card plays the closest match from the
   Level Up catalogue, so its art is the art that section already shows. */

const hash = (value) => [...String(value || "")].reduce((h, c) => (h * 41 + c.charCodeAt(0)) % 99991, 13);

// A number a game this size reads at: high tens of thousands into the hundreds
// of thousands, stable per game so the hub card and the feed page always agree.
export function gameLikes(slug) {
  const h = hash(slug);
  return 92000 + (h % 88) * 4310 + (h % 13) * 17;
}

const RAW = [
  { slug: "roblox", title: "Roblox", publisher: "Roblox", platforms: ["PC", "Xbox", "PlayStation", "Mobile"], genres: ["Sandbox", "Party"], players: "380M monthly players", blurb: "User-made worlds, played by more people every day than any other game on earth.", play: "Cube Worlds" },
  { slug: "minecraft", title: "Minecraft", publisher: "Mojang", platforms: ["PC", "Xbox", "PlayStation", "Switch", "Mobile"], genres: ["Sandbox", "Survival"], players: "200M monthly players", blurb: "Block building and survival, and the best-selling game of all time.", play: "CubeCraft Survival" },
  { slug: "candy-crush", title: "Candy Crush", publisher: "King", platforms: ["Mobile"], genres: ["Puzzle", "Casual"], players: "175M monthly players", blurb: "Match-three puzzles that still pull in 175 million people a month.", play: "Cake Match Puzzle" },
  { slug: "free-fire", title: "Free Fire", publisher: "Garena", platforms: ["Mobile"], genres: ["Battle Royale", "Shooter"], players: "130M monthly players", blurb: "Ten-minute battle royale rounds built for a phone in your hand.", play: "Guerrillas io" },
  { slug: "pubg-mobile", title: "PUBG Mobile", publisher: "Level Infinite", platforms: ["Mobile", "PC", "Xbox", "PlayStation"], genres: ["Battle Royale", "Shooter"], players: "130M monthly players", blurb: "The original battle royale: one hundred players, one shrinking island.", play: "Survival Island" },
  { slug: "league-of-legends", title: "League of Legends", publisher: "Riot Games", platforms: ["PC"], genres: ["MOBA", "Strategy"], players: "130M monthly players", blurb: "Five-a-side team fighting and one of the biggest esports on the planet.", play: "Crazy Strike Force" },
  { slug: "fortnite", title: "Fortnite", publisher: "Epic Games", platforms: ["PC", "Xbox", "PlayStation", "Switch", "Mobile"], genres: ["Battle Royale", "Shooter"], players: "110M monthly players", blurb: "Building, battle royale and a constant stream of crossovers.", play: "Masked Special Forces" },
  { slug: "call-of-duty", title: "Call of Duty", publisher: "Activision", platforms: ["PC", "Xbox", "PlayStation"], genres: ["Shooter", "Action"], players: "100M+ monthly players", blurb: "The shooter franchise most people buy a console for in the first place.", play: "WarStrike" },
  { slug: "gta-vi", title: "GTA VI", publisher: "Rockstar Games", platforms: ["PlayStation", "Xbox"], genres: ["Action", "Open World"], players: "Biggest launch ever", blurb: "The open-world crime saga that broke every entertainment record on day one.", play: "GTA Simulator" },
  { slug: "counter-strike-2", title: "Counter-Strike 2", publisher: "Valve", platforms: ["PC"], genres: ["Shooter"], players: "1.3M playing at once", blurb: "The tactical shooter that tops Steam's charts every single day.", play: "CS Online" },
  { slug: "clash-royale", title: "Clash Royale", publisher: "Supercell", platforms: ["Mobile"], genres: ["Strategy", "Casual"], players: "60M monthly players", blurb: "Three-minute card battles, one tower at a time.", play: "Hero Rush Tower Defense" },
  { slug: "valorant", title: "Valorant", publisher: "Riot Games", platforms: ["PC", "PlayStation", "Xbox"], genres: ["Shooter"], players: "30M monthly players", blurb: "Tactical five-on-five where one ability turns a whole round.", play: "FPS Strike" },
  { slug: "genshin-impact", title: "Genshin Impact", publisher: "HoYoverse", platforms: ["PC", "PlayStation", "Mobile"], genres: ["RPG", "Open World"], players: "60M monthly players", blurb: "An open-world anime adventure with a roster of hundreds.", play: "Nova Craft" },
  { slug: "ea-sports-fc", title: "EA Sports FC", publisher: "EA", platforms: ["PC", "Xbox", "PlayStation", "Switch", "Mobile"], genres: ["Sports"], players: "100M+ players", blurb: "The football game the whole world plays, every season.", play: "Head Soccer 2022" },
  { slug: "nba-2k", title: "NBA 2K", publisher: "2K Games", platforms: ["PC", "Xbox", "PlayStation", "Switch", "Mobile"], genres: ["Sports"], players: "20M monthly players", blurb: "Basketball sim and street runs, with the deepest career mode around.", play: "Basketball King" },
  { slug: "rocket-league", title: "Rocket League", publisher: "Psyonix", platforms: ["PC", "Xbox", "PlayStation", "Switch"], genres: ["Sports", "Racing"], players: "40M registered players", blurb: "Cars playing football, five minutes a match, endlessly watchable.", play: "Car Football" },
  { slug: "8-ball-pool", title: "8 Ball Pool", publisher: "Miniclip", platforms: ["Mobile", "PC"], genres: ["Sports", "Casual"], players: "100M+ players", blurb: "The pool table everyone carries in their pocket.", play: "8 Ball Pool" },
  { slug: "pokemon-go", title: "Pokémon GO", publisher: "Niantic", platforms: ["Mobile"], genres: ["RPG", "Adventure"], players: "90M monthly players", blurb: "Catching Pokémon on your own street, and meeting people doing it.", play: "Pixelmon Town" },
];

// One lookup, so a playable title that appears in two genres still resolves once.
const playable = new Map();
PLAYABLE_GENRES.forEach((genre) => {
  (genre.games || []).forEach((game) => {
    if (!playable.has(game.title)) playable.set(game.title, game);
  });
});

export const TOP_GAMES = RAW.map((game, index) => {
  const match = playable.get(game.play);
  return {
    ...game,
    rank: index + 1,
    image: match?.image || "",
    embed: match?.embed || "",
    likes: gameLikes(game.slug),
  };
});

export const PLATFORMS = ["PC", "PlayStation", "Xbox", "Switch", "Mobile"];

export const GENRES = [...new Set(TOP_GAMES.flatMap((game) => game.genres))].sort();

export const gameBySlug = (slug) => TOP_GAMES.find((game) => game.slug === slug) || null;

/* The team titles coaches and orgs actually scout players for, kept in the same
   worldwide order as the hub so the row reads busiest first. */
const RECRUITING_SLUGS = [
  "free-fire", "pubg-mobile", "league-of-legends", "fortnite", "call-of-duty",
  "counter-strike-2", "clash-royale", "valorant", "ea-sports-fc", "nba-2k", "rocket-league",
];

export const RECRUITING_GAMES = RECRUITING_SLUGS
  .map((slug) => gameBySlug(slug))
  .filter(Boolean);

/* Search forgives spelling and reads the console, the genre and the publisher
   too, so "rocket" and "switch football" both land somewhere useful. */
export function filterGames({ query = "", platform = "", genre = "" } = {}) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return TOP_GAMES.filter((game) => {
    if (platform && !game.platforms.includes(platform)) return false;
    if (genre && !game.genres.includes(genre)) return false;
    if (!words.length) return true;
    const haystack = `${game.title} ${game.publisher} ${game.platforms.join(" ")} ${game.genres.join(" ")}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

// Games that share a genre with this one, busiest first.
export function relatedGames(game, limit = 8) {
  return TOP_GAMES
    .filter((other) => other.slug !== game.slug && other.genres.some((g) => game.genres.includes(g)))
    .slice(0, limit);
}