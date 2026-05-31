import type { Logo } from "@/lib/types";

/** A real airport with its city and full name (matches the on-card style). */
export type Airport = { city: string; airport: string; code: string };

export const AIRPORTS: Record<string, Airport> = {
  LAX: { city: "Los Angeles", airport: "Los Angeles International Airport", code: "LAX" },
  JFK: { city: "New York", airport: "John F. Kennedy International Airport", code: "JFK" },
  LGA: { city: "New York", airport: "LaGuardia Airport", code: "LGA" },
  MIA: { city: "Miami", airport: "Miami International Airport", code: "MIA" },
  CUN: { city: "Cancún", airport: "Cancún International Airport", code: "CUN" },
  AUS: { city: "Austin", airport: "Austin-Bergstrom International Airport", code: "AUS" },
  ORD: { city: "Chicago", airport: "O'Hare International Airport", code: "ORD" },
  SFO: { city: "San Francisco", airport: "San Francisco International Airport", code: "SFO" },
  HND: { city: "Tokyo", airport: "Haneda Airport", code: "HND" },
  NRT: { city: "Tokyo", airport: "Narita International Airport", code: "NRT" },
  LHR: { city: "London", airport: "Heathrow Airport", code: "LHR" },
  DXB: { city: "Dubai", airport: "Dubai International Airport", code: "DXB" },
  BOS: { city: "Boston", airport: "Logan International Airport", code: "BOS" },
  SEA: { city: "Seattle", airport: "Seattle-Tacoma International Airport", code: "SEA" },
  DEN: { city: "Denver", airport: "Denver International Airport", code: "DEN" },
  LAS: { city: "Las Vegas", airport: "Harry Reid International Airport", code: "LAS" },
  MCO: { city: "Orlando", airport: "Orlando International Airport", code: "MCO" },
  DFW: { city: "Dallas", airport: "Dallas/Fort Worth International Airport", code: "DFW" },
  ATL: { city: "Atlanta", airport: "Hartsfield-Jackson Atlanta International Airport", code: "ATL" },
};

/** An airline with its mark, flight-number prefix, and fleet by haul length. */
export type AirlinePool = {
  name: string;
  logo: Logo;
  prefix: string;
  short: string[];
  long: string[];
};

export const AIRLINES: AirlinePool[] = [
  {
    name: "Delta Air Lines",
    logo: "delta",
    prefix: "DL",
    short: ["Airbus A320", "Airbus A321", "Boeing 737-900", "Boeing 757-200"],
    long: ["Airbus A350-900", "Boeing 767-300", "Boeing 767-400", "Airbus A330-900"],
  },
  {
    name: "American Airlines",
    logo: "american",
    prefix: "AA",
    short: ["Airbus A321", "Boeing 737-800", "Airbus A320"],
    long: ["Boeing 777-300ER", "Boeing 787-9", "Boeing 777-200ER", "Boeing 787-8"],
  },
  {
    name: "United Airlines",
    logo: "united",
    prefix: "UA",
    short: ["Boeing 737-900", "Airbus A320", "Boeing 737-800"],
    long: ["Boeing 777-300ER", "Boeing 787-9", "Boeing 767-300", "Boeing 787-10"],
  },
  {
    name: "JetBlue Airways",
    logo: "jetblue",
    prefix: "B6",
    short: ["Airbus A320", "Airbus A321"],
    long: ["Airbus A321LR", "Airbus A321neo"],
  },
  {
    name: "British Airways",
    logo: "ba",
    prefix: "BA",
    short: ["Airbus A320", "Airbus A321"],
    long: ["Boeing 777-300ER", "Airbus A350-1000", "Boeing 787-9", "Boeing 777-200ER"],
  },
  {
    name: "Virgin Atlantic",
    logo: "virgin",
    prefix: "VS",
    short: ["Airbus A330-300"],
    long: ["Boeing 787-9", "Airbus A350-1000", "Airbus A330-900"],
  },
];

export const AIRLINE_BY_LOGO: Record<Logo, AirlinePool | undefined> = AIRLINES.reduce(
  (acc, a) => {
    acc[a.logo] = a;
    return acc;
  },
  {} as Record<Logo, AirlinePool | undefined>,
);

/** A popular route: endpoints (codes), a typical block time, and plausible carriers. */
export type RouteDef = { from: string; to: string; durMin: number; carriers: Logo[] };

export const POPULAR_ROUTES: RouteDef[] = [
  // Domestic US
  { from: "JFK", to: "LAX", durMin: 380, carriers: ["delta", "american", "united", "jetblue"] },
  { from: "LAX", to: "JFK", durMin: 330, carriers: ["delta", "american", "jetblue"] },
  { from: "JFK", to: "MIA", durMin: 195, carriers: ["jetblue", "american", "delta"] },
  { from: "MIA", to: "JFK", durMin: 185, carriers: ["american", "delta", "jetblue"] },
  { from: "MIA", to: "LGA", durMin: 185, carriers: ["american", "delta"] },
  { from: "AUS", to: "JFK", durMin: 233, carriers: ["american", "jetblue", "delta"] },
  { from: "JFK", to: "AUS", durMin: 250, carriers: ["jetblue", "american", "delta"] },
  { from: "ORD", to: "LAX", durMin: 270, carriers: ["united", "american"] },
  { from: "LAX", to: "ORD", durMin: 250, carriers: ["united", "american"] },
  { from: "SFO", to: "JFK", durMin: 330, carriers: ["jetblue", "united", "delta"] },
  { from: "JFK", to: "SFO", durMin: 380, carriers: ["jetblue", "united", "delta"] },
  { from: "BOS", to: "LAX", durMin: 380, carriers: ["jetblue", "delta", "american"] },
  { from: "SEA", to: "ORD", durMin: 245, carriers: ["united", "american"] },
  { from: "DEN", to: "JFK", durMin: 230, carriers: ["united", "jetblue"] },
  { from: "ATL", to: "MIA", durMin: 125, carriers: ["delta"] },
  { from: "DFW", to: "LAX", durMin: 200, carriers: ["american"] },
  { from: "LAS", to: "JFK", durMin: 310, carriers: ["jetblue", "delta"] },
  { from: "MCO", to: "JFK", durMin: 175, carriers: ["jetblue", "delta"] },
  // Mexico / Caribbean
  { from: "JFK", to: "CUN", durMin: 250, carriers: ["jetblue", "american", "united", "delta"] },
  { from: "ORD", to: "CUN", durMin: 245, carriers: ["united", "american"] },
  { from: "MIA", to: "CUN", durMin: 95, carriers: ["american"] },
  { from: "LAX", to: "CUN", durMin: 290, carriers: ["american", "united", "delta"] },
  // Transatlantic
  { from: "LHR", to: "JFK", durMin: 485, carriers: ["ba", "virgin", "delta", "american", "united"] },
  { from: "JFK", to: "LHR", durMin: 410, carriers: ["ba", "virgin", "delta", "american", "jetblue"] },
  { from: "LHR", to: "BOS", durMin: 430, carriers: ["ba", "virgin", "delta"] },
  { from: "BOS", to: "LHR", durMin: 380, carriers: ["ba", "virgin", "delta", "jetblue"] },
  // Transpacific
  { from: "LAX", to: "HND", durMin: 680, carriers: ["delta", "american", "united"] },
  { from: "SFO", to: "NRT", durMin: 690, carriers: ["united"] },
  { from: "LAX", to: "NRT", durMin: 690, carriers: ["american", "united"] },
  { from: "SFO", to: "HND", durMin: 670, carriers: ["united", "delta"] },
  // Middle East
  { from: "LHR", to: "DXB", durMin: 425, carriers: ["ba", "virgin"] },
];
