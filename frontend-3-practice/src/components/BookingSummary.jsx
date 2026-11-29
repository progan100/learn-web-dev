import { formatSelectedDate } from "../data/date.js";

export default function BookingSummary({ selectedDay, selectedMonth, selectedYear, selectedTime }) {
  const dateLabel = formatSelectedDate(selectedDay, selectedMonth, selectedYear);
  const isReady = Boolean(selectedDay && selectedTime);

  return (
    <section className="selection-summary" aria-label="Сводка выбранного времени">
      <div className="summary-icon" aria-hidden="true">✓</div>
      <div className="summary-copy">
        <span className="summary-label">ВЫ ВЫБРАЛИ</span>
        <p className="summary-value">
          {selectedDay ? dateLabel : "Выберите дату"}
          {selectedTime ? <> <span>·</span> {selectedTime}</> : ""}
        </p>
      </div>
      <a
        className={`continue-button ${isReady ? "" : "is-disabled"}`}
        href={isReady ? "#confirmation" : "#"}
        aria-disabled={!isReady}
        onClick={(event) => {
          if (!isReady) event.preventDefault();
        }}
      >
        Далее <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}