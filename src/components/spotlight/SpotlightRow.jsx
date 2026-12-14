import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Heart, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import BoxingGlovesIcon from "@/components/spotlight/BoxingGlovesIcon";
import { SPOTLIGHT_CATEGORIES, formatCount } from "@/lib/spotlight";
import { spotlightPhoto } from "@/lib/spotlightPhotos";
import { readFavoriteSpotlight, orderByFavorites, FAV_CHANGED } from "@/lib/preferences";
import "@/components/spotlight/spotlight.css";

/* The top row of the hub: one card per Spotlight category, carrying that
   category's most popular story today. Touching the row lifts the first card in
   view so its headline and counts are easy to read while the row moves. */
export default function SpotlightRow({ tour }) {
  const navigate = useNavigate();
  const track = useRef(null);
  const [stories, setStories] = useState({});
  const [lifted, setLifted] = useState(-1);
  const [favorites, setFavorites] = useState(() => readFavoriteSpotlight());

  useEffect(() => {
    const refresh = () => setFavorites(readFavoriteSpotlight());
    window.addEventListener(FAV_CHANGED, refresh);
    return () => window.removeEventListener(FAV_CHANGED, refresh);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const pages = await Promise.all(
        SPOTLIGHT_CATEGORIES.map(async (c) => {
          const res = await base44.entities.SpotlightStory
            .filter({ category: c.id }, { sort: "-score", limit: 1 })
            .catch(() => ({ items: [] }));
          return [c.id, res.items?.[0] || null];
        })
      );
      if (active) setStories(Object.fromEntries(pages));
    })();
    return () => { active = false; };
  }, []);

  const categories = orderByFavorites(SPOTLIGHT_CATEGORIES, favorites, "id");

  const firstInView = () => {
    const node = track.current;
    if (!node) return -1;
    return [...node.children].findIndex((el) => el.offsetLeft + el.offsetWidth > node.scrollLeft + 6);
  };

  return (
    <section className="kingdom-panel spotlight-panel" aria-label="Spotlight" data-tour={tour}>
      <div className="kingdom-panel-heading spotlight-heading">
        <span className="kingdom-panel-icon" aria-hidden="true"><BoxingGlovesIcon /></span>
        <span className="kingdom-see-all kingdom-see-all-ghost" aria-hidden="true"><span>See All</span><ChevronRight /></span>
        <button type="button" onClick={() => navigate("/spotlight")} className="kingdom-panel-title spotlight-title">
          <span>Spotlight</span>
          <span className="spotlight-subtitle">Unfiltered: News &amp; Comments</span>
        </button>
        <button type="button" onClick={() => navigate("/spotlight")} className="kingdom-see-all" aria-label="See all Spotlight">
          <span>See All</span><ChevronRight />
        </button>
      </div>

      <div
        ref={track}
        className="kingdom-track spotlight-track no-scrollbar"
        onPointerDown={() => setLifted(firstInView())}
        onPointerUp={() => setLifted(-1)}
        onPointerCancel={() => setLifted(-1)}
        onPointerLeave={() => setLifted(-1)}
        onScroll={() => { if (lifted >= 0) setLifted(firstInView()); }}
      >
        {categories.map((category, index) => {
          const story = stories[category.id];
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => navigate(`/spotlight?category=${category.id}`)}
              className={`kingdom-card spotlight-card ${index === lifted ? "is-lifted" : ""}`}
            >
              <span className="kingdom-card-picture">
                <Image
                  src={story?.image_url || spotlightPhoto(category.id, category.id)}
                  fallback={spotlightPhoto(`${category.id}-b`, category.id)}
                  alt=""
                  className="h-full w-full"
                />
              </span>
              <span className="kingdom-card-content">
                <span className="spotlight-cat">
                  <span className="spotlight-cat-name">{category.name}</span>
                  {category.sub && <span className="spotlight-cat-sub">({category.sub})</span>}
                </span>
                <span className="spotlight-headline">
                  {story?.headline || "Fresh stories land here every day"}
                </span>
                <span className="spotlight-stat">
                  <Heart />{formatCount(story?.likes)} likes
                </span>
                <span className="spotlight-stat spotlight-stat-more">
                  <MessageCircle />{formatCount(story?.comments)} talking
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}