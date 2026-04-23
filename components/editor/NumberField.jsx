export default function NumberField({
  label,
  value,
  onChange,
  min = "0",
  max = "100",
  step = "0.1"
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
