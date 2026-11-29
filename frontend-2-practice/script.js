/* Интерактивность страницы выбора даты и времени ÉLAIRE */
document.addEventListener("DOMContentLoaded", () => {
  const calendarGrid = document.querySelector(".calendar-grid");
  const monthTitle = document.querySelector("#calendar-title");
  const timeTitle = document.querySelector("#time-title");
  const timeHeading = document.querySelector(".time-heading .card-kicker");
  const availabilityCount = document.querySelector(".availability-count");
  const timeGrids = [...document.querySelectorAll(".time-grid")];
  const summaryValue = document.querySelector(".summary-value");
  const continueButton = document.querySelector(".continue-button");
  const monthButtons = [...document.querySelectorAll(".month-arrow")];

  if (!calendarGrid || !monthTitle || !timeTitle || timeGrids.length === 0) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = new Date(today);
  let selectedTime = null;

  const monthFormatter = new Intl.DateTimeFormat("ru-RU", {
    month: "long",
    year: "numeric"
  });
  const fullDateFormatter = new Intl.DateTimeFormat("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  const shortDateFormatter = new Intl.DateTimeFormat("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  const weekdays = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];
  const slots = ["10:00", "10:30", "11:00", "11:30", "12:00", "13:00", "14:30", "15:00", "15:30"];

  // Демо-расписание: занятые интервалы заданы локально, без сервера.
  function getBusySlots(date) {
    const day = date.getDate();
    const weekday = date.getDay();
    const busy = new Set();
    if (weekday === 0) ["10:30", "13:00"].forEach(time => busy.add(time));
    if (weekday === 1) ["11:00", "15:00"].forEach(time => busy.add(time));
    if (weekday === 2) ["10:00", "14:30"].forEach(time => busy.add(time));
    if (weekday === 3) ["11:00"].forEach(time => busy.add(time));
    if (weekday === 4) ["12:00", "15:30"].forEach(time => busy.add(time));
    if (weekday === 5) ["10:30", "14:30"].forEach(time => busy.add(time));
    if (weekday === 6) ["11:30", "15:00"].forEach(time => busy.add(time));
    if (day % 5 === 0) busy.add("13:00");
    return busy;
  }

  function sameDate(a, b) {
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  }

  function renderCalendar() {
    monthTitle.textContent = monthFormatter.format(visibleMonth);
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();

    calendarGrid.setAttribute("aria-label", `${monthFormatter.format(visibleMonth)} года`);
    calendarGrid.innerHTML = weekdays
      .map(day => `<span class="weekday">${day}</span>`)
      .join("");

    // Понедельник — первый день недели. Показываем шесть календарных рядов.
    for (let cell = 0; cell < 42; cell++) {
      let date;
      let muted = false;
      if (cell < offset) {
        date = new Date(year, month - 1, previousMonthDays - offset + cell + 1);
        muted = true;
      } else if (cell >= offset + daysInMonth) {
        date = new Date(year, month + 1, cell - offset - daysInMonth + 1);
        muted = true;
      } else {
        date = new Date(year, month, cell - offset + 1);
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = "day";
      button.textContent = date.getDate();
      button.dataset.date = toDateKey(date);
      button.setAttribute("aria-label", fullDateFormatter.format(date));

      if (muted) button.classList.add("is-muted");
      if (date < today) {
        button.disabled = true;
        button.classList.add("is-muted");
        button.setAttribute("aria-disabled", "true");
      } else {
        button.addEventListener("click", () => {
          selectedDate = new Date(date);
          selectedTime = null;
          renderCalendar();
          renderTimeSlots();
        });
      }

      if (sameDate(date, selectedDate)) {
        button.classList.add("is-selected");
        button.setAttribute("aria-current", "date");
      }

      if (!muted && date >= today && getBusySlots(date).size < slots.length) {
        button.classList.add("has-availability");
      }
      calendarGrid.append(button);
    }

    monthButtons[0].disabled =
      visibleMonth.getFullYear() === today.getFullYear() &&
      visibleMonth.getMonth() === today.getMonth();
    monthButtons[0].setAttribute("aria-disabled", String(monthButtons[0].disabled));
  }

  function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function renderTimeSlots() {
    const busySlots = getBusySlots(selectedDate);
    const available = slots.filter(time => !busySlots.has(time));

    timeHeading.textContent = shortDateFormatter.format(selectedDate).toLocaleUpperCase("ru-RU");
    timeTitle.textContent = "Доступное время";
    availabilityCount.textContent = `${available.length} свободных мест`;

    const morning = slots.filter(time => Number(time.slice(0, 2)) < 12);
    const afternoon = slots.filter(time => Number(time.slice(0, 2)) >= 12);

    [morning, afternoon].forEach((periodSlots, index) => {
      const grid = timeGrids[index];
      if (!grid) return;
      grid.innerHTML = "";
      periodSlots.forEach(time => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "time-slot";
        button.textContent = time;
        button.setAttribute("aria-pressed", String(selectedTime === time));

        if (busySlots.has(time)) {
          button.classList.add("is-busy");
          button.disabled = true;
          button.setAttribute("aria-disabled", "true");
        } else {
          if (selectedTime === time) button.classList.add("is-selected");
          button.addEventListener("click", () => {
            selectedTime = time;
            renderTimeSlots();
          });
        }
        grid.append(button);
      });
    });

    updateSummary();
  }

  function updateSummary() {
    if (selectedTime) {
      summaryValue.innerHTML =
        `${fullDateFormatter.format(selectedDate)} <span>·</span> ${selectedTime}`;
      continueButton.classList.remove("is-disabled");
      continueButton.removeAttribute("aria-disabled");
      continueButton.setAttribute("href", "#confirmation");
    } else {
      summaryValue.textContent = `${fullDateFormatter.format(selectedDate)} · выберите время`;
      continueButton.classList.add("is-disabled");
      continueButton.setAttribute("aria-disabled", "true");
      continueButton.setAttribute("href", "#");
    }
  }

  monthButtons[0].addEventListener("click", () => {
    if (monthButtons[0].disabled) return;
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    renderCalendar();
  });

  monthButtons[1].addEventListener("click", () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    renderCalendar();
  });

  // На старте открывается текущий месяц и сегодняшняя дата.
  renderCalendar();
  renderTimeSlots();
});
