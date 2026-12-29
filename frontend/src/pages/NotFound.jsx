import { useEffect } from "react";
import {Link} from "react-router-dom";
import GlassCard from "../components/GlassCard";

export default function NotFound(){
    useEffect(() => {
        document.title = "Halaman tidak ditemukan · PRM Setabelan";
    }, []);

    return (
        <GlassCard className="state-card">
            <h1>404</h1>
            <p>Halaman yang kamu cari tidak ditemukan.</p>
            <Link className="btn btn-dark" to="/">Kembali ke Beranda</Link>
        </GlassCard>
    )
}