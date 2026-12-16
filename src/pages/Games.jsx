import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GAME_GENRES } from "@/lib/gameCategories";
import { TOP_GAMES, filterGames } from "@/lib/topGames";
import GameRow from "@/components/games/GameRow";
import GameCard from "@/components/games/GameCard";
import GameFilters from "@/components/games/GameFilters";
import GamePlayer from "@/components/games/GamePlayer";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import { formatCount } from "@/lib/spotlight";
import { Play, Gamepad2, Heart } from "lucide-react";
import HubTopBand from "@/components/hub/HubTopBand";
import "@/components/games/level-up.css";

const FB = "#2b4edb";
const MY_GAMES_KEY = "sk_my_games";
const CURRENT_GAMES_KEY = "sk_current_games";

function readList(key) {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
}
function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

export default function Games() {
  const [tab, setTab] = useState("all"); // all | my | current
  const [activeGame, setActiveGame] = useState(null);
  const [myGames, setMyGames] = useState([]);
  const [currentGames, setCurrentGames] = useState([]);
  const navigate = useNavigate();
  // The library search: every game, narrowed by the console and the genre.
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("");
  const [genre, setGenre] = useState("");
  const results = useMemo(() => filterGames({ query, platform, genre }), [query, platform, genre]);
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

  const tabs = [
    { key: "all", label: "All Games" },
    { key: "my", label: "My Games" },
    { key: "current", label: "Current Games" },
  ];

  const displayedGames = tab === "my" ? myGames : tab === "current" ? currentGames : [];

  return (
    <div className="sk-level-up min-h-screen pb-28">
      <HubTopBand label="Level Up" />

      {/* Scrollable toggle bar */}
      <div className="border-b border-border bg-card/70 backdrop-blur">
        <div className="flex overflow-x-auto no-scrollbar gap-2 px-3 pb-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                tab === t.key ? "bg-primary text-white shadow-sm" : "bg-muted text-muted-foreground"
              }`}
            >
              {t.label}
              {t.key === "current" && currentGames.length > 0 && (
                <span className="ml-1.5 text-xs opacity-80">{currentGames.length}</span>
              )}
              {t.key === "my" && myGames.length > 0 && (
                <span className="ml-1.5 text-xs opacity-80">{myGames.length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* The game the whole world is on right now leads the hub. */}
      <section className="relative mx-3 mt-3 overflow-hidden rounded-3xl border border-border bg-card">
        <div className="relative aspect-[16/9] w-full">
          <Image src={hero.image} fallback={coverPhoto(hero.slug, "", "generic")} alt="" className="h-full w-full" />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(6,7,14,0) 28%, rgba(6,7,14,.94) 100%)" }}
          />
          <div className="absolute inset-x-0 bottom-0 p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-primary">Most played · #{hero.rank}</p>
            <h2 className="mt-0.5 text-[22px] font-extrabold leading-tight text-white">{hero.title}</h2>
            <p className="text-[11.5px] font-semibold text-white/70">{hero.publisher} · {hero.players}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3">
          <button
            type="button"
            onClick={() => setActiveGame({ title: hero.title, embed: hero.embed, image: hero.image })}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-[13px] font-bold text-white shadow-sm"
          >
            <Play size={15} fill="currentColor" strokeWidth={0} /> Play now
          </button>
          <button
            type="button"
            onClick={() => navigate(`/games/${hero.slug}`)}
            aria-label={`Open the ${hero.title} feed`}
            className="flex items-center gap-1.5 rounded-full bg-muted px-4 py-2.5 text-[13px] font-bold text-foreground"
          >
            <Heart size={15} fill="currentColor" strokeWidth={0} className="text-primary" />
            {formatCount(hero.likes)}
          </button>
        </div>
      </section>

      {/* Content */}
      {tab === "all" ? (
        <div className="pt-3 space-y-4">
          <div className="space-y-3 px-3">
            <GameFilters
              query={query}
              onQuery={setQuery}
              platform={platform}
              onPlatform={setPlatform}
              genre={genre}
              onGenre={setGenre}
            />
            <div className="flex items-baseline justify-between">
              <h2 className="text-[15px] font-extrabold text-foreground">Most played in the world</h2>
              <span className="text-[11.5px] font-semibold text-muted-foreground">{results.length} games</span>
            </div>
            {results.length ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                {results.map((game) => (
                  <GameCard key={game.slug} game={game} onClick={() => navigate(`/games/${game.slug}`)} />
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-[13px] text-muted-foreground">
                No games match that yet. Try another console or genre.
              </p>
            )}
          </div>

          <div className="px-3">
            <h2 className="text-[15px] font-extrabold text-foreground">Browse by genre</h2>
          </div>
          {GAME_GENRES.map((g) => (
            <GameRow key={g.name} genre={g} onPlay={setActiveGame} />
          ))}
        </div>
      ) : (
        <div className="pt-3 px-3">
          {displayedGames.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: FB + "18" }}>
                <Gamepad2 size={30} color={FB} />
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                {tab === "my"
                  ? "You haven't played any games yet. Tap a game to start playing!"
                  : "No games in progress right now. Pick one from All Games to start playing!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2.5">
              {displayedGames.map((g) => (
                <button
                  key={g.embed}
                  onClick={() => setActiveGame(g)}
                  className="flex flex-col items-center"
                >
                  <span className="relative w-full aspect-square rounded-xl overflow-hidden bg-muted shadow-sm">
                    {g.image ? (
                      <Image src={g.image} fittingType="fill" className="w-full h-full" />
                    ) : (
                      <span className="w-full h-full flex items-center justify-center text-2xl">🎮</span>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <Play size={18} className="text-white fill-white" />
                    </span>
                    {tab === "current" && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    )}
                  </span>
                  <span className="text-[10px] text-muted-foreground text-center leading-tight line-clamp-2 w-full mt-1">
                    {g.title}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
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