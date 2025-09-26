export default function SlotCard({
  startTime,
  endTime,
  price,
  remaining,
  onBook,
}: {
  startTime: string;
  endTime: string;
  price: number;
  remaining: number;
  onBook: () => void;
}) {
  const color =
    remaining === 0 ? "bg-gray-100 text-gray-500" :
    remaining <= 10 ? "bg-yellow-100 text-yellow-900" :
    "bg-green-100 text-green-900";

  return (
    <div className="rounded-2xl p-4 shadow bg-white flex items-center justify-between">
      <div>
        <div className="font-semibold">{startTime} - {endTime}</div>
        <div className="text-sm text-gray-600">${price.toFixed(2)}</div>
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-xs px-2 py-1 rounded-full ${color}`}>
          {remaining === 0 ? "Sold out" : `${remaining} left`}
        </span>
        <button
          type="button"
          className="px-3 py-2 rounded-xl border disabled:opacity-50"
          onClick={onBook}
          disabled={remaining === 0}
        >
          Book
        </button>
      </div>
    </div>
  );
}
