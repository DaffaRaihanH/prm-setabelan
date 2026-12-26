import { useCallback, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export async function apiGet(path) {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok){
        const err = new Error('Status ${res.status}');
        err.status = res.status;
        throw err;
    }
    return res.json();
}
 
//beranda utk footer dan halaman utama
let berandaCache = null;
function getBeranda() {
    if (!berandaCache) {
        berandaCache = apiGet("/api/beranda/").catch((e) => {
            berandaCache = null;
            throw e;
        });
    }
    return berandaCache
}

export function useBeranda() {
    const [state, setState] = useState({data: null, error: null, loading: true});

    const load = useCallback(() => {
        setState({data: null, error: null, loading: true});
        getBeranda()
            .then((data) => setState({data, error: null, loading: false}))
            .catch((error) => setState({data: null, error, loading: false}));
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return { ...state, reload: load};
}