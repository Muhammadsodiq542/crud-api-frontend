const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request(path, options) {
  let res;
  try {
    res = await fetch(BASE + path, { headers: { "Content-Type": "application/json" }, ...options });
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. API ishga tushirilganini tekshiring.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const d = data?.detail;
    throw new Error(Array.isArray(d) ? d.map((e) => e.msg).join(", ") : d || "Xatolik yuz berdi");
  }
  return data;
}

export const api = {
  list: (skip, limit) => request(`/items/?skip=${skip}&limit=${limit}`),
  create: (body) => request("/items/", { method: "POST", body: JSON.stringify(body) }),
  replace: (id, body) => request(`/items/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  remove: (id) => request(`/items/${id}`, { method: "DELETE" }),
};
