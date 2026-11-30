"""
Backend — Задание 2. Категории услуг

Обработчики:
    GET /categories
    GET /categories/{category_id}

Названия категорий и количество услуг соответствуют примеру из задания.
Названия отдельных услуг — тестовые данные, так как в условии они не указаны.
"""

categories = [
    {"id": 1, "name": "Стрижки и укладки", "services": [
        "Женская стрижка", "Мужская стрижка", "Детская стрижка",
        "Укладка", "Вечерняя укладка"
    ]},
    {"id": 2, "name": "Маникюр и педикюр", "services": [
        "Маникюр", "Педикюр", "Покрытие гель-лаком",
        "Снятие покрытия", "Уход за руками"
    ]},
    {"id": 3, "name": "Брови и ресницы", "services": [
        "Коррекция бровей", "Окрашивание бровей",
        "Ламинирование бровей", "Ламинирование ресниц"
    ]},
    {"id": 4, "name": "Спа-процедуры", "services": [
        "Спа для рук", "Спа для ног",
        "Уходовая процедура", "Расслабляющая процедура"
    ]},
]


def get_categories():
    """GET /categories — список категорий с количеством услуг."""
    result = []
    for category in categories:
        result.append({
            "id": category["id"],
            "name": category["name"],
            "servicesCount": len(category["services"]),
        })
    return 200, result


def get_category(category_id: int):
    """GET /categories/{category_id} — информация об одной категории."""
    for category in categories:
        if category["id"] == category_id:
            return 200, {
                "id": category["id"],
                "name": category["name"],
                "servicesCount": len(category["services"]),
            }
    return 404, "Category not found"


if __name__ == "__main__":
    # Проверка GET /categories
    status_code, response = get_categories()
    print("GET /categories")
    print("Status code:", status_code)
    for item in response:
        print(item)

    # Проверка GET /categories/1
    status_code, response = get_category(1)
    print("\nGET /categories/1")
    print("Status code:", status_code)
    print(response)

    # Проверка GET /categories/99 — категория не найдена
    status_code, response = get_category(99)
    print("\nGET /categories/99")
    print("Status code:", status_code)
    print(response)
