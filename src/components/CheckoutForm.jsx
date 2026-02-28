import { useState } from 'react';
import { useCart } from '../context/CartContext';
import './CheckoutForm.css';

const initialForm = {
  name: '',
  phone: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  payment: 'Dinheiro',
  change: '',
};

export default function CheckoutForm({ onClose }) {
  const { items, total, dispatch } = useCart();
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const fetchCep = async () => {
    const cep = form.cep.replace(/\D/g, '');
    if (cep.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setForm(prev => ({
          ...prev,
          street: data.logradouro || '',
          neighborhood: data.bairro || '',
          city: data.localidade || '',
        }));
      }
    } catch {}
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Informe seu nome';
    if (!form.phone.trim()) e.phone = 'Informe seu telefone';
    if (!form.street.trim()) e.street = 'Informe a rua';
    if (!form.number.trim()) e.number = 'Informe o número';
    if (!form.city.trim()) e.city = 'Informe a cidade';
    return e;
  };

  const handleSubmit = e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    // Salva pedido no localStorage para o admin dashboard
    const order = {
      id: Date.now(),
      customer: form.name,
      phone: form.phone,
      address: `${form.street}, ${form.number}${form.complement ? ' - ' + form.complement : ''} — ${form.neighborhood ? form.neighborhood + ', ' : ''}${form.city}`,
      payment: form.payment,
      change: form.change,
      items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
      total,
      status: 'Pendente',
      createdAt: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem('bd_orders') || '[]');
    localStorage.setItem('bd_orders', JSON.stringify([order, ...existing]));

    setSubmitted(true);
    dispatch({ type: 'CLEAR' });
  };

  if (submitted) {
    return (
      <div className="checkout-overlay">
        <div className="checkout-modal success-modal">
          <div className="success-icon">🎉</div>
          <h2>Pedido Confirmado!</h2>
          <p>
            Obrigado, <strong>{form.name}</strong>! Seu pedido foi recebido<br />
            e está sendo preparado. Entrega em ~30 minutos.
          </p>
          <p className="success-address">
            📍 {form.street}, {form.number} — {form.city}
          </p>
          <div className="success-total">
            Total: R$ {total.toFixed(2).replace('.', ',')}
          </div>
          <button className="confirm-btn" onClick={onClose}>
            Voltar ao início
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={e => e.stopPropagation()}>
        <div className="checkout-head">
          <h2>📦 Dados de Entrega</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="order-summary">
          <p className="summary-label">Resumo do Pedido</p>
          {items.map(i => (
            <div key={i.id} className="summary-item">
              <span>{i.quantity}x {i.name}</span>
              <span>R$ {(i.price * i.quantity).toFixed(2).replace('.', ',')}</span>
            </div>
          ))}
          <div className="summary-total">
            <span>Total</span>
            <span>R$ {total.toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="form-section-title">Seus dados</div>
          <div className="form-row">
            <div className="form-group">
              <label>Nome completo *</label>
              <input
                name="name"
                placeholder="Maria da Silva"
                value={form.name}
                onChange={handleChange}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label>WhatsApp / Telefone *</label>
              <input
                name="phone"
                placeholder="(11) 99999-9999"
                value={form.phone}
                onChange={handleChange}
                className={errors.phone ? 'error' : ''}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>
          </div>

          <div className="form-section-title">Endereço</div>
          <div className="form-row">
            <div className="form-group">
              <label>CEP</label>
              <input
                name="cep"
                placeholder="00000-000"
                value={form.cep}
                onChange={handleChange}
                onBlur={fetchCep}
                maxLength={9}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group flex-2">
              <label>Rua / Avenida *</label>
              <input
                name="street"
                placeholder="Rua das Flores"
                value={form.street}
                onChange={handleChange}
                className={errors.street ? 'error' : ''}
              />
              {errors.street && <span className="field-error">{errors.street}</span>}
            </div>
            <div className="form-group flex-1">
              <label>Número *</label>
              <input
                name="number"
                placeholder="123"
                value={form.number}
                onChange={handleChange}
                className={errors.number ? 'error' : ''}
              />
              {errors.number && <span className="field-error">{errors.number}</span>}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Complemento</label>
              <input
                name="complement"
                placeholder="Apto 4, Bloco B"
                value={form.complement}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Bairro</label>
              <input
                name="neighborhood"
                placeholder="Centro"
                value={form.neighborhood}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Cidade *</label>
              <input
                name="city"
                placeholder="São Paulo"
                value={form.city}
                onChange={handleChange}
                className={errors.city ? 'error' : ''}
              />
              {errors.city && <span className="field-error">{errors.city}</span>}
            </div>
          </div>

          <div className="form-section-title">Pagamento</div>
          <div className="payment-options">
            {['Dinheiro', 'Cartão de Crédito', 'Cartão de Débito', 'Pix'].map(opt => (
              <label key={opt} className={`pay-option ${form.payment === opt ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value={opt}
                  checked={form.payment === opt}
                  onChange={handleChange}
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
          {form.payment === 'Dinheiro' && (
            <div className="form-group">
              <label>Troco para quanto?</label>
              <input
                name="change"
                placeholder="Ex: R$ 50,00 (deixe vazio se não precisar)"
                value={form.change}
                onChange={handleChange}
              />
            </div>
          )}

          <button type="submit" className="confirm-btn">
            Confirmar Pedido 🚀
          </button>
        </form>
      </div>
    </div>
  );
}
