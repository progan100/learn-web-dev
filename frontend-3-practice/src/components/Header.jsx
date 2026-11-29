export default function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="ÉLAIRE — на главную">ÉLAIRE</a>
      <nav className="main-nav" aria-label="Главная навигация">
        <a href="#services">Услуги</a>
        <a href="#masters">Мастера</a>
        <a href="#reviews">Отзывы</a>
        <a href="#contacts">Контакты</a>
      </nav>
      <a className="login-link" href="#login">Войти</a>
    </header>
  );
}