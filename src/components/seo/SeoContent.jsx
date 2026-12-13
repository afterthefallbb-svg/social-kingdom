import React from "react";
import { Link } from "react-router-dom";
import usePageSeo, { SITE_URL } from "@/lib/seo";

/* The words search engines read on the public browse page: what the app is,
   who it is for, and the questions people actually type. It is real content a
   visitor can use, not hidden keyword filler. */
const FAQ = [
  {
    q: "How do I find events near me?",
    a: "Open the event map and it centers on your city, showing current events near you as pins. Tap a pin to see the event, who is going and how far away it is. You can also search by name, city or category.",
  },
  {
    q: "What is a CliQ?",
    a: "A CliQ is a local group for people who do the same things — a running crew, a parents' group, a car club. Join one to see its events and chat with members near you.",
  },
  {
    q: "Can I host my own party or event?",
    a: "Yes. Tap create, choose a category, drop the address on the map and publish. Your gathering appears on the event map for people nearby, and you can invite friends or keep it private to a CliQ.",
  },
  {
    q: "Is Social Kingdom free to use?",
    a: "Yes. Finding events, joining CliQs, posting photos and videos and messaging people nearby are all free.",
  },
];

const TOPICS = [
  { label: "Event map", to: "/map" },
  { label: "Popular events", to: "/browse/events" },
  { label: "Local CliQs", to: "/clicks" },
  { label: "Groups", to: "/groups" },
  { label: "Watch videos", to: "/stream" },
  { label: "Buy & sell", to: "/buy-sell" },
];

export default function SeoContent() {
  usePageSeo({
    title: "Social Kingdom — Social App, Party Finder & Event Map",
    description:
      "Find current events near you on an interactive event map. Social Kingdom is a social app and party finder for local events, CliQs, groups, videos and people nearby.",
    keywords:
      "social app, party finder, event finder, event map, current events near me, local events, things to do near me, event planner, meet people nearby, community events",
    path: "/browse",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
      url: `${SITE_URL}/browse`,
    },
  });

  return (
    <section className="bg-white rounded-2xl shadow-sm p-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900 leading-tight">
          Find local events, parties and people near you
        </h1>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Social Kingdom is a social app, party finder and event map in one. See what is happening in your
          city right now, join a local CliQ, watch videos from people nearby, and host your own gathering in
          a few taps.
        </p>

        <h2 className="mt-5 text-base font-bold text-gray-900">An event map for current events near you</h2>
        <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
          The map is the home screen. It opens on your location and plots local events — sports, drinks,
          barbecues, kids' activities, parties, markets, artists and more — so you can see what is on tonight
          or this weekend without scrolling a feed.
        </p>

        <h2 className="mt-5 text-base font-bold text-gray-900">A party finder and event finder that stays local</h2>
        <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
          Search by name, city or category to find things to do near you, from a block party to a
          professional mixer. Every event shows the address, the time, the age bracket and who else is going.
        </p>

        <h2 className="mt-5 text-base font-bold text-gray-900">More than a social app</h2>
        <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
          Message people nearby, post photos and short videos, sell locally, and keep your own calendar of
          gatherings — all in one community app.
        </p>

        <nav aria-label="Explore Social Kingdom" className="mt-4 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="sk-lift-sm rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#1e3aa8]"
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <h2 className="mt-6 text-base font-bold text-gray-900">Questions people ask</h2>
        <div className="mt-2 space-y-3">
          {FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="text-sm font-bold text-gray-900">{f.q}</h3>
              <p className="mt-1 text-sm text-gray-600 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}