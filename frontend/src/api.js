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

// Permintaan yang dipakai banyak komponen (misalnya Beranda dan Footer) cukup dikirim sekali.
const bersama = new Map();

function ambil(path, segar, bagikan) {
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

export function useFetch(path, { bagikan = false } = {}) {
  const [tick, setTick] = useState(0);
  const [hasil, setHasil] = useState({ kunci: null, data: null, error: null });
  const kunci = `${path}#${tick}`;

  useEffect(() => {
    let batal = false;
    ambil(path, tick > 0, bagikan)
      .then((data) => {
        if (!batal) setHasil({ kunci, data, error: null });
      })
      .catch((error) => {
        if (!batal) setHasil({ kunci, data: null, error });
      });
    return () => {
      batal = true;
    };
  }, [path, tick, kunci, bagikan]);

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
