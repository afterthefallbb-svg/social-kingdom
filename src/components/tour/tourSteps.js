/* The onboarding walk. Each step points at something already on screen (marked
   with data-tour) or moves to the page it needs, so the tour stays short and
   never invents a screen. `guestSkip` steps need a signed-in account;
   `guestOnly` steps ask a visitor to join. */

export const TOUR_KEY = "sk:tour_v3";

/* The barbecue the walk actually opens: a real seeded gathering in Los Angeles,
   so the tour shows a page with a description, people going, photos and posts
   instead of an empty example. */
export const TOUR_SHOWCASE = {
  id: "6af289ac2993d77e33eef3ab",
  latitude: 34.04323,
  longitude: -118.23884,
  title: "Los Angeles Backyard BBQ & Yard Games",
};

/* A seeded member whose profile is already full: events coming up, events
   already attended and photos in their albums. The tour opens their page so it
   never lands on an empty profile. */
export const TOUR_SHOWCASE_PROFILE = {
  id: "6af2892be91a25462692c50b",
  name: "Caleb Foster",
};

export const TOUR_STEPS = [
  {
    id: "welcome",
    title: "Let me show you, not tell you",
    body: "I'll start you on the social hub — the app's home — show you what's in it, open a real member's profile, then take you to the event map. Tap Next each time.",
    cta: "Start",
  },
  {
    id: "hub-home",
    route: "/",
    target: '[data-tour="hub-feed"]',
    title: "This is home",
    body: "Social Kingdom opens here on the social hub: events near you, videos, CliQs and people, all on one page. The map is one tap away in the bar at the bottom.",
  },
  {
    id: "hub-swipe",
    target: '[data-tour="hub-apps"]',
    onShow: "swipe-apps",
    title: "This row slides",
    body: "Every part of the app lives in this row, and it moves — swipe it from right to left and more tiles come into view. It runs on the map too.",
  },
  {
    id: "hub-feed",
    target: '[data-tour="icon-feed"]',
    title: "The feed",
    body: "Post a photo or a thought and it goes out to your friends and the community. This is what keeps people talking between gatherings.",
  },
  {
    id: "hub-messages",
    target: '[data-tour="orb-messages"]',
    title: "Messages",
    body: "Messages has its own button in the bar at the bottom, next to the map — the number on it is what is still unread. Inside, the search finds anyone by name even if you misspell it.",
  },
  {
    id: "hub-events-row",
    target: '[data-tour="hub-events"]',
    title: "Events near you",
    body: "Each row is a category, and this first one is what's happening around you. Tap a card to open it, or swipe the row to see the rest.",
  },
  {
    id: "hub-stream-row",
    target: '[data-tour="hub-stream"]',
    title: "Stream",
    body: "Short videos, sorted by what they're about — comedy, pets, food, life hacks. Swipe this row too; there's more past the edge.",
  },
  {
    id: "showcase-profile",
    route: `/profile/${TOUR_SHOWCASE_PROFILE.id}`,
    target: '[data-tour="profile-header"]',
    title: "A member's profile",
    body: "Here's what a profile looks like once someone is using the app: their photo, where they are, and a few lines about them.",
  },
  {
    id: "showcase-events",
    target: '[data-tour="profile-events"]',
    title: "Going, and been",
    body: "Events they're going to, then the ones they've already been to. A filled-in profile like this is why people say yes to a request.",
  },
  {
    id: "showcase-photos",
    target: '[data-tour="profile-photos"]',
    title: "Their photos",
    body: "Everyone gets their own albums, so you can see who you're actually meeting before you meet them.",
  },
  {
    id: "map",
    route: "/map",
    target: '[data-tour="categories"]',
    title: "Now the map",
    body: "Every pin is a real gathering near you. Tap a category here to keep only those pins, or type a city into the search bar — it still finds it if you misspell it.",
  },
  {
    id: "pin",
    route: "/map",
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
    route: "/map",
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
    id: "profile-photos",
    route: "/profile",
    target: ['[data-tour="avatar-upload"]', '[data-tour="upload-photo"]', '[data-tour="profile-header"]'],
    guestSkip: true,
    title: "Photos and your background",
    body: "Tap your photo to upload a new one, and the background behind your profile is yours to change whenever you like. This is the page people look at before they say yes to you.",
  },
  {
    id: "messages",
    route: "/messages",
    target: '[data-tour="messages-top"]',
    guestSkip: true,
    title: "Messages",
    body: "Your inbox and your sent folder live up here, with a search that finds anyone on the app by name even if you misspell it. Friends who are online sit in a row you can scroll through, so starting a conversation is one tap.",
  },
  {
    id: "feed",
    route: "/feed",
    target: '[data-tour="feed-top"]',
    guestSkip: true,
    title: "The feed",
    body: "Post a photo or a thought and it goes out to your friends and the community. Like, comment, reply — this is what keeps everyone talking between gatherings.",
  },
  {
    id: "buysell",
    route: "/buy-sell",
    target: '[data-tour="buysell-top"]',
    title: "Buy / Sell",
    body: "The local marketplace. Sell what you don't need, buy from someone a few minutes away, and keep the money in your own neighborhood.",
  },
  {
    id: "stream",
    route: "/stream",
    target: '[data-tour="stream-top"]',
    title: "Stream Videos",
    body: "Every category has its own row — life hacks, comedy, pets, food and the rest — filled with what people are actually watching right now. Tap the camera up here to record and edit your own, with music, filters and text.",
  },
  {
    id: "groups",
    route: "/groups",
    target: '[data-tour="groups-top"]',
    title: "Virtual groups",
    body: "Join or start a group for anything: a hobby, a team, your neighborhood. Each one has its own feed, so you can talk with those people any time, not only when something is happening.",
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
    body: "Tap the question mark tile at the top of the hub whenever you want to go through this again.",
    cta: "Back to the hub",
    onNext: "go-home",
  },
];