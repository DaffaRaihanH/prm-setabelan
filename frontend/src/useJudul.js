import { useEffect } from "react";

export default function useJudul(judul) {
  useEffect(() => {
    document.title = `${judul} · PRM Setabelan`;
  }, [judul]);
}
