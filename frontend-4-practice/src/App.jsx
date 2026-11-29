import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import PageHeading from "./components/PageHeading.jsx";
import CalendarCard from "./components/CalendarCard.jsx";
import TimeSlots from "./components/TimeSlots.jsx";
import BookingSummary from "./components/BookingSummary.jsx";
import Footer from "./components/Footer.jsx";
import { fetchToday, fetchSlots } from "./api.js";

export default function App() {
  // Дата «сегодня» приходит с сервера, а не берётся с компьютера.
  const [today, setToday] = useState(null);
  const [loadingToday, setLoadingToday] = useState(true);
  const [errorToday, setErrorToday] = useState(null);

  // Состояние календаря.
  const [currentMonth, setCurrentMonth] = useState(null);
  const [currentYear, setCurrentYear] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // Состояние загрузки расписания.
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [errorSlots, setErrorSlots] = useState(null);

  // 1. При открытии страницы получаем дату с сервера.
  useEffect(() => {
    let isActive = true;

    async function loadToday() {
      try {
        setLoadingToday(true);
        setErrorToday(null);
        const data = await fetchToday();
        if (!isActive) return;

        setToday(new Date(data.year, data.month, data.day));
        setCurrentMonth(data.month);
        setCurrentYear(data.year);
        setSelectedDay(data.day);
      } catch (error) {
        if (isActive) setErrorToday(error.message || "Не удалось загрузить дату");
      } finally {
        if (isActive) setLoadingToday(false);
      }
    }

    loadToday();
    return () => {
      isActive = false;
    };
  }, []);

  // 2. Загружаем слоты при первой загрузке даты и при каждом её изменении.
  // Флаг isActive не позволяет старому ответу перезаписать новые данные,
  // если пользователь быстро переключает даты.
  useEffect(() => {
    if (!today || selectedDay === null || currentMonth === null || currentYear === null) {
      return undefined;
    }

    let isActive = true;
    const requestedDate = {
      day: selectedDay,
      month: currentMonth,
      year: currentYear
    };

    async function loadSlots() {
      try {
        setLoadingSlots(true);
        setErrorSlots(null);
        setSlots([]);
        const response = await fetchSlots(requestedDate);

        if (!isActive) return;

        // Дополнительная проверка даты из ответа сервера.
        const sameDate = response.date &&
          response.date.day === requestedDate.day &&
          response.date.month === requestedDate.month &&
          response.date.year === requestedDate.year;

        if (!sameDate) {
          throw new Error("Сервер вернул расписание для другой даты");
        }

        setSlots(response.slots);
      } catch (error) {
        if (isActive) setErrorSlots(error.message || "Не удалось загрузить слоты");
      } finally {
        if (isActive) setLoadingSlots(false);
      }
    }

    loadSlots();
    return () => {
      isActive = false;
    };
  }, [today, selectedDay, currentMonth, currentYear]);

  function handleDayClick(day) {
    setSelectedDay(day);
    setSelectedTime(null);
  }

  function handleTimeClick(time) {
    setSelectedTime(time);
  }

  function handleMonthChange(direction) {
    const nextDate = new Date(currentYear, currentMonth + direction, 1);
    const firstDayOfTodayMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    if (nextDate < firstDayOfTodayMonth) return;

    const daysInNextMonth = new Date(
      nextDate.getFullYear(),
      nextDate.getMonth() + 1,
      0
    ).getDate();
    const nextSelectedDay = Math.min(selectedDay, daysInNextMonth);

    setCurrentMonth(nextDate.getMonth());
    setCurrentYear(nextDate.getFullYear());
    setSelectedDay(nextSelectedDay);
    setSelectedTime(null);
  }

  return (
    <div className="site-shell">
      <Header />
      <main className="booking-main" id="top">
        <PageHeading />

        {loadingToday && (
          <div className="request-message" role="status">Загрузка даты...</div>
        )}

        {!loadingToday && errorToday && (
          <div className="request-message request-error" role="alert">
            Не удалось загрузить дату: {errorToday}
          </div>
        )}

        {!loadingToday && !errorToday && today && (
          <>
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

              {loadingSlots ? (
                <section className="time-card" aria-live="polite">
                  <div className="card-heading time-heading">
                    <div>
                      <p className="card-kicker">ЗАГРУЗКА</p>
                      <h2>Доступное время</h2>
                    </div>
                  </div>
                  <div className="request-message">Загрузка свободного времени...</div>
                </section>
              ) : errorSlots ? (
                <section className="time-card" aria-live="assertive">
                  <div className="card-heading time-heading">
                    <div>
                      <p className="card-kicker">ОШИБКА</p>
                      <h2>Доступное время</h2>
                    </div>
                  </div>
                  <div className="request-message request-error">
                    Не удалось загрузить слоты: {errorSlots}
                  </div>
                </section>
              ) : (
                <TimeSlots
                  slots={slots}
                  selectedTime={selectedTime}
                  selectedDay={selectedDay}
                  selectedMonth={currentMonth}
                  selectedYear={currentYear}
                  onSelectTime={handleTimeClick}
                />
              )}
            </section>

            <BookingSummary
              selectedDay={selectedDay}
              selectedMonth={currentMonth}
              selectedYear={currentYear}
              selectedTime={selectedTime}
            />
            <p className="privacy-note">Бесплатная отмена записи за 24 часа до визита</p>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
