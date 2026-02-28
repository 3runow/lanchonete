import './Hero.css';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-overlay" />
      <div className="hero-content">
        <p className="hero-tagline">🔥 Entrega rápida na sua porta</p>
        <h1 className="hero-title">
          Hambúrguers<br />
          <span className="hero-highlight">Artesanais</span>
        </h1>
        <p className="hero-subtitle">
          Blends premium, ingredientes frescos,<br />sabor que você nunca esquece.
        </p>
        <a href="#menu" className="hero-btn">
          Ver Cardápio 🍔
        </a>
        <div className="hero-stats">
          <div className="stat">
            <span className="stat-num">★ 4.9</span>
            <span className="stat-label">Avaliação</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-num">30min</span>
            <span className="stat-label">Entrega</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-num">+5k</span>
            <span className="stat-label">Pedidos</span>
          </div>
        </div>
      </div>
    </section>
  );
}
