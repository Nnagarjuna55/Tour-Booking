import SlotCard from "./SlotCard";
import { useNavigate } from "react-router-dom";
import type { Slot } from "../features/places/types";

export default function SlotGrid({
  slots,
  availabilityMap,
  date,
}: {
  slots: Slot[];
  availabilityMap: Record<string, number>;
  date?: string;
}) {
  const nav = useNavigate();

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {slots.map((s) => (
        <SlotCard
          key={s._id}
          startTime={s.startTime}
          endTime={s.endTime}
          price={s.price}
          remaining={availabilityMap[s._id] ?? 0}
          onBook={() => nav(`/checkout/${s._id}`, { state: { slot: { ...s, date: date ?? s.date } } })}
        />
      ))}
    </div>
  );
}

