import { Link } from "react-router-dom";
import type { Place } from "../features/places/types";

export default function PlaceCard({ place }: { place: Place }) {
  return (
    <div className="bg-white rounded-2xl shadow p-4 flex flex-col">
      <img
        src={place.images?.[0] || "https://picsum.photos/seed/place/800/400"}
        alt={place.name}
        className="rounded-xl h-40 w-full object-cover"
      />
      <div className="mt-3">
        <h3 className="font-semibold text-lg">{place.name}</h3>
        <p className="text-sm text-gray-500">{place.city || "—"}</p>
      </div>
      <Link
        to={`/place/${place._id}`}
        className="mt-4 inline-flex justify-center px-4 py-2 rounded-xl bg-blue-600 text-white">
        View
      </Link>
    </div>
  );
}

