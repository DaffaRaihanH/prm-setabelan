import { Link } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Kosong, Memuat } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

export default function Layanan() {
  useJudul("Amal Usaha");
  const { data, error, loading, reload } = useFetch("/api/amal-usaha/");

  return (
    <>
      <h1 className="judul-halaman">Amal Usaha</h1>
      <p className="sub-judul">Amal Usaha yang dikelola oleh PRM Setabelan.</p>
      {loading ? (
        <Memuat />
      ) : error ? (
        <Galat error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <Kosong>Belum ada Amal Usaha yang dapat ditampilkan.</Kosong>
      ) : (
        <div className="news-grid">
          {data.map((l) => (
            <GlassCard as={Link} to={`/amal-usaha/${l.slug}`} className="news-card" key={l.id}>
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
