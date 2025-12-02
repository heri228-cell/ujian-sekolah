"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { dataJadwal } from '../../../data/jadwal'; 

// ========================================================
// TAMBAHAN WAJIB UNTUK STATIC EXPORT (CLOUDFLARE)
// ========================================================
export async function generateStaticParams() {
  // Kita beri tahu Next.js untuk membuat halaman html 
  // berdasarkan semua ID yang ada di dataJadwal
  return dataJadwal.map((ujian) => ({
    id: String(ujian.id), // ID harus diubah jadi String
  }));
}
// ========================================================

export default function RuangUjian() {
  const params = useParams();
  const router = useRouter();
  
  // State Data & Logika
  const [ujian, setUjian] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false); 
  const [loadCount, setLoadCount] = useState(0); 

  // State Keamanan
  const [pelanggaran, setPelanggaran] = useState(0);
  const [hukumanAktif, setHukumanAktif] = useState(false);
  const [waktuHukuman, setWaktuHukuman] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(true);

  // 1. LOAD DATA
  useEffect(() => {
    if (params && params.id) {
      const idYangDicari = parseInt(params.id);
      const data = dataJadwal.find(item => item.id === idYangDicari);
      
      if (!data) {
        // Hapus alert agar tidak mengganggu rendering server-side
        // alert("Ujian tidak ditemukan!"); 
        router.push("/");
      } else {
        setUjian(data);
      }
    }
  }, [params, router]);

  // 2. DETEKSI SELESAI UJIAN 
  const handleIframeLoad = () => {
    setLoadCount((prev) => {
      const newCount = prev + 1;
      
      // Menggunakan data totalHalaman dari jadwal, atau default 2
      const batasHalaman = ujian?.totalHalaman || 2; 

      if (newCount > batasHalaman) {
        setIsSubmitted(true);
        document.exitFullscreen().catch(() => {}); 
      }
      return newCount;
    });
  };

  // Fungsi Manual Keluar
  const selesaiDanKeluar = () => {
    router.push("/");
  };

  // 3. LOGIKA HUKUMAN
  useEffect(() => {
    let timer;
    if (hukumanAktif && waktuHukuman > 0) {
      timer = setInterval(() => {
        setWaktuHukuman((prev) => prev - 1);
      }, 1000);
    } else if (waktuHukuman === 0) {
      setHukumanAktif(false);
    }
    return () => clearInterval(timer);
  }, [hukumanAktif, waktuHukuman]);

  // 4. SCRIPT KEAMANAN
  useEffect(() => {
    if (isSubmitted) return;

    const enterFullscreen = async () => {
      const element = document.documentElement;
      try {
        if (element.requestFullscreen) await element.requestFullscreen();
        else if (element.webkitRequestFullscreen) await element.webkitRequestFullscreen();
      } catch (err) { console.log("Fullscreen error"); }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setPelanggaran((prev) => prev + 1);
        setHukumanAktif(true);
        setWaktuHukuman(15);
      }
    };

    const handleFullscreenChange = () => {
      const isFull = document.fullscreenElement || document.webkitFullscreenElement;
      if (!isFull) setIsFullscreen(false);
      else setIsFullscreen(true);
    };

    const handleContext = (e) => e.preventDefault();

    enterFullscreen();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('contextmenu', handleContext);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('contextmenu', handleContext);
    };
  }, [isSubmitted]); 

  const paksaFullscreenLagi = () => {
    const element = document.documentElement;
    if (element.requestFullscreen) element.requestFullscreen();
    else if (element.webkitRequestFullscreen) element.webkitRequestFullscreen();
  };

  // Tampilan Loading Aman
  if (!ujian) return <div className="min-h-screen flex items-center justify-center">Memuat...</div>;

  return (
    <div className="flex flex-col h-screen bg-gray-100 relative overflow-hidden">
      
      {/* Notifikasi Selesai */}
      {isSubmitted && (
        <div className="absolute bottom-0 left-0 w-full z-50 bg-green-600 text-white p-4 shadow-lg flex flex-col md:flex-row justify-between items-center gap-4 border-t-4 border-green-800">
          <div>
            <h2 className="text-xl font-bold">✅ Ujian Selesai!</h2>
            <p className="text-sm text-green-100">Silakan cek skor Anda. Jika sudah, klik tombol keluar.</p>
          </div>
          <button 
            onClick={selesaiDanKeluar}
            className="bg-white text-green-700 hover:bg-green-50 px-8 py-3 rounded-full font-bold shadow-md transition-transform transform hover:scale-105"
          >
            KEMBALI KE BERANDA 🏠
          </button>
        </div>
      )}

      {/* Layer Hukuman */}
      {hukumanAktif && !isSubmitted && (
        <div className="absolute inset-0 z-50 bg-red-900 text-white flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-3xl font-bold mb-4">⚠️ PELANGGARAN TERDETEKSI</h2>
          <div className="text-6xl font-mono font-bold bg-black/50 p-6 rounded-xl mb-4 border-2 border-red-500">{waktuHukuman}</div>
          <p>Mohon tunggu hingga hukuman selesai.</p>
        </div>
      )}

      {/* Layer Warning Fullscreen */}
      {!isFullscreen && !hukumanAktif && !isSubmitted && (
        <div className="absolute inset-0 z-40 bg-gray-900/95 backdrop-blur-sm text-white flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold mb-4 text-yellow-400">MODUL UJIAN TERHENTI</h2>
          <button onClick={paksaFullscreenLagi} className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold shadow-lg">KEMBALI KE UJIAN</button>
        </div>
      )}

      {/* Header */}
      <div className="bg-blue-900 text-white p-3 md:p-4 flex justify-between items-center shadow-md shrink-0 z-30">
        <div>
          <h1 className="font-bold text-sm md:text-lg">{ujian.mapel}</h1>
          <span className="text-xs bg-blue-800 px-2 py-0.5 rounded">Kelas {ujian.kelas}</span>
        </div>
        {!isSubmitted && (
          <div className="text-xs font-bold bg-red-600 px-3 py-1.5 rounded shadow-sm">Pelanggaran: {pelanggaran}</div>
        )}
      </div>

      {/* Area Soal */}
      <div className={`flex-1 w-full h-full relative z-10 transition-all ${isSubmitted ? 'pb-24' : ''}`}>
        <iframe
          src={`${ujian.linkGoogleForm}?embedded=true`} 
          className="w-full h-full border-none bg-white"
          title="Lembar Ujian"
          onLoad={handleIframeLoad} 
        />
      </div>

    </div>
  );
}