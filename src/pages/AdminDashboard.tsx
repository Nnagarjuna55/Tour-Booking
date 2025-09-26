import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPlace,
  fetchPlaces,
  createSlot,
  fetchSlots,
  uploadImage,
  updatePlace,
} from "../features/places/api";
import { useEffect, useMemo, useRef, useState } from "react";
import { http } from "../lib/http";
import { Link } from "react-router-dom";
import type { Place } from "../features/places/types";

/* --------------------- Types --------------------- */
type SlotInput = {
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  price: number;
};

/* --------------------- Small UI helpers --------------------- */
function Btn({
  children,
  variant = "default",
  className = "",
  ...props
}: any) {
  const base = "px-3 py-2 text-sm rounded-lg transition font-medium";
  const variants: Record<string, string> = {
    default: "border hover:bg-gray-50",
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    success: "bg-green-600 text-white hover:bg-green-700",
    danger: "bg-red-600 text-white hover:bg-red-700",
    subtle: "text-gray-700 hover:bg-gray-100",
  };
  return (
    <button {...props} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

const inputBase =
  "w-full px-3 py-2 rounded-lg border focus:ring focus:ring-blue-300 focus:outline-none";

/* --------------------- Pending Reservations --------------------- */
function PendingCount() {
  const { data } = useQuery({
    queryKey: ["pendingReservationsCount"],
    queryFn: async () => {
      const res = await http.get("/reservations/pending");
      return (res.data as any[]).length;
    },
  });
  return <div className="text-3xl font-bold">{data ?? 0}</div>;
}

/* --------------------- Main Component --------------------- */
export default function AdminDashboard() {
  const qc = useQueryClient();

  const [expandedPlaceId, setExpandedPlaceId] = useState<string | null>(null);
  const [adminView, setAdminView] = useState<
    "overview" | "places" | "create" | "addSlot" | "pending" | "batch" | "quick" | "stats"
  >("overview");

  /* Places */
  const { data: places = [], isLoading: loadingPlaces } = useQuery({
    queryKey: ["places"],
    queryFn: () => fetchPlaces({}),
  });

  /* Forms: create place */
  const [placeForm, setPlaceForm] = useState({
    name: "",
    city: "",
    description: "",
    imageUrl: "",
  });
  const [placeMsg, setPlaceMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [initialSlots, setInitialSlots] = useState<SlotInput[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadMsg, setUploadMsg] = useState("");
  const createSectionRef = useRef<HTMLDivElement | null>(null);
  const slotsSectionRef = useRef<HTMLDivElement | null>(null);

  /* Add Slot view shared state */
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slotForm, setSlotForm] = useState({
    startTime: "09:00",
    endTime: "10:00",
    capacity: 20,
    price: 0,
  });
  const [slotMsg, setSlotMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  /* Client booking form (for selected slot in Add Slot view) */
  const [clientForm, setClientForm] = useState({
    quantity: 1,
    customerName: "",
    customerEmail: "",
    customerContact: "",
    autoConfirm: false,
  });

  /* Inline edit place (uses updatePlace) */
  const [editingPlaceId, setEditingPlaceId] = useState<string | null>(null);
  const [editPlaceForm, setEditPlaceForm] = useState({
    name: "",
    city: "",
    description: "",
    imageUrl: "",
  });

  const selectedPlace: Place | undefined = useMemo(
    () => places.find((p) => p._id === selectedPlaceId),
    [places, selectedPlaceId]
  );

  useEffect(() => {
    if (!selectedPlaceId && places[0]?._id) setSelectedPlaceId(places[0]._id);
  }, [places, selectedPlaceId]);

  const { data: slots = [], isLoading: loadingSlots } = useQuery({
    queryKey: ["slots", selectedPlaceId, date],
    queryFn: () => fetchSlots(selectedPlaceId!, date),
    enabled: !!selectedPlaceId && !!date,
  });

  /* --- Mutations --- */
  const createPlaceMutation = useMutation({
    mutationFn: () =>
      createPlace({
        name: placeForm.name.trim(),
        city: placeForm.city.trim(),
        description: placeForm.description.trim(),
        images: placeForm.imageUrl ? [placeForm.imageUrl] : [],
        slots: initialSlots,
      }),
    onSuccess: () => {
      setPlaceForm({ name: "", city: "", description: "", imageUrl: "" });
      setInitialSlots([]);
      qc.invalidateQueries({ queryKey: ["places"] });
      setPlaceMsg({ type: "success", text: "Place created" });
      setTimeout(() => setPlaceMsg(null), 2500);
      setAdminView("overview");
    },
    onError: (err: any) => {
      setPlaceMsg({ type: "error", text: err?.response?.data?.message || "Failed to create place" });
      setTimeout(() => setPlaceMsg(null), 5000);
    },
  });

  const deletePlaceMutation = useMutation({
    mutationFn: (id: string) => import("../features/places/api").then((m) => m.deletePlace(id)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["places"] });
      setPlaceMsg({ type: "success", text: "Place deleted" });
      setTimeout(() => setPlaceMsg(null), 2500);
    },
    onError: (err: any) => {
      setPlaceMsg({ type: "error", text: err?.response?.data?.message || "Failed to delete place" });
      setTimeout(() => setPlaceMsg(null), 5000);
    },
  });

  const updatePlaceMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: any }) => updatePlace(id, patch),
    onMutate: async ({ id, patch }: { id: string; patch: any }) => {
      await qc.cancelQueries({ queryKey: ["places"] });
      const previous = qc.getQueryData<Place[]>(["places"]);
      if (previous) {
        qc.setQueryData(
          ["places"],
          previous.map((p) => (p._id === id ? ({ ...p, ...patch } as Place) : p))
        );
      }
      return { previous };
    },
    onError: (_err, _vars, context: any) => {
      if (context?.previous) qc.setQueryData(["places"], context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["places"] }),
  });

  const createSlotMutation = useMutation({
    mutationFn: () =>
      createSlot(selectedPlaceId!, {
        date,
        startTime: slotForm.startTime,
        endTime: slotForm.endTime,
        capacity: Number(slotForm.capacity),
        price: Number(slotForm.price),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["slots", selectedPlaceId, date] });
      setSlotMsg({ type: "success", text: "Slot created" });
      setTimeout(() => setSlotMsg(null), 2500);
      setAdminView("overview");
    },
    onError: (err: any) => {
      setSlotMsg({ type: "error", text: err?.response?.data?.message || "Failed to create slot" });
      setTimeout(() => setSlotMsg(null), 5000);
    },
  });

  /* --- Actions --- */
  async function onUploadFile(file: File) {
    try {
      setUploadMsg("Uploading…");
      const url = await uploadImage(file);
      setPlaceForm((f) => ({ ...f, imageUrl: url }));
      setUploadMsg("Uploaded");
      setTimeout(() => setUploadMsg(""), 1800);
      return url;
    } catch (err: any) {
      setUploadMsg("Upload failed");
      setTimeout(() => setUploadMsg(""), 3000);
      throw err;
    }
  }

  function addInitialSlot() {
    setInitialSlots((s) => [
      ...s,
      { date: new Date().toISOString().slice(0, 10), startTime: "09:00", endTime: "10:00", capacity: 20, price: 10 },
    ]);
  }
  function updateInitialSlot(i: number, patch: Partial<SlotInput>) {
    setInitialSlots((s) => s.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }
  function removeInitialSlot(i: number) {
    setInitialSlots((s) => s.filter((_, idx) => idx !== i));
  }

  async function createClientBooking() {
    if (!selectedSlotId) return alert("Select a slot first");
    try {
      const payload = [
        {
          slotId: selectedSlotId,
          qty: Number(clientForm.quantity) || 1,
          customerName: clientForm.customerName,
          customerEmail: clientForm.customerEmail,
          customerContact: clientForm.customerContact,
          autoConfirm: clientForm.autoConfirm,
        },
      ];
      const res = await http.post("/reservations/bulk", { reservations: payload });
      alert(`Created ${res.data.created?.length || 0} reservation(s)`);
      setClientForm({ quantity: 1, customerName: "", customerEmail: "", customerContact: "", autoConfirm: false });
      setSelectedSlotId(null);
      qc.invalidateQueries({ queryKey: ["slots", selectedPlaceId, date] });
    } catch (err: any) {
      alert(err?.response?.data?.message || "Booking failed");
    }
  }

  /* --------------------- Render --------------------- */
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      {/* Top actions / view selector */}
      <div className="flex flex-wrap items-center gap-3">
        <Btn
          variant="success"
          onClick={() => {
            setAdminView((v) => (v === "create" ? "overview" : "create"));
            setSelectedSlotId(null);
          }}
        >
          + Add Place
        </Btn>
        <Btn
          variant="primary"
          onClick={() => {
            setAdminView((v) => (v === "addSlot" ? "overview" : "addSlot"));
            setSelectedSlotId(null);
          }}
        >
          + Add Slot
        </Btn>

        <div className="flex gap-2 flex-wrap">
          {(["overview", "pending", "batch", "quick", "stats"] as const).map((v) => (
            <Btn key={v} variant={adminView === v ? "primary" : "default"} onClick={() => setAdminView(v)}>
              {v[0].toUpperCase() + v.slice(1)}
            </Btn>
          ))}
        </div>
      </div>

      {/* --------------------- Pending Reservations --------------------- */}
      {adminView === "pending" && (
        <section className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Pending Reservations</div>
            <PendingCount />
          </div>
          <Link to="/admin/reservations" className="px-4 py-2 bg-blue-600 text-white rounded-lg">
            Manage & Approve
          </Link>
        </section>
      )}

      {/* --------------------- CREATE PLACE --------------------- */}
      {adminView === "create" && (
        <section ref={createSectionRef} className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-6">Create Place</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left: Place Info */}
            <div className="space-y-4">
              <input
                placeholder="Name"
                className={inputBase}
                value={placeForm.name}
                onChange={(e) => setPlaceForm((f) => ({ ...f, name: e.target.value }))}
              />
              <input
                placeholder="City"
                className={inputBase}
                value={placeForm.city}
                onChange={(e) => setPlaceForm((f) => ({ ...f, city: e.target.value }))}
              />
              <textarea
                placeholder="Description"
                rows={4}
                className={inputBase}
                value={placeForm.description}
                onChange={(e) => setPlaceForm((f) => ({ ...f, description: e.target.value }))}
              />

              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileRef}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadFile(f);
                  }}
                />
                {uploadMsg && <span className="text-xs text-gray-600">{uploadMsg}</span>}
                <input
                  placeholder="Or paste an image URL…"
                  className={inputBase}
                  value={placeForm.imageUrl}
                  onChange={(e) => setPlaceForm((f) => ({ ...f, imageUrl: e.target.value }))}
                />
                {placeForm.imageUrl && (
                  <img
                    src={placeForm.imageUrl}
                    alt="preview"
                    className="h-28 w-44 object-cover rounded-lg border"
                  />
                )}
              </div>
            </div>

            {/* Right: Initial Slots */}
            <div className="space-y-4">
              <h3 className="font-medium">Initial Slots</h3>
              {initialSlots.map((row, i) => (
                <div key={i} className="space-y-2 rounded-lg border p-3 bg-gray-50">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      className="px-2 py-2 rounded border"
                      value={row.date}
                      onChange={(e) => updateInitialSlot(i, { date: e.target.value })}
                    />
                    <input
                      type="time"
                      className="px-2 py-2 rounded border"
                      value={row.startTime}
                      onChange={(e) => updateInitialSlot(i, { startTime: e.target.value })}
                    />
                    <input
                      type="time"
                      className="px-2 py-2 rounded border"
                      value={row.endTime}
                      onChange={(e) => updateInitialSlot(i, { endTime: e.target.value })}
                    />
                    <input
                      type="number"
                      min={1}
                      className="px-2 py-2 rounded border"
                      value={row.capacity}
                      onChange={(e) => updateInitialSlot(i, { capacity: Number(e.target.value) })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      className="px-2 py-2 rounded border flex-1"
                      value={row.price}
                      onChange={(e) => updateInitialSlot(i, { price: Number(e.target.value) })}
                    />
                    <Btn variant="danger" onClick={() => removeInitialSlot(i)}>
                      ✕
                    </Btn>
                  </div>
                </div>
              ))}

              <div className="flex gap-2">
                <Btn onClick={addInitialSlot}>+ Add slot</Btn>
                <Btn
                  variant="primary"
                  onClick={() => createPlaceMutation.mutate()}
                  disabled={!placeForm.name.trim()}
                >
                  Save Place
                </Btn>
              </div>
              {placeMsg && (
                <p className={`text-sm ${placeMsg.type === "success" ? "text-green-600" : "text-red-600"}`}>
                  {placeMsg.text}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* --------------------- ADD SLOT --------------------- */}
      {adminView === "addSlot" && (
        <section ref={slotsSectionRef} className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-6">Add Slot</h2>

          <div className="space-y-4 max-w-md">
            <select
              className={inputBase}
              value={selectedPlaceId ?? ""}
              onChange={(e) => setSelectedPlaceId(e.target.value || null)}
            >
              {places.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} {p.city ? `(${p.city})` : ""}
                </option>
              ))}
            </select>

            <input type="date" className={inputBase} value={date} onChange={(e) => setDate(e.target.value)} />
            <input
              type="time"
              className={inputBase}
              value={slotForm.startTime}
              onChange={(e) => setSlotForm((f) => ({ ...f, startTime: e.target.value }))}
            />
            <input
              type="time"
              className={inputBase}
              value={slotForm.endTime}
              onChange={(e) => setSlotForm((f) => ({ ...f, endTime: e.target.value }))}
            />
            <input
              type="number"
              min={1}
              className={inputBase}
              value={slotForm.capacity}
              onChange={(e) => setSlotForm((f) => ({ ...f, capacity: Number(e.target.value) }))}
            />
            <input
              type="number"
              min={0}
              className={inputBase}
              value={slotForm.price}
              onChange={(e) => setSlotForm((f) => ({ ...f, price: Number(e.target.value) }))}
            />

            <Btn variant="primary" onClick={() => createSlotMutation.mutate()} disabled={!selectedPlaceId}>
              Save Slot
            </Btn>

            {slotMsg && (
              <p className={`text-sm ${slotMsg.type === "success" ? "text-green-600" : "text-red-600"}`}>
                {slotMsg.text}
              </p>
            )}
          </div>

          {/* Existing slots for this place/date */}
          <div className="mt-6">
            <h3 className="font-medium mb-2">Slots for selected place / date</h3>
            {loadingSlots ? (
              <div>Loading slots…</div>
            ) : (slots as any[]).length ? (
              <div className="space-y-2 max-w-2xl">
                {(slots as any[]).map((s: any) => (
                  <div
                    key={s._id}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer ${
                      selectedSlotId === s._id ? "ring-2 ring-blue-300" : ""
                    }`}
                    onClick={() => setSelectedSlotId(s._id)}
                    title="Click to select for client booking"
                  >
                    <div className="text-sm min-w-0">
                      {s.startTime}–{s.endTime} • cap {s.capacity} • ${Number(s.price).toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500 truncate max-w-[50%]">{s._id}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500">No slots for this date.</div>
            )}
          </div>

          {/* Client booking form */}
          {selectedSlotId && (
            <div className="mt-6 bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">Create booking for selected slot</h3>
              <div className="grid md:grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  value={clientForm.quantity}
                  onChange={(e) => setClientForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
                  className="px-3 py-2 rounded border"
                  placeholder="Quantity"
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={clientForm.autoConfirm}
                    onChange={(e) => setClientForm((f) => ({ ...f, autoConfirm: e.target.checked }))}
                  />
                  Auto-confirm
                </label>
                <input
                  value={clientForm.customerName}
                  onChange={(e) => setClientForm((f) => ({ ...f, customerName: e.target.value }))}
                  className="px-3 py-2 rounded border"
                  placeholder="Customer name"
                />
                <input
                  value={clientForm.customerEmail}
                  onChange={(e) => setClientForm((f) => ({ ...f, customerEmail: e.target.value }))}
                  className="px-3 py-2 rounded border"
                  placeholder="Customer email"
                />
                <input
                  value={clientForm.customerContact}
                  onChange={(e) => setClientForm((f) => ({ ...f, customerContact: e.target.value }))}
                  className="px-3 py-2 rounded border"
                  placeholder="Contact"
                />
              </div>
              <div className="flex gap-2 mt-3">
                <Btn variant="primary" onClick={createClientBooking}>
                  Create booking
                </Btn>
                <Btn
                  onClick={() => {
                    setClientForm({
                      quantity: 1,
                      customerName: "",
                      customerEmail: "",
                      customerContact: "",
                      autoConfirm: false,
                    });
                    setSelectedSlotId(null);
                  }}
                >
                  Clear
                </Btn>
              </div>
            </div>
          )}
        </section>
      )}

      {/* --------------------- PLACES OVERVIEW --------------------- */}
      {(adminView === "overview" || adminView === "places") && (
        <section>
          <h2 className="text-lg font-semibold mb-4">Places</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {places.map((p) => {
              const isExpanded = expandedPlaceId === p._id;
              const isEditing = editingPlaceId === p._id;

              return (
                <div key={p._id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden">
                  <img
                    src={p.images?.[0] || "https://picsum.photos/seed/place/400/200"}
                    alt={p.name}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium text-lg truncate">
                          {p.name} {p.city && <span className="text-gray-600">— {p.city}</span>}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">{p.description}</p>
                        <div className="text-[11px] text-gray-500 mt-1 break-all">{p._id}</div>
                      </div>
                      <Btn
                        variant="subtle"
                        onClick={() => setExpandedPlaceId(isExpanded ? null : p._id)}
                        className="shrink-0"
                        title={isExpanded ? "Hide details" : "Show details"}
                      >
                        {isExpanded ? "Hide" : "Details"}
                      </Btn>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <Btn
                        variant="primary"
                        onClick={() => {
                          setSelectedPlaceId(p._id);
                          setAdminView("addSlot");
                          slotsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                      >
                        Manage Slots
                      </Btn>
                      <Link to={`/places/${p._id}`} className="px-3 py-2 border rounded-lg">
                        View
                      </Link>
                      <Btn
                        onClick={() => {
                          setPlaceForm({
                            name: p.name || "",
                            city: p.city || "",
                            description: p.description || "",
                            imageUrl: p.images?.[0] || "",
                          });
                          setAdminView("create");
                          createSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                      >
                        Duplicate
                      </Btn>
                      <Btn
                        variant={isEditing ? "success" : "default"}
                        onClick={() => {
                          if (!isEditing) {
                            setEditingPlaceId(p._id);
                            setEditPlaceForm({
                              name: p.name || "",
                              city: p.city || "",
                              description: p.description || "",
                              imageUrl: p.images?.[0] || "",
                            });
                          } else {
                            updatePlaceMutation.mutate({
                              id: p._id,
                              patch: {
                                name: editPlaceForm.name,
                                city: editPlaceForm.city,
                                description: editPlaceForm.description,
                                images: editPlaceForm.imageUrl ? [editPlaceForm.imageUrl] : [],
                              },
                            });
                            setEditingPlaceId(null);
                          }
                        }}
                      >
                        {isEditing ? "Save" : "Edit"}
                      </Btn>
                      {isEditing && (
                        <Btn
                          variant="subtle"
                          onClick={() => {
                            setEditingPlaceId(null);
                          }}
                        >
                          Cancel
                        </Btn>
                      )}
                      <Btn
                        variant="danger"
                        onClick={() => {
                          if (confirm("Delete this place and all its slots?")) {
                            deletePlaceMutation.mutate(p._id);
                          }
                        }}
                      >
                        Delete
                      </Btn>
                    </div>

                    {/* Expanded details / Inline edit */}
                    {isExpanded && (
                      <div className="mt-4 border-t pt-3 grid md:grid-cols-3 gap-4">
                        <div className="md:col-span-1">
                          <img
                            src={p.images?.[0] || "https://picsum.photos/seed/place/400/240"}
                            alt={p.name}
                            className="w-full h-40 object-cover rounded"
                          />
                        </div>
                        <div className="md:col-span-2 min-w-0">
                          {!isEditing ? (
                            <>
                              <div className="text-sm text-gray-700 mb-2 break-words">{p.description}</div>
                              <div className="text-xs text-gray-500">City: {p.city || "-"}</div>
                            </>
                          ) : (
                            <div className="space-y-2">
                              <input
                                className={inputBase}
                                placeholder="Name"
                                value={editPlaceForm.name}
                                onChange={(e) => setEditPlaceForm((f) => ({ ...f, name: e.target.value }))}
                              />
                              <input
                                className={inputBase}
                                placeholder="City"
                                value={editPlaceForm.city}
                                onChange={(e) => setEditPlaceForm((f) => ({ ...f, city: e.target.value }))}
                              />
                              <textarea
                                className={inputBase}
                                rows={3}
                                placeholder="Description"
                                value={editPlaceForm.description}
                                onChange={(e) => setEditPlaceForm((f) => ({ ...f, description: e.target.value }))}
                              />
                              <input
                                className={inputBase}
                                placeholder="Image URL"
                                value={editPlaceForm.imageUrl}
                                onChange={(e) => setEditPlaceForm((f) => ({ ...f, imageUrl: e.target.value }))}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {loadingPlaces && <div>Loading places…</div>}

      {/* --------------------- QUICK BOOKING (operator) --------------------- */}
      {adminView === "quick" && (
        <section className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-3">Book for client (Quick)</h2>
          <p className="text-sm text-gray-600 mb-4">
            Provide a slot ID and details to create a reservation on behalf of a client.
          </p>
          <QuickBookingPanel />
        </section>
      )}

      {/* --------------------- BATCH RESERVATIONS --------------------- */}
      {adminView === "batch" && (
        <section className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-3">Batch Reservations (Operator)</h2>
          <p className="text-sm text-gray-600 mb-4">
            Paste CSV rows or enter multiple reservations to create on behalf of clients.
          </p>
          <BatchReservationsPanel />
        </section>
      )}

      {/* --------------------- DAILY STATS --------------------- */}
      {adminView === "stats" && (
        <section className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-2">Daily Progress</h2>
          <DailyStatsPanel />
        </section>
      )}
    </div>
  );
}

/* --------------------- Helpers --------------------- */
function useApi() {
  return {
    createBulk: async (items: any[]) => {
      const { http } = await import("../lib/http");
      const res = await http.post(`/reservations/bulk`, { reservations: items });
      return res.data;
    },
    getStats: async (date?: string) => {
      const { http } = await import("../lib/http");
      const res = await http.get(`/reservations/stats/daily`, { params: { date } });
      return res.data;
    },
  };
}

function QuickBookingPanel() {
  const [slotId, setSlotId] = useState("");
  const [qty, setQty] = useState<number>(1);
  const [autoConfirm, setAutoConfirm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit() {
    try {
      if (!slotId.trim()) {
        setMsg("Provide slot id");
        return;
      }
      const res = await http.post("/reservations/bulk", {
        reservations: [
          { slotId: slotId.trim(), qty: Number(qty) || 1, customerName, customerEmail, customerContact, autoConfirm },
        ],
      });
      setMsg(`Created ${res.data.created?.length || 0} reservation(s)`);
      setSlotId("");
      setQty(1);
      setAutoConfirm(false);
      setCustomerName("");
      setCustomerEmail("");
      setCustomerContact("");
    } catch (e: any) {
      setMsg(e?.response?.data?.message || "Booking failed");
    } finally {
      setTimeout(() => setMsg(null), 4000);
    }
  }

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <input className={inputBase} placeholder="Slot ID" value={slotId} onChange={(e) => setSlotId(e.target.value)} />
          <input
            className={inputBase}
            placeholder="Quantity"
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
          />
          <label className="text-sm flex items-center gap-2">
            <input type="checkbox" checked={autoConfirm} onChange={(e) => setAutoConfirm(e.target.checked)} />
            Auto-confirm
          </label>
        </div>
        <div className="space-y-2">
          <input
            className={inputBase}
            placeholder="Customer name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <input
            className={inputBase}
            placeholder="Customer email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
          <input
            className={inputBase}
            placeholder="Contact"
            value={customerContact}
            onChange={(e) => setCustomerContact(e.target.value)}
          />
          <div className="flex gap-2 mt-2">
            <Btn variant="primary" onClick={submit}>
              Create booking
            </Btn>
            <Btn
              onClick={() => {
                setSlotId("");
                setQty(1);
                setAutoConfirm(false);
                setCustomerName("");
                setCustomerEmail("");
                setCustomerContact("");
              }}
            >
              Clear
            </Btn>
          </div>
        </div>
      </div>
      {msg && <div className="mt-2 text-sm text-gray-700">{msg}</div>}
    </div>
  );
}

function BatchReservationsPanel() {
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const api = useApi();

  function parseCSVInput(input: string) {
    const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const out: any[] = [];
    for (const line of lines) {
      const parts = line.split(",").map((p) => p.trim());
      const [slotId, qty, customerName, customerEmail, customerIdNumber, customerContact, autoConfirm] = parts;
      out.push({
        slotId,
        qty: Number(qty || 1),
        customerName,
        customerEmail,
        customerIdNumber,
        customerContact,
        autoConfirm: autoConfirm === "1" || autoConfirm === "true",
      });
    }
    return out;
  }

  async function submit() {
    try {
      const payload = parseCSVInput(text);
      if (!payload.length) {
        setMsg({ type: "error", text: "No reservations to submit" });
        return;
      }
      setMsg({ type: "success", text: "Submitting…" });
      const res = await api.createBulk(payload);
      setMsg({ type: "success", text: `Created ${res.created?.length || 0} reservations` });
      setText("");
    } catch (e: any) {
      setMsg({ type: "error", text: e?.response?.data?.message || "Bulk creation failed" });
    }
    setTimeout(() => setMsg(null), 4000);
  }

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="slotId,qty,customerName,customerEmail,customerIdNumber,customerContact,autoConfirm(1|0) — one per line"
        className="w-full h-28 border rounded p-2"
      />
      <div className="flex gap-2 mt-2">
        <Btn variant="primary" onClick={submit}>
          Create
        </Btn>
        <Btn onClick={() => setText("")}>Clear</Btn>
      </div>
      {msg && (
        <div className={`mt-2 text-sm ${msg.type === "success" ? "text-green-700" : "text-red-700"}`}>{msg.text}</div>
      )}
    </div>
  );
}

function DailyStatsPanel() {
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [stats, setStats] = useState<any>(null);
  const api = useApi();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const s = await api.getStats(date);
        if (mounted) setStats(s);
      } catch {
        // ignore
      }
    }
    load();
    const id = setInterval(load, 15000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [date]);

  return (
    <div className="space-y-4">
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 border rounded" />
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow text-center">
          <div className="text-xs text-gray-500">Total</div>
          <div className="text-xl font-semibold">{stats?.total ?? "-"}</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow text-center">
          <div className="text-xs text-gray-500">Confirmed</div>
          <div className="text-xl font-semibold text-green-700">{stats?.confirmed ?? "-"}</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg shadow text-center">
          <div className="text-xs text-gray-500">Pending</div>
          <div className="text-xl font-semibold text-yellow-700">{stats?.pending ?? "-"}</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg shadow text-center">
          <div className="text-xs text-gray-500">Failed</div>
          <div className="text-xl font-semibold text-red-700">{stats?.failed ?? "-"}</div>
        </div>
      </div>
    </div>
  );
}
