import React from "react";
import { getCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";

/* One category's graphic — the same black-and-gold render used on the map pins,
   in the category bars, on event cards and in the event creator. */
export default function CategoryArt({ category, className, alt }) {
  const cat = getCategory(category);
  return (
    <img
      src={cat.art}
      alt={alt ?? cat.label}
      draggable={false}
      className={cn("object-contain select-none", className)}
    />
  );
}