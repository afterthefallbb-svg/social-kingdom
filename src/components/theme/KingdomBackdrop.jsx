import React from "react";
import "./kingdom-theme.css";
import "./kingdom-chrome.css";

/* App-wide light shell: a plain off-white field behind every inner page so the
   white cards above it read as raised surfaces. */
export default function KingdomBackdrop() {
  return <div className="sk-backdrop" aria-hidden="true" />;
}