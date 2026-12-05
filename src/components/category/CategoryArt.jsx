import React from "react";
import { getCategory } from "@/lib/categories";
import { pinSvg } from "@/lib/pinSvg";
import { cn } from "@/lib/utils";

/* One category's graphic — the very same pin that stands on the map, so a
   category looks identical in the category bars, in the event creator, on event
   cards, in searches and on the event page. Nothing of the old artwork remains. */
export default function CategoryArt({ category, className, alt }) {
  const cat = getCategory(category);
  return (
    <span
      role="img"
      aria-label={alt ?? cat.label}
      className={cn("sk-cat-pin", className)}
      dangerouslySetInnerHTML={{ __html: pinSvg(cat.id) }}
    />
  );
}