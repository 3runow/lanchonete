import { useState } from 'react';
import { useCart } from '../context/CartContext';
import './FoodCard.css';

export default function FoodCard({ item }) {
  const { dispatch, items } = useCart();
  const [added, setAdded] = useState(false);
  const [showFlavors, setShowFlavors] = useState(false);
  const [selectedFlavor, setSelectedFlavor] = useState(null);

  const hasFlavors = item.flavors && item.flavors.length > 0;
  const cartKey = selectedFlavor ? `${item.id}-${selectedFlavor}` : item.id;
  const cartItem = items.find(i => i.cartKey === cartKey);

  const handleAddClick = () => {
    if (hasFlavors && !showFlavors) {
      setShowFlavors(true);
      return;
    }
    if (hasFlavors && !selectedFlavor) return;
    const flavorLabel = selectedFlavor ? selectedFlavor.replace(/^\S+\s/, '') : null;
    const itemToAdd = hasFlavors
      ? { ...item, cartKey, name: `${item.name} (${flavorLabel})` }
      : { ...item, cartKey: item.id };
    dispatch({ type: 'ADD_ITEM', item: itemToAdd });
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      setShowFlavors(false);
      setSelectedFlavor(null);
    }, 900);
  };

  return (
    <div className="food-card">
      {item.tag && <span className="food-tag">{item.tag}</span>}
      <div className="food-img-wrap">
        <img src={item.image} alt={item.name} className="food-img" loading="lazy" />
      </div>
      <div className="food-info">
        <h3 className="food-name">{item.name}</h3>
        <div className="food-separator" />
        <span className="food-price">
          R$ {item.price.toFixed(2).replace('.', ',')}
        </span>

        {hasFlavors && showFlavors && (
          <div className="flavor-picker">
            <p className="flavor-label">Escolha o sabor:</p>
            <div className="flavor-options">
              {item.flavors.map(flavor => (
                <button
                  key={flavor}
                  className={`flavor-btn ${selectedFlavor === flavor ? 'selected' : ''}`}
                  onClick={() => setSelectedFlavor(flavor)}
                >
                  {flavor}
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          className={`add-btn ${added ? 'added' : ''} ${hasFlavors && showFlavors && !selectedFlavor ? 'muted' : ''}`}
          onClick={handleAddClick}
        >
          {added
            ? '✓ Adicionado!'
            : hasFlavors && showFlavors
              ? selectedFlavor
                ? `Adicionar ${selectedFlavor.replace(/^\S+\s/, '')}`
                : 'Selecione o sabor'
              : cartItem
                ? `+1 (${cartItem.quantity})`
                : 'Adicionar'}
        </button>
      </div>
    </div>
  );
}
