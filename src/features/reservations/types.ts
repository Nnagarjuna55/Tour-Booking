export type Reservation = {
  _id: string;
  slotId: string | any; // populated in API
  qty: number;
  status: "PENDING" | "CONFIRMED" | "FAILED";
  idempotencyKey: string;
};
