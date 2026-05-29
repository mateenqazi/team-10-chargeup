export type Listing = {
  id: string;
  provider: string;
  location: string;
  capacityKwh: number;
  pricePerKwh: number;
  available: string;
  vehicles: number;
  rating: number;
  greenScore: number;
  description: string;
};

export const topListings: Listing[] = [
  {
    id: "berlin-fleet-01",
    provider: "Stadtwerke Berlin Fleet",
    location: "Berlin, Mitte",
    capacityKwh: 1240,
    pricePerKwh: 0.34,
    available: "Today · 18:00 – 22:00",
    vehicles: 31,
    rating: 4.9,
    greenScore: 96,
    description:
      "Municipal EV taxi fleet idle during evening peak. Bi-directional CCS chargers, sub-second response, guaranteed dispatch.",
  },
  {
    id: "munich-logistics",
    provider: "Bayern Logistics Group",
    location: "Munich, Riem",
    capacityKwh: 2880,
    pricePerKwh: 0.29,
    available: "Tonight · 20:00 – 06:00",
    vehicles: 48,
    rating: 4.8,
    greenScore: 92,
    description:
      "Last-mile delivery vans parked at depot overnight. Stable load, large capacity, ideal for frequency regulation contracts.",
  },
  {
    id: "hamburg-rental",
    provider: "Nordlicht Rentals",
    location: "Hamburg, HafenCity",
    capacityKwh: 860,
    pricePerKwh: 0.41,
    available: "Tomorrow · 12:00 – 16:00",
    vehicles: 22,
    rating: 4.7,
    greenScore: 89,
    description:
      "Premium EV rental fleet between bookings. Solar-noon surplus arbitrage opportunity with rooftop PV co-located on site.",
  },
  {
    id: "frankfurt-corp",
    provider: "Mainline Corporate Fleet",
    location: "Frankfurt, Westend",
    capacityKwh: 1560,
    pricePerKwh: 0.31,
    available: "Weekdays · 09:00 – 17:00",
    vehicles: 39,
    rating: 4.9,
    greenScore: 94,
    description:
      "Corporate car park with predictable occupancy. Perfect for daytime balancing services tied to PV generation profile.",
  },
  {
    id: "cologne-bus",
    provider: "Rhein E-Bus Cooperative",
    location: "Cologne, Deutz",
    capacityKwh: 4200,
    pricePerKwh: 0.27,
    available: "Nightly · 23:00 – 05:00",
    vehicles: 14,
    rating: 5.0,
    greenScore: 98,
    description:
      "Electric bus depot with massive aggregated capacity. Long-duration discharge with utility-grade telemetry and SLA.",
  },
];

// Backward-compat alias (landing page uses this name)
export const listings = topListings;

// Extended premium pool (members-only)
const premiumSeed: Listing[] = [
  {
    id: "stuttgart-auto",
    provider: "Schwaben AutoWerks Fleet",
    location: "Stuttgart, Vaihingen",
    capacityKwh: 1980,
    pricePerKwh: 0.36,
    available: "Weeknights · 19:00 – 07:00",
    vehicles: 44,
    rating: 4.9,
    greenScore: 95,
    description:
      "OEM test fleet idle overnight at R&D campus. High-spec bi-directional inverters, dispatch-ready in 800 ms.",
  },
  {
    id: "leipzig-rideshare",
    provider: "Sachsen Rideshare Coop",
    location: "Leipzig, Plagwitz",
    capacityKwh: 1120,
    pricePerKwh: 0.38,
    available: "Off-peak · 02:00 – 06:00",
    vehicles: 28,
    rating: 4.8,
    greenScore: 91,
    description:
      "Driver-owned cooperative parking deep nights. Reliable low-demand window, ideal for wind surplus arbitrage.",
  },
  {
    id: "dusseldorf-pharma",
    provider: "Rhein-Pharma Mobility",
    location: "Düsseldorf, Hafen",
    capacityKwh: 1640,
    pricePerKwh: 0.33,
    available: "Weekends · 24h",
    vehicles: 36,
    rating: 4.9,
    greenScore: 93,
    description:
      "Pharma sales fleet fully idle weekends. Predictable 48-hour windows, perfect for capacity market contracts.",
  },
  {
    id: "bremen-port",
    provider: "Bremen Port Authority EVs",
    location: "Bremen, Überseestadt",
    capacityKwh: 3340,
    pricePerKwh: 0.28,
    available: "Shift gaps · 14:00 – 22:00",
    vehicles: 52,
    rating: 4.7,
    greenScore: 90,
    description:
      "Port operations EVs parked between shift changes. Co-located with offshore wind feed-in for grid balancing.",
  },
  {
    id: "dresden-tech",
    provider: "Elbtal Tech Campus",
    location: "Dresden, Neustadt",
    capacityKwh: 940,
    pricePerKwh: 0.42,
    available: "Daily · 10:00 – 16:00",
    vehicles: 24,
    rating: 4.9,
    greenScore: 97,
    description:
      "Employee EVs at semiconductor campus. Premium daytime solar-arbitrage slot with on-site PV co-generation.",
  },
];

// Generate the rest synthetically to reach 50 total listings.
const cities = [
  "Nuremberg", "Hannover", "Essen", "Augsburg", "Wiesbaden", "Mannheim",
  "Karlsruhe", "Münster", "Bonn", "Mainz", "Kiel", "Lübeck", "Freiburg",
  "Heidelberg", "Erfurt", "Rostock", "Saarbrücken", "Potsdam", "Ulm",
  "Würzburg", "Regensburg", "Aachen", "Braunschweig", "Magdeburg",
  "Osnabrück", "Bielefeld", "Wolfsburg", "Ingolstadt", "Darmstadt",
  "Heilbronn", "Pforzheim", "Trier", "Koblenz", "Göttingen", "Jena",
  "Chemnitz", "Halle", "Cottbus", "Konstanz", "Tübingen",
];
const providerSuffix = [
  "Fleet Coop", "Logistics GmbH", "Mobility Group", "AutoWerks", "Rideshare",
  "Bus Cooperative", "Port EV", "Tech Campus", "Pharma Mobility",
  "Corporate Fleet", "Rentals", "Municipal Fleet",
];
const availableSlots = [
  "Today · 18:00 – 22:00",
  "Tonight · 20:00 – 06:00",
  "Tomorrow · 12:00 – 16:00",
  "Weekdays · 09:00 – 17:00",
  "Nightly · 23:00 – 05:00",
  "Weekends · 24h",
  "Off-peak · 02:00 – 06:00",
  "Shift gaps · 14:00 – 22:00",
];
const descriptions = [
  "Bi-directional CCS chargers with sub-second dispatch response.",
  "Predictable parking window with utility-grade telemetry and SLA.",
  "Co-located with on-site PV — ideal for solar-noon arbitrage.",
  "Aggregated fleet capacity suited for frequency regulation contracts.",
  "Long-duration discharge window for capacity market participation.",
  "Driver-owned cooperative with stable, low-demand discharge slots.",
  "Premium spec inverters and 99.9% uptime guarantee.",
  "Co-located with offshore wind feed-in for balancing services.",
];

// Deterministic pseudo-random so SSR + client match.
const rand = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const generated: Listing[] = Array.from({ length: 40 }, (_, i) => {
  const seed = i + 1;
  const city = cities[i % cities.length];
  const suffix = providerSuffix[Math.floor(rand(seed) * providerSuffix.length)];
  const capacity = 400 + Math.floor(rand(seed * 2) * 4200);
  const price = 0.22 + rand(seed * 3) * 0.24;
  const vehicles = 8 + Math.floor(rand(seed * 4) * 55);
  const rating = 4.5 + rand(seed * 5) * 0.5;
  const green = 80 + Math.floor(rand(seed * 6) * 20);
  return {
    id: `${city.toLowerCase().replace(/[^a-z]/g, "")}-${seed}`,
    provider: `${city} ${suffix}`,
    location: city,
    capacityKwh: capacity,
    pricePerKwh: Math.round(price * 100) / 100,
    available: availableSlots[i % availableSlots.length],
    vehicles,
    rating: Math.round(rating * 10) / 10,
    greenScore: green,
    description: descriptions[i % descriptions.length],
  };
});

export const premiumListings: Listing[] = [...premiumSeed, ...generated];

export const allListings: Listing[] = [...topListings, ...premiumListings];

export const getListing = (id: string) => topListings.find((l) => l.id === id);
export const getAnyListing = (id: string) =>
  allListings.find((l) => l.id === id);