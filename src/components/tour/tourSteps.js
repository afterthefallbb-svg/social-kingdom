/* The first-visit walk. Short on purpose: the event map, one real pin opened
   into its event page, home with every category in one row, then the sign-up
   screen. Each step points at something already on screen (marked with
   data-tour) or moves to the page it needs, so it never invents a screen.
   `guestOnly` steps are for visitors; `memberOnly` steps for people already in. */

export const TOUR_KEY = "sk:tour_v4";

export const TOUR_STEPS = [
  {
    id: "welcome",
    title: "Thirty seconds and you'll know the app",
    body: "I'll take you to the map, open a real gathering, show you home and its categories, then point you at the sign-up. Tap Next each time.",
    cta: "Start",
  },
  {
    id: "map",
    route: "/map",
    target: '[data-tour="categories"]',
    title: "Every pin is a real gathering",
    body: "This is the map: parties, concerts, sports, markets and meet-ups happening around you. Tap a category to keep only those pins, or type a city into the search bar.",
  },
  {
    id: "pin",
    route: "/map",
    onShow: "focus-event",
    target: '[data-tour^="pin-"]',
    title: "Tap a pin and it opens",
    body: "Here's one right here. Watch — tapping it opens the gathering.",
    cta: "Open it",
    onNext: "open-event",
  },
  {
    id: "event-hero",
    target: '[data-tour="event-hero"]',
    title: "The whole gathering at a glance",
    body: "The photo, the host, the date and the address — everything you want before you decide to go.",
  },
  {
    id: "event-description",
    target: ['[data-tour="event-description"]', '[data-tour="event-hero"]'],
    title: "What actually happens",
    body: "The host writes what to expect and what to bring. Then you ask for a spot and you're in.",
  },
  {
    id: "home",
    route: "/",
    onShow: "swipe-apps",
    target: '[data-tour="hub-apps"]',
    title: "Home, with every category in one row",
    body: "This is home. Feed, Notifications, Groups, Friends, Buy/Sell, Music, Games, Announcements, Projects and your Planner all live in this row — swipe it to see the rest.",
  },
  {
    id: "signup",
    guestOnly: true,
    route: "/register",
    target: '[data-tour="social-signup"]',
    title: "Join in one tap",
    body: "Google, Apple or Facebook — whichever you already have — or your email. It's free, and you're in.",
    cta: "That's me — let's go",
    action: "signup",
  },
  {
    id: "done",
    memberOnly: true,
    title: "That's the walkthrough",
    body: "Tap the question mark tile in that row whenever you want to see it again.",
    cta: "Back to the feed",
    onNext: "go-home",
  },
];