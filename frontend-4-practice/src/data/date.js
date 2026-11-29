export const MONTHS_NOMINATIVE = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

export const MONTHS_GENITIVE = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

export const DAYS_OF_WEEK = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

export function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < offset; i += 1) {
    cells.push({
      day: new Date(year, month, 0).getDate() - offset + i + 1,
      month: month - 1,
      year,
      muted: true
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, month, year, muted: false });
  }

  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    cells.push({ day: nextDay, month: month + 1, year, muted: true });
    nextDay += 1;
  }

  return cells;
}

export function compareDates(first, second) {
  const firstDate = new Date(first.year, first.month, first.day);
  const secondDate = new Date(second.year, second.month, second.day);
  return firstDate.getTime() - secondDate.getTime();
}

export function isDateSelectable(day, month, year, today) {
  return compareDates(
    { day, month, year },
    { day: today.getDate(), month: today.getMonth(), year: today.getFullYear() }
  ) >= 0;
}

export function formatSelectedDate(day, month, year) {
  if (!day) return "Дата не выбрана";
  const date = new Date(year, month, day);
  const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "long" }).format(date);
  return `${weekday}, ${day} ${MONTHS_GENITIVE[month]} ${year}`;
}

export function getSlotsForDate(day, month, year) {
  const date = new Date(year, month, day);
  const weekday = date.getDay();
  const allTimes = [
    "10:00", "10:30", "11:00", "11:30",
    "12:00", "13:00", "14:30", "15:00", "15:30"
  ];

  const busyByWeekday = {
    0: ["10:30", "13:00"],
    1: ["11:00", "15:00"],
    2: ["10:00", "14:30"],
    3: ["11:00"],
    4: ["12:00", "15:30"],
    5: ["10:30", "14:30"],
    6: ["11:30", "15:00"]
  };

  const busy = new Set(busyByWeekday[weekday] || []);
  if (day % 5 === 0) busy.add("13:00");

  return allTimes.map((time) => ({
    time,
    available: !busy.has(time)
  }));
}