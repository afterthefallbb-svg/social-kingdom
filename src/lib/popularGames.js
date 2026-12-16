import { GAME_GENRES } from "@/lib/gameCategories";
import { rotateDaily } from "@/lib/dailyRotation";

// The marquee titles people play most, pulled straight from the Level Up
// catalogue so every card carries the same graphic that section shows.
const POPULAR = [
  "Block Blast",
  "8 Ball Pool",
  "Drift Hunters Pro",
  "Madalin Stunt Cars",
  "Get On Top",
  "Head Soccer 2022",
  "Masked Special Forces",
  "Capybara Clicker",
  "Survival Island",
  "Four Colors",
  "Marble Run",
  "Crazy Cattle 3D",
  "Snaker io",
  "City Stunts",
  "Basketball King",
  "Troll Level",
  "Love Tester",
  "Basketball io",
];

// One lookup, so a title that appears in two genres still resolves once.
const catalogue = new Map();
GAME_GENRES.forEach((genre) => {
  (genre.games || []).forEach((game) => {
    if (!catalogue.has(game.title)) catalogue.set(game.title, game);
  });
});

export const POPULAR_GAMES = POPULAR
  .map((title) => catalogue.get(title))
  .filter(Boolean);

/* A different handful leads the hub row each day, so the front of Level Up is
   not the same games every time someone opens the app. */
export default function popularGames(limit = 10) {
  return rotateDaily(
    POPULAR_GAMES.map((game) => ({ id: game.title, ...game })),
    "games"
  ).slice(0, limit);
}