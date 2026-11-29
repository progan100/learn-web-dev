export default function PageHeading() {
  return (
    <div className="page-heading">
      <div className="heading-copy">
        <a className="back-link" href="#services" aria-label="Вернуться к выбору услуги">
          <span aria-hidden="true">←</span>
        </a>
        <div>
          <p className="eyebrow">ЗАПИСЬ В ÉLAIRE</p>
          <h1>Выбор даты и времени</h1>
          <p className="heading-note">Выберите удобный день и свободное время для визита</p>
        </div>
      </div>
      <ol className="progress-steps" aria-label="Этапы записи">
        <li className="progress-step is-complete">
          <span className="step-number" aria-hidden="true">✓</span>
          <span className="step-caption">Услуга</span>
        </li>
        <li className="progress-connector" aria-hidden="true" />
        <li className="progress-step is-current" aria-current="step">
          <span className="step-number">2</span>
          <span className="step-caption">Дата и время</span>
        </li>
        <li className="progress-connector" aria-hidden="true" />
        <li className="progress-step">
          <span className="step-number">3</span>
          <span className="step-caption">Подтверждение</span>
        </li>
      </ol>
    </div>
  );
}