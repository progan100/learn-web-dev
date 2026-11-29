class Appointment:
    """Класс записи клиента к мастеру."""

    def __init__(self, client_name: str, master_id: int,
                 service_id: int, time: str):
        self.client_name = client_name
        self.master_id = master_id
        self.service_id = service_id
        self.time = time


appointments = []


def create_appointment(client_name: str, master_id: int,
                       service_id: int, time: str) -> Appointment | None:
    # Проверяем, что все поля заполнены.
    if not client_name or not client_name.strip():
        return None
    if master_id is None or service_id is None:
        return None
    if not time:
        return None

    # Проверяем формат времени и часы работы салона: с 08:00 до 20:00.
    try:
        hours, minutes = map(int, time.split(":"))
        if not (0 <= hours <= 23 and 0 <= minutes <= 59):
            return None
    except (ValueError, AttributeError):
        return None

    time_in_minutes = hours * 60 + minutes
    if not (8 * 60 <= time_in_minutes <= 20 * 60):
        return None

    appointment = Appointment(client_name, master_id, service_id, time)
    appointments.append(appointment)
    return appointment


# Проверка задания 1: создаём две записи.
first_appointment = create_appointment("Иванова А.А.", 1, 1, "10:00")
second_appointment = create_appointment("Петрова А.А.", 2, 1, "11:00")

print("Список записей:")
for appointment in appointments:
    print(appointment.client_name, appointment.time)

# Проверка задания 1: запись с незаполненным полем не создаётся.
no_correct_appointment = create_appointment("", 1, 1, "12:00")
print("Количество записей после неполной заявки:", len(appointments))

# Проверка задания 2: время вне часов работы не принимается.
outside_working_hours = create_appointment("Сидорова А.А.", 1, 1, "00:00")
print("Количество записей после заявки на 00:00:", len(appointments))
