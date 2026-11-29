import { useState } from "react";
import Header from "./components/Header.jsx";
import PageHeading from "./components/PageHeading.jsx";
import CalendarCard from "./components/CalendarCard.jsx";
import TimeSlots from "./components/TimeSlots.jsx";
import BookingSummary from "./components/BookingSummary.jsx";
import Footer from "./components/Footer.jsx";
import { getSlotsForDate } from "./data/date.js";

export default function App() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedTime, setSelectedTime] = useState(null);
  const [slots, setSlots] = useState(() =>
    getSlotsForDate(today.getDate(), today.getMonth(), today.getFullYear())
  );

  function handleDayClick(day) {
    setSelectedDay(day);
    setSelectedTime(null);
    setSlots(getSlotsForDate(day, currentMonth, currentYear));
  }

  function handleTimeClick(time) {
    setSelectedTime(time);
  }

  function handleMonthChange(direction) {
    const nextDate = new Date(currentYear, currentMonth + direction, 1);
    const firstDayOfCurrentMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    if (nextDate < firstDayOfCurrentMonth) return;

    const daysInNextMonth = new Date(
      nextDate.getFullYear(), nextDate.getMonth() + 1, 0
    ).getDate();
    const nextSelectedDay = selectedDay
      ? Math.min(selectedDay, daysInNextMonth)
      : null;

    setCurrentMonth(nextDate.getMonth());
    setCurrentYear(nextDate.getFullYear());
    setSelectedDay(nextSelectedDay);
    setSelectedTime(null);
    setSlots(nextSelectedDay
      ? getSlotsForDate(nextSelectedDay, nextDate.getMonth(), nextDate.getFullYear())
      : []);
  }

  return (
    <div className="site-shell">
      <Header />
      <main className="booking-main" id="top">
        <PageHeading />
        <section className="booking-content" aria-label="Календарь и свободное время">
          <CalendarCard
            currentMonth={currentMonth}
            currentYear={currentYear}
            selectedDay={selectedDay}
            selectedMonth={currentMonth}
            selectedYear={currentYear}
            today={today}
            onSelectDay={handleDayClick}
            onChangeMonth={handleMonthChange}
          />
          <TimeSlots
            slots={slots}
            selectedTime={selectedTime}
            selectedDay={selectedDay}
            selectedMonth={currentMonth}
            selectedYear={currentYear}
            onSelectTime={handleTimeClick}
          />
        </section>
        <BookingSummary
          selectedDay={selectedDay}
          selectedMonth={currentMonth}
          selectedYear={currentYear}
          selectedTime={selectedTime}
        />
        <p className="privacy-note">Бесплатная отмена записи за 24 часа до визита</p>
      </main>
      <Footer />
    </div>
  );
}