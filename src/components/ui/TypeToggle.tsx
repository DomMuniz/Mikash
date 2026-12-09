interface TypeToggleProps {
  name: string;
  label: string;
  defaultValue?: string;
  error?: string;
}

const options = [
  { value: "EXPENSE", label: "Despesa" },
  { value: "INCOME", label: "Receita" },
] as const;

export function TypeToggle({ name, label, defaultValue, error }: TypeToggleProps) {
  const errorId = `${name}-erro`;

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        {options.map((option) => (
          <label key={option.value} className="relative">
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={defaultValue === option.value}
              required
              className="peer sr-only"
            />
            <span className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-line-strong bg-surface text-sm font-semibold transition-colors peer-checked:border-primary-600 peer-checked:bg-primary-50 peer-checked:text-primary-800 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-600 peer-focus-visible:ring-offset-2">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-expense">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}