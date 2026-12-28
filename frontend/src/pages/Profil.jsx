import GlassCard from "../components/GlassCard";
import { Galat, Kosong, Memuat, Paragraf } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

const KOSONG = "Belum ada data yang dapat ditampilkan.";

function Blok({ judul, children }) {
  return (
    <section className="blok">
      <h2>{judul}</h2>
      <GlassCard className="blok-isi prose">{children}</GlassCard>
    </section>
  );
}

function Teks({ teks }) {
  return teks && teks.trim() ? <Paragraf teks={teks} /> : <p className="redup">{KOSONG}</p>;
}

export default function Profil() {
  useJudul("Profil");
  const profil = useFetch("/api/profil/");
  const pengurus = useFetch("/api/pengurus/");

  if (profil.loading) return <Memuat />;
  if (profil.error) return <Galat error={profil.error} onRetry={profil.reload} />;
  const p = profil.data;
  if (!p) return <Kosong>{KOSONG}</Kosong>;

  const kontak = [
    ["Alamat", p.alamat],
    ["Telepon", p.telepon],
    ["Email", p.email],
    ["Jam Operasional", p.jam_layanan],
  ].filter(([, nilai]) => nilai && nilai.trim());

  return (
    <>
      <GlassCard className="profil-head">
        {p.logo && <img className="logo" src={p.logo} alt={`Logo ${p.nama}`} />}
        <div>
          <span className="label-jenis">{p.jenis_label}</span>
          <h1 className="judul-halaman">{p.nama}</h1>
          <p className="sub-judul">
            {[p.organisasi_induk, p.periode && `Periode ${p.periode}`, p.tahun_pendirian && `Berdiri ${p.tahun_pendirian}`]
              .filter(Boolean)
              .join(" · ") || "Pimpinan Ranting Muhammadiyah"}
          </p>
        </div>
      </GlassCard>

      {p.angka_penting.length > 0 && (
        <section className="stats stats-profil" aria-label="Angka penting">
          {p.angka_penting.map((a) => (
            <GlassCard className="stat" key={a.label}>
              <strong>{a.angka}</strong>
              <span>{a.label}</span>
            </GlassCard>
          ))}
        </section>
      )}

      <Blok judul="Tentang kami"><Teks teks={p.tentang} /></Blok>
      <Blok judul="Sejarah"><Teks teks={p.sejarah} /></Blok>
      <Blok judul="Visi"><Teks teks={p.visi} /></Blok>
      <Blok judul="Misi">
        {p.misi_daftar.length > 0 ? (
          <ol>{p.misi_daftar.map((m, i) => <li key={i}>{m}</li>)}</ol>
        ) : (
          <p className="redup">{KOSONG}</p>
        )}
      </Blok>

      {kontak.length > 0 && (
        <Blok judul="Kontak dan lokasi">
          <ul className="info-kontak">
            {kontak.map(([label, nilai]) => (
              <li key={label}><strong>{label}:</strong> {nilai}</li>
            ))}
          </ul>
        </Blok>
      )}

      <section className="blok">
        <h2>Susunan pengurus</h2>
        {pengurus.loading ? (
          <Memuat />
        ) : pengurus.error ? (
          <Galat error={pengurus.error} onRetry={pengurus.reload} />
        ) : pengurus.data.length === 0 ? (
          <Kosong>Belum ada data pengurus.</Kosong>
        ) : (
          <div className="pengurus-grid">
            {pengurus.data.map((o) => (
              <GlassCard className="pengurus-card" key={o.id}>
                {o.foto ? (
                  <img src={o.foto} alt={o.nama} loading="lazy" />
                ) : (
                  <div className="avatar" aria-hidden="true">{o.nama.charAt(0)}</div>
                )}
                <h3>{o.nama}</h3>
                <p>{o.jabatan}</p>
                {o.periode && <p className="redup">{o.periode}</p>}
              </GlassCard>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
