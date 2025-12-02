"use client"; // Wajib ada karena kita pakai logika interaktif (Hooks)

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { dataJadwal } from '../data/jadwal'; // Pastikan jalur foldernya benar

export default function Home() {
  const [jadwalAktif, setJadwalAktif] = useState([]);
  
  // --- MODE SIMULASI (Hapus atau set false nanti saat sudah live) ---
  const MODE_SIMULASI = true; 
  const TANGGAL_SIMULASI = "2025-12-08"; // Kita pura-pura ini tgl 8 Des
  const JAM_SIMULASI = "07:15"; // Kita pura-pura ini jam 07:15 pagi
  // ------------------------------------------------------------------

  useEffect(() => {
    // 1. Tentukan waktu sekarang
    const sekarang = new Date();
    
    // Jika Mode Simulasi AKTIF, kita menipu waktu
    let tanggalSekarangStr = sekarang.toISOString().split('T')[0]; // Format YYYY-MM-DD
    let jamSekarangStr = sekarang.toTimeString().slice(0, 5); // Format HH:MM
    
    if (MODE_SIMULASI) {
      tanggalSekarangStr = TANGGAL_SIMULASI;
      jamSekarangStr = JAM_SIMULASI;
      console.log(`⚠ MODE SIMULASI AKTIF: ${tanggalSekarangStr} ${jamSekarangStr}`);
    }

    // 2. Filter Jadwal yang cocok
    const filterJadwal = dataJadwal.filter((item) => {
      // Cek Tanggal
      const tanggalSama = item.tanggal === tanggalSekarangStr;
      
      // Cek Jam (Apakah jam sekarang ada di antara jam mulai & selesai?)
      // Logika: Jam Mulai <= Jam Sekarang < Jam Selesai
      const sedangBerlangsung = jamSekarangStr >= item.jamMulai && jamSekarangStr < item.jamSelesai;

      // Kembalikan true jika tanggal sama DAN jam masuk range (dan status aktif)
      return tanggalSama && sedangBerlangsung && item.aktif;
    });

    setJadwalAktif(filterJadwal);

  }, []); // Dijalankan sekali saat halaman dibuka

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4">
      
      {/* Header */}
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-lg p-6 mb-8 text-center border-b-4 border-blue-600">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">UJIAN SEKOLAH BERBASIS KOMPUTER</h1>
        <p className="text-gray-500 mt-2">Selamat Datang, Silakan pilih ujian yang tersedia.</p>
        
        {MODE_SIMULASI && (
          <div className="mt-4 bg-yellow-100 text-yellow-800 px-4 py-2 rounded text-sm inline-block">
            ⚠ Mode Simulasi: {TANGGAL_SIMULASI} pukul {JAM_SIMULASI}
          </div>
        )}
      </div>

      {/* Daftar Ujian */}
      <div className="w-full max-w-3xl space-y-4">
        {jadwalAktif.length === 0 ? (
          // Tampilan jika TIDAK ADA ujian
          <div className="text-center py-10 bg-white rounded-xl shadow p-6">
            <div className="text-6xl mb-4">☕</div>
            <h3 className="text-xl font-semibold text-gray-700">Tidak ada ujian aktif saat ini.</h3>
            <p className="text-gray-500">Silakan cek kembali jadwal atau jam ujian Anda.</p>
          </div>
        ) : (
          // Tampilan jika ADA ujian
          jadwalAktif.map((ujian) => (
            <div key={ujian.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border border-gray-100">
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Info Mapel */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
                      KELAS {ujian.kelas}
                    </span>
                    <span className="text-gray-400 text-xs flex items-center gap-1">
                      🕒 {ujian.jamMulai} - {ujian.jamSelesai}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-800">{ujian.mapel}</h2>
                  <p className="text-gray-500 text-sm mt-1">Pastikan Anda memilih mata pelajaran yang benar.</p>
                </div>

                {/* Tombol Mulai */}
                <Link
  href={`/masuk/${ujian.id}`}
  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg shadow transition-colors text-center cursor-pointer"
>
  MULAI UJIAN ➤
</Link>

              </div>
            </div>
          ))
        )}
      </div>

      <footer className="mt-12 text-gray-400 text-sm">
        © 2025 Sistem Ujian Sekolah
      </footer>
    </main>
  );
}