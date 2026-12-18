import React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import MapCategoryBar from "@/components/map/MapCategoryBar";
import CategoryArt from "@/components/category/CategoryArt";
import { getCategory } from "@/lib/categories";
import { coverPhoto } from "@/lib/coverPhotos";

const distance = (ev) => {
  if (typeof ev.distanceMi !== "number" || !Number.isFinite(ev.distanceMi)) return "";
  if (ev.distanceMi < 0.2) return "Here";
  return ev.distanceMi < 10 ? `${ev.distanceMi.toFixed(1)} mi` : `${Math.round(ev.distanceMi)} mi`;
};

/* Same search pill as the hub, wired to the map's own event filter. Matches drop
   down in a full-width panel right under the bar — as the person types, the best
   spelling first and the nearest event first between equal spellings — so the
   keyboard never hides the results behind the narrow left tray. */
export default function MapToolbar({
  query,
  onQueryChange,
  onSearchKey,
  searching,
  notice,
  activeCategory,
  onCategorySelect,
  onClear,
  results = [],
  onPick,
}) {
  const open = query.trim().length > 1 && results.length > 0;

  return (
    <div className="sk-map-toolbar">
      <div className="sk-map-search-wrap">
        <div className="sk-map-search" role="search">
          <Search aria-hidden="true" />
          <input
            className="sk-map-search-input bg-transparent"
            type="text"
            inputMode="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={onSearchKey}
            placeholder={searching ? "Finding that place…" : "Search parties and events in your area"}
            aria-label="Search parties and events in your area"
          />
          {query ? (
            <button type="button" className="sk-map-clear" onClick={onClear} aria-label="Clear search">
              <X aria-hidden="true" />
            </button>
          ) : (
            <SlidersHorizontal aria-hidden="true" />
          )}
        </div>

        {open && (
          <div className="sk-map-suggest" role="listbox" aria-label="Matching events">
            {results.map((ev) => {
              const cat = getCategory(ev.category);
              const away = distance(ev);
              return (
                <button
                  key={ev.id}
                  type="button"
                  role="option"
                  aria-selected="false"
                  className="sk-map-suggest-row"
                  onClick={() => onPick?.(ev)}
                >
                  <span className="sk-map-suggest-thumb">
                    <Image
                      src={ev.image_url || ev.image || coverPhoto(ev.id || ev.title, ev.category, "events")}
                      fallback={coverPhoto(ev.id || ev.title, ev.category, "events")}
                      alt=""
                      fittingType="fill"
                      className="h-full w-full"
                    />
                    <span className="sk-map-suggest-emoji" aria-hidden="true">
                      <CategoryArt category={cat.id} className="h-[18px] w-[18px]" />
                    </span>
                  </span>
                  <span className="sk-map-suggest-text">
                    <span className="sk-map-suggest-title">{ev.title}</span>
                    <span className="sk-map-suggest-meta">
                      {cat.mapLabel || cat.label}
                      {ev.address ? ` · ${ev.address}` : ""}
                    </span>
                  </span>
                  {away && <span className="sk-map-suggest-dist">{away}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {notice && <p className="sk-map-notice">{notice}</p>}
      <MapCategoryBar active={activeCategory} onSelect={onCategorySelect} />
    </div>
  );
}