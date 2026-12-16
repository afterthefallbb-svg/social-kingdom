/* Level Up is its own published app, a separate project: the Level Up toggle in
   Social Kingdom opens it. Its address lives here in one place, and until it is
   filled in the toggle keeps opening the in-app Level Up hub instead. */
export const LEVEL_UP_APP_URL = "https://ancient-level-up-nexus.base44.app";

export const hasLevelUpApp = () => Boolean(LEVEL_UP_APP_URL);

/* Another app, so the whole page hands over to it rather than routing in place. */
export function openLevelUpApp() {
  if (!hasLevelUpApp()) return false;
  window.location.href = LEVEL_UP_APP_URL;
  return true;
}