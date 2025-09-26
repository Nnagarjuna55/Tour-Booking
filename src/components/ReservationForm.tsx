import { useState } from "react";

export default function ReservationForm({
  onSubmit,
  max = 10,
}: {
  onSubmit: (payload: { qty: number; customerName?: string; customerEmail?: string; customerIdNumber?: string; customerContact?: string }) => void;
  max?: number;
}) {
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [contact, setContact] = useState("");

  return (
    <div className="bg-white rounded-2xl p-4 shadow space-y-3">
      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-600">Quantity</label>
        <input
          type="number"
          min={1}
          max={max}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          className="w-24 px-3 py-2 rounded-lg border"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 rounded-lg border" />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 rounded-lg border" />
        <input placeholder="ID Number" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className="px-3 py-2 rounded-lg border" />
        <input placeholder="Contact" value={contact} onChange={(e) => setContact(e.target.value)} className="px-3 py-2 rounded-lg border" />
      </div>

      <div className="flex">
        <button
          type="button"
          onClick={() => onSubmit({ qty, customerName: name, customerEmail: email, customerIdNumber: idNumber, customerContact: contact })}
          className="ml-auto px-4 py-2 rounded-xl bg-blue-600 text-white"
        >
          Confirm booking
        </button>
      </div>
    </div>
  );
}
