// File: src/app/masuk/[id]/page.js

import { dataJadwal } from '../../../data/jadwal';
import ExamClient from './ExamClient';

// Ini fungsi SERVER (Wajib untuk Cloudflare Static)
export async function generateStaticParams() {
  return dataJadwal.map((ujian) => ({
    id: String(ujian.id),
  }));
}

// Ini Halaman Utamanya
export default function Page() {
  // Langsung panggil komponen Client
  return <ExamClient />;
}