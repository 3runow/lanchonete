import { useCart } from '../context/CartContext';
import './Cart.css';

export default function Cart({ onClose, onCheckout }) {
  const { items, total, dispatch } = useCart();

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-drawer" onClick={e => e.stopPropagation()}>
        <div className="cart-header">
          <h2>🛒 Seu Pedido</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="empty-icon">🍔</span>
            <p>Seu carrinho está vazio</p>
            <small>Adicione itens do cardápio!</small>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map(item => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div className="cart-item-info">
                    <p className="cart-item-name">{item.name}</p>
                    <p className="cart-item-price">
                      R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                  <div className="cart-item-qty">
                    <button onClick={() => dispatch({ type: 'DECREASE', id: item.cartKey ?? item.id })}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => dispatch({ type: 'INCREASE', id: item.cartKey ?? item.id })}>+</button>
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => dispatch({ type: 'REMOVE_ITEM', id: item.cartKey ?? item.id })}
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total</span>
                <span className="total-value">
                  R$ {total.toFixed(2).replace('.', ',')}
                </span>
              </div>
              <button className="checkout-btn" onClick={onCheckout}>
                Finalizar Pedido 🚀
              </button>
              <button className="clear-btn" onClick={() => dispatch({ type: 'CLEAR' })}>
                Limpar carrinho
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
