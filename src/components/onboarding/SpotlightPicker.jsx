import React, { useState } from "react";
import { SPOTLIGHT_CATEGORIES } from "@/lib/spotlight";
import SpotlightIcon from "@/components/spotlight/SpotlightIcon";
import { saveFavoriteSpotlight } from "@/lib/preferences";

const FB = "#2b4edb";
const MIN = 3;
const MAX = 5;

/* Asked once per account, for people who answered the earlier questions before
   Spotlight existed: which Spotlight categories they want first. The picks set
   the order of the Spotlight cards on the social hub, left to right, and of the
   categories at the top of the Spotlight screen. */
export default function SpotlightPicker({ onDone }) {
  const [chosen, setChosen] = useState([]);

  function toggle(id) {
    setChosen((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX) return prev;
      return [...prev, id];
    });
  }

  function finish() {
    saveFavoriteSpotlight(chosen);
    onDone();
  }

  return (
    <div className="fixed inset-0 z-[2147483200] bg-black/60 flex items-center justify-center p-4">
      <div
        className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col overflow-hidden"
        style={{ maxHeight: "88vh" }}
      >
        <div className="px-5 pt-6 pb-2 text-center">
          <h2 className="text-2xl font-black leading-tight text-gray-900">
            Which Spotlight categories do you want first?
          </h2>
          <p className="mt-2 text-sm font-semibold text-gray-600">
            Pick 3 to 5 · {chosen.length} chosen
          </p>
          <p className="mt-1 text-xs font-semibold text-gray-500">
            Your picks lead the Spotlight row on the hub and the Spotlight screen, in the order you tap them.
          </p>
        </div>

        <div className="px-4 pb-3 overflow-y-auto grid grid-cols-2 gap-2">
          {SPOTLIGHT_CATEGORIES.map((c) => {
            const on = chosen.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggle(c.id)}
                className={`flex items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-[13px] font-bold ${
                  on ? "text-white" : "bg-white text-gray-800"
                }`}
                style={{ borderColor: FB, background: on ? FB : undefined }}
              >
                <span className="shrink-0 grid place-items-center h-5 w-5">
                  <SpotlightIcon className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                  {c.name}{c.sub ? ` (${c.sub})` : ""}
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
          <button
            type="button"
            onClick={finish}
            disabled={chosen.length < MIN}
            className="w-full rounded-xl py-3.5 text-base font-bold text-white shadow-md disabled:opacity-40"
            style={{ background: FB }}
          >
            Done
          </button>
          {chosen.length < MIN && (
            <p className="mt-2 text-center text-xs font-semibold text-gray-500">
              Choose at least {MIN} to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
}