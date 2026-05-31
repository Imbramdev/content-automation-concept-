import type { GeneratorSource, DraftCard } from "./source";
import { AIRPORTS, AIRLINES, POPULAR_ROUTES } from "./pools";
import { arriveFrom, formatDuration } from "@/lib/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randint(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** A believable departure clock, biased toward morning/midday. */
function depTime(): string {
  const hour = randint(6, 13);
  const min = pick([0, 5, 10, 15, 20, 25, 30, 40, 45, 50, 55]);
  const period = hour < 12 ? "AM" : "PM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(min).padStart(2, "0")} ${period}`;
}

/** A formatted near-future date string like "Tue 09 Jun". */
function futureDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + randint(7, 70));
  return `${WEEKDAYS[d.getDay()]} ${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}`;
}

/**
 * Local "remix" source: recombines the popular-route + airline + fleet pools
 * into an internally-consistent, believable card. Always One-way, usually
 * Direct, fake price < $200 (re-enforced in finalize()).
 */
export const remixSource: GeneratorSource = {
  name: "remix",
  async build(): Promise<DraftCard> {
    const route = pick(POPULAR_ROUTES);
    const dep = AIRPORTS[route.from];
    const arr = AIRPORTS[route.to];

    const carriers = AIRLINES.filter((a) => route.carriers.includes(a.logo));
    const airline = pick(carriers.length ? carriers : AIRLINES);

    const durMin = route.durMin + randint(-10, 15);
    const isLong = durMin >= 360;
    const fleet = isLong && airline.long.length ? airline.long : airline.short;
    const aircraft = pick(fleet.length ? fleet : airline.short);

    const flight = `${airline.prefix} ${String(randint(1, 1999)).padStart(4, "0")}`;
    const depT = depTime();
    const { time: arrT, plus: rollPlus } = arriveFrom(depT, durMin);
    // Long-hauls cross time zones / the date line, so mark next-day arrival.
    const plus: "+1" | "" = durMin >= 600 || rollPlus === "+1" ? "+1" : "";

    return {
      origin: dep.city,
      dest: arr.city,
      trip: "One-way",
      price: randint(38, 198), // < 200; finalize() clamps defensively
      date: futureDate(),
      stops: Math.random() < 0.85 ? "Direct" : "1 stop",
      airline: airline.name,
      logo: airline.logo,
      aircraft,
      flight,
      dur: formatDuration(durMin),
      dep: { time: depT, airport: dep.airport, code: dep.code },
      arr: { time: arrT, airport: arr.airport, code: arr.code, plus },
    };
  },
};
