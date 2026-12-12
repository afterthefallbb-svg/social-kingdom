import React, { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import CategoryArt from "@/components/category/CategoryArt";
import { readFavoriteEvents, orderByFavorites, FAV_CHANGED } from "@/lib/preferences";

/* Electric-blue category chips over the map — "All Events" clears the filter.
   The three categories this person picked for themselves lead the row, in the
   order they picked them. */
export default function MapCategoryBar({ active, onSelect }) {
  const [favorites, setFavorites] = useState(() => readFavoriteEvents());

  useEffect(() => {
    const refresh = () => setFavorites(readFavoriteEvents());
    window.addEventListener(FAV_CHANGED, refresh);
    return () => window.removeEventListener(FAV_CHANGED, refresh);
  }, []);

  const ordered = orderByFavorites(CATEGORIES, favorites, "id");

  return (
    <div className="sk-map-cats no-scrollbar" data-tour="categories">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={`sk-cat${active ? "" : " sk-cat-on"}`}
      >
        <span className="sk-cat-icon">✦</span>
        All Events
      </button>
      {ordered.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onSelect(c.id === active ? null : c.id)}
          className={`sk-cat${active === c.id ? " sk-cat-on" : ""}`}
        >
          <span className="sk-cat-icon"><CategoryArt category={c.id} className="h-4 w-4" /></span>
          {c.mapLabel || c.label}
        </button>
      ))}
    </div>
  );
}