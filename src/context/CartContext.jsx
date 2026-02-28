import { createContext, useContext, useReducer } from 'react';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const key = action.item.cartKey ?? action.item.id;
      const existing = state.items.find(i => (i.cartKey ?? i.id) === key);
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            (i.cartKey ?? i.id) === key ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { ...state, items: [...state.items, { ...action.item, quantity: 1 }] };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => (i.cartKey ?? i.id) !== action.id) };
    case 'INCREASE':
      return {
        ...state,
        items: state.items.map(i =>
          (i.cartKey ?? i.id) === action.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      };
    case 'DECREASE': {
      const item = state.items.find(i => (i.cartKey ?? i.id) === action.id);
      if (item.quantity === 1) {
        return { ...state, items: state.items.filter(i => (i.cartKey ?? i.id) !== action.id) };
      }
      return {
        ...state,
        items: state.items.map(i =>
          (i.cartKey ?? i.id) === action.id ? { ...i, quantity: i.quantity - 1 } : i
        ),
      };
    }
    case 'CLEAR':
      return { ...state, items: [] };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const total = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const count = state.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items: state.items, total, count, dispatch }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
