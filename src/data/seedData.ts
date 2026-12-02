import type { Workspace } from "../types/workflow";

export const seedWorkspace: Workspace = {
  project: {
    id: "prj-nusantara-pay",
    name: "Nusantara Pay",
    description: "Platform pembayaran untuk merchant UMKM: transaksi, settlement, laporan, dan notifikasi.",
    techStack: [
      "TypeScript",
      "NestJS",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "React",
      "Vite",
      "Tailwind CSS",
    ],
    globalRules: [
      "Semua endpoint wajib memakai validasi skema Zod sebelum masuk ke service.",
      "Perubahan skema database harus disertai migration yang bisa di-rollback.",
      "Jangan menambah dependensi baru tanpa justifikasi tertulis di PRD.",
      "Setiap service baru wajib punya unit test dengan cakupan minimal 80 persen.",
      "Ikuti konfigurasi ESLint repo; jangan menonaktifkan rule tanpa persetujuan tertulis.",
    ],
    repoContext:
      "Monorepo pnpm dengan apps/api (NestJS), apps/dashboard (React + Vite), dan packages/shared (tipe serta skema bersama). Branch utama: main. Alur kerja fitur: branch feat/*, lalu PR yang harus lolos lint, test, dan build di GitHub Actions sebelum merge.",
    updatedAt: "2026-11-28T09:15:00.000Z",
  },
  workflows: [],
};
