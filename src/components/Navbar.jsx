import { useState } from 'react';
import { useCart } from '../context/CartContext';
import Cart from './Cart';
import CheckoutForm from './CheckoutForm';
import './Navbar.css';

export default function Navbar() {
  const { count } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <>
      <nav className="navbar">
        <div className="navbar-logo">
          <span className="logo-icon">🍔</span>
          <span className="logo-text">BurgerDrop</span>
        </div>
        <div className="navbar-links">
          <a href="#menu">Cardápio</a>
          <a href="#sobre">Sobre</a>
        </div>
        <button className="cart-btn" onClick={() => setCartOpen(true)}>
          <span className="cart-icon">🛒</span>
          <span className="cart-label">Carrinho</span>
          {count > 0 && <span className="cart-badge">{count}</span>}
        </button>
      </nav>

      {cartOpen && (
        <Cart
          onClose={() => setCartOpen(false)}
          onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
        />
      )}
      {checkoutOpen && (
        <CheckoutForm onClose={() => setCheckoutOpen(false)} />
      )}
    </>
  );
}
