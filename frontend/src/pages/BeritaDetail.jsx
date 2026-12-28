import { Link, useParams } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Memuat, Paragraf, TidakDitemukan } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

export default function BeritaDetail() {
  const { slug } = useParams();
  const { data, error, loading, reload } = useFetch(`/api/berita/${encodeURIComponent(slug)}/`);
  useJudul(data?.judul ?? "Berita");

  if (loading) return <Memuat />;
  if (error?.status === 404) {
    return <TidakDitemukan pesan="Berita yang kamu cari tidak ditemukan." ke="/berita" label="Lihat semua berita" />;
  }
  if (error) return <Galat error={error} onRetry={reload} />;

  return (
    <>
      <Link className="kembali" to="/berita">← Semua berita</Link>
      <GlassCard className="detail">
        {data.gambar && <img src={data.gambar} alt="" />}
        <article className="detail-body prose">
          <time>{new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(data.tanggal_terbit))}</time>
          <h1>{data.judul}</h1>
          <Paragraf teks={data.isi} />
        </article>
      </GlassCard>
    </>
  );
}
