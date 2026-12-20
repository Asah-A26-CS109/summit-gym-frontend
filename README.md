# Summit Gym Management System – Frontend

Frontend aplikasi manajemen operasional gym untuk mengelola member, kunjungan, membership, transaksi, dan produk.

## Tech Stack

- React
- Vite
- JavaScript (JSX)
- Tailwind CSS
- React Router DOM
- Lucide React

## Features

- **Authentication:** Login dan proteksi halaman.
- **Member:** Registrasi, edit, detail, renewal, dan upgrade membership.
- **Attendance:** Check-in, check-out, dan riwayat kunjungan.
- **Subscription:** Pengelolaan membership.
- **Transaction:** Pencatatan pemasukan dan pengeluaran.
- **Products:** Pengelolaan produk dan stok.
- **AI Integration:** Prediksi risiko membership dan draft pesan pengingat.
- **Analytics:** Integrasi dashboard Streamlit.

## Requirements

- Node.js
- npm
- Git

## Installation

Clone repository:

```bash
git clone https://github.com/Asah-A26-CS109/summit-gym-frontend.git
```

Masuk ke folder project:

```bash
cd summit-gym-frontend
```

Install dependencies:

```bash
npm install
```

## Environment Configuration

Salin `.env.example` menjadi `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

Konfigurasi environment:

```env
VITE_API_BASE_URL=https://summit-gym-backend.onrender.com/api/v1
VITE_STREAMLIT_URL=https://summitgymdashboard.streamlit.app/
```

Untuk menggunakan backend lokal, ubah `VITE_API_BASE_URL` menjadi:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

## Run Application

Menjalankan development server:

```bash
npm run dev
```

Build untuk production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

Menjalankan ESLint:

```bash
npm run lint
```

## Repository

[Summit Gym Frontend – GitHub](https://github.com/Asah-A26-CS109/summit-gym-frontend)