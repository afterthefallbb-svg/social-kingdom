/* Each screen is downloaded the first time it is opened, which is what makes
   the first tap on a new tab feel slow. Once the app is up and the phone is
   idle, the main tabs are quietly fetched in the background, one at a time, so
   switching to them later is instant. */
const MAIN_TABS = [
  () => import("@/pages/Home"),
  () => import("@/pages/CreateEvent"),
  () => import("@/pages/Messages"),
  () => import("@/pages/Profile"),
  () => import("@/pages/Stream"),
  () => import("@/pages/Spotlight"),
  () => import("@/pages/Clicks"),
  () => import("@/pages/CategoryBrowse"),
];

let started = false;

export default function prefetchRoutes() {
  if (started) return;
  started = true;
  const idle = window.requestIdleCallback || ((fn) => window.setTimeout(fn, 1200));
  const next = () => {
    const load = MAIN_TABS.shift();
    if (!load) return;
    load()
      .catch(() => {})
      .finally(() => idle(next, { timeout: 4000 }));
  };
  idle(next, { timeout: 4000 });
}