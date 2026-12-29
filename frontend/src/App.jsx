import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Beranda from "./pages/Beranda";
import Profil from "./pages/Profil";
import Layanan from "./pages/Layanan";
import LayananDetail from "./pages/LayananDetail";
import Berita from "./pages/Berita";
import BeritaDetail from "./pages/BeritaDetail";
import Agenda from "./pages/Agenda";
import Kontak from "./pages/Kontak";
import Masuk from "./pages/Masuk";
import Kelola from "./pages/Kelola";
import NotFound from "./pages/NotFound";
import "./pages.css";
import "./kelola.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="bg" aria-hidden="true">
        <span /><span /><span />
      </div>
      <Navbar />
      <main className="container page">
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/profil" element={<Profil />} />
          <Route path="/pengurus" element={<Navigate to="/profil" replace />} />
          <Route path="/amal-usaha" element={<Layanan />} />
          <Route path="/amal-usaha/:slug" element={<LayananDetail />} />
          <Route path="/berita" element={<Berita />} />
          <Route path="/berita/:slug" element={<BeritaDetail />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/kontak" element={<Kontak />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/kelola" element={<Kelola />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
