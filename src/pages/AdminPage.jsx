import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { sampleMenu } from '../sampleData';

const blankMenu = { name: '', description: '', price: '', category: '', imageUrl: '' };
const blankRestaurant = { name: '', location: '', owner: '' };
const blankRider = { name: '', phone: '', email: '', password: '' };

export default function AdminPage() {
  const [menuForm, setMenuForm] = useState(blankMenu);
  const [restaurantForm, setRestaurantForm] = useState(blankRestaurant);
  const [riderForm, setRiderForm] = useState(blankRider);
  const [users, setUsers] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [riders, setRiders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [status, setStatus] = useState('');
  const [editingMenu, setEditingMenu] = useState(null); // id being edited

  const refreshData = async () => {
    try {
      const [usersData, menuData, restaurantData, riderData, paymentData] = await Promise.all([
        apiFetch('/api/users'),
        apiFetch('/api/menu'),
        apiFetch('/api/restaurants'),
        apiFetch('/api/riders'),
        apiFetch('/api/payments'),
      ]);
      const dbMenu = Array.isArray(menuData) ? menuData : [];
      if (dbMenu.length === 0) {
        await Promise.all(
          sampleMenu.map((item) => apiFetch('/api/menu', {
            method: 'POST',
            body: JSON.stringify({
              name: item.name,
              description: item.description,
              price: Number(item.price),
              category: item.category,
              imageUrl: item.imageUrl,
            }),
          })),
        );
        const freshMenu = await apiFetch('/api/menu');
        setMenuItems(Array.isArray(freshMenu) ? freshMenu : []);
      } else {
        setMenuItems(dbMenu);
      }

      setUsers(Array.isArray(usersData) ? usersData : []);
      setRestaurants(Array.isArray(restaurantData) ? restaurantData : []);
      setRiders(Array.isArray(riderData) ? riderData : []);
      setPayments(Array.isArray(paymentData) ? paymentData : []);
    } catch (err) {
      setStatus(err.message);
    }
  };

  useEffect(() => { refreshData(); }, []);

  const notify = (msg) => { setStatus(msg); setTimeout(() => setStatus(''), 3000); };

  // ── Menu ──────────────────────────────────────────────────────────
  const saveMenu = async (e) => {
    e.preventDefault();
    try {
      if (editingMenu) {
        await apiFetch(`/api/menu/${editingMenu}`, { method: 'PUT', body: JSON.stringify({ ...menuForm, price: Number(menuForm.price) }) });
        notify('Menu item updated.');
        setEditingMenu(null);
      } else {
        await apiFetch('/api/menu', { method: 'POST', body: JSON.stringify({ ...menuForm, price: Number(menuForm.price) }) });
        notify('Menu item created.');
      }
      setMenuForm(blankMenu);
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  const startEditMenu = (item) => {
    setEditingMenu(item._id);
    setMenuForm({ name: item.name, description: item.description || '', price: item.price, category: item.category || '', imageUrl: item.imageUrl || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteMenu = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    try {
      await apiFetch(`/api/menu/${id}`, { method: 'DELETE' });
      notify('Menu item deleted.');
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  const deleteAllMenuItems = async () => {
    if (!window.confirm('Delete ALL menu items? This cannot be undone.')) return;
    try {
      await apiFetch('/api/menu', { method: 'DELETE' });
      notify('All menu items deleted.');
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  // ── Restaurant ────────────────────────────────────────────────────
  const createRestaurant = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/restaurants', { method: 'POST', body: JSON.stringify(restaurantForm) });
      setRestaurantForm(blankRestaurant);
      notify('Restaurant created.');
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  const deleteRestaurant = async (id) => {
    if (!window.confirm('Delete this restaurant?')) return;
    try {
      await apiFetch(`/api/restaurants/${id}`, { method: 'DELETE' });
      notify('Restaurant deleted.');
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  // ── Rider ─────────────────────────────────────────────────────────
  const createRider = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/riders', { method: 'POST', body: JSON.stringify(riderForm) });
      setRiderForm(blankRider);
      notify('Rider created.');
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  const deleteRider = async (id) => {
    if (!window.confirm('Delete this rider?')) return;
    try {
      await apiFetch(`/api/riders/${id}`, { method: 'DELETE' });
      notify('Rider deleted.');
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  // ── User ──────────────────────────────────────────────────────────
  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
      notify('User deleted.');
      refreshData();
    } catch (err) { setStatus(err.message); }
  };

  const btnDanger = {
    background: 'none', border: '1px solid #dc2626', color: '#dc2626',
    borderRadius: 8, padding: '4px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600,
  };
  const btnEdit = {
    background: 'none', border: '1px solid #2563eb', color: '#2563eb',
    borderRadius: 8, padding: '4px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600, marginRight: 6,
  };

  return (
    <section className="panel-stack">
      <div className="section-head">
        <div>
          <span className="eyebrow">Admin console</span>
          <h2>Manage the platform</h2>
        </div>
        <p>CRUD views for menu, restaurants, riders, users, and payments.</p>
      </div>

      {status && <div className="status">{status}</div>}

      <div className="admin-grid">
        {/* Menu form */}
        <form className="panel admin-card" onSubmit={saveMenu}>
          <h3>{editingMenu ? '✏️ Edit menu item' : 'Create menu item'}</h3>
          <input placeholder="Name" value={menuForm.name} onChange={(e) => setMenuForm((c) => ({ ...c, name: e.target.value }))} required />
          <input placeholder="Description" value={menuForm.description} onChange={(e) => setMenuForm((c) => ({ ...c, description: e.target.value }))} />
          <input placeholder="Price (PKR)" type="number" value={menuForm.price} onChange={(e) => setMenuForm((c) => ({ ...c, price: e.target.value }))} required />
          <input placeholder="Category" value={menuForm.category} onChange={(e) => setMenuForm((c) => ({ ...c, category: e.target.value }))} />
          <input placeholder="Image URL" value={menuForm.imageUrl} onChange={(e) => setMenuForm((c) => ({ ...c, imageUrl: e.target.value }))} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="primary-button" type="submit">{editingMenu ? 'Update item' : 'Save item'}</button>
            {editingMenu && (
              <button type="button" className="secondary-button" onClick={() => { setEditingMenu(null); setMenuForm(blankMenu); }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Restaurant form */}
        <form className="panel admin-card" onSubmit={createRestaurant}>
          <h3>Create restaurant</h3>
          <input placeholder="Name" value={restaurantForm.name} onChange={(e) => setRestaurantForm((c) => ({ ...c, name: e.target.value }))} required />
          <input placeholder="Location" value={restaurantForm.location} onChange={(e) => setRestaurantForm((c) => ({ ...c, location: e.target.value }))} />
          <label style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>Assign owner (optional)</label>
          <select value={restaurantForm.owner || ''} onChange={(e) => setRestaurantForm((c) => ({ ...c, owner: e.target.value }))}>
            <option value="">No owner</option>
            {users.filter((u) => u.role === 'owner' || u.role === 'admin').map((u) => (
              <option key={u._id} value={u._id}>{`${u.name} (${u.email})`}</option>
            ))}
          </select>
          <button className="primary-button" type="submit">Save restaurant</button>
        </form>

        {/* Rider form */}
        <form className="panel admin-card" onSubmit={createRider}>
          <h3>Create rider</h3>
          <input placeholder="Name" value={riderForm.name} onChange={(e) => setRiderForm((c) => ({ ...c, name: e.target.value }))} required />
          <input placeholder="Email" type="email" value={riderForm.email} onChange={(e) => setRiderForm((c) => ({ ...c, email: e.target.value }))} required />
          <input placeholder="Password" type="password" value={riderForm.password} onChange={(e) => setRiderForm((c) => ({ ...c, password: e.target.value }))} required />
          <input placeholder="Phone" value={riderForm.phone} onChange={(e) => setRiderForm((c) => ({ ...c, phone: e.target.value }))} />
          <button className="primary-button" type="submit">Save rider</button>
        </form>
      </div>

      <div className="admin-lists">
        {/* Users */}
        <article className="panel list-card">
          <h3>👤 Users</h3>
          {users.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>No users found (requires MongoDB).</p>}
          {users.map((item) => (
            <div className="list-row" key={item._id} style={{ gap: 8 }}>
              <span style={{ flex: 1 }}>{item.name}</span>
              <small style={{ color: 'var(--muted)' }}>{item.role}</small>
              <button style={btnDanger} onClick={() => deleteUser(item._id)}>Delete</button>
            </div>
          ))}
        </article>

        {/* Menu */}
        <article className="panel list-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
            <h3>🍽️ Menu Items</h3>
            <button style={btnDanger} type="button" onClick={deleteAllMenuItems}>Delete all items</button>
          </div>
          {menuItems.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>No items found (requires MongoDB).</p>}
          {menuItems.map((item) => (
            <div
              className="list-row"
              key={item._id}
              style={{ gap: 8, opacity: item.isSample ? 0.75 : 1, cursor: 'pointer' }}
              onClick={() => deleteMenu(item._id)}
            >
              <span style={{ flex: 1, minWidth: 0 }}>
                {item.name}
                {item.isSample && <small style={{ marginLeft: 8, color: 'var(--muted)', fontSize: 11 }}>(sample)</small>}
              </span>
              <div className="button-group">
                <button type="button" style={btnEdit} onClick={(e) => { e.stopPropagation(); startEditMenu(item); }}>Edit</button>
                <button type="button" style={btnDanger} onClick={(e) => { e.stopPropagation(); deleteMenu(item._id); }}>Delete</button>
              </div>
            </div>
          ))}
        </article>

        {/* Restaurants */}
        <article className="panel list-card">
          <h3>🏪 Restaurants</h3>
          {restaurants.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>No restaurants found.</p>}
          {restaurants.map((item) => (
            <div className="list-row" key={item._id} style={{ gap: 8 }}>
              <span style={{ flex: 1 }}>{item.name}</span>
              <small style={{ color: 'var(--muted)' }}>{item.location}</small>
              <button style={btnDanger} onClick={() => deleteRestaurant(item._id)}>Delete</button>
            </div>
          ))}
        </article>

        {/* Riders */}
        <article className="panel list-card">
          <h3>🏍️ Riders</h3>
          {riders.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>No riders found.</p>}
          {riders.map((item) => (
            <div className="list-row" key={item._id} style={{ gap: 8 }}>
              <span style={{ flex: 1 }}>{item.name}</span>
              <small style={{ color: 'var(--muted)' }}>{item.isAvailable ? '✅ Available' : '🚚 Busy'}</small>
              <button style={btnDanger} onClick={() => deleteRider(item._id)}>Delete</button>
            </div>
          ))}
        </article>

        {/* Payments */}
        <article className="panel list-card">
          <h3>💳 Payments</h3>
          {payments.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13 }}>No payments found.</p>}
          {payments.map((item) => (
            <div className="list-row" key={item._id}>
              <span>{item.method}</span>
              <small style={{ color: 'var(--muted)' }}>{item.status}</small>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
