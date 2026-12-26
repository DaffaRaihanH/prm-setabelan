import { BrowserRouter, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Beranda from "./pages/Beranda";
import Placeholder from "./pages/Placeholder";
import NotFound from "./pages/NotFound";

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
          <Route path="/profil" element={<Placeholder judul="Profil" />} />
          <Route path="/pengurus" element={<Placeholder judul="Pengurus" />} />
          <Route path="/berita" element={<Placeholder judul="Berita" />} />
          <Route path="/berita/:slug" element={<Placeholder judul="Detail Berita" />} />
          <Route path="/agenda" element={<Placeholder judul="Agenda" />} />
          <Route path="/kontak" element={<Placeholder judul="Kontak" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}