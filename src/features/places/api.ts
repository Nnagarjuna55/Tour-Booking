import { http } from "../../lib/http";
import type { Place, Slot, SlotInput } from "./types";

export async function fetchPlaces(params: { query?: string; city?: string }) {
  const res = await http.get<Place[]>("/places", { params });
  return res.data;
}

export async function fetchPlaceById(id: string) {
  const res = await http.get<Place>(`/places/${id}`);
  return res.data;
}

// accepts optional initial slots
export async function createPlace(input: Partial<Place> & { slots?: SlotInput[] }) {
  // ensure numeric fields if sent as strings
  const normalized = {
    ...input,
    slots: input.slots?.map(s => ({
      ...s,
      capacity: Number(s.capacity),
      price: Number(s.price),
    }))
  };
  const res = await http.post<Place>("/places", normalized);
  return res.data;
}

export async function fetchSlots(placeId: string, date?: string) {
  const res = await http.get<Slot[]>(`/slots/${placeId}`, { params: { date } });
  return res.data;
}

export async function createSlot(
  placeId: string,
  input: Omit<Slot, "_id" | "placeId">
) {
  const res = await http.post<Slot>(`/slots/${placeId}`, input);
  return res.data;
}

export async function updateSlot(slotId: string, patch: Partial<Slot>) {
  const res = await http.put<Slot>(`/slots/${slotId}`, patch);
  return res.data;
}

export async function deleteSlot(slotId: string) {
  await http.delete(`/slots/${slotId}`);
}

export async function fetchAvailability(slotId: string) {
  const res = await http.get<{ remaining: number }>(`/slots/availability/${slotId}`);
  return res.data;
}

// optional file upload via backend /uploads
export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await http.post<{ url: string }>("/uploads", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.url;
}

export async function updatePlace(id: string, patch: Partial<Place>) {
  const res = await http.put<Place>(`/places/${id}`, patch);
  return res.data;
}

export async function deletePlace(id: string) {
  await http.delete(`/places/${id}`);
}
