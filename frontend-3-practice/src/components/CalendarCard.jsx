import { DAYS_OF_WEEK, MONTHS_NOMINATIVE, buildCalendarGrid, isDateSelectable } from "../data/date.js";

export default function CalendarCard({
  currentMonth,
  currentYear,
  selectedDay,
  selectedMonth,
  selectedYear,
  today,
  onSelectDay,
  onChangeMonth
}) {
  const cells = buildCalendarGrid(currentYear, currentMonth);
  const previousDisabled =
    currentYear === today.getFullYear() && currentMonth === today.getMonth();

  return (
    <section className="calendar-card" aria-labelledby="calendar-title">
      <div className="card-heading">
        <div>
          <p className="card-kicker">ВЫБЕРИТЕ ДЕНЬ</p>
          <h2 id="calendar-title">{MONTHS_NOMINATIVE[currentMonth]} {currentYear}</h2>
        </div>
        <div className="month-controls" aria-label="Переключение месяца">
          <button
            className="month-arrow"
            type="button"
            aria-label="Предыдущий месяц"
            disabled={previousDisabled}
            onClick={() => onChangeMonth(-1)}
          >‹</button>
          <button
            className="month-arrow"
            type="button"
            aria-label="Следующий месяц"
            onClick={() => onChangeMonth(1)}
          >›</button>
        </div>
      </div>

      <div className="calendar-grid" role="group" aria-label={`${MONTHS_NOMINATIVE[currentMonth]} ${currentYear} года`}>
        {DAYS_OF_WEEK.map((weekday) => (
          <span className="weekday" key={weekday}>{weekday}</span>
        ))}
        {cells.map((cell, index) => {
          const selectable = !cell.muted && isDateSelectable(
            cell.day, cell.month, cell.year, today
          );
          const selected = selectedDay === cell.day &&
            selectedMonth === cell.month && selectedYear === cell.year;
          const classes = [
            "day",
            cell.muted ? "is-muted" : "",
            selected ? "is-selected" : "",
            selectable ? "has-availability" : ""
          ].filter(Boolean).join(" ");

          return (
            <button
              className={classes}
              key={`${cell.year}-${cell.month}-${cell.day}-${index}`}
              type="button"
              disabled={!selectable}
              aria-current={selected ? "date" : undefined}
              onClick={() => onSelectDay(cell.day)}
            >
              {cell.day}
            </button>
          );
        })}
      </div>

      <div className="calendar-legend" aria-label="Обозначения календаря">
        <span><i className="legend-dot dot-available" />Есть свободное время</span>
        <span><i className="legend-dot dot-selected" />Выбранная дата</span>
      </div>
    </section>
  );
}