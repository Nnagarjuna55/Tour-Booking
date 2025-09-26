import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchPlaceById, fetchSlots, fetchAvailability } from "../features/places/api";
import DatePicker from "../components/DatePicker";
import SlotGrid from "../components/SlotGrid";
import { useEffect, useMemo, useState } from "react";

export default function PlaceDetails() {
  const { id } = useParams<{ id: string }>();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));

  const { data: place } = useQuery({
    queryKey: ["place", id],
    queryFn: () => fetchPlaceById(id!),
    enabled: !!id
  });

  const { data: slots } = useQuery({
    queryKey: ["slots", id, date],
    queryFn: () => fetchSlots(id!, date),
    enabled: !!id && !!date
  });

  const [availability, setAvailability] = useState<Record<string, number>>({});
  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slots) return;
      const entries = await Promise.all(
        slots.map(async (s) => [s._id, (await fetchAvailability(s._id)).remaining] as const)
      );
      if (!cancelled) setAvailability(Object.fromEntries(entries));
    }
    load();
    return () => { cancelled = true; };
  }, [slots]);

  const hero = useMemo(
    () => place?.images?.[0] || "https://picsum.photos/seed/place/1600/400",
    [place]
  );

  return (
    <div className="space-y-6">
      <img src={hero} alt={place?.name} className="w-full h-56 object-cover rounded-2xl" />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{place?.name}</h1>
          <p className="text-gray-600">{place?.city}</p>
        </div>
        <DatePicker value={date} onChange={setDate} />
      </div>
      <p className="text-gray-700">{place?.description /* "what we visit" info */}</p>

      <h2 className="font-semibold">Available Slots</h2>
      {slots && slots.length > 0 ? (
        <SlotGrid slots={slots} availabilityMap={availability} date={date} />
      ) : (
        <div className="text-gray-600">No slots for the selected date.</div>
      )}
    </div>
  );
}
