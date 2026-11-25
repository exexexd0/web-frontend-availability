import { useEffect, useState, type FormEvent } from "react";

export function ComponentFilter({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  const [draftValue, setDraftValue] = useState(value);

  useEffect(() => {
    setDraftValue(value);
  }, [value]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onChange(draftValue);
  }

  return (
    <form className="uptime-filter" onSubmit={submit} aria-label="Фильтр по доступности">
      <div className="uptime-filter__head">
        <label className="uptime-filter__label" htmlFor="uptime_filter_input">
          Минимальная доступность
        </label>
        <output className="uptime-filter__value" id="uptime_filter_value" htmlFor="uptime_filter_input">
          {draftValue}%
        </output>
      </div>
      <div className="uptime-filter__control">
        <svg className="uptime-filter__icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l3.7 3.8a1 1 0 0 1-1.4 1.4l-3.8-3.7A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z" />
        </svg>
        <input
          className="uptime-filter__input"
          id="uptime_filter_input"
          name="uptime_percent"
          type="range"
          step="0.01"
          min="0"
          max="100"
          value={draftValue}
          onChange={(event) => setDraftValue(Number(event.target.value))}
        />
      </div>
      <button className="uptime-filter__submit" type="submit" disabled={disabled}>
        Применить
      </button>
    </form>
  );
}