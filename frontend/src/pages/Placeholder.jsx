import {useEffect} from "react";
import GlassCard from "../components/GlassCard";

export default function Placeholder({judul}){
    useEffect(() => {
        document.title = `${judul} · PRM Setabelan`;
    }, [judul]);

    return (
        <GlassCard className="state-card">
            <h1>{judul}</h1>
            <p>Halaman ini sedang dalam proses pengerjaan.</p>
        </GlassCard>
    );
}