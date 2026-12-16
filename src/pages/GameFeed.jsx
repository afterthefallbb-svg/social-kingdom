import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Heart, Play } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import { formatCount } from "@/lib/spotlight";
import { gameBySlug, relatedGames } from "@/lib/topGames";
import { feedFor } from "@/lib/gameFeed";
import GameCard from "@/components/games/GameCard";
import GameFeedPost from "@/components/games/GameFeedPost";
import GamePlayer from "@/components/games/GamePlayer";
import "@/components/games/level-up.css";

/* One game's own page in Level Up: its cover, what it is, how many people like
   it, and the conversation around it — then more games like it. */
export default function GameFeed() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const game = useMemo(() => gameBySlug(slug), [slug]);
  const posts = useMemo(() => (game ? feedFor(game) : []), [game]);
  const [liked, setLiked] = useState(false);
  const [reactions, setReactions] = useState({});
  const [playing, setPlaying] = useState(null);

  // A game that is not in Level Up is a real 404 for crawlers, once we know.
  useEffect(() => {
    if (game) return undefined;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [game]);

  if (!game) {
    return (
      <div className="sk-level-up min-h-screen pb-28">
        <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-3">
          <button type="button" onClick={() => navigate("/games")} aria-label="Back to Level Up" className="text-primary">
            <ArrowLeft size={20} />
          </button>
          <p className="text-[15px] font-bold text-foreground">Level Up</p>
        </div>
        <p className="px-4 pt-10 text-center text-[13px] text-muted-foreground">
          That game is not in Level Up. Browse everything on the Level Up page instead.
        </p>
      </div>
    );
  }

  const related = relatedGames(game);

  return (
    <div className="sk-level-up min-h-screen pb-28">
      <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-border bg-background/90 px-3 py-2.5 backdrop-blur">
        <button type="button" onClick={() => navigate("/games")} aria-label="Back to Level Up" className="text-primary">
          <ArrowLeft size={20} />
        </button>
        <p className="truncate text-[15px] font-bold text-foreground">{game.title}</p>
        <button type="button" onClick={() => navigate("/games")} className="ml-auto text-[12px] font-semibold text-primary">
          Level Up
        </button>
      </div>

      {/* Cover */}
      <div className="relative h-56 w-full overflow-hidden">
        <Image src={game.image} fallback={coverPhoto(game.slug, "", "generic")} alt="" className="h-full w-full" />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(6,7,14,.05) 0%, rgba(6,7,14,.55) 55%, rgba(6,7,14,.94) 100%)" }}
        />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-primary">Level Up · #{game.rank} most played</p>
          <h1 className="mt-0.5 text-[26px] font-extrabold leading-tight text-white drop-shadow">{game.title}</h1>
          <p className="text-[12px] font-semibold text-white/80">{game.publisher} · {game.players}</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl px-3">
        {/* What it is */}
        <div className="-mt-3 rounded-2xl border border-border bg-card p-3 sk-lift">
          <p className="text-[13px] leading-relaxed text-foreground/85">{game.blurb}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {game.platforms.map((platform) => (
              <span key={platform} className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                {platform}
              </span>
            ))}
            {game.genres.map((genre) => (
              <span key={genre} className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                {genre}
              </span>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying({ title: game.title, embed: game.embed, image: game.image })}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-primary py-2.5 text-[13px] font-bold text-white shadow-sm"
            >
              <Play size={15} fill="currentColor" strokeWidth={0} /> Play now
            </button>
            <button
              type="button"
              onClick={() => setLiked((prev) => !prev)}
              aria-pressed={liked}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-bold ${
                liked ? "bg-primary text-white shadow-sm" : "bg-muted text-foreground"
              }`}
            >
              <Heart size={15} fill={liked ? "currentColor" : "none"} strokeWidth={liked ? 0 : 2} />
              {formatCount(game.likes + (liked ? 1 : 0))}
            </button>
          </div>
        </div>

        {/* The feed */}
        <div className="mt-4 flex items-baseline justify-between">
          <h2 className="text-[15px] font-extrabold text-foreground">In the feed</h2>
          <span className="text-[11.5px] font-semibold text-muted-foreground">{posts.length} new posts</span>
        </div>
        <div className="mt-2 space-y-2.5">
          {posts.map((post) => (
            <GameFeedPost
              key={post.id}
              post={post}
              reaction={reactions[post.id]}
              onReact={(value) => setReactions((prev) => ({ ...prev, [post.id]: value }))}
            />
          ))}
        </div>

        {/* More games */}
        {related.length > 0 && (
          <>
            <div className="mt-5 flex items-baseline justify-between">
              <h2 className="text-[15px] font-extrabold text-foreground">More like this</h2>
              <button type="button" onClick={() => navigate("/games")} className="text-[12px] font-semibold text-primary">
                See all
              </button>
            </div>
            <div className="mt-2 flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {related.map((other) => (
                <GameCard
                  key={other.slug}
                  game={other}
                  onClick={() => navigate(`/games/${other.slug}`)}
                  className="w-[142px] shrink-0"
                />
              ))}
            </div>
          </>
        )}
      </div>

      <GamePlayer game={playing} onClose={() => setPlaying(null)} />
    </div>
  );
}