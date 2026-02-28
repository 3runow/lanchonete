import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer" id="sobre">
      <div className="footer-inner">
        <div className="footer-brand">
          <a href="/" className="footer-logo">🍔 BurgerDrop</a>
          <p>Hambúrguers artesanais entregues<br />na sua porta, quentes e saborosos.</p>
        </div>
        <div className="footer-info">
          <h4>Horário</h4>
          <p>Seg – Sex: 11h – 23h</p>
          <p>Sáb – Dom: 11h – 00h</p>
        </div>
        <div className="footer-info">
          <h4>Contato</h4>
          <p>📍 Rua dos Sabores, 42 — SP</p>
          <p>📞 (11) 98765-4321</p>
          <p>📧 oi@burgerdrop.com</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 BurgerDrop — Todos os direitos reservados</p>
        <a href="/admin" className="admin-link">Admin</a>
      </div>
    </footer>
  );
}
