import { http } from "../../lib/http";
import type { Reservation } from "./types";

/** Backend: POST /api/v1/reservations  (Header: Idempotency-Key) */
export async function createReservation(
  input: { slotId: string; qty: number; customerName?: string; customerEmail?: string; customerIdNumber?: string; customerContact?: string },
  idempotencyKey: string
) {
  const res = await http.post<{ reservationId: string; status: string }>(
    "/reservations",
    input,
    { headers: { "Idempotency-Key": idempotencyKey } }
  );
  return res.data;
}

/** Backend: GET /api/v1/reservations/me */
export async function fetchMyReservations() {
  const res = await http.get<Reservation[]>("/reservations/me");
  return res.data;
}

export async function updateReservation(id: string, patch: Partial<{ qty: number; customerName?: string; customerEmail?: string; customerIdNumber?: string; customerContact?: string }>) {
  const res = await http.put<Reservation>(`/reservations/${id}`, patch);
  return res.data;
}

export async function deleteReservation(id: string) {
  await http.delete(`/reservations/${id}`);
}
