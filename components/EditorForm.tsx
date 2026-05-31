"use client";

import { useState, type ReactNode } from "react";
import { LOGOS, TRIPS, type FlightCard, type Logo, type Trip } from "@/lib/types";
import { LogoMark } from "./LogoMark";

/**
 * Controlled editor for every FlightCard field. Each change builds a new card
 * and calls onChange, so the preview live-updates. Cabin is locked to Economy;
 * price is clamped to a whole number < 200; the trip type drives the on-card
 * "one-way / round-trip" label automatically (derived in FlightCardView).
 */
export function EditorForm({
  card,
  onChange,
}: {
  card: FlightCard;
  onChange: (next: FlightCard) => void;
}) {
  const [priceNote, setPriceNote] = useState<string | null>(null);

  const set = (patch: Partial<FlightCard>) => onChange({ ...card, ...patch });
  const setDep = (patch: Partial<FlightCard["dep"]>) => set({ dep: { ...card.dep, ...patch } });
  const setArr = (patch: Partial<FlightCard["arr"]>) => set({ arr: { ...card.arr, ...patch } });

  const onPrice = (raw: string) => {
    const n = parseInt(raw, 10);
    if (Number.isNaN(n)) {
      setPriceNote(null);
      return;
    }
    if (n >= 200) {
      set({ price: 199 });
      setPriceNote("Capped at 199 — prices must stay under $200.");
    } else if (n < 1) {
      set({ price: 1 });
      setPriceNote(null);
    } else {
      set({ price: n });
      setPriceNote(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Section title="Route">
        <Field label="Origin city">
          <input className={INPUT} value={card.origin} onChange={(e) => set({ origin: e.target.value })} />
        </Field>
        <Field label="Destination city">
          <input className={INPUT} value={card.dest} onChange={(e) => set({ dest: e.target.value })} />
        </Field>
      </Section>

      <Section title="Pricing & trip">
        <Field label="Price (USD, < 200)">
          <input
            className={INPUT}
            type="number"
            min={1}
            max={199}
            value={card.price}
            onChange={(e) => onPrice(e.target.value)}
          />
        </Field>
        <Field label="Trip type">
          <select className={INPUT} value={card.trip} onChange={(e) => set({ trip: e.target.value as Trip })}>
            {TRIPS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        {priceNote && <p className="col-span-2 -mt-1 text-xs text-[#fbbf24]">{priceNote}</p>}
      </Section>

      <Section title="Date · stops · cabin">
        <Field label="Date">
          <input
            className={INPUT}
            value={card.date}
            placeholder="Mon 31 Aug"
            onChange={(e) => set({ date: e.target.value })}
          />
        </Field>
        <Field label="Stops">
          <select className={INPUT} value={STOP_OPTIONS.includes(card.stops) ? card.stops : "custom"} onChange={(e) => e.target.value !== "custom" && set({ stops: e.target.value })}>
            {STOP_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            {!STOP_OPTIONS.includes(card.stops) && <option value="custom">{card.stops}</option>}
          </select>
        </Field>
        <Field label="Duration">
          <input className={INPUT} value={card.dur} placeholder="11h 20m" onChange={(e) => set({ dur: e.target.value })} />
        </Field>
        <Field label="Cabin (locked)">
          <select className={`${INPUT} cursor-not-allowed opacity-70`} value="Economy" disabled>
            <option value="Economy">Economy</option>
          </select>
        </Field>
      </Section>

      <Section title="Airline" cols={1}>
        <Field label="Airline name">
          <input className={INPUT} value={card.airline} onChange={(e) => set({ airline: e.target.value })} />
        </Field>
        <div className="flex flex-col gap-1">
          <span className={LABEL}>Logo</span>
          <div className="grid grid-cols-7 gap-2">
            {LOGOS.map((l) => (
              <button
                key={l}
                type="button"
                title={l}
                onClick={() => set({ logo: l as Logo })}
                className={`flex h-10 items-center justify-center rounded-md border ${
                  card.logo === l ? "border-[#fafafa]" : "border-[#2a2a31] hover:border-[#3a3a44]"
                }`}
                style={{ background: "#101012" }}
              >
                <LogoMark logo={l} height={18} />
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Aircraft">
            <input className={INPUT} value={card.aircraft} placeholder="Airbus A350-900" onChange={(e) => set({ aircraft: e.target.value })} />
          </Field>
          <Field label="Flight number">
            <input className={INPUT} value={card.flight} placeholder="DL 0007" onChange={(e) => set({ flight: e.target.value })} />
          </Field>
        </div>
      </Section>

      <Section title="Departure">
        <Field label="Time">
          <input className={INPUT} value={card.dep.time} placeholder="10:40 AM" onChange={(e) => setDep({ time: e.target.value })} />
        </Field>
        <Field label="Code">
          <input className={INPUT} value={card.dep.code} placeholder="LAX" onChange={(e) => setDep({ code: e.target.value })} />
        </Field>
        <div className="col-span-2">
          <Field label="Airport">
            <input className={INPUT} value={card.dep.airport} onChange={(e) => setDep({ airport: e.target.value })} />
          </Field>
        </div>
      </Section>

      <Section title="Arrival">
        <Field label="Time">
          <input className={INPUT} value={card.arr.time} placeholder="2:00 PM" onChange={(e) => setArr({ time: e.target.value })} />
        </Field>
        <Field label="Code">
          <input className={INPUT} value={card.arr.code} placeholder="HND" onChange={(e) => setArr({ code: e.target.value })} />
        </Field>
        <div className="col-span-2">
          <Field label="Airport">
            <input className={INPUT} value={card.arr.airport} onChange={(e) => setArr({ airport: e.target.value })} />
          </Field>
        </div>
        <label className="col-span-2 flex items-center gap-2 text-sm text-[#e6e6e8]">
          <input
            type="checkbox"
            checked={card.arr.plus === "+1"}
            onChange={(e) => setArr({ plus: e.target.checked ? "+1" : "" })}
          />
          Arrives next day (<span className="text-[#f43f5e] font-semibold">+1</span>)
        </label>
      </Section>
    </div>
  );
}

const STOP_OPTIONS = ["Direct", "1 stop", "2 stops"];
const INPUT =
  "w-full bg-[#131317] border border-[#2a2a31] rounded-md px-2.5 py-1.5 text-sm text-[#fafafa] outline-none focus:border-[#4b4b55]";
const LABEL = "text-[11px] uppercase tracking-wider text-[#8a8a8e]";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className={LABEL}>{label}</span>
      {children}
    </label>
  );
}

function Section({ title, children, cols = 2 }: { title: string; children: ReactNode; cols?: 1 | 2 }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6f6f76]">{title}</h3>
      <div className={`grid gap-3 ${cols === 2 ? "grid-cols-2" : "grid-cols-1"}`}>{children}</div>
    </div>
  );
}
