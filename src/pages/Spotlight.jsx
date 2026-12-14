import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CategoryPageHeader from "@/components/category/CategoryPageHeader";
import SpotlightCategoryBlock from "@/components/spotlight/SpotlightCategoryBlock";
import { SPOTLIGHT_CATEGORIES } from "@/lib/spotlight";
import { readFavoriteSpotlight, orderByFavorites, FAV_CHANGED } from "@/lib/preferences";
import usePageSeo from "@/lib/seo";
import "@/components/spotlight/spotlight.css";

/* The Spotlight library: every category in popularity order, each showing its
   top story with a ring of cards to move through the rest of that category. */
export default function Spotlight() {
  usePageSeo({
    title: "Spotlight — Unfiltered News & Comments | Social Kingdom",
    description:
      "Breaking news, sports rivalries, celebrities, scandals, politics, music, creators, money, tech and the truly unbelievable — unfiltered stories people are talking about on Social Kingdom.",
    keywords:
      "breaking news, celebrity news, scandals, politics, sports rivalries, pop music news, tech and ai news, trending stories, unfiltered news",
    path: "/spotlight",
  });
  const { search } = useLocation();
  const [storiesByCategory, setStoriesByCategory] = useState({});
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState(() => readFavoriteSpotlight());

  useEffect(() => {
    const refresh = () => setFavorites(readFavoriteSpotlight());
    window.addEventListener(FAV_CHANGED, refresh);
    return () => window.removeEventListener(FAV_CHANGED, refresh);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const pages = await Promise.all(
        SPOTLIGHT_CATEGORIES.map(async (c) => {
          const res = await base44.entities.SpotlightStory
            .filter({ category: c.id }, { sort: "-score", limit: 24 })
            .catch(() => ({ items: [] }));
          return [c.id, res.items || []];
        })
      );
      if (!active) return;
      setStoriesByCategory(Object.fromEntries(pages));
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  // A card on the hub opens the category it stands for.
  useEffect(() => {
    const wanted = new URLSearchParams(search).get("category");
    if (!wanted) return;
    document.getElementById(`spotlight-${wanted}`)?.scrollIntoView({ block: "start" });
  }, [search, loading]);

  const categories = orderByFavorites(SPOTLIGHT_CATEGORIES, favorites, "id");

  return (
    <div className="min-h-screen bg-white pb-28">
      <CategoryPageHeader title="Spotlight" subtitle="Unfiltered: News & Comments" backTo="/">
        <Link to="/spotlight/saved" className="spotlight-saved-link" aria-label="Saved stories">
          <Bookmark size={18} />
        </Link>
      </CategoryPageHeader>
      <div className="spotlight-library">
        {categories.map((category) => (
          <SpotlightCategoryBlock
            key={category.id}
            category={category}
            stories={storiesByCategory[category.id] || []}
          />
        ))}
        {loading && (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}