import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";

const LIMIT = 10;
const money = new Intl.NumberFormat("ru-RU");

function validate({ name, price }) {
  const n = name.trim();
  if (n.length < 2 || n.length > 100) return "Nomi 2 dan 100 gacha belgi bo'lishi kerak.";
  if (!(Number(price) > 0)) return "Narx noldan katta bo'lishi kerak.";
  return null;
}

function ItemForm({ item, onSaved, onCancel }) {
  const [name, setName] = useState(item?.name ?? "");
  const [price, setPrice] = useState(item?.price ?? "");
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const problem = validate({ name, price });
    if (problem) return setError(problem);
    setSaving(true);
    setError(null);
    const body = { name: name.trim(), price: Number(price) };
    try {
      if (item) await api.replace(item.id, body);
      else await api.create(body);
      onSaved(!item);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>{item ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}</h2>
      <label>
        Nomi
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus />
      </label>
      <label>
        Narxi (so'm)
        <input type="number" inputMode="decimal" min="0" step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={saving}>{saving ? "Saqlanmoqda…" : item ? "O'zgarishlarni saqlash" : "Mahsulot qo'shish"}</button>
        {item && <button type="button" className="ghost" onClick={onCancel}>Bekor qilish</button>}
      </div>
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.list(page * LIMIT, LIMIT);
      if (data.length === 0 && page > 0) setPage(page - 1); // oxirgi sahifa bo'shab qolsa orqaga qaytamiz
      else setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  async function remove(id) {
    try {
      await api.remove(id);
      if (editing?.id === id) setEditing(null);
      setConfirmId(null);
      load();
    } catch (err) {
      setError(err.message);
      setConfirmId(null);
    }
  }

  function saved(isNew) {
    setEditing(null);
    if (isNew) setPage(0);
    load();
  }

  return (
    <div className="shell">
      <header>
        <h1>Mahsulotlar</h1>
        <p>{items.length > 0 ? `${page * LIMIT + 1}–${page * LIMIT + items.length}-mahsulotlar ko'rsatilmoqda` : "Ro'yxat"}</p>
      </header>

      <main>
        <section aria-live="polite">
          {error && (
            <p className="error banner" role="alert">
              {error} <button className="link" onClick={load}>Qayta urinish</button>
            </p>
          )}
          {!error && !loading && items.length === 0 && (
            <p className="empty">Hali mahsulot yo'q. O'ngdagi formadan birinchisini qo'shing.</p>
          )}
          <ul className={loading ? "list busy" : "list"}>
            {items.map((it) => (
              <li key={it.id} className={editing?.id === it.id ? "row active" : "row"}>
                <div className="info">
                  <span className="name">{it.name}</span>
                  <span className="id">№ {it.id}</span>
                </div>
                <span className="price">{money.format(it.price)}<small> so'm</small></span>
                <div className="actions">
                  {confirmId === it.id ? (
                    <>
                      <button className="danger" onClick={() => remove(it.id)}>Ha, o'chirish</button>
                      <button className="ghost" onClick={() => setConfirmId(null)}>Yo'q</button>
                    </>
                  ) : (
                    <>
                      <button className="ghost" onClick={() => setEditing(it)}>Tahrirlash</button>
                      <button className="ghost" onClick={() => setConfirmId(it.id)}>O'chirish</button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <nav className="pager" aria-label="Sahifalar">
            <button className="ghost" disabled={page === 0 || loading} onClick={() => setPage(page - 1)}>Oldingi</button>
            <span>{page + 1}-sahifa</span>
            <button className="ghost" disabled={items.length < LIMIT || loading} onClick={() => setPage(page + 1)}>Keyingi</button>
          </nav>
        </section>

        <aside>
          <ItemForm key={editing?.id ?? "new"} item={editing} onSaved={saved} onCancel={() => setEditing(null)} />
        </aside>
      </main>
    </div>
  );
}
