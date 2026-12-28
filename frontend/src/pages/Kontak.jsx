import { useState } from "react";
import GlassCard from "../components/GlassCard";
import { apiPost, useBeranda } from "../api";
import useJudul from "../useJudul";

const AWAL = { nama: "", email: "", subjek: "", isi: "" };

function Kolom({ nama, label, galat, children }) {
  return (
    <div className="field">
      <label htmlFor={`f-${nama}`}>{label}</label>
      {children}
      {galat[nama] && <p className="galat" role="alert">{[].concat(galat[nama])[0]}</p>}
    </div>
  );
}

export default function Kontak() {
  useJudul("Kontak");
  const { data } = useBeranda();
  const profil = data?.profil;
  const [form, setForm] = useState(AWAL);
  const [status, setStatus] = useState("diam"); // diam | kirim | sukses | gagal
  const [galat, setGalat] = useState({});
  const [pesanGalat, setPesanGalat] = useState("");

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const kirim = async (e) => {
    e.preventDefault();
    setStatus("kirim");
    setGalat({});
    setPesanGalat("");
    try {
      await apiPost("/api/pesan/", form);
      setForm(AWAL);
      setStatus("sukses");
    } catch (err) {
      setStatus("gagal");
      if (err.status === 400 && err.body) {
        setGalat(err.body);
      } else if (err.status === 429) {
        setPesanGalat("Terlalu banyak pesan dari perangkatmu. Coba lagi dalam satu jam.");
      } else {
        setPesanGalat("Pesan belum terkirim. Periksa koneksi internetmu, lalu coba lagi.");
      }
    }
  };

  const kontak = [
    ["Alamat", profil?.alamat],
    ["Telepon", profil?.telepon],
    ["Email", profil?.email],
    ["Jam Operasional", profil?.jam_layanan],
  ].filter(([, nilai]) => nilai && nilai.trim());

  return (
    <>
      <h1 className="judul-halaman">Kontak</h1>
      <p className="sub-judul">Kirim pesan, pertanyaan, atau saran kepada PRM Setabelan.</p>

      <div className="kontak-grid">
        <GlassCard className="form-kartu">
          <form className="form" onSubmit={kirim} noValidate={false}>
            {status === "sukses" && (
              <p className="notif-ok" role="status">Terima kasih, pesanmu sudah terkirim.</p>
            )}
            {pesanGalat && <p className="notif-err" role="alert">{pesanGalat}</p>}

            <Kolom galat={galat} nama="nama" label="Nama">
              <input id="f-nama" className="input" name="nama" value={form.nama} onChange={ubah} required maxLength={200} />
            </Kolom>
            <Kolom galat={galat} nama="email" label="Email">
              <input id="f-email" className="input" type="email" name="email" value={form.email} onChange={ubah} required />
            </Kolom>
            <Kolom galat={galat} nama="subjek" label="Subjek">
              <input id="f-subjek" className="input" name="subjek" value={form.subjek} onChange={ubah} required maxLength={150} />
            </Kolom>
            <Kolom galat={galat} nama="isi" label="Pesan (minimal 20 karakter)">
              <textarea id="f-isi" className="input" name="isi" rows={6} value={form.isi} onChange={ubah} required minLength={20} />
            </Kolom>

            <button className="btn btn-dark" type="submit" disabled={status === "kirim"}>
              {status === "kirim" ? "Mengirim…" : "Kirim pesan"}
            </button>
          </form>
        </GlassCard>

        <GlassCard className="blok-isi prose info-samping">
          <h2>Informasi kontak</h2>
          {kontak.length > 0 ? (
            <ul className="info-kontak">
              {kontak.map(([label, nilai]) => (
                <li key={label}><strong>{label}:</strong> {nilai}</li>
              ))}
            </ul>
          ) : (
            <p className="redup">Belum ada data yang dapat ditampilkan.</p>
          )}
        </GlassCard>
      </div>
    </>
  );
}
