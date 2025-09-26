import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "../lib/http";

async function fetchPending() {
  const res = await http.get("/reservations/pending");
  return res.data as any[];
}

export default function AdminReservations() {
  const { data, isLoading, refetch } = useQuery({ queryKey: ["pendingReservations"], queryFn: fetchPending });
  const qc = useQueryClient();
  const approve = useMutation({
    mutationFn: async (id: string) => http.post(`/reservations/approve/${id}`),
    onSuccess: () => {
      refetch();
      // ensure any user-facing reservation lists refresh
      qc.invalidateQueries({ queryKey: ["myReservations"] });
    },
    onError: (err: any) => {
      // log or surface error - keep simple for now
      console.error('Approve failed', err);
    }
  });
  const approving = (approve as any).isLoading || (approve as any).status === 'pending';

  if (isLoading) return <div>Loading…</div>;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Pending Reservations</h1>
      <div className="space-y-3">
        {data?.length ? data.map((r: any) => (
          <div key={r._id} className="bg-white rounded-2xl p-4 shadow">
            <div className="font-semibold">Reservation #{r._id}</div>
            <div className="text-sm text-gray-600">Slot: {r.slotId?.date} {r.slotId?.startTime} — Qty: {r.qty}</div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => approve.mutate(r._id)}
                  className="px-3 py-1 rounded-lg bg-green-600 text-white"
                  disabled={approving}
                >
                  {approving ? 'Approving…' : 'Approve'}
                </button>
              </div>
          </div>
        )) : <div className="text-gray-600">No pending reservations.</div>}
      </div>
    </div>
  );
}
