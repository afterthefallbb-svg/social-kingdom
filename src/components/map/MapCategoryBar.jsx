import React from "react";
import { CATEGORIES } from "@/lib/categories";
import CategoryArt from "@/components/category/CategoryArt";

/* Electric-blue category chips over the map — "All Events" clears the filter. */
export default function MapCategoryBar({ active, onSelect }) {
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
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onSelect(c.id === active ? null : c.id)}
          className={`sk-cat${active === c.id ? " sk-cat-on" : ""}`}
        >
          <span className="sk-cat-icon"><CategoryArt category={c.id} className="h-4 w-4" /></span>
          {c.label}
        </button>
      ))}
    </div>
  );
}