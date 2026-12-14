import React, { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { STREAM_CATEGORIES } from "@/lib/streamCategories";
import { SPOTLIGHT_CATEGORIES } from "@/lib/spotlight";
import CategoryArt from "@/components/category/CategoryArt";
import SpotlightIcon from "@/components/spotlight/SpotlightIcon";
import { saveFavoriteEvents, saveFavoriteVideos, saveFavoriteSpotlight } from "@/lib/preferences";

const FB = "#2b4edb";

/* Asked right after the welcome announcement: which events, which videos, then
   which spotlights. The picked categories lead that person's map bar, stream
   and Spotlight row, in the order they were picked. */
const STEPS = [
  { question: "What kind of events do you like?", pick: 3, min: 3 },
  { question: "What kind of videos do you like?", pick: 3, min: 3 },
  { question: "Which Spotlight categories do you want first?", pick: 5, min: 3 },
];

export default function PreferencePicker({ onDone }) {
  const [step, setStep] = useState(0);
  const [events, setEvents] = useState([]);
  const [videos, setVideos] = useState([]);
  const [spotlights, setSpotlights] = useState([]);

  const { question, pick, min } = STEPS[step];
  const chosen = [events, videos, spotlights][step];
  const setChosen = [setEvents, setVideos, setSpotlights][step];

  function toggle(id) {
    setChosen((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= pick) return prev;
      return [...prev, id];
    });
  }

  function next() {
    if (step === 0) {
      saveFavoriteEvents(events);
      setStep(1);
      return;
    }
    if (step === 1) {
      saveFavoriteVideos(videos);
      setStep(2);
      return;
    }
    saveFavoriteSpotlight(spotlights);
    onDone();
  }

  const options =
    step === 0
      ? CATEGORIES.map((c) => ({ id: c.id, label: c.label, pin: true }))
      : step === 1
        ? STREAM_CATEGORIES.map((c) => ({ id: c.name, label: c.name, emoji: c.emoji }))
        : SPOTLIGHT_CATEGORIES.map((c) => ({ id: c.id, label: c.name, gloves: true }));

  return (
    <div className="fixed inset-0 z-[2147483200] bg-black/60 flex items-center justify-center p-4">
      <div
        className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col overflow-hidden"
        style={{ maxHeight: "88vh" }}
      >
        <div className="px-5 pt-6 pb-2 text-center">
          <h2 className="text-2xl font-black leading-tight text-gray-900">{question}</h2>
          <p className="mt-2 text-sm font-semibold text-gray-600">
            {min < pick ? `Pick ${min} to ${pick}` : `Pick your top ${pick}`}
            {chosen.length ? ` · ${chosen.length} chosen` : ""}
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
                  {o.pin && <CategoryArt category={o.id} className="h-5 w-5" />}
                  {o.gloves && <SpotlightIcon className="h-5 w-5" />}
                  {o.emoji && <span>{o.emoji}</span>}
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
            disabled={chosen.length < min}
            className="w-full rounded-xl py-3.5 text-base font-bold text-white shadow-md disabled:opacity-40"
            style={{ background: FB }}
          >
            {step === 2 ? "Done" : "Next"}
          </button>
          {chosen.length < min && (
            <p className="mt-2 text-center text-xs font-semibold text-gray-500">
              {min < pick ? `Choose ${min} to ${pick} to continue` : `Choose exactly ${pick} to continue`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}