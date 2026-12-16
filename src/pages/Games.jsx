import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TOP_GAMES } from "@/lib/topGames";
import { GAME_GENRES } from "@/lib/gameCategories";
import GamePlayer from "@/components/games/GamePlayer";

import LevelUpHeader from "@/components/games/LevelUpHeader";
import GamesHubView from "@/components/games/GamesHubView";
import GamesLibraryView from "@/components/games/GamesLibraryView";
import MyGamesView from "@/components/games/MyGamesView";
import "@/components/games/level-up.css";

const MY_GAMES_KEY = "sk_my_games";
const CURRENT_GAMES_KEY = "sk_current_games";

const TABS = [
  { key: "all", label: "All games" },
  { key: "my", label: "My Games" },
  { key: "current", label: "Current Games" },
];

function readList(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
}
function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

/* Level Up — the gamer hub. Its own header carries the toggle into the
   playable games library, so the section reads like an app of its own. */
export default function Games() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const tab = TABS.some((item) => item.key === requestedTab) ? requestedTab : "hub";
  const setTab = (next) => {
    setSearchParams((previous) => {
      const updated = new URLSearchParams(previous);
      updated.set("tab", next);
      return updated;
    });
    window.base44NativeBridge?.haptics?.selection();
  };
  const [activeGame, setActiveGame] = useState(null);
  const [myGames, setMyGames] = useState([]);
  const [currentGames, setCurrentGames] = useState([]);
  const navigate = useNavigate();
  // The library search: every game, narrowed by the console and the genre.
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("");
  const [genre, setGenre] = useState("");
  const results = useMemo(() => {
    const unique = new Map();
    GAME_GENRES.forEach(category => category.games.forEach(game => {
      if (!unique.has(game.embed)) unique.set(game.embed, { ...game, slug: game.embed, genres: [category.name], platforms: ["Mobile"], likes: 0 });
      else unique.get(game.embed).genres.push(category.name);
    }));
    return [...unique.values()].filter(game => (!query || game.title.toLowerCase().includes(query.toLowerCase())) && (!platform || platform === "Mobile") && (!genre || game.genres.includes(genre)));
  }, [query, platform, genre]);
  // The game the whole world is on right now leads the hub.
  const hero = TOP_GAMES[0];

  useEffect(() => {
    setMyGames(readList(MY_GAMES_KEY));
    setCurrentGames(readList(CURRENT_GAMES_KEY));
  }, []);

  // When a game opens: add it to current games (remove from my games while playing)
  function handleGameOpen(game) {
    const cur = readList(CURRENT_GAMES_KEY).filter((g) => g.embed !== game.embed);
    cur.unshift({ title: game.title, embed: game.embed, image: game.image, openedAt: Date.now() });
    writeList(CURRENT_GAMES_KEY, cur.slice(0, 20));
    setCurrentGames(cur);
  }

  // When a game closes: move it from current to my games (history)
  function handleGameClose() {
    if (!activeGame) return;
    const cur = readList(CURRENT_GAMES_KEY).filter((g) => g.embed !== activeGame.embed);
    writeList(CURRENT_GAMES_KEY, cur);
    setCurrentGames(cur);

    const my = readList(MY_GAMES_KEY).filter((g) => g.embed !== activeGame.embed);
    my.unshift({ title: activeGame.title, embed: activeGame.embed, image: activeGame.image, playedAt: Date.now() });
    writeList(MY_GAMES_KEY, my.slice(0, 50));
    setMyGames(my);
    setActiveGame(null);
  }

  const openGamePage = (game) => navigate(`/games/${game.slug}`);
  const displayedGames = tab === "my" ? myGames : currentGames;

  return (
    <div>
      {tab !== "hub" && <LevelUpHeader
        tabs={TABS}
        tab={tab}
        onTab={setTab}
        counts={{ my: myGames.length, current: currentGames.length }}
      />}

      {tab === "hub" && (
        <GamesHubView
          hero={hero}
          onPlay={setActiveGame}
          onOpenGame={openGamePage}
          onSeeAll={() => setTab("all")}
        />
      )}

      {tab === "all" && (
        <GamesLibraryView
          games={results}
          query={query}
          onQuery={setQuery}
          platform={platform}
          onPlatform={setPlatform}
          genre={genre}
          onGenre={setGenre}
          onOpenGame={setActiveGame}
        />
      )}

      {(tab === "my" || tab === "current") && (
        <MyGamesView games={displayedGames} mode={tab} onPlay={setActiveGame} />
      )}

      {/* Full-screen game player */}
      <GamePlayer
        game={activeGame}
        onClose={handleGameClose}
        onOpen={handleGameOpen}
      />
    </div>
  );
}