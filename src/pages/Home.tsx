import { useQuery } from "@tanstack/react-query";
import { fetchPlaces } from "../features/places/api";
import PlaceCard from "../components/PlaceCard";
import { useState } from "react";

export default function Home() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["places", { query, city }],
    queryFn: () => fetchPlaces({ query, city })
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Explore places</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          placeholder="Search by name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="px-3 py-2 rounded-lg border"
        />
        <input
          placeholder="City..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="px-3 py-2 rounded-lg border"
        />
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-5">
          {data?.map((p) => <PlaceCard key={p._id} place={p} />)}
        </div>
      )}
    </div>
  );
}
