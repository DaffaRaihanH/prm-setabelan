import { useSearchParams } from "react-router-dom";
import GlassCard from "../components/GlassCard";
import { Galat, Kosong, Memuat } from "../components/State";
import { useFetch } from "../api";
import useJudul from "../useJudul";

const fmt = (iso, opsi) => new Intl.DateTimeFormat("id-ID", opsi).format(new Date(iso));

const TAB = [
  { nilai: "akan-datang", label: "Akan datang", kosong: "Belum ada agenda mendatang." },
  { nilai: "selesai", label: "Sudah selesai", kosong: "Belum ada agenda yang selesai." },
];

export default function Agenda() {
  useJudul("Agenda");
  const [params, setParams] = useSearchParams();
  const waktu = params.get("waktu") === "selesai" ? "selesai" : "akan-datang";
  const { data, error, loading, reload } = useFetch(`/api/agenda/?waktu=${waktu}`);
  const tab = TAB.find((t) => t.nilai === waktu);

  return (
    <>
      <h1 className="judul-halaman">Agenda</h1>
      <p className="sub-judul">Jadwal kegiatan PRM Setabelan.</p>

      <div className="tabs" role="tablist" aria-label="Filter agenda">
        {TAB.map((t) => (
          <button
            key={t.nilai}
            role="tab"
            aria-selected={waktu === t.nilai}
            className={`tab ${waktu === t.nilai ? "aktif" : ""}`}
            onClick={() => setParams(t.nilai === "akan-datang" ? {} : { waktu: t.nilai })}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Memuat />
      ) : error ? (
        <Galat error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <Kosong>{tab.kosong}</Kosong>
      ) : (
        <div className="agenda-list">
          {data.map((a) => (
            <GlassCard className="agenda-item" key={a.id}>
              <div className="date-badge">
                <strong>{fmt(a.tanggal_mulai, { day: "2-digit" })}</strong>
                <span>{fmt(a.tanggal_mulai, { month: "short" })}</span>
              </div>
              <div>
                <h3>{a.judul}</h3>
                <p>
                  {fmt(a.tanggal_mulai, { dateStyle: "full", timeStyle: "short" })}
                  {a.lokasi && ` · ${a.lokasi}`}
                </p>
                {a.deskripsi && <p>{a.deskripsi}</p>}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </>
  );
}
