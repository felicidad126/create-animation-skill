import { W, type Potongan } from "./Baris";

// SATU-SATUNYA FILE YANG DIUBAH UNTUK LAGU BARU.
// Semua waktu ditulis dalam DETIK DI LAGU ASLI (bukan di video), hasil deteksi vokal. Durasi tiap layar dan total
// video dihitung otomatis dari angka-angka ini, jadi menggeser lirik cukup dengan mengubah satu angka.

export type Layar = {
  // Label layar di timeline Remotion Studio.
  nama: string;
  // Saat layar ini mulai masuk (slide dari bawah). Sisakan waktu untuk mengetik perintah sebelum kata pertama.
  masuk: number;
  // Perintah yang diketik setelah prompt `PS C:\>`.
  perintah: Potongan[];
  // Keluaran kecil yang langsung muncul setelah perintah selesai (misalnya `False`).
  keluaran?: Potongan[];
  // Baris lirik besar. Tandai satu frasa kunci dengan `sorot: true`.
  lirik: Potongan[];
  // Saat tiap kata lirik mulai dinyanyikan, ditambah satu angka terakhir saat barisnya selesai.
  kata: number[];
  // Satu baris kecil setelah lirik (pesan galat merah atau komentar hijau), dan kapan muncul.
  susulan?: Potongan[];
  susulanDi?: number;
  // Kecepatan mengetik perintah dalam karakter per frame (bawaan 1,5). Naikkan ke 2-3 kalau jedanya sempit.
  kecepatan?: number;
  // Latar terminal memudar ke hitam setelah perintah selesai.
  gelap?: boolean;
  // Mode galat: setelah Enter tercetak pesan error merah, dan lirik terselip di sela-selanya (baris "{lirik}"),
  // disorot seperti stabilo kata demi kata saat dinyanyikan. Lirik besar dan `susulan` tidak dipakai di mode ini.
  galat?: string[];
};

export type Lagu = {
  // Potongan audio di folder public/, atau null untuk video tanpa suara.
  audio: string | null;
  // Detik di lagu asli tempat potongan audio dimulai dan berakhir.
  mulaiKlip: number;
  akhirKlip: number;
  // Judul tab terminal dan perintah pembuka.
  namaTab: string;
  skrip: string;
  // Baris "Now playing: ..." di layar pembuka.
  nowPlaying: string;
  layar: Layar[];
  // Layar terakhir (opsional): satu kata redup di tengah terminal hitam, kursor berkedip, lalu padam.
  penutup: { kata: string; masuk: number; mulai: number; selesai: number } | null;
};

// Contoh yang sudah diuji: reff pertama "SLOW DANCING IN THE DARK" (Joji), potongan 65,0-105,5 detik.
export const LAGU: Lagu = {
  audio: null, // isi "slow-dancing-reff.mp3" setelah file itu ada di public/
  mulaiKlip: 65.0,
  akhirKlip: 105.5,
  namaTab: "slow-dancing.ps1",
  skrip: ".\\slow-dancing-in-the-dark.ps1",
  nowPlaying: "Joji - SLOW DANCING IN THE DARK",
  layar: [
    {
      nama: "complete",
      masuk: 66.6,
      perintah: [
        { teks: "Get-Reason", warna: W.perintah },
        { teks: " -Complete ", warna: W.parameter },
        { teks: "$us", warna: W.variabel },
      ],
      lirik: [{ teks: "give me reasons we should be " }, { teks: "complete", sorot: true }],
      kata: [67.5, 68.26, 68.64, 69.26, 69.64, 69.96, 70.38, 71.28],
      galat: [
        "Get-Reason : No reasons found for",
        "{lirik}",
        "At line:1 char:1",
        "+ Get-Reason -Complete $us",
        "+ ~~~~~~~~~~~~~~~~~~~~~~~~",
        "    + CategoryInfo          : ObjectNotFound: ($us:Reason) [Get-Reason]",
        "    + FullyQualifiedErrorId : NoReasonsFound",
      ],
    },
    {
      nama: "compete",
      masuk: 72.1,
      perintah: [
        { teks: "Compare-Object", warna: W.perintah },
        { teks: " $me", warna: W.variabel },
        { teks: " $him", warna: W.variabel },
      ],
      lirik: [{ teks: "you should be with him, i " }, { teks: "can't compete", sorot: true }],
      kata: [72.8, 73.64, 73.98, 74.38, 74.7, 75.26, 75.36, 76.2, 77.0],
      kecepatan: 2,
    },
    {
      nama: "someone else",
      masuk: 77.9,
      perintah: [{ teks: "whoami", warna: W.perintah }],
      keluaran: [{ teks: "pc\\someone-else" }],
      lirik: [{ teks: "you looked at me like i was " }, { teks: "someone else", sorot: true }],
      kata: [78.5, 78.66, 79.24, 79.5, 79.78, 80.2, 80.48, 80.78, 81.46, 82.8],
      susulan: [{ teks: "# oh well", warna: W.komentar }],
      susulanDi: 83.76,
    },
    {
      nama: "can't you see",
      masuk: 84.8,
      perintah: [
        { teks: "Test-Path", warna: W.perintah },
        { teks: " .\\us", warna: W.teks },
      ],
      keluaran: [{ teks: "False" }],
      lirik: [{ teks: "can't you " }, { teks: "see?", sorot: true }],
      kata: [85.44, 86.22, 86.6, 87.54],
      kecepatan: 2,
    },
    {
      nama: "slow dance",
      masuk: 87.6,
      perintah: [
        { teks: "Stop-Process", warna: W.perintah },
        { teks: " -Name ", warna: W.parameter },
        { teks: "slow-dance", warna: W.teks },
      ],
      lirik: [{ teks: "i don't wanna " }, { teks: "slow dance", sorot: true }],
      kata: [88.25, 88.6, 89.0, 89.5, 90.0, 90.75],
      kecepatan: 3,
      galat: [
        "Stop-Process : Cannot find a process with the name",
        "{lirik}",
        "At line:1 char:1",
        "+ Stop-Process -Name slow-dance",
        "+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
        "    + CategoryInfo          : ObjectNotFound: (slow-dance:String) [Stop-Process], ProcessCommandException",
        "    + FullyQualifiedErrorId : NoProcessFoundForGivenName",
      ],
    },
    {
      nama: "in the dark",
      masuk: 93.2,
      perintah: [
        { teks: "$Host.UI.RawUI.BackgroundColor", warna: W.variabel },
        { teks: " = ", warna: W.parameter },
        { teks: "'Black'", warna: W.string },
      ],
      lirik: [{ teks: "in the " }, { teks: "dark", sorot: true }],
      kata: [95.2, 96.2, 97.4, 99.0],
      gelap: true,
    },
  ],
  penutup: { kata: "dark", masuk: 99.0, mulai: 99.4, selesai: 100.4 },
};
