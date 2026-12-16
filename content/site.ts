export const events = [
  ["weddings", "Weddings"],
  ["corporate", "Corporate events"],
  ["church", "Church programmes"],
  ["school", "School trips"],
  ["funerals", "Funerals"],
  ["graduations", "Graduations"],
  ["concerts", "Concerts & festivals"],
  ["pickups", "Guest pickups"],
] as const;

export const vehicles = [
  "Saloon car",
  "SUV",
  "Passenger van",
  "Bus",
  "Coach",
] as const;
export const roles = ["Vehicle owner", "Driver", "Owner and driver"] as const;
export const steps = [
  [
    "Plan your trip",
    "Share your date, pickup points, destination and group size.",
  ],
  [
    "Get a quote",
    "We’ll check availability and send a written price for your journey.",
  ],
  [
    "Confirm your booking",
    "Accept the quote and pay your deposit to reserve the vehicle.",
  ],
  [
    "Travel together",
    "Meet your driver at the pickup point. Our team will be on hand throughout the day.",
  ],
];
