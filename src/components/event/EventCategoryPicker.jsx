import React from "react";
import { CATEGORIES } from "@/lib/categories";
import CategoryArt from "@/components/category/CategoryArt";
import GlassToggle from "@/components/theme/GlassToggle";

export default function EventCategoryPicker({ category, onChange }) {
  return (
    <div>
      <label className="text-sm font-semibold text-kingdom-muted">Category</label>
      <div className="flex flex-wrap gap-2 mt-1.5">
        {CATEGORIES.map((c) => (
          <GlassToggle
            key={c.id}
            selected={category === c.id}
            onClick={() => onChange(c.id)}
            className="gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
          >
            <CategoryArt category={c.id} className="h-4 w-4" /> {c.label}
          </GlassToggle>
        ))}
      </div>
    </div>
  );
}