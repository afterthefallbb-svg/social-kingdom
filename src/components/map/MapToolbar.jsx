import React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import MapCategoryBar from "@/components/map/MapCategoryBar";

/* Same search pill as the hub, wired to the map's own event filter. Results
   appear in the tray as the person types, and the little cross clears them. */
export default function MapToolbar({
  query,
  onQueryChange,
  onSearchKey,
  searching,
  notice,
  activeCategory,
  onCategorySelect,
  onClear,
}) {
  return (
    <div className="sk-map-toolbar">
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
      {notice && <p className="sk-map-notice">{notice}</p>}
      <MapCategoryBar active={activeCategory} onSelect={onCategorySelect} />
    </div>
  );
}