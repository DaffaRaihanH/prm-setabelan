import { Link, useParams } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Memuat, Paragraf, TidakDitemukan } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

export default function LayananDetail() {
  const { slug } = useParams();
  const { data, error, loading, reload } = useFetch(`/api/amal-usaha/${encodeURIComponent(slug)}/`);
  useJudul(data?.nama ?? "Amal Usaha");

  if (loading) return <Memuat />;
  if (error?.status === 404) {
    return <TidakDitemukan pesan="Amal Usaha yang kamu cari tidak ditemukan." ke="/amal-usaha" label="Lihat semua Amal Usaha" />;
  }
  if (error) return <Galat error={error} onRetry={reload} />;

  return (
    <>
      <Link className="kembali" to="/amal-usaha">← Semua Amal Usaha</Link>
      <GlassCard className="detail">
        {data.gambar && <img src={data.gambar} alt={data.nama} />}
        <div className="detail-body prose">
          <h1>{data.nama}</h1>
          {data.ringkasan && <p className="sub-judul">{data.ringkasan}</p>}
          {data.deskripsi ? <Paragraf teks={data.deskripsi} /> : <p className="redup">Belum ada deskripsi.</p>}
        </div>
      </GlassCard>
    </>
  );
}
