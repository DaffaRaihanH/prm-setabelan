import { Link } from "react-router-dom";
import GlassCard from "./GlassCard";

export function Memuat() {
  return <p className="state">Memuat…</p>;
}

export function Galat({ error, onRetry }) {
  return (
    <GlassCard className="state-card">
      <p>
        Gagal memuat data ({error?.message ?? "tidak diketahui"}). Periksa koneksi internetmu,
        lalu coba lagi.
      </p>
      {onRetry && (
        <button className="btn btn-dark" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </GlassCard>
  );
}

export function Kosong({ children }) {
  return <GlassCard className="empty-note">{children}</GlassCard>;
}

export function TidakDitemukan({ pesan, ke = "/", label = "Kembali ke Beranda" }) {
  return (
    <GlassCard className="state-card">
      <h1>404</h1>
      <p>{pesan}</p>
      <Link className="btn btn-dark" to={ke}>
        {label}
      </Link>
    </GlassCard>
  );
}

export function Paragraf({ teks }) {
  const baris = (teks ?? "")
    .split(/\n+/)
    .map((b) => b.trim())
    .filter(Boolean);
  return baris.map((b, i) => <p key={i}>{b}</p>);
}
