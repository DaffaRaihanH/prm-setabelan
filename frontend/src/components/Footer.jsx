import {useBeranda} from "../api";

export default function Footer() {
    const {data} = useBeranda();
    const profil = data?.profil;
    const tautan = data?.tautan ?? [];

    return (
        <footer className="footer">
            <div className="container footer-grid">
                <div>
                    <strong>Pimpinan Ranting Muhammadiyah Setabelan</strong>
                    {profil?.alamat && <p>{profil.alamat}</p>}
                    {profil?.telepon && <p>Telp. {profil.telepon}</p>}
                    {profil?.email && <p>{profil.email}</p>}
                </div>
                <div>
                    <strong>Tautan Persyarikatan</strong>
                    <ul>
                        {tautan.map((t) => (
                            <li key={t.url}>
                                <a href={t.url} target="_blank" rel="noreferrer">
                                    {t.nama}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <p>
                        Website ini dibuat untuk memenuhi tugas Mata Kuliah Pemrograman Web Berbasis Framework
                        (TIF1336), <strong>bukan website resmi</strong> Pimpinan Ranting Muhammadiyah Setabelan.
                    </p>
                    {/* Kalau nanti memakai logo Muhammadiyah dari Wikimedia Commons,
              tambahkan baris atribusinya di sini (lisensi CC BY-SA 4.0). */}
                </div>
            </div>
        </footer>
    );
}