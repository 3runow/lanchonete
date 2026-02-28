import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const STATUS_FLOW = ['Pendente', 'Em preparo', 'Saiu para entrega', 'Entregue'];

const STATUS_COLOR = {
  'Pendente': '#e63946',
  'Em preparo': '#fb8500',
  'Saiu para entrega': '#ffd60a',
  'Entregue': '#2dc653',
};

const STATUS_ICON = {
  'Pendente': '🔴',
  'Em preparo': '🟠',
  'Saiu para entrega': '🟡',
  'Entregue': '🟢',
};

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
}

const PIN = '1234';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('Todos');
  const [pinInput, setPinInput] = useState('');
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('bd_admin') === '1');
  const [pinError, setPinError] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!authed) return;
    loadOrders();
    const interval = setInterval(loadOrders, 5000);
    return () => clearInterval(interval);
  }, [authed]);

  function loadOrders() {
    const data = JSON.parse(localStorage.getItem('bd_orders') || '[]');
    setOrders(data);
  }

  function handlePin(e) {
    e.preventDefault();
    if (pinInput === PIN) {
      sessionStorage.setItem('bd_admin', '1');
      setAuthed(true);
    } else {
      setPinError(true);
      setPinInput('');
    }
  }

  function nextStatus(orderId) {
    setOrders(prev => {
      const updated = prev.map(o => {
        if (o.id !== orderId) return o;
        const idx = STATUS_FLOW.indexOf(o.status);
        if (idx < STATUS_FLOW.length - 1) return { ...o, status: STATUS_FLOW[idx + 1] };
        return o;
      });
      localStorage.setItem('bd_orders', JSON.stringify(updated));
      return updated;
    });
  }

  function deleteOrder(orderId) {
    setOrders(prev => {
      const updated = prev.filter(o => o.id !== orderId);
      localStorage.setItem('bd_orders', JSON.stringify(updated));
      return updated;
    });
  }

  function clearAll() {
    if (!window.confirm('Limpar todos os pedidos do histórico?')) return;
    localStorage.removeItem('bd_orders');
    setOrders([]);
  }

  if (!authed) {
    return (
      <div className="admin-login">
        <div className="login-card">
          <div className="login-logo">🍔</div>
          <h1>BurgerDrop Admin</h1>
          <p>Digite o PIN para acessar</p>
          <form onSubmit={handlePin}>
            <input
              type="password"
              placeholder="••••"
              maxLength={6}
              value={pinInput}
              onChange={e => { setPinInput(e.target.value); setPinError(false); }}
              className={pinError ? 'pin-error' : ''}
              autoFocus
            />
            {pinError && <span className="pin-msg">PIN incorreto</span>}
            <button type="submit" className="pin-btn">Entrar</button>
          </form>
          <button className="back-link" onClick={() => navigate('/')}>← Voltar ao site</button>
        </div>
      </div>
    );
  }

  // Stats
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const pending = orders.filter(o => o.status === 'Pendente').length;
  const avgTicket = orders.length ? totalRevenue / orders.length : 0;

  const allItems = orders.flatMap(o => o.items);
  const itemCount = {};
  allItems.forEach(i => { itemCount[i.name] = (itemCount[i.name] || 0) + i.quantity; });
  const topItem = Object.entries(itemCount).sort((a, b) => b[1] - a[1])[0];

  // Bar chart: receita por método de pagamento
  const paymentTotals = {};
  orders.forEach(o => {
    paymentTotals[o.payment] = (paymentTotals[o.payment] || 0) + o.total;
  });
  const maxPay = Math.max(...Object.values(paymentTotals), 1);

  // Today's orders
  const today = new Date().toDateString();
  const todayOrders = orders.filter(o => new Date(o.createdAt).toDateString() === today);
  const todayRevenue = todayOrders.reduce((s, o) => s + o.total, 0);

  const filtered = filter === 'Todos' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="admin-wrap">
      {/* Header */}
      <header className="admin-header">
        <div className="admin-logo">🍔 <span>BurgerDrop</span> <em>Admin</em></div>
        <div className="admin-header-right">
          <button className="refresh-btn" onClick={loadOrders} title="Atualizar">🔄 Atualizar</button>
          <button className="back-site-btn" onClick={() => navigate('/')}>← Site</button>
          <button className="logout-btn" onClick={() => { sessionStorage.removeItem('bd_admin'); setAuthed(false); }}>Sair</button>
        </div>
      </header>

      <main className="admin-main">
        {/* Stats */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <span className="stat-value">{orders.length}</span>
              <span className="stat-label">Total de Pedidos</span>
            </div>
          </div>
          <div className="stat-card accent">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <span className="stat-value">R$ {totalRevenue.toFixed(2).replace('.', ',')}</span>
              <span className="stat-label">Receita Total</span>
            </div>
          </div>
          <div className="stat-card orange">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <span className="stat-value">R$ {todayRevenue.toFixed(2).replace('.', ',')}</span>
              <span className="stat-label">Receita Hoje ({todayOrders.length} ped.)</span>
            </div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">🎯</div>
            <div className="stat-info">
              <span className="stat-value">R$ {avgTicket.toFixed(2).replace('.', ',')}</span>
              <span className="stat-label">Ticket Médio</span>
            </div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <span className="stat-value">{pending}</span>
              <span className="stat-label">Pendentes</span>
            </div>
          </div>
          <div className="stat-card purple">
            <div className="stat-icon">🏆</div>
            <div className="stat-info">
              <span className="stat-value">{topItem ? topItem[0] : '—'}</span>
              <span className="stat-label">Mais Vendido {topItem ? `(${topItem[1]}x)` : ''}</span>
            </div>
          </div>
        </section>

        <div className="admin-bottom">
          {/* Orders */}
          <section className="orders-section">
            <div className="orders-header">
              <h2>Pedidos</h2>
              <div className="filter-tabs">
                {['Todos', ...STATUS_FLOW].map(s => (
                  <button
                    key={s}
                    className={`filter-tab ${filter === s ? 'active' : ''}`}
                    onClick={() => setFilter(s)}
                  >
                    {s !== 'Todos' && STATUS_ICON[s]} {s}
                    {s !== 'Todos' && <span className="tab-badge">{orders.filter(o => o.status === s).length}</span>}
                  </button>
                ))}
              </div>
              {orders.length > 0 && (
                <button className="clear-btn" onClick={clearAll}>🗑 Limpar tudo</button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="no-orders">
                <span>🍔</span>
                <p>{orders.length === 0 ? 'Nenhum pedido ainda.' : 'Nenhum pedido com esse status.'}</p>
              </div>
            ) : (
              <div className="orders-list">
                {filtered.map(order => (
                  <div key={order.id} className="order-card">
                    <div className="order-top" onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}>
                      <div className="order-meta">
                        <span className="order-id">#{String(order.id).slice(-6)}</span>
                        <span className="order-customer">👤 {order.customer}</span>
                        <span className="order-phone">📞 {order.phone}</span>
                        <span className="order-time">🕐 {formatDate(order.createdAt)}</span>
                      </div>
                      <div className="order-right">
                        <span className="order-total">R$ {order.total.toFixed(2).replace('.', ',')}</span>
                        <span
                          className="order-status-badge"
                          style={{ background: STATUS_COLOR[order.status] + '22', color: STATUS_COLOR[order.status], borderColor: STATUS_COLOR[order.status] }}
                        >
                          {STATUS_ICON[order.status]} {order.status}
                        </span>
                        <span className="order-expand">{expandedId === order.id ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {expandedId === order.id && (
                      <div className="order-detail">
                        <div className="order-detail-grid">
                          <div>
                            <p className="detail-label">📍 Endereço</p>
                            <p>{order.address}</p>
                          </div>
                          <div>
                            <p className="detail-label">💳 Pagamento</p>
                            <p>{order.payment}{order.change ? ` — Troco p/ ${order.change}` : ''}</p>
                          </div>
                        </div>
                        <div className="order-items-list">
                          <p className="detail-label">🛒 Itens</p>
                          {order.items.map((item, i) => (
                            <div key={i} className="order-item-row">
                              <span>{item.quantity}x {item.name}</span>
                              <span>R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                            </div>
                          ))}
                        </div>
                        <div className="order-actions">
                          {order.status !== 'Entregue' && (
                            <button
                              className="next-status-btn"
                              onClick={() => nextStatus(order.id)}
                            >
                              Avançar → {STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1]}
                            </button>
                          )}
                          <button className="delete-order-btn" onClick={() => deleteOrder(order.id)}>
                            🗑 Remover
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Sidebar charts */}
          <aside className="admin-sidebar">
            <div className="chart-card">
              <h3>Pagamentos</h3>
              {Object.keys(paymentTotals).length === 0 ? (
                <p className="chart-empty">Sem dados</p>
              ) : (
                <div className="bar-chart">
                  {Object.entries(paymentTotals).sort((a, b) => b[1] - a[1]).map(([method, val]) => (
                    <div key={method} className="bar-row">
                      <span className="bar-label">{method}</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${(val / maxPay) * 100}%` }} />
                      </div>
                      <span className="bar-val">R$ {val.toFixed(0)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="chart-card">
              <h3>Status dos Pedidos</h3>
              {orders.length === 0 ? (
                <p className="chart-empty">Sem dados</p>
              ) : (
                <div className="status-chart">
                  {STATUS_FLOW.map(s => {
                    const count = orders.filter(o => o.status === s).length;
                    const pct = orders.length ? (count / orders.length) * 100 : 0;
                    return (
                      <div key={s} className="status-row">
                        <span className="status-dot" style={{ background: STATUS_COLOR[s] }} />
                        <span className="status-name">{s}</span>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${pct}%`, background: STATUS_COLOR[s] }} />
                        </div>
                        <span className="bar-val">{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="chart-card">
              <h3>Top Itens</h3>
              {Object.keys(itemCount).length === 0 ? (
                <p className="chart-empty">Sem dados</p>
              ) : (
                <div className="top-items">
                  {Object.entries(itemCount).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, qty], i) => (
                    <div key={name} className="top-item-row">
                      <span className="top-rank">{i + 1}</span>
                      <span className="top-name">{name}</span>
                      <span className="top-qty">{qty}x</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
