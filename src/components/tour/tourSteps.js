/* The onboarding walk. Each step points at something already on screen (marked
   with data-tour) or moves to the page it needs, so the tour stays short and
   never invents a screen. `guestSkip` steps need a signed-in account;
   `guestOnly` steps ask a visitor to join. */
export const TOUR_KEY = "sk:tour_v2";

export const TOUR_STEPS = [
  {
    id: "welcome",
    title: "Welcome to Social Kingdom",
    body: "A quick look around: find gatherings near you on the map, start your own, and meet people in your area. It takes about a minute, and you can skip at any point.",
    cta: "Start the tour",
  },
  {
    id: "map",
    route: "/",
    target: '[data-tour="categories"]',
    title: "Everything near you, on one map",
    body: "Every party, barbecue, game and get-together nearby shows up here as its own pin. Tap a category to narrow the map to what you feel like doing.",
  },
  {
    id: "drawer",
    route: "/",
    target: '[data-tour="event-drawer"]',
    onShow: "open-drawer",
    title: "The events drawer",
    body: "This is everything on screen right now, closest first. Move the map and the drawer tucks away so you can see more of it — tap VIEW EVENTS to bring the cards back.",
  },
  {
    id: "list",
    route: "/",
    target: '[data-tour="event-list"]',
    title: "Open a gathering",
    body: "Tap any card to open it: who's going, the photos, the posts and directions. That is where you decide whether you want to be there.",
  },
  {
    id: "create",
    route: "/",
    target: '[data-tour="create-button"]',
    title: "Start your own",
    body: "Tap the plus any time to host a party or get-together. Drop the address on the map, pick a category, say who it is for, and invite your friends.",
  },
  {
    id: "hub",
    route: "/browse",
    target: '[data-tour="profile-link"]',
    title: "This is you",
    body: "Your photo is always at the top left. Tap it for your profile, your photos and the people you have met.",
  },
  {
    id: "profile",
    route: "/profile",
    target: '[data-tour="profile-header"]',
    guestSkip: true,
    title: "Your profile",
    body: "Add a photo and a short bio, then your gatherings show here — the ones coming up and the ones you have already been to, so people can see what you are into.",
  },
  {
    id: "feed",
    route: "/browse",
    target: '[data-tour="icon-feed"]',
    title: "The feed",
    body: "Posts from people and events around you. Share a photo, say what you are up to, and see who is out tonight.",
  },
  {
    id: "messages",
    route: "/browse",
    target: '[data-tour="icon-messages"]',
    title: "Messages",
    body: "Talk to anyone you meet. Ask about a gathering, or ask for an invite to one they are going to.",
  },
  {
    id: "notifications",
    route: "/browse",
    target: '[data-tour="icon-notifications"]',
    title: "Notifications",
    body: "Friend requests, relationship requests, event invites and CliQ invites all land here, each with an Accept button.",
  },
  {
    id: "groups",
    route: "/browse",
    target: '[data-tour="icon-groups"]',
    title: "Groups",
    body: "Communities for the things you care about — running clubs, parents, car meets. Join one and its gatherings show on your map.",
  },
  {
    id: "buysell",
    route: "/browse",
    target: '[data-tour="icon-buy-sell"]',
    title: "Buy / Sell",
    body: "A local marketplace. Sell what you no longer need and buy from people in your own area instead of shipping it across the country.",
  },
  {
    id: "planner",
    route: "/browse",
    target: '[data-tour="icon-planner"]',
    title: "Planner",
    body: "A calendar for your own week: events you are going to, plus notes so nothing gets double booked.",
  },
  {
    id: "signup",
    guestOnly: true,
    title: "Ready to join?",
    body: "Make a profile with Google, Apple, Facebook or email — it takes a few seconds, and the app is free.",
    cta: "Create my profile",
    action: "signup",
  },
  {
    id: "done",
    memberOnly: true,
    title: "That's the grand tour",
    body: "Tap the question mark at the top of any page whenever you want to go through this again.",
    cta: "Start exploring",
  },
];