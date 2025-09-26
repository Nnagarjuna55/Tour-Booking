import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { fetchMyReservations, updateReservation, deleteReservation } from "../features/reservations/api";

export default function MyBookings() {
  const { data, isLoading } = useQuery({
    queryKey: ["myReservations"],
    queryFn: fetchMyReservations
  });

  const qc = useQueryClient();
  const updateMutation = useMutation({ mutationFn: (args: any) => updateReservation(args.id, args.patch), onSuccess: () => qc.invalidateQueries({ queryKey: ["myReservations"] }) });
  const deleteMutation = useMutation({ mutationFn: (id: string) => deleteReservation(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["myReservations"] }) });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ customerName: string; customerEmail: string; customerIdNumber: string; customerContact: string; qty: number }>({ customerName: "", customerEmail: "", customerIdNumber: "", customerContact: "", qty: 1 });

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Bookings</h1>
      {isLoading ? (
        <div>Loading…</div>
      ) : (
        <div className="space-y-3">
          {data?.length ? data.map((r) => (
            <div key={r._id} className="bg-white rounded-2xl p-4 shadow">
              <div className="font-semibold">Reservation #{r._id}</div>
              <div className="text-sm text-gray-600">
                Slot: {(r.slotId as any)?.date} {((r.slotId as any)?.startTime)} — Qty: {r.qty}
              </div>
              <div className="mt-2">
                {editingId === r._id ? (
                  <div className="space-y-2">
                    <input className="w-full px-2 py-1 border rounded" placeholder="Customer name" value={editForm.customerName} onChange={e => setEditForm(f => ({ ...f, customerName: e.target.value }))} />
                    <input className="w-full px-2 py-1 border rounded" placeholder="Customer email" value={editForm.customerEmail} onChange={e => setEditForm(f => ({ ...f, customerEmail: e.target.value }))} />
                    <div className="flex gap-2">
                      <input className="flex-1 px-2 py-1 border rounded" placeholder="Contact" value={editForm.customerContact} onChange={e => setEditForm(f => ({ ...f, customerContact: e.target.value }))} />
                      <input className="w-20 px-2 py-1 border rounded" type="number" min={1} value={editForm.qty} onChange={e => setEditForm(f => ({ ...f, qty: Number(e.target.value) }))} />
                    </div>
                    <div className="flex gap-2">
                      <button className="px-3 py-1 rounded bg-green-600 text-white" onClick={() => updateMutation.mutate({ id: r._id, patch: editForm })}>Save</button>
                      <button className="px-3 py-1 rounded border" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="text-sm text-gray-700">Customer: { (r as any)?.customerName || (r as any)?.userId?.name } — {(r as any)?.customerContact}</div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      r.status === "CONFIRMED" ? "bg-green-100 text-green-900" :
                      r.status === "FAILED" ? "bg-red-100 text-red-900" :
                      "bg-yellow-100 text-yellow-900"
                    }`}>
                      {r.status}
                    </span>

                    <div className="mt-2 flex gap-2">
                      {r.status === "PENDING" && (
                        <>
                          <button className="px-3 py-1 rounded border" onClick={() => { setEditingId(r._id); setEditForm({ customerName: (r as any)?.customerName || "", customerEmail: (r as any)?.customerEmail || "", customerIdNumber: (r as any)?.customerIdNumber || "", customerContact: (r as any)?.customerContact || "", qty: r.qty }); }}>Edit</button>
                          <button className="px-3 py-1 rounded border text-red-600" onClick={() => deleteMutation.mutate(r._id)}>Delete</button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )) : <div className="text-gray-600">No reservations yet.</div>}
        </div>
      )}
    </div>
  );
}
