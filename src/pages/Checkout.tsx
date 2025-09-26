import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAvailability } from "../features/places/api";
import { createReservation } from "../features/reservations/api";
import ReservationForm from "../components/ReservationForm";
import { v4 as uuidv4 } from "uuid";
import { useState } from "react";
import type { Slot } from "../features/places/types";

export default function Checkout() {
  const { slotId } = useParams<{ slotId: string }>();
  const nav = useNavigate();
  const loc = useLocation();
  const slot = (loc.state?.slot as Slot | undefined);
  const [message, setMessage] = useState("");

  const { data: avail } = useQuery({
    queryKey: ["availability", slotId],
    queryFn: () => fetchAvailability(slotId!),
    enabled: !!slotId
  });
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: { qty: number; customerName?: string; customerEmail?: string; customerIdNumber?: string; customerContact?: string }) => {
      const idemp = uuidv4();
      return createReservation({ slotId: slotId!, qty: payload.qty, customerName: payload.customerName, customerEmail: payload.customerEmail, customerIdNumber: payload.customerIdNumber, customerContact: payload.customerContact }, idemp);
    },
    onSuccess: (data: any) => {
      // Ensure the user's bookings list refreshes to show the latest status (PENDING)
      qc.invalidateQueries({ queryKey: ["myReservations"] });
      // Backend may return status immediately if worker was unavailable
      const status = data?.status;
      if (status === "CONFIRMED") {
        setMessage("Reservation confirmed! Check My Bookings to see details.");
      } else if (status === "FAILED") {
        setMessage("Reservation failed: " + (data?.message || "Sold out"));
      } else {
        setMessage("Reservation queued. Check My Bookings for status updates.");
      }
      setTimeout(() => nav("/bookings"), 900);
    },
    onError: (e: any) => setMessage(e?.response?.data?.message || "Failed to reserve"),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Checkout</h1>

      <div className="bg-white rounded-2xl p-4 shadow">
        <div className="font-semibold">Slot</div>
        <div className="text-gray-700">
          {slot ? (
            <>
              {slot.date} — {slot.startTime}–{slot.endTime} — ${slot.price.toFixed(2)}
            </>
          ) : (
            <>Slot: {slotId}</>
          )}
        </div>
        <div className="text-sm mt-2">
          Remaining: <b>{avail?.remaining ?? 0}</b>
        </div>
      </div>

  <ReservationForm onSubmit={(payload) => mutation.mutate(payload)} max={10} />

      {message && <div className="text-sm text-blue-700">{message}</div>}
    </div>
  );
}
