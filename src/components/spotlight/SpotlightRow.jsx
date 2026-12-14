import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Heart, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import BoxingGlovesIcon from "@/components/spotlight/BoxingGlovesIcon";
import { SPOTLIGHT_CATEGORIES, formatCount } from "@/lib/spotlight";
import { spotlightPhoto } from "@/lib/spotlightPhotos";
import { readFavoriteSpotlight, orderByFavorites, FAV_CHANGED } from "@/lib/preferences";
import useZoomedRow from "@/hooks/useZoomedRow";
import RowScrollArrows from "@/components/hub/RowScrollArrows";
import "@/components/spotlight/spotlight.css";

/* The top row of the hub: one card per Spotlight category, carrying that
   category's most popular story today. Each card is the category's name over a
   low photo, then three lines — the headline, its comments and its likes. */
export default function SpotlightRow({ tour }) {
  const navigate = useNavigate();
  const row = useZoomedRow();
  const [stories, setStories] = useState({});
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

      <div ref={row.track} className="kingdom-track kingdom-track-zoom spotlight-track no-scrollbar" {...row.handlers}>
        {categories.map((category, index) => {
          const story = stories[category.id];
          return (
            <div key={category.id} className="spotlight-item">
              <span className="spotlight-tag">
                {category.name}{category.sub ? ` (${category.sub})` : ""}
              </span>
              <button
                type="button"
                onClick={() => navigate(`/spotlight?category=${category.id}`)}
                className={`kingdom-card spotlight-card ${index === row.active ? "is-zoomed" : ""}`}
              >
                <span className="kingdom-card-picture">
                  <Image
                    src={story?.image_url || spotlightPhoto(category.id, category.id)}
                    fallback={spotlightPhoto(`${category.id}-b`, category.id)}
                    alt=""
                    className="h-full w-full"
                  />
                </span>
                <span className="kingdom-card-content spotlight-copy">
                  <span className="spotlight-headline">
                    {story?.headline || "Fresh stories land here every day"}
                  </span>
                  <span className="spotlight-stat">
                    <MessageCircle fill="currentColor" strokeWidth={0} />{formatCount(story?.comments || 0)} comments
                  </span>
                  <span className="spotlight-stat">
                    <Heart fill="currentColor" strokeWidth={0} />{formatCount(story?.likes || 0)} likes
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
      {categories.length > 2 && <RowScrollArrows trackRef={row.track} title="Spotlight" />}
    </section>
  );
}