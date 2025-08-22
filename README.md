# Aplikasi Kasir React SPA

Aplikasi kasir berbasis React SPA (Single Page Application) dengan backend Laravel API. Aplikasi ini dibangun untuk toko yang membutuhkan sistem kasir cepat dan real-time dengan fitur lengkap untuk kasir dan admin.

## 🚀 Fitur Utama

### Autentikasi & Keamanan
- Login dengan JWT (JSON Web Token)
- Proteksi route berdasarkan role (kasir/admin)
- Auto logout saat token expired
- Interceptor Axios untuk handle token

### Halaman Kasir
- Pencarian produk dengan nama atau barcode
- Keranjang belanja interaktif
- Kalkulasi total otomatis
- Proses pembayaran tunai
- Reset keranjang setelah transaksi
- Update stok real-time via WebSocket

### Panel Admin
- Manajemen produk (CRUD)
- Input stok masuk dengan detail supplier dan expired date
- Monitor produk stok menipis
- Generator barcode otomatis
- Cetak barcode produk

### Real-time Features
- WebSocket Laravel Reverb integration
- Notifikasi transaksi baru
- Update stok real-time
- Alert stok menipis dan expired
- Laravel Echo client

### Dashboard & Laporan
- Grafik penjualan (ready for integration)
- Laporan harian/bulanan
- Analisis margin keuntungan
- Monitoring produk expired

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI Library
- **React Router DOM** - Navigation
- **Axios** - HTTP Client
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **JsBarcode** - Barcode generator
- **Recharts** - Charts (ready to use)
- **Laravel Echo + Pusher** - WebSocket client

### Backend Requirements
- **Laravel 11** - API Backend
- **Laravel Sanctum/JWT** - Authentication
- **Laravel Reverb** - WebSocket server
- **MySQL** - Database

## 📁 Struktur Folder

```
src/
├── components/          # Komponen reusable
│   ├── BarcodeGenerator.jsx
│   ├── Layout.jsx
│   ├── LoadingSpinner.jsx
│   └── ProtectedRoute.jsx
├── contexts/           # React Context
│   └── AuthContext.jsx
├── hooks/             # Custom hooks
│   └── useNotification.js
├── pages/             # Halaman utama
│   ├── Admin.jsx
│   ├── Cashier.jsx
│   └── Login.jsx
├── services/          # API services
│   ├── apiService.js
│   └── websocketService.js
├── utils/             # Utility functions
│   └── formatters.js
└── App.jsx
```

## 🚀 Instalasi dan Setup

### 1. Clone Repository
```bash
git clone [repository-url]
cd react-cashier-spa
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Konfigurasi Environment
```bash
cp .env.example .env
```

Edit file `.env` sesuai dengan konfigurasi Laravel backend Anda:
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_REVERB_APP_KEY=your-reverb-app-key
VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http
```

### 4. Jalankan Development Server
```bash
npm run dev
```

## 🔧 Konfigurasi Backend Laravel

### 1. Install Laravel Package
```bash
composer require laravel/reverb pusher/pusher-php-server
```

### 2. Konfigurasi Reverb
```bash
php artisan reverb:install
```

### 3. Migration Database
Buat migration untuk tabel yang diperlukan:
- users (dengan role)
- products 
- transactions
- transaction_items
- stock_movements

### 4. Event Classes Laravel
Buat event classes untuk real-time features:
```php
// TransactionCreated.php
// StockUpdated.php  
// LowStockAlert.php
```

### 5. API Routes
Setup routes API untuk:
- Authentication (`/auth/login`, `/auth/logout`, `/auth/me`)
- Products (`/products`)
- Transactions (`/transactions`)
- Reports (`/reports`)
- Stock (`/products/{id}/stock`)

## 🎯 Cara Penggunaan

### Login
- Admin: `admin@kasir.com` / `12345678`
- Kasir: `kasir@kasir.com` / `12345678`

### Halaman Kasir
1. Cari produk dengan nama atau scan barcode
2. Klik produk untuk menambah ke keranjang
3. Atur quantity di keranjang
4. Klik "Bayar" untuk proses pembayaran
5. Input jumlah bayar dan selesaikan transaksi

### Panel Admin
1. Kelola produk: tambah/edit/hapus
2. Monitor stok menipis di tab "Stok Menipis"
3. Tambah stok dengan detail supplier dan expired date
4. Generate dan cetak barcode produk
5. Lihat laporan di tab "Laporan"

## 🔐 Authentication Flow

1. User login dengan email/password
2. Server Laravel return JWT token
3. Token disimpan di localStorage
4. Setiap API request menyertakan token di header `Authorization: Bearer {token}`
5. Axios interceptor handle token expired (401) dengan redirect ke login

## 🌐 WebSocket Integration

Aplikasi menggunakan Laravel Reverb untuk real-time features:

```javascript
// Auto connect saat login
websocketService.init(token);

// Listen events
websocketService.listenForNewTransaction(callback);
websocketService.listenForStockUpdate(callback);
websocketService.listenForLowStockAlert(callback);
```

## 📊 Library yang Direkomendasikan

- **JsBarcode** - Generate barcode CODE128, EAN13, dll
- **Recharts** - Charts dan grafik responsif  
- **Laravel Echo** - WebSocket client untuk Laravel
- **date-fns** - Manipulasi tanggal
- **react-hot-toast** - Toast notifications (opsional)

## 🔮 Roadmap

- [ ] Integrasi payment gateway
- [ ] Export laporan ke PDF/Excel
- [ ] Multi-outlet support
- [ ] Inventory tracking yang lebih detail
- [ ] Mobile app dengan React Native
- [ ] Dashboard analytics yang lebih lengkap

## 🐛 Troubleshooting

### WebSocket Connection Failed
- Pastikan Laravel Reverb server berjalan: `php artisan reverb:start`
- Check konfigurasi CORS di Laravel
- Pastikan port Reverb tidak diblokir firewall

### Token Expired Issues  
- Check JWT configuration di Laravel
- Pastikan token refresh mechanism bekerja
- Clear localStorage jika ada token corrupt

### API Request Failed
- Pastikan Laravel API server berjalan
- Check CORS configuration
- Validate API endpoint URLs di `.env`

## 📝 License

MIT License - silakan digunakan untuk proyek komersial maupun personal.

## 👥 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)  
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

Jika ada pertanyaan atau butuh bantuan implementasi, silakan buat issue di repository ini.

---

**Happy Coding! 🎉**