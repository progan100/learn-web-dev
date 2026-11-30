"""
Backend — Задание 4. Pydantic-модель ServiceCreate и POST /services

Установка (если библиотеки ещё не установлены):
    py -m pip install fastapi "uvicorn[standard]" sqlalchemy

Запуск:
    py -m uvicorn solution_backend_task4:app --reload

Документация API:
    http://127.0.0.1:8000/docs
"""

from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import create_engine, String, Float, ForeignKey, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker


# Подключение к SQLite
DATABASE_URL = "sqlite:///./salon.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


# SQLAlchemy-модель мастера (из предыдущего задания)
class Master(Base):
    __tablename__ = "masters"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    specialization: Mapped[str] = mapped_column(String(100), nullable=False)


# SQLAlchemy-модель категории
class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)


# SQLAlchemy-модель услуги
class Service(Base):
    __tablename__ = "services"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str] = mapped_column("desc", String(100), nullable=False)
    duration: Mapped[int] = mapped_column(nullable=False)
    price: Mapped[float] = mapped_column(Float, nullable=False)


# Pydantic-модель для создания услуги
class ServiceCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    categoryId: int = Field(gt=0)
    title: str = Field(min_length=1, max_length=100)
    desc: str = Field(min_length=1, max_length=100)
    duration: int = Field(ge=30, le=180)
    price: float = Field(gt=0)

    @field_validator("title", "desc")
    @classmethod
    def text_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Поле не может быть пустым")
        return value


# Создание таблиц
Base.metadata.create_all(bind=engine)


# Добавление начальных данных при первом запуске
with SessionLocal() as session:
    if session.scalar(select(Master.id).limit(1)) is None:
        session.add_all([
            Master(id=1, name="Анна", specialization="Парикмахер"),
            Master(id=2, name="Мария", specialization="Визажист"),
        ])

    if session.scalar(select(Category.id).limit(1)) is None:
        session.add_all([
            Category(id=1, name="Стрижки и укладки"),
            Category(id=2, name="Маникюр и педикюр"),
            Category(id=3, name="Брови и ресницы"),
            Category(id=4, name="Спа-процедуры"),
        ])

    session.commit()


app = FastAPI(title="Salon API")


@app.get("/masters")
def get_masters(specialization: str | None = None):
    """Получить список мастеров, при необходимости — по специализации."""
    with SessionLocal() as session:
        query = select(Master)
        if specialization:
            query = query.where(Master.specialization == specialization)
        masters = session.scalars(query.order_by(Master.id)).all()
        return [
            {
                "id": master.id,
                "name": master.name,
                "specialization": master.specialization,
            }
            for master in masters
        ]


@app.get("/masters/{master_id}")
def get_master(master_id: int):
    """Получить мастера по ID."""
    with SessionLocal() as session:
        master = session.get(Master, master_id)
        if master is None:
            raise HTTPException(status_code=404, detail="Not Found")
        return {
            "id": master.id,
            "name": master.name,
            "specialization": master.specialization,
        }


@app.post("/services", status_code=status.HTTP_201_CREATED)
def create_service(service_data: ServiceCreate):
    """Создать услугу, если категория существует и данные прошли валидацию."""
    with SessionLocal() as session:
        category = session.get(Category, service_data.categoryId)
        if category is None:
            raise HTTPException(
                status_code=404,
                detail="Category not found",
            )

        service = Service(
            category_id=service_data.categoryId,
            title=service_data.title,
            description=service_data.desc,
            duration=service_data.duration,
            price=service_data.price,
        )
        session.add(service)
        session.commit()
        session.refresh(service)

        return {
            "id": service.id,
            "categoryId": service.category_id,
            "title": service.title,
            "desc": service.description,
            "duration": service.duration,
            "price": service.price,
        }
