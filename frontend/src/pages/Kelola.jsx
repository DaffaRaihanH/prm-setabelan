import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Kosong, Memuat } from "../components/State";
import { apiAuth, bacaToken, keluar, useFetch } from "../api";
import useJudul from "../useJudul";

const PER_HALAMAN = 6;
const BATAS_GAMBAR = 4 * 1024 * 1024; // Vercel membatasi request sekitar 4,5 MB

const tanggal = (iso) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

function keInputWaktu(iso) {
  const d = iso ? new Date(iso) : new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function Pager({ data, halaman, ke }) {
  const total = Math.max(1, Math.ceil(data.count / PER_HALAMAN));
  return (
    <nav className="pager" aria-label="Halaman">
      <button className="btn btn-dark btn-kecil" disabled={!data.previous} onClick={() => ke(halaman - 1)}>← Sebelumnya</button>
      <span>Halaman {halaman} dari {total}</span>
      <button className="btn btn-dark btn-kecil" disabled={!data.next} onClick={() => ke(halaman + 1)}>Berikutnya →</button>
    </nav>
  );
}

function Kolom({ nama, label, galat, children }) {
  return (
    <div className="field">
      <label htmlFor={`b-${nama}`}>{label}</label>
      {children}
      {galat[nama] && <p className="galat" role="alert">{[].concat(galat[nama])[0]}</p>}
    </div>
  );
}

function FormBerita({ awal, onSelesai, onBatal, onSesiHabis }) {
  const [f, setF] = useState({
    judul: awal.judul ?? "",
    ringkasan: awal.ringkasan ?? "",
    isi: awal.isi ?? "",
    dipublikasikan: awal.dipublikasikan ?? true,
    tanggal: keInputWaktu(awal.tanggal_terbit),
  });
  const [file, setFile] = useState(null);
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");
  const [kirim, setKirim] = useState(false);

  const ubah = (e) => {
    const { name, type, checked, value } = e.target;
    setF({ ...f, [name]: type === "checkbox" ? checked : value });
  };

  const pilihFile = (e) => {
    const berkas = e.target.files?.[0] ?? null;
    if (berkas && berkas.size > BATAS_GAMBAR) {
      setGalat({ gambar: "Ukuran gambar maksimal 4 MB." });
      setFile(null);
      e.target.value = "";
      return;
    }
    setGalat({});
    setFile(berkas);
  };

  const simpan = async (e) => {
    e.preventDefault();
    setKirim(true);
    setGalat({});
    setPesan("");
    const fd = new FormData();
    fd.append("judul", f.judul);
    fd.append("ringkasan", f.ringkasan);
    fd.append("isi", f.isi);
    fd.append("dipublikasikan", f.dipublikasikan ? "true" : "false");
    if (f.tanggal) fd.append("tanggal_terbit", new Date(f.tanggal).toISOString());
    if (file) fd.append("gambar", file);
    try {
      await apiAuth(awal.id ? `/api/kelola/berita/${awal.id}/` : "/api/kelola/berita/", {
        method: awal.id ? "PATCH" : "POST",
        body: fd,
      });
      onSelesai();
    } catch (err) {
      setKirim(false);
      if (err.sesiHabis) return onSesiHabis();
      if (err.status === 400 && err.body) setGalat(err.body);
      else if (err.status === 403) setPesan("Akun ini bukan staf, jadi tidak boleh mengelola berita.");
      else setPesan("Berita belum tersimpan. Periksa koneksi internetmu, lalu coba lagi.");
    }
  };

  return (
    <GlassCard className="form-berita">
      <form className="form" onSubmit={simpan}>
        <h2>{awal.id ? "Ubah berita" : "Tambah berita"}</h2>
        {pesan && <p className="notif-err" role="alert">{pesan}</p>}
        <Kolom galat={galat} nama="judul" label="Judul">
          <input id="b-judul" className="input" name="judul" value={f.judul} onChange={ubah} required maxLength={300} />
        </Kolom>
        <Kolom galat={galat} nama="ringkasan" label="Ringkasan">
          <input id="b-ringkasan" className="input" name="ringkasan" value={f.ringkasan} onChange={ubah} maxLength={500} />
        </Kolom>
        <Kolom galat={galat} nama="isi" label="Isi berita">
          <textarea id="b-isi" className="input" name="isi" rows={8} value={f.isi} onChange={ubah} required />
        </Kolom>
        <div className="baris-dua">
          <Kolom galat={galat} nama="tanggal_terbit" label="Tanggal terbit">
            <input id="b-tanggal_terbit" className="input" type="datetime-local" name="tanggal" value={f.tanggal} onChange={ubah} />
          </Kolom>
          <Kolom galat={galat} nama="gambar" label={awal.id ? "Ganti gambar sampul (opsional)" : "Gambar sampul (opsional)"}>
            <input id="b-gambar" className="input" type="file" accept="image/*" onChange={pilihFile} />
          </Kolom>
        </div>
        <label className="cek">
          <input type="checkbox" name="dipublikasikan" checked={f.dipublikasikan} onChange={ubah} />
          Terbitkan (hilangkan centang untuk menyimpan sebagai draf)
        </label>
        <div className="aksi">
          <button className="btn btn-dark" type="submit" disabled={kirim}>{kirim ? "Menyimpan…" : "Simpan"}</button>
          <button className="btn btn-dark btn-kecil-teks" type="button" onClick={onBatal}>Batal</button>
        </div>
      </form>
    </GlassCard>
  );
}

function PanelBerita({ onSesiHabis }) {
  const [halaman, setHalaman] = useState(1);
  const [cari, setCari] = useState("");
  const [form, setForm] = useState(null); // null = tertutup, {} = tambah, objek = ubah
  const [pesan, setPesan] = useState("");
  const path = `/api/kelola/berita/?page=${halaman}` + (cari ? `&search=${encodeURIComponent(cari)}` : "");
  const { data, error, loading, reload } = useFetch(path, { auth: true });

  useEffect(() => {
    if (error?.sesiHabis) onSesiHabis();
    else if (error?.status === 404 && halaman > 1) setHalaman(1);
  }, [error, halaman, onSesiHabis]);

  const hapus = async (b) => {
    if (!window.confirm(`Hapus berita "${b.judul}"?`)) return;
    try {
      await apiAuth(`/api/kelola/berita/${b.id}/`, { method: "DELETE" });
      setPesan("");
      reload();
    } catch (err) {
      if (err.sesiHabis) onSesiHabis();
      else setPesan("Berita belum bisa dihapus. Coba lagi.");
    }
  };

  const cariBerita = (e) => {
    e.preventDefault();
    setCari(String(new FormData(e.currentTarget).get("q") ?? "").trim());
    setHalaman(1);
  };

  return (
    <>
      {form && (
        <FormBerita
          awal={form}
          onBatal={() => setForm(null)}
          onSelesai={() => { setForm(null); reload(); }}
          onSesiHabis={onSesiHabis}
        />
      )}

      <div className="toolbar">
        <form className="cari" key={cari} onSubmit={cariBerita} role="search">
          <input className="input" type="search" name="q" defaultValue={cari} placeholder="Cari berita…" aria-label="Cari berita" />
          <button className="btn btn-dark btn-kecil-teks" type="submit">Cari</button>
        </form>
        <button className="btn btn-dark" onClick={() => setForm({})}>Tambah berita</button>
      </div>

      {pesan && <p className="notif-err" role="alert">{pesan}</p>}

      {loading ? (
        <Memuat />
      ) : error && !error.sesiHabis && error.status !== 404 ? (
        <Galat error={error} onRetry={reload} />
      ) : !data ? null : data.results.length === 0 ? (
        <Kosong>{cari ? "Tidak ada berita yang cocok." : "Belum ada berita. Klik “Tambah berita” untuk membuat yang pertama."}</Kosong>
      ) : (
        <>
          <GlassCard className="tabel-bungkus">
            <table className="tabel">
              <thead>
                <tr><th>Judul</th><th>Status</th><th>Tanggal terbit</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {data.results.map((b) => (
                  <tr key={b.id}>
                    <td>{b.judul}</td>
                    <td><span className={`lencana ${b.dipublikasikan ? "ok" : "draf"}`}>{b.dipublikasikan ? "Terbit" : "Draf"}</span></td>
                    <td>{tanggal(b.tanggal_terbit)}</td>
                    <td>
                      <div className="aksi">
                        <button className="btn btn-dark btn-kecil" onClick={() => setForm(b)} aria-label={`Ubah ${b.judul}`}>Ubah</button>
                        <button className="btn btn-bahaya btn-kecil" onClick={() => hapus(b)} aria-label={`Hapus ${b.judul}`}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
          <Pager data={data} halaman={halaman} ke={setHalaman} />
        </>
      )}
    </>
  );
}

function PanelPesan({ onSesiHabis }) {
  const [halaman, setHalaman] = useState(1);
  const [pesan, setPesan] = useState("");
  const { data, error, loading, reload } = useFetch(`/api/kelola/pesan/?page=${halaman}`, { auth: true });

  useEffect(() => {
    if (error?.sesiHabis) onSesiHabis();
    else if (error?.status === 404 && halaman > 1) setHalaman(1);
  }, [error, halaman, onSesiHabis]);

  const tandai = async (p) => {
    try {
      await apiAuth(`/api/kelola/pesan/${p.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dibaca: true }),
      });
      setPesan("");
      reload();
    } catch (err) {
      if (err.sesiHabis) onSesiHabis();
      else setPesan("Pesan belum bisa ditandai. Coba lagi.");
    }
  };

  if (loading) return <Memuat />;
  if (error && !error.sesiHabis && error.status !== 404) return <Galat error={error} onRetry={reload} />;
  if (!data) return null;
  if (data.results.length === 0) return <Kosong>Belum ada pesan masuk.</Kosong>;

  return (
    <>
      {pesan && <p className="notif-err" role="alert">{pesan}</p>}
      <div className="daftar-pesan">
        {data.results.map((p) => (
          <GlassCard className={`pesan-item ${p.dibaca ? "" : "baru"}`} key={p.id}>
            <div className="pesan-kepala">
              <strong>{p.subjek}</strong>
              {!p.dibaca && <span className="lencana baru">Belum dibaca</span>}
            </div>
            <p className="redup">{p.nama} · {p.email} · {tanggal(p.dibuat)}</p>
            <p className="pesan-isi">{p.isi}</p>
            {!p.dibaca && (
              <div className="aksi">
                <button className="btn btn-dark btn-kecil" onClick={() => tandai(p)} aria-label={`Tandai sudah dibaca: ${p.subjek}`}>
                  Tandai sudah dibaca
                </button>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
      <Pager data={data} halaman={halaman} ke={setHalaman} />
    </>
  );
}

export default function Kelola() {
  useJudul("Kelola");
  const navigate = useNavigate();
  const [tab, setTab] = useState("berita");

  const sesiHabis = useCallback(() => {
    keluar();
    navigate("/masuk", { replace: true, state: { pesan: "Sesi berakhir, silakan masuk lagi." } });
  }, [navigate]);

  if (!bacaToken()) return <Navigate to="/masuk" replace />;

  const keluarSekarang = () => {
    keluar();
    navigate("/masuk", { replace: true });
  };

  return (
    <>
      <div className="kelola-bar">
        <div>
          <h1 className="judul-halaman">Kelola website</h1>
          <p className="sub-judul">Kelola berita dan baca pesan yang masuk dari formulir kontak.</p>
        </div>
        <button className="btn btn-dark" onClick={keluarSekarang}>Keluar</button>
      </div>

      <div className="tabs" role="tablist" aria-label="Bagian kelola">
        {[["berita", "Berita"], ["pesan", "Pesan masuk"]].map(([nilai, label]) => (
          <button key={nilai} role="tab" aria-selected={tab === nilai} className={`tab ${tab === nilai ? "aktif" : ""}`} onClick={() => setTab(nilai)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "berita" ? <PanelBerita onSesiHabis={sesiHabis} /> : <PanelPesan onSesiHabis={sesiHabis} />}
    </>
  );
}
