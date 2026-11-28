/* The onboarding walk. Each step points at something already on screen (marked
   with data-tour) or moves to the page it needs, so the tour stays short and
   never invents a screen. `guestSkip` steps need a signed-in account;
   `guestOnly` steps ask a visitor to join. */

export const TOUR_KEY = "sk:tour_v2";

/* The barbecue the walk actually opens: a real seeded gathering in Los Angeles,
   so the tour shows a page with a description, people going, photos and posts
   instead of an empty example. */
export const TOUR_SHOWCASE = {
  id: "6af289ac2993d77e33eef3ab",
  latitude: 34.04323,
  longitude: -118.23884,
  title: "Los Angeles Backyard BBQ & Yard Games",
};

export const TOUR_STEPS = [
  {
    id: "welcome",
    title: "Let me show you, not tell you",
    body: "I'll walk you through the real app: open a barbecue in Los Angeles, look at who's going, then set up one of your own and invite your friends. Tap Next each time.",
    cta: "Start",
  },
  {
    id: "map",
    route: "/",
    target: '[data-tour="categories"]',
    title: "Start on the map",
    body: "Every pin is a real gathering near you. Tap a category here to keep only those pins, or type a city into the search bar — it still finds it if you misspell it.",
  },
  {
    id: "pin",
    route: "/",
    onShow: "focus-event",
    target: `[data-tour="pin-${TOUR_SHOWCASE.id}"]`,
    title: "This is a barbecue in Los Angeles",
    body: "The map has just moved to it, so you can see exactly where it is. Tap it to open the gathering.",
    cta: "Open it",
    onNext: "open-event",
    guestSkip: true,
  },
  {
    id: "event-hero",
    target: '[data-tour="event-hero"]',
    title: "The gathering window",
    body: "The photo at the top, the host just below it, then the date and the address. Everything you'd want before you decide to go.",
    guestSkip: true,
  },
  {
    id: "event-description",
    target: '[data-tour="event-description"]',
    title: "What it actually is",
    body: "The host writes what to expect here: what's provided, what to bring, who it's for. Read this before you ask for a spot.",
    guestSkip: true,
  },
  {
    id: "event-attending",
    target: '[data-tour="event-attending"]',
    title: "Who's going",
    body: "Real people who already have a spot, and anyone still waiting on the host to approve them. Tap a face to see their profile.",
    guestSkip: true,
  },
  {
    id: "event-rsvp",
    target: ['[data-tour="event-rsvp"]', '[data-tour="event-invite"]', '[data-tour="event-attending"]'],
    title: "Ask for a spot",
    body: "This is how you get in. If the host turned on auto-approve you're in instantly, otherwise they get a notification and approve you.",
    guestSkip: true,
  },
  {
    id: "event-photos",
    target: '[data-tour="event-photos"]',
    title: "Photos from the party",
    body: "Anyone who goes can add theirs, so the next person can see what the last one was really like.",
    guestSkip: true,
  },
  {
    id: "event-posts",
    target: '[data-tour="event-posts"]',
    title: "The event's own feed",
    body: "Updates from the host and from people going. This is where 'who's bringing what' gets sorted out.",
    guestSkip: true,
  },
  {
    id: "create-plus",
    route: "/",
    target: '[data-tour="create-button"]',
    title: "Now host your own",
    body: "This plus is how you start a gathering. Let's open the form together.",
    cta: "Show me the form",
  },
  {
    id: "create-title",
    route: "/create",
    target: '[data-tour="create-title"]',
    title: "Give it a name",
    body: "A clear title — 'Saturday Backyard BBQ' tells people far more than 'Party'. The box under it is where you say what's happening and what to bring.",
    guestSkip: true,
  },
  {
    id: "create-category",
    target: '[data-tour="create-category"]',
    title: "Pick the category",
    body: "This becomes the icon people see on the map, and it's how they filter to find you.",
    guestSkip: true,
  },
  {
    id: "create-location",
    target: '[data-tour="create-location"]',
    title: "Drop the pin",
    body: "Tap the map where the party actually is. That exact spot is what people get directions to.",
    guestSkip: true,
  },
  {
    id: "create-invite",
    target: '[data-tour="create-invite"]',
    title: "Invite your friends",
    body: "Pick people here and they get an invite the moment you post. The more friends on the app, the bigger the parties you can throw — that's the whole point of it.",
    guestSkip: true,
  },
  {
    id: "create-submit",
    target: '[data-tour="create-submit"]',
    title: "Put it on the map",
    body: "Post it and it's live for everyone nearby. You can edit or delete it later from the event page.",
    guestSkip: true,
  },
  {
    id: "grow",
    route: "/browse",
    target: '[data-tour="icon-friends"]',
    title: "Grow your circle",
    body: "This is Friends: find people nearby, add them, and invite them to what you're hosting. Every person you bring in makes the next gathering bigger.",
  },
  {
    id: "profile",
    route: "/profile",
    target: '[data-tour="profile-header"]',
    guestSkip: true,
    title: "Your profile",
    body: "A photo and a couple of lines about you go a long way — people approve requests from someone they can actually see.",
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
    body: "Tap the question mark tile at the top of the map or the hub whenever you want to go through this again.",
    cta: "Back to the map",
    onNext: "go-home",
  },
];