import { useState } from 'react';
import { menuItems, categories } from '../data/menu';
import FoodCard from './FoodCard';
import './Menu.css';

export default function Menu() {
  const [active, setActive] = useState('Todos');

  const filtered = active === 'Todos'
    ? menuItems
    : menuItems.filter(i => i.category === active);

  return (
    <section className="menu-section" id="menu">
      <div className="menu-header">
        <p className="menu-label">🍔 Nosso Cardápio</p>
        <h2 className="menu-title">Escolha o seu favorito</h2>
      </div>

      <div className="category-tabs">
        {categories.map(cat => (
          <button
            key={cat}
            className={`cat-btn ${active === cat ? 'active' : ''}`}
            onClick={() => setActive(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="menu-grid">
        {filtered.map(item => (
          <FoodCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
