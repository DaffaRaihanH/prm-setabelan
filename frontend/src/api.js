import { useCallback, useEffect, useState } from "react";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(`${API_URL}${path}`, { ...options, signal: ctrl.signal });
    let body = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    if (!res.ok) {
      const err = new Error(`Status ${res.status}`);
      err.status = res.status;
      err.body = body;
      throw err;
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

export const apiGet = (path) => request(path);

export const apiPost = (path, data) =>
  request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

// ---------- autentikasi (token disimpan di sessionStorage) ----------
const KUNCI_TOKEN = "prm_token";

export function bacaToken() {
  try {
    return JSON.parse(sessionStorage.getItem(KUNCI_TOKEN));
  } catch {
    return null;
  }
}

function simpanToken(t) {
  try {
    sessionStorage.setItem(KUNCI_TOKEN, JSON.stringify(t));
  } catch {
    /* penyimpanan tidak tersedia */
  }
}

export function keluar() {
  try {
    sessionStorage.removeItem(KUNCI_TOKEN);
  } catch {
    /* abaikan */
  }
}

function sesiHabis() {
  const e = new Error("Sesi berakhir");
  e.status = 401;
  e.sesiHabis = true;
  return e;
}

export async function masuk(username, password) {
  const t = await apiPost("/api/auth/token/", { username, password });
  simpanToken({ access: t.access, refresh: t.refresh });
}

// Permintaan bertoken. Jika access token kedaluwarsa (401), coba perbarui sekali
// dengan refresh token; kalau gagal, sesi dihapus dan pengguna diminta masuk lagi.
export async function apiAuth(path, options = {}) {
  let t = bacaToken();
  if (!t?.access) throw sesiHabis();
  const coba = (access) =>
    request(path, {
      ...options,
      headers: { ...(options.headers ?? {}), Authorization: `Bearer ${access}` },
    });

  try {
    return await coba(t.access);
  } catch (err) {
    if (err.status !== 401 || !t.refresh) throw err;
    let baru;
    try {
      baru = await apiPost("/api/auth/token/refresh/", { refresh: t.refresh });
    } catch {
      keluar();
      throw sesiHabis();
    }
    t = { ...t, access: baru.access };
    simpanToken(t);
    try {
      return await coba(t.access);
    } catch (err2) {
      if (err2.status === 401) {
        keluar();
        throw sesiHabis();
      }
      throw err2;
    }
  }
}

// Permintaan yang dipakai banyak komponen (misalnya Beranda dan Footer) cukup dikirim sekali.
const bersama = new Map();

function ambil(path, segar, bagikan, auth) {
  if (auth) return apiAuth(path);
  if (!bagikan) return apiGet(path);
  if (segar || !bersama.has(path)) {
    const janji = apiGet(path).catch((e) => {
      bersama.delete(path);
      throw e;
    });
    bersama.set(path, janji);
  }
  return bersama.get(path);
}

export function useFetch(path, { bagikan = false, auth = false } = {}) {
  const [tick, setTick] = useState(0);
  const [hasil, setHasil] = useState({ kunci: null, data: null, error: null });
  const kunci = `${path}#${tick}`;

  useEffect(() => {
    let batal = false;
    ambil(path, tick > 0, bagikan, auth)
      .then((data) => {
        if (!batal) setHasil({ kunci, data, error: null });
      })
      .catch((error) => {
        if (!batal) setHasil({ kunci, data: null, error });
      });
    return () => {
      batal = true;
    };
  }, [path, tick, kunci, bagikan, auth]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const loading = hasil.kunci !== kunci;

  return {
    data: loading ? null : hasil.data,
    error: loading ? null : hasil.error,
    loading,
    reload,
  };
}

export const useBeranda = () => useFetch("/api/beranda/", { bagikan: true });
