import { Link, useSearchParams } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Kosong, Memuat } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

const PER_HALAMAN = 6;
const tanggal = (iso) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(iso));

export default function Berita() {
  useJudul("Berita");
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const halaman = Math.max(1, parseInt(params.get("page") ?? "1", 10) || 1);
  const path = `/api/berita/?page=${halaman}` + (q ? `&search=${encodeURIComponent(q)}` : "");
  const { data, error, loading, reload } = useFetch(path);

  const cari = (e) => {
    e.preventDefault();
    const nilai = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    setParams(nilai ? { q: nilai } : {});
  };

  const ke = (n) => {
    const baru = {};
    if (q) baru.q = q;
    if (n > 1) baru.page = String(n);
    setParams(baru);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalHalaman = data ? Math.max(1, Math.ceil(data.count / PER_HALAMAN)) : 1;

  return (
    <>
      <h1 className="judul-halaman">Berita</h1>
      <p className="sub-judul">Kabar dan kegiatan terbaru dari PRM Setabelan.</p>

      <form className="cari" key={q} onSubmit={cari} role="search">
        <input className="input" type="search" name="q" defaultValue={q} placeholder="Cari berita…" aria-label="Cari berita" />
        <button className="btn btn-dark" type="submit">Cari</button>
        {q && (
          <button className="btn btn-dark" type="button" onClick={() => setParams({})}>
            Hapus pencarian
          </button>
        )}
      </form>

      {loading ? (
        <Memuat />
      ) : error?.status === 404 ? (
        <Kosong>
          Halaman ini tidak tersedia. <button className="tautan-tombol" onClick={() => ke(1)}>Ke halaman pertama</button>
        </Kosong>
      ) : error ? (
        <Galat error={error} onRetry={reload} />
      ) : data.results.length === 0 ? (
        <Kosong>{q ? `Tidak ada berita yang cocok dengan “${q}”.` : "Belum ada berita."}</Kosong>
      ) : (
        <>
          <div className="news-grid">
            {data.results.map((b) => (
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
          <nav className="pager" aria-label="Halaman berita">
            <button className="btn btn-dark" disabled={!data.previous} onClick={() => ke(halaman - 1)}>
              ← Sebelumnya
            </button>
            <span>Halaman {halaman} dari {totalHalaman}</span>
            <button className="btn btn-dark" disabled={!data.next} onClick={() => ke(halaman + 1)}>
              Berikutnya →
            </button>
          </nav>
        </>
      )}
    </>
  );
}
