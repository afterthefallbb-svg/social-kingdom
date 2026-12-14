import React from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

const FB = "#2b4edb";

const FAQS = [
  {
    q: "Creating your social media page",
    a: "Tap the profile icon in the bottom-left to open your social hub. Tap your photo at the top to open your personal profile, then tap Edit to add your photo, background image, and bio.",
  },
  {
    q: "Editing your social media page",
    a: "Open your profile and tap Edit. You can update your photo, background, name, location, and bio at any time, and your changes save automatically.",
  },
  {
    q: "Creating an event",
    a: "Tap the plus button in the bottom-right, then fill in the title, category, and details. Drop a pin on the map to set exactly where the event happens.",
  },
  {
    q: "Finding events",
    a: "Tap the map button in the bottom-center to see gatherings near you. Use the search bar at the top and the category filters to narrow down what you're looking for.",
  },
  {
    q: "Getting directions to an event",
    a: "Open any event from the map or the social hub, then tap the address or the map to open turn-by-turn directions in your phone's maps app.",
  },
  {
    q: "What is Spotlight?",
    a: "Spotlight is the news and comments section of Social Kingdom. It gathers stories people are talking about — breaking news, sports rivalries, celebrities, scandals, politics, popular music, creators, money, tech and the truly unbelievable — each with a photo, a summary, the source, its likes and a live comment thread. It is where you catch up and weigh in, separate from events and videos.",
  },
  {
    q: "How do I choose my Spotlight categories?",
    a: "Right after you sign up, and once on your next visit if you have not chosen yet, the app asks you to pick 3 to 5 Spotlight categories. Tap them in the order you want them. Your picks appear first, left to right, in the Spotlight row on the social hub and at the top of the Spotlight screen. Every category stays available below your picks.",
  },
  {
    q: "How do I open a Spotlight category?",
    a: "On the social hub, tap any Spotlight card to open that category. Tap See All, or the Spotlight title, to open the whole Spotlight screen where every category is listed with its top story. Inside a category, swipe the ring of cards to move through the other stories.",
  },
  {
    q: "How do I comment on or save a story?",
    a: "Open a story to read it in full, then scroll to the comments to read what people are saying and add your own. Tap the heart to like it. Tap the bookmark at the top of the Spotlight screen to see the stories you saved.",
  },
];

const SPOTLIGHT_STEPS = [
  "Spotlight is the first row on the social hub. Each card is one category and shows that category's most popular story today.",
  "Tap a card to open its category, or tap See All to open the Spotlight screen with every category listed.",
  "Your chosen categories lead the row and the screen in the order you picked them; the rest follow underneath.",
  "Open a story to read it, like it with the heart, and join the conversation in its comments.",
  "Tap the bookmark at the top of the Spotlight screen to come back to stories you saved.",
];

const SAFETY = [
  "Attend events with people you know whenever possible.",
  "If you're meeting new people, tell a friend or family member where you're going and who you'll be with before you leave.",
  "Keep your phone charged and with you at all times so you can contact emergency services if needed.",
  "Meet in public, well-lit places, especially for first-time meetups.",
  "Children must not attend events without a parent or guardian.",
  "Trust your instincts — if something feels off, leave and find help.",
];

export default function Support() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-white pb-28">
      <div className="flex items-center gap-2 px-4 pt-6">
        <button onClick={() => navigate("/browse")} className="p-1">
          <ChevronLeft size={24} style={{ color: FB }} />
        </button>
        <span className="font-bold text-gray-900 text-lg">Support</span>
      </div>

      <div className="px-4 mt-5 space-y-6">
        <div>
          <h2 className="font-bold text-gray-900 text-base mb-3">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {FAQS.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold text-sm mb-1" style={{ color: FB }}>{f.q}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <h2 className="font-bold text-gray-900 text-base mb-3">How to use Spotlight</h2>
          <ol className="space-y-2">
            {SPOTLIGHT_STEPS.map((s, i) => (
              <li key={s} className="text-sm text-gray-600 flex gap-2">
                <span className="font-bold" style={{ color: FB }}>{i + 1}.</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <h2 className="font-bold text-gray-900 text-base mb-3">Event Safety</h2>
          <p className="text-sm text-gray-600 mb-3">
            Your safety is our number one concern. Please follow these guidelines when attending events:
          </p>
          <ul className="space-y-2">
            {SAFETY.map((s) => (
              <li key={s} className="text-sm text-gray-600 flex gap-2">
                <span style={{ color: FB }}>•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            Still need help? Visit our{" "}
            <button onClick={() => navigate("/contact")} className="font-semibold underline" style={{ color: FB }}>
              Contact Us
            </button>{" "}
            page.
          </p>
          <p className="text-sm text-gray-600 mt-3">
            Read our{" "}
            <button onClick={() => navigate("/privacy")} className="font-semibold underline" style={{ color: FB }}>
              Privacy Policy
            </button>
            .
          </p>
        </div>
      </div>
    </div>
  );
}