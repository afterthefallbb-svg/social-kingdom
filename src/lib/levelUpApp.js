/* Keep the linked app outside the editor's iframe: it sends X-Frame-Options: DENY.
   On the published website and native app, continue in the same window. */
export const LEVEL_UP_APP_URL = "https://ancient-level-up-nexus.base44.app";
export const hasLevelUpApp = () => Boolean(LEVEL_UP_APP_URL);

export function levelUpLinkProps(path = "/") {
  return {
    href: new URL(path, LEVEL_UP_APP_URL).href,
    target: window.self !== window.top ? "_blank" : "_self",
    rel: "noopener noreferrer",
    "data-level-up-link": "true",
  };
}