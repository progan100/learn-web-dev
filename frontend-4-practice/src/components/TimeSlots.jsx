export default function TimeSlots({
  slots,
  selectedTime,
  selectedDay,
  selectedMonth,
  selectedYear,
  onSelectTime
}) {
  const morning = slots.filter((slot) => Number(slot.time.slice(0, 2)) < 12);
  const afternoon = slots.filter((slot) => Number(slot.time.slice(0, 2)) >= 12);
  const availableCount = slots.filter((slot) => slot.available).length;
  const selectedDateLabel = selectedDay
    ? new Intl.DateTimeFormat("ru-RU", {
        weekday: "long",
        day: "numeric",
        month: "long"
      }).format(new Date(selectedYear, selectedMonth, selectedDay)).toLocaleUpperCase("ru-RU")
    : "ВЫБЕРИТЕ ДЕНЬ";

  function renderGroup(items, title, icon, className = "") {
    return (
      <>
        <div className={`time-period ${className}`}>
          <span className="period-icon" aria-hidden="true">{icon}</span>
          <span>{title}</span>
          <span className="period-line" />
        </div>
        <div className="time-grid" aria-label={`${title}: время`}>
          {items.map((slot) => (
            <button
              className={[
                "time-slot",
                !slot.available ? "is-busy" : "",
                selectedTime === slot.time ? "is-selected" : ""
              ].filter(Boolean).join(" ")}
              type="button"
              key={slot.time}
              disabled={!slot.available}
              aria-disabled={!slot.available}
              aria-pressed={selectedTime === slot.time}
              onClick={() => onSelectTime(slot.time)}
            >
              {slot.time}
            </button>
          ))}
        </div>
      </>
    );
  }

  return (
    <section className="time-card" aria-labelledby="time-title">
      <div className="card-heading time-heading">
        <div>
          <p className="card-kicker">{selectedDateLabel}</p>
          <h2 id="time-title">Доступное время</h2>
        </div>
        <span className="availability-count">{availableCount} свободных мест</span>
      </div>
      {renderGroup(morning, "Утро", "☀")}
      {renderGroup(afternoon, "День", "◷", "afternoon-period")}
      <p className="busy-note"><span className="busy-swatch" aria-hidden="true" />Время занято</p>
    </section>
  );
}