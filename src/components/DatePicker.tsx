export default function DatePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      type="date"
      className="px-3 py-2 rounded-lg border"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
