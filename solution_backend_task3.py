"""
Backend — Задание 3. Модель Master и API на SQLAlchemy

Запуск:
    pip install fastapi "uvicorn[standard]" sqlalchemy
    uvicorn solution_backend_task3:app --reload

После запуска документация API:
    http://127.0.0.1:8000/docs
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine, String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker


# Подключение к SQLite
DATABASE_URL = "sqlite:///./salon.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


# Базовый класс SQLAlchemy
class Base(DeclarativeBase):
    pass


# Модель мастера и таблица masters
class Master(Base):
    __tablename__ = "masters"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    specialization: Mapped[str] = mapped_column(String(100), nullable=False)


# Схема ответа API
class MasterResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    specialization: str


# Создание таблицы в базе данных
Base.metadata.create_all(bind=engine)


# Добавление исходных данных из задания при первом запуске.
# Если таблица уже заполнена, повторно мастера не добавляются.
with SessionLocal() as session:
    masters_exist = session.scalar(select(Master.id).limit(1))
    if masters_exist is None:
        session.add_all([
            Master(id=1, name="Анна", specialization="Парикмахер"),
            Master(id=2, name="Мария", specialization="Визажист"),
        ])
        session.commit()


app = FastAPI(title="Salon Masters API")


@app.get("/masters", response_model=list[MasterResponse])
def get_masters(specialization: str | None = None):
    """Получить всех мастеров или отфильтровать по специализации."""
    with SessionLocal() as session:
        query = select(Master)

        if specialization:
            query = query.where(Master.specialization == specialization)

        masters = session.scalars(query.order_by(Master.id)).all()
        return masters


@app.get("/masters/{master_id}", response_model=MasterResponse)
def get_master(master_id: int):
    """Получить одного мастера по ID."""
    with SessionLocal() as session:
        master = session.get(Master, master_id)

        if master is None:
            raise HTTPException(status_code=404, detail="Not Found")

        return master
