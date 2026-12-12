import React, { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { STREAM_CATEGORIES } from "@/lib/streamCategories";
import CategoryArt from "@/components/category/CategoryArt";
import { saveFavoriteEvents, saveFavoriteVideos } from "@/lib/preferences";

const FB = "#2b4edb";
const PICK = 3;

/* Asked right after the welcome announcement: which events, then which videos.
   The three picked categories lead that person's map bar and stream. */
export default function PreferencePicker({ onDone }) {
  const [step, setStep] = useState(0);
  const [events, setEvents] = useState([]);
  const [videos, setVideos] = useState([]);

  const chosen = step === 0 ? events : videos;
  const setChosen = step === 0 ? setEvents : setVideos;

  function toggle(id) {
    setChosen((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= PICK) return prev;
      return [...prev, id];
    });
  }

  function next() {
    if (step === 0) {
      saveFavoriteEvents(events);
      setStep(1);
      return;
    }
    saveFavoriteVideos(videos);
    onDone();
  }

  const options =
    step === 0
      ? CATEGORIES.map((c) => ({ id: c.id, label: c.label, pin: true }))
      : STREAM_CATEGORIES.map((c) => ({ id: c.name, label: c.name, emoji: c.emoji }));

  return (
    <div className="fixed inset-0 z-[2147483200] bg-black/60 flex items-center justify-center p-4">
      <div
        className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col overflow-hidden"
        style={{ maxHeight: "88vh" }}
      >
        <div className="px-5 pt-6 pb-2 text-center">
          <h2 className="text-2xl font-black leading-tight text-gray-900">
            {step === 0 ? "What kind of events do you like?" : "What kind of videos do you like?"}
          </h2>
          <p className="mt-2 text-sm font-semibold text-gray-600">
            Pick your top 3{chosen.length ? ` · ${chosen.length} of 3` : ""}
          </p>
        </div>

        <div className="px-4 pb-3 overflow-y-auto grid grid-cols-2 gap-2">
          {options.map((o) => {
            const on = chosen.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => toggle(o.id)}
                className={`flex items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-[13px] font-bold ${
                  on ? "text-white" : "bg-white text-gray-800"
                }`}
                style={{ borderColor: FB, background: on ? FB : undefined }}
              >
                <span className="shrink-0 grid place-items-center h-5 w-5">
                  {o.pin ? <CategoryArt category={o.id} className="h-5 w-5" /> : <span>{o.emoji}</span>}
                </span>
                <span className="leading-tight">{o.label}</span>
              </button>
            );
          })}
        </div>

        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
          <button
            type="button"
            onClick={next}
            disabled={chosen.length !== PICK}
            className="w-full rounded-xl py-3.5 text-base font-bold text-white shadow-md disabled:opacity-40"
            style={{ background: FB }}
          >
            {step === 0 ? "Next" : "Done"}
          </button>
          {chosen.length !== PICK && (
            <p className="mt-2 text-center text-xs font-semibold text-gray-500">
              Choose exactly 3 to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
}