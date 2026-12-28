import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {Link, NavLink, useLocation} from "react-router-dom";

const MENU = [
    {to: "/", label: "Beranda", end: true},
    {to: "/profil", label: "Profil"},
    {to: "/amal-usaha", label: "Amal Usaha"},
    {to: "/berita", label: "Berita"},
    {to: "/agenda", label: "Agenda"},
    {to: "/kontak", label: "Kontak"},
];

export default function NavBar(){
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const pillRef = useRef(null);
    const {pathname} = useLocation();

    // instan = true: pil langsung pindah tanpa animasi (dipakai saat menu baru dibuka)
    const moveTo = (e1, instan = false) => {
        const wrap = wrapRef.current;
        const pill = pillRef.current;
        if (!wrap || !pill) return;
        if (!e1) {
            pill.style.opacity = 0;
            return;
        }
        const w = wrap.getBoundingClientRect();
        const r = e1.getBoundingClientRect();
        if (r.width === 0) return; // menu sedang tersembunyi, belum bisa diukur

        if (instan) pill.style.transition = "none";
        pill.style.width = `${r.width}px`;
        pill.style.height = `${r.height}px`;
        pill.style.transform = `translate(${r.left - w.left - wrap.clientLeft}px, ${r.top - w.top - wrap.clientTop}px)`;
        pill.style.opacity = 1;
        if (instan) {
            pill.getBoundingClientRect(); // paksa browser menerapkan posisi baru
            pill.style.transition = "";
        }
    };

    const toActive = (instan = false) =>
        moveTo(wrapRef.current?.querySelector("a.active"), instan);

    useLayoutEffect(() => {
        toActive();
        setOpen(false);
    }, [pathname]);

    // saat menu HP dibuka, hitung posisi pil setelah menu terlihat
    useLayoutEffect(() => {
        if (open) toActive(true);
    }, [open]);

    useEffect(() => {
        const onResize = () => toActive(true);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    return (
        <header className="nav-wrap">
            <div className="container">
                <nav className="nav" aria-label="Navigasi Utama">
                    <Link to="/" className="brand">
                        <img className="brand-logo" src="/logo-muhammadiyah.svg" alt="Logo Muhammadiyah"></img> 
                        <span className="brand-text">
                            <strong>PRM Setabelan</strong>
                            <small>Pimpinan Ranting Muhammadiyah</small>
                        </span>
                    </Link>

                    <button
                        className="menu-btn"
                        aria-expanded={open}
                        aria-label="Buka menu"
                        onClick={() => setOpen((o) => !o)}
                    >
                        ☰
                    </button>

                    <div
                        className={`nav-links ${open ? "open" : ""}`}
                        ref={wrapRef}
                        onMouseLeave={() => toActive()}
                    >
                        <span className="pill" ref={pillRef} aria-hidden="true" />
                        <ul>
                            {MENU.map((m) => (
                                <li key={m.to}>
                                    <NavLink
                                        to={m.to}
                                        end={m.end}
                                        onMouseEnter={(e) => moveTo(e.currentTarget)}
                                        onFocus={(e) => moveTo(e.currentTarget)}
                                        onBlur={() => toActive()}
                                    >
                                        {m.label}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>
                </nav>
            </div>
        </header>
    );
}
