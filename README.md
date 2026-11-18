# Warungkubjm

PROMPT APLIKASI WEB "WARUNGKU BANJARMASIN"



Buatkan aplikasi web "WarungKu Banjarmasin" untuk kasir warung kelontong. Bahasa Indonesia, tampilan HP, warna hijau dan oranye, rapi.



Fitur:



1. Login, Daftar, Logout pakai email dan password. Setelah Daftar langsung bisa login, TANPA verifikasi email.



2. Dashboard: Total Produk, Total Pesanan, Total Pendapatan Hari Ini.



3. CRUD Produk: Tambah, Lihat, Edit, Hapus, Cari Produk, Filter Kategori, Upload Foto.



4. CRUD Pesanan: Buat Pesanan, Lihat Pesanan, Hapus Pesanan. Status Pesanan (Baru, Selesai).



5. Export Laporan ke tabel.



Peran:



- Admin (Pemilik Warung): Bisa semua, bisa kelola produk dan semua pesanan, bisa lihat halaman /admin.



- User (Pelanggan): Hanya bisa lihat produk dan buat pesanan sendiri, TIDAK BOLEH bisa buka /admin walau ketik manual.



Tabel:



- products: id, nama_produk, harga, stok, kategori, foto



- orders: id, nama_pembeli, nama_produk, jumlah, total_harga, tanggal, status



Ketentuan:



Jangan pakai data palsu. Sediakan form kosong. Semua tombol harus berfungsi, ada pesan sukses dan konfirmasi sebelum hapus.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://warungkubjm.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/412bd9ea-566d-436e-a9e7-a40abea84536).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
