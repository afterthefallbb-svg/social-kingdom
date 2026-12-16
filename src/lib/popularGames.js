import { GAME_GENRES } from "@/lib/gameCategories";

/* The games people are actually on right now, ranked left to right by how many
   people play them: Roblox leads with roughly 380 million monthly players,
   Minecraft about 200 million, Candy Crush around 175 million, and the shooter,
   sports and pool titles follow in the tens of millions. Each card plays the
   closest match in the Level Up catalogue, so it carries the same art that
   section shows. */
const RANKED = [
  { title: "Roblox", play: "Cube Worlds" },
  { title: "Minecraft", play: "CubeCraft Survival" },
  { title: "Fortnite", play: "Masked Special Forces" },
  { title: "GTA VI", play: "GTA Simulator" },
  { title: "Call of Duty", play: "WarStrike" },
  { title: "Counter-Strike 2", play: "CS Online" },
  { title: "Candy Crush", play: "Cake Match Puzzle" },
  { title: "PUBG Mobile", play: "Survival Island" },
  { title: "8 Ball Pool", play: "8 Ball Pool" },
  { title: "Rocket League", play: "Car Football" },
  { title: "EA Sports FC", play: "Head Soccer 2022" },
  { title: "NBA 2K", play: "Basketball King" },
];

// One lookup, so a title that appears in two genres still resolves once.
const catalogue = new Map();
GAME_GENRES.forEach((genre) => {
  (genre.games || []).forEach((game) => {
    if (!catalogue.has(game.title)) catalogue.set(game.title, game);
  });
});

export default function popularGames(limit = 12) {
  return RANKED
    .map(({ title, play }) => {
      const game = catalogue.get(play);
      if (!game) return null;
      return { id: title, label: title, image: game.image, embed: game.embed, isGame: true };
    })
    .filter(Boolean)
    .slice(0, limit);
}