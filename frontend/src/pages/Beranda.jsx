import { Link } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { useBeranda } from "../api";
import useJudul from "../useJudul";

const fmt = (iso, opsi) => new Intl.DateTimeFormat("id-ID", opsi).format(new Date(iso));

export default function Beranda() {
  const { data, error, loading, reload } = useBeranda();
  useJudul("Beranda");

  if (loading) return <p className="state">Memuat...</p>;

  if (error) {
    return (
      <GlassCard className="state-card">
        <p>Gagal memuat data ({error.message}). Pastikan backend sedang berjalan.</p>
        <button className="btn btn-dark" onClick={reload}>Coba Lagi</button>
      </GlassCard>
    );
  }

  const { profil, statistik = [], amal_usaha: layanan = [], berita = [], agenda = [] } = data;

  return (
    <>
      <section className="hero">
        <div className="hero-grid">
          <div>
            <p className="salam">Assalamu'alaikum Warahmatullahi Wabarakatuh</p>
            <h1>{profil?.nama ?? "PRM Setabelan"}</h1>
            <p className="lead">
              {profil?.tagline ||
                "Pimpinan Ranting Muhammadiyah di Kelurahan Setabelan, Kecamatan Banjarsari, Kota Surakarta, Provinsi Jawa Tengah."}
            </p>
            <div className="hero-actions">
              <Link className="btn btn-gold" to="/profil">Kenali Kami</Link>
              <Link className="btn" to="/kontak">Hubungi Kami</Link>
            </div>
          </div>
          <div className="hero-media">
            {profil?.foto_hero ? (
              <img src={profil.foto_hero} alt="Foto PRM Setabelan" />
            ) : (
              <div className="empty">Foto Belum Tersedia</div>
            )}
          </div>
        </div>
      </section>

      {statistik.length > 0 && (
        <section className="stats" aria-label="Statistik">
          {statistik.map((s) => (
            <GlassCard className="stat" key={s.label}>
              <strong>{s.angka}</strong>
              <span>{s.label}</span>
            </GlassCard>
          ))}
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>Amal Usaha</h2>
          <Link to="/amal-usaha">Lihat Semua Amal Usaha →</Link>
        </div>
        {layanan.length === 0 ? (
          <GlassCard className="empty-note">Belum Ada Amal Usaha</GlassCard>
        ) : (
          <div className="news-grid">
            {layanan.map((l) => (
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
      </section>

      <section>
        <div className="section-head">
          <h2>Berita terbaru</h2>
          <Link to="/berita">Lihat Semua Berita →</Link>
        </div>
        {berita.length === 0 ? (
          <GlassCard className="empty-note">Belum Ada Berita</GlassCard>
        ) : (
          <div className="news-grid">
            {berita.map((b) => (
              <GlassCard as={Link} to={`/berita/${b.slug}`} className="news-card" key={b.id}>
                <div className="thumb">{b.gambar && <img src={b.gambar} alt="" loading="lazy" />}</div>
                <div className="news-body">
                  <time>{fmt(b.tanggal_terbit, { dateStyle: "long" })}</time>
                  <h3>{b.judul}</h3>
                  {b.ringkasan && <p>{b.ringkasan}</p>}
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>Agenda mendatang</h2>
          <Link to="/agenda">Lihat Semua Agenda →</Link>
        </div>
        {agenda.length === 0 ? (
          <GlassCard className="empty-note">Belum Ada Agenda</GlassCard>
        ) : (
          <div className="agenda-list">
            {agenda.map((a) => (
              <GlassCard className="agenda-item" key={a.id}>
                <div className="date-badge">
                  <strong>{fmt(a.tanggal_mulai, { day: "2-digit" })}</strong>
                  <span>{fmt(a.tanggal_mulai, { month: "short" })}</span>
                </div>
                <div>
                  <h3>{a.judul}</h3>
                  <p>
                    {fmt(a.tanggal_mulai, { timeStyle: "short" })}
                    {a.lokasi && ` · ${a.lokasi}`}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
