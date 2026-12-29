import { Link, useParams } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Memuat, Paragraf, TidakDitemukan } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

const tanggal = (iso) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(iso));

export default function BeritaDetail() {
  const { slug } = useParams();
  const { data, error, loading, reload } = useFetch(`/api/berita/${encodeURIComponent(slug)}/`);
  const lain = useFetch("/api/berita/?page=1");
  useJudul(data?.judul ?? "Berita", data?.ringkasan);

  if (loading) return <Memuat />;
  if (error?.status === 404) {
    return <TidakDitemukan pesan="Berita yang kamu cari tidak ditemukan." ke="/berita" label="Lihat semua berita" />;
  }
  if (error) return <Galat error={error} onRetry={reload} />;

  const lainnya = (lain.data?.results ?? []).filter((b) => b.slug !== slug).slice(0, 3);

  return (
    <>
      <Link className="kembali" to="/berita">← Semua berita</Link>
      <GlassCard className="detail">
        {data.gambar && <img src={data.gambar} alt="" />}
        <article className="detail-body prose">
          <time>{tanggal(data.tanggal_terbit)}</time>
          <h1>{data.judul}</h1>
          <Paragraf teks={data.isi} />
        </article>
      </GlassCard>

      {lainnya.length > 0 && (
        <section className="blok">
          <h2>Berita lainnya</h2>
          <div className="news-grid">
            {lainnya.map((b) => (
              <GlassCard as={Link} to={`/berita/${b.slug}`} className="news-card" key={b.id}>
                <div className="thumb">{b.gambar && <img src={b.gambar} alt="" loading="lazy" />}</div>
                <div className="news-body">
                  <time>{tanggal(b.tanggal_terbit)}</time>
                  <h3>{b.judul}</h3>
                  {b.ringkasan && <p>{b.ringkasan}</p>}
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
