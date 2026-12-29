import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { bacaToken, masuk } from "../api";
import useJudul from "../useJudul";

export default function Masuk() {
  useJudul("Masuk pengurus");
  const navigate = useNavigate();
  const lokasi = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [status, setStatus] = useState("diam");
  const [pesan, setPesan] = useState("");

  if (bacaToken()) return <Navigate to="/kelola" replace />;

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const kirim = async (e) => {
    e.preventDefault();
    setStatus("kirim");
    setPesan("");
    try {
      await masuk(form.username, form.password);
      navigate("/kelola", { replace: true });
    } catch (err) {
      setStatus("gagal");
      setPesan(
        err.status === 401
          ? "Username atau password salah."
          : "Tidak bisa masuk saat ini. Periksa koneksi internetmu, lalu coba lagi."
      );
    }
  };

  return (
    <GlassCard className="kartu-masuk">
      <h1>Masuk pengurus</h1>
      <p className="sub-judul">Halaman ini khusus pengurus untuk mengelola berita dan pesan.</p>
      <form className="form-masuk" onSubmit={kirim}>
        {lokasi.state?.pesan && <p className="notif-err" role="alert">{lokasi.state.pesan}</p>}
        {pesan && <p className="notif-err" role="alert">{pesan}</p>}
        <div className="field">
          <label htmlFor="f-username">Username</label>
          <input id="f-username" className="input" name="username" value={form.username} onChange={ubah} autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="f-password">Password</label>
          <input id="f-password" className="input" type="password" name="password" value={form.password} onChange={ubah} autoComplete="current-password" required />
        </div>
        <button className="btn btn-dark" type="submit" disabled={status === "kirim"}>
          {status === "kirim" ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </GlassCard>
  );
}
