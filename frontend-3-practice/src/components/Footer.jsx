export default function Footer() {
  return (
    <footer className="site-footer" id="contacts">
      <div className="footer-main">
        <div className="footer-about">
          <a className="footer-brand" href="#top">ÉLAIRE</a>
          <p>Пространство красоты и гармонии в самом сердце города. Дарим моменты заботы о себе и подчеркиваем вашу уникальность.</p>
        </div>
        <div className="footer-column" id="services">
          <h2>УСЛУГИ</h2>
          <a href="#hair">Стрижки и укладки</a>
          <a href="#nails">Маникюр и педикюр</a>
          <a href="#spa">Спа и массаж</a>
        </div>
        <div className="footer-column">
          <h2>КОНТАКТЫ</h2>
          <a href="tel:+74951234567">+7 (495) 123-45-67</a>
          <span>ул. Пречистенка, 12, Москва</span>
          <span>Ежедневно: 10:00–22:00</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 ÉLAIRE Beauty &amp; Wellness. Все права защищены.</span>
        <div>
          <a href="#privacy">Политика конфиденциальности</a>
          <span aria-hidden="true">·</span>
          <a href="#offer">Публичная оферта</a>
        </div>
      </div>
    </footer>
  );
}