import React, { useEffect, useState } from "react";
import CategoryPageHeader from "@/components/category/CategoryPageHeader";
import SpotlightCategoryBlock from "@/components/spotlight/SpotlightCategoryBlock";
import { SPOTLIGHT_CATEGORIES } from "@/lib/spotlight";
import { SAVED_CHANGED, readSavedStories } from "@/lib/spotlightSaved";
import "@/components/spotlight/spotlight.css";

/* Every story a person has bookmarked, in the same category blocks and rings as
   the Spotlight library. Categories with nothing saved stay out of the way. */
export default function SpotlightSaved() {
  const [saved, setSaved] = useState(() => readSavedStories());

  useEffect(() => {
    const refresh = () => setSaved(readSavedStories());
    window.addEventListener(SAVED_CHANGED, refresh);
    return () => window.removeEventListener(SAVED_CHANGED, refresh);
  }, []);

  const groups = SPOTLIGHT_CATEGORIES
    .map((category) => [category, saved.filter((story) => story.category === category.id)])
    .filter(([, stories]) => stories.length > 0);

  return (
    <div className="min-h-screen bg-white pb-28">
      <CategoryPageHeader title="Saved Stories" subtitle="Your bookmarks" backTo="/spotlight" />
      <div className="spotlight-library">
        {groups.length === 0 ? (
          <p className="spotlight-saved-empty">
            Tap the bookmark on any story to keep it here.
          </p>
        ) : (
          groups.map(([category, stories]) => (
            <SpotlightCategoryBlock key={category.id} category={category} stories={stories} />
          ))
        )}
      </div>
    </div>
  );
}