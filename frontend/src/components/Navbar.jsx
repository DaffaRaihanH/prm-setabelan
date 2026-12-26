import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {Link, NavLink, useLocation} from "react-router-dom";

const MENU = [
    {to: "/", label: "Beranda", end: true},
    {to: "/profil", label: "Profil"},
    {to: "/pengurus", label: "Pengurus"},
    {to: "/berita", label: "Berita"},
    {to: "/agenda", label: "Agenda"},
    {to: "/kontak", label: "Kontak"},
];

export default function NavBar(){
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const pillRef = useRef(null);
    const {pathname} = useLocation();

    const moveTo = (e1) => {
        const wrap = wrapRef.current;
        const pill = pillRef.current;
        if (!wrap || !pill) return;
        if (!e1) {
            pill.style.opacity = 0;
            return;
        }
        const w = wrap.getBoundingClientRect();
        const r = e1.getBoundingClientRect();
        pill.style.width = `${r.width}px`;
        pill.style.height = `${r.height}px`;
        pill.style.transform = `translate(${r.left - w.left}px, ${r.top - w.top}px)`;
        pill.style.opacity = 1;
    };

    const toActive = () => moveTo(wrapRef.current?.querySelector("a.active"));

    useLayoutEffect(() => {
        toActive();
        setOpen(false);
    }, [pathname]);

    useEffect(() => {
        window.addEventListener("resize", toActive);
        return () => window.removeEventListener("resize", toActive);
    }, []);

    return (
        <header className="nav-wrap">
            <div className="container">
                <nav className="nav" aria-label="Navigasi Utama">
                    <Link to="/" className="brand">
                        <strong>PRM Setabelan</strong>
                        <small>Pimpinan Ranting Muhammadiyah</small>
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
                        onMouseLeave={toActive}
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
                                        onBlur={toActive}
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