import { useEffect } from "react";

/* The public address of the app. Every canonical and share link points here so
   search engines index one version of each page. */
export const SITE_URL = "https://socialkingdom.app";

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/* Per-page title, description and structured data. Titles saved in the
   dashboard (SEO & GEO → Meta tags) still win for crawlers; this keeps the
   live page, its tab and its share preview on the same search keywords. */
export default function usePageSeo({ title, description, keywords, path = "/", jsonLd }) {
  const schema = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    if (title) document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "keywords", keywords);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", SITE_URL + path);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = SITE_URL + path;

    let script;
    if (schema) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.pageSeo = "true";
      script.textContent = schema;
      document.head.appendChild(script);
    }

    return () => {
      if (script) script.remove();
    };
  }, [title, description, keywords, path, schema]);
}