/* The walk. It opens on the map, taps a real pin so a gathering actually opens,
   then goes to the hub and through the four places a member uses most — profile,
   Buy/Sell, Stream and Messages — with a skip button always on screen. A visitor
   who replays it from the "?" tile gets the map, an example gathering and the
   sign-up screen instead. Each step points at something already on screen
   (marked with data-tour) or moves to the page it needs. */

export const TOUR_KEY = "sk:tour_v6";

export const TOUR_STEPS = [
  {
    id: "welcome",
    title: "Here's how Social Kingdom works",
    body: "I'll show you the map and open a real gathering, then take you through the social hub, your profile, Buy/Sell, Stream and Messages. Tap Next, or skip whenever you like.",
    cta: "Show me",
  },
  {
    id: "map",
    route: "/map",
    target: '[data-tour="categories"]',
    title: "Every pin is a real gathering",
    body: "Parties, concerts, sports, markets and meet-ups happening around you. The tray on the left lists what's closest first, and these categories keep only the kind you care about.",
    onShow: "open-drawer",
  },
  {
    id: "pin",
    target: '[data-tour="pin"]',
    title: "Tap a pin to open it",
    body: "Watch — I'm tapping this one for you. Every pin opens its gathering: the photos, who's hosting, the details and the RSVP.",
    onShow: "click-pin",
  },
  {
    id: "event",
    target: '[data-tour="event-hero"]',
    title: "The gathering window",
    body: "Photos, the host, who's going and the full description. RSVP from here, then save it or invite whoever you're going with.",
  },
  {
    id: "hub",
    route: "/hub",
    target: '[data-tour="hub-feed"]',
    title: "The social hub",
    body: "Your home screen: what your friends and your CliQs are up to, plus every category to browse. This is where you land each time you open the app.",
  },
  {
    id: "profile",
    memberOnly: true,
    route: "/profile",
    target: '[data-tour="profile-header"]',
    title: "Your personal profile",
    body: "Your photo, your city and a few lines about you. Tap the photo to add one — people say yes to requests from someone they can actually see. Everything you're going to, and everywhere you've been, sits right under it.",
  },
  {
    id: "buysell",
    memberOnly: true,
    route: "/buy-sell",
    target: '[data-tour="buysell-top"]',
    title: "Buy / Sell",
    body: "The local marketplace. Sell what you don't need, buy from someone a few minutes away, and keep the money in your own neighborhood.",
  },
  {
    id: "stream",
    memberOnly: true,
    route: "/stream",
    target: '[data-tour="stream-top"]',
    title: "Streaming",
    body: "Short videos by category — comedy, pets, food, life hacks. Tap the camera up here to record and post your own.",
  },
  {
    id: "messages",
    memberOnly: true,
    route: "/messages",
    target: '[data-tour="messages-top"]',
    title: "Messaging",
    body: "Your inbox and your sent folder, with a search that finds anyone by name even if you misspell it. The number on the orb is what's still unread.",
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
    body: "Tap the question mark tile in the shortcut row whenever you want to see it again.",
    cta: "Back to my feed",
    onNext: "go-home",
  },
];