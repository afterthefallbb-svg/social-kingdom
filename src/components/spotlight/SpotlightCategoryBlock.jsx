import React, { useState } from "react";
import SpotlightStoryCard from "@/components/spotlight/SpotlightStoryCard";
import SpotlightRing from "@/components/spotlight/SpotlightRing";

/* One Spotlight category in the library: its name, the story the ring is on,
   and the ring of cards beside it that turns through the rest of the category. */
export default function SpotlightCategoryBlock({ category, stories }) {
  const [index, setIndex] = useState(0);
  const safe = Math.min(index, Math.max(0, stories.length - 1));

  return (
    <section className="spotlight-block" id={`spotlight-${category.id}`}>
      <div className="spotlight-block-heading">
        <h2 className="spotlight-block-name">{category.name}</h2>
        {category.sub && <span className="spotlight-block-sub">({category.sub})</span>}
      </div>

      {stories.length ? (
        <div className="spotlight-block-row">
          <div className="spotlight-stage">
            <SpotlightStoryCard story={stories[safe]} category={category} />
          </div>
          {stories.length > 1 && (
            <SpotlightRing count={stories.length} onFront={setIndex} />
          )}
        </div>
      ) : (
        <p className="spotlight-block-empty">New stories land here every day.</p>
      )}
    </section>
  );
}