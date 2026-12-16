export const events = [
  "Weddings",
  "Funerals",
  "Church programmes",
  "School trips",
  "Corporate events",
  "Concerts",
];

export const vehicles = [
  "Saloon car",
  "SUV",
  "Passenger van",
  "Bus",
  "Coach",
] as const;
export const roles = ["Vehicle owner", "Driver", "Owner and driver"] as const;

export const journeys = [
  {
    title: "Wedding guests",
    group: "24 guests",
    vehicle: "2 passenger vans",
    stops: ["East Legon", "Cantonments", "Osu"],
    places: ["Hotel pickup", "Ceremony", "Reception"],
  },
  {
    title: "Church outing",
    group: "30 members",
    vehicle: "1 bus",
    stops: ["Tema", "Labadi", "Tema"],
    places: ["Church pickup", "Beach picnic", "Return"],
  },
  {
    title: "Company retreat",
    group: "8 colleagues",
    vehicle: "1 passenger van",
    stops: ["Airport City", "Ada", "Airport City"],
    places: ["Office pickup", "Retreat venue", "Return"],
  },
];

export const questions = [
  [
    "Can I book a trip now?",
    "We’re preparing to launch in Greater Accra. Join the waitlist to hear when bookings open. There’s no charge to sign up.",
  ],
  [
    "What kinds of trips will you cover?",
    "We’re starting with planned group travel for events, from weddings and funerals to school trips, graduations, concerts and church programmes. We’ll also arrange guest pickups and transport for company events.",
  ],
  [
    "What vehicles will be available?",
    "We plan to work with local drivers and owners of saloon cars, SUVs, passenger vans, buses and coaches. We’ll suggest a vehicle or combination based on your group size and route.",
  ],
  [
    "How much will a trip cost?",
    "Your quote will depend on the route, the time you need the vehicle and how many people are travelling. We’ll send you the price in writing before you pay a deposit.",
  ],
  [
    "Can I join as a driver without my own vehicle?",
    "Yes. Choose Driver on the partner form and leave the vehicle field blank. Our team will get in touch about the next steps.",
  ],
] as const;
