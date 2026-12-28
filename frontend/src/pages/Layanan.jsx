import { Link } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Kosong, Memuat } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

export default function Layanan() {
  useJudul("Layanan");
  const { data, error, loading, reload } = useFetch("/api/layanan/");

  return (
    <>
      <h1 className="judul-halaman">Layanan dan kegiatan</h1>
      <p className="sub-judul">Program dan layanan yang dijalankan PRM Setabelan.</p>
      {loading ? (
        <Memuat />
      ) : error ? (
        <Galat error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <Kosong>Belum ada layanan yang dapat ditampilkan.</Kosong>
      ) : (
        <div className="news-grid">
          {data.map((l) => (
            <GlassCard as={Link} to={`/layanan/${l.slug}`} className="news-card" key={l.id}>
              <div className="thumb">{l.gambar && <img src={l.gambar} alt="" loading="lazy" />}</div>
              <div className="news-body">
                <h3>{l.nama}</h3>
                {l.ringkasan && <p>{l.ringkasan}</p>}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </>
  );
}
