import { useEffect } from "react";

const DESKRIPSI_AWAL = "Website PRM Setabelan (tugas kuliah, bukan website resmi).";

export default function useJudul(judul, deskripsi) {
  useEffect(() => {
    document.title = `${judul} · PRM Setabelan`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = deskripsi || DESKRIPSI_AWAL;
  }, [judul, deskripsi]);
}
