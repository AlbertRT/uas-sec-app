# Dokumentasi Proyek UAS --- Aplikasi Pendaftaran Bantuan Sosial

## 1. Gambaran Umum

Aplikasi ini merupakan sistem pendaftaran dan pengelolaan bantuan sosial
(bansos). Masyarakat dapat mendaftarkan diri, melakukan verifikasi
menggunakan OTP, serta melihat status pendaftaran dan informasi bantuan.
Admin dapat masuk ke dashboard untuk memeriksa data pendaftar, mengelola
status penerimaan, mengatur bantuan, dan mengubah pengaturan aplikasi.

Aplikasi dikembangkan menggunakan **Next.js**, **Prisma ORM**, dan
**PostgreSQL**. Sistem juga menyediakan dua mode keamanan untuk
kebutuhan pengujian pada mata kuliah *Secure Applications Development*:

-   **Secure mode**: identifier sensitif seperti NIK, KK, dan kode OTP
    disimpan dalam bentuk HMAC-SHA256.
-   **Vulnerable mode**: identifier tersebut disimpan sebagai plaintext
    untuk keperluan demonstrasi dan pengujian keamanan.

> **Catatan:** Vulnerable mode hanya untuk lingkungan pengembangan atau
> demonstrasi akademik. Jangan aktifkan pada deployment yang menangani
> data masyarakat sebenarnya.

## 2. Teknologi yang Digunakan

  Teknologi     Kegunaan
  ------------- -----------------------------------------------------
  Next.js       Framework aplikasi web dan routing halaman
  Prisma ORM    ORM untuk mengakses dan mengelola database
  PostgreSQL    Sistem manajemen basis data relasional
  Node.js       Runtime JavaScript
  OTP           Verifikasi nomor telepon saat pendaftaran dan masuk
  HMAC-SHA256   Proteksi identifier sensitif pada secure mode
  scrypt        Hashing password akun admin

## 3. Struktur Halaman

### Halaman Pengguna

  -----------------------------------------------------------------------
  Route                               Fungsi
  ----------------------------------- -----------------------------------
  `/`                                 Halaman utama aplikasi

  `/daftar`                           Formulir pendaftaran bantuan sosial

  `/masuk`                            Halaman masuk pengguna menggunakan
                                      NIK dan OTP

  `/pendaftar`                        Halaman untuk melihat status
                                      pendaftaran dan informasi bantuan
  -----------------------------------------------------------------------

### Halaman Admin

  Route                        Fungsi
  ---------------------------- ---------------------------------------------
  `/admin/login`               Halaman login admin
  `/admin/dashboard`           Ringkasan dan pengelolaan data pendaftar
  `/admin/dashboard/bantuan`   Pengelolaan jenis dan informasi bantuan
  `/admin/settings`            Pengaturan aplikasi, termasuk mode keamanan

## 4. Alur Penggunaan Aplikasi

### 4.1 Pendaftaran Pengguna

1.  Pengguna membuka halaman `/daftar`.
2.  Pengguna mengisi data identitas dan kontak, meliputi:
    -   NIK
    -   Nomor KK
    -   Nomor telepon
    -   Nama lengkap
    -   Alamat administratif (kota/kabupaten, kecamatan, dan
        kelurahan/desa)
3.  Sistem memvalidasi data yang dikirim.
4.  Sistem mengirimkan kode OTP ke nomor telepon pengguna.
5.  Pengguna memasukkan kode OTP.
6.  Sistem memverifikasi kode OTP dan masa berlakunya.
7.  Jika verifikasi berhasil, sistem membuat akun pengguna dan data
    pendaftar.
8.  Status awal pendaftaran ditetapkan menjadi `DALAM_PENGECEKAN`.

**Diagram alur pendaftaran:**

``` mermaid
flowchart TD
    A([Mulai]) --> B[Buka halaman /daftar]
    B --> C[Isi NIK, KK, nomor HP, nama lengkap, dan alamat]
    C --> D{Validasi data berhasil?}
    D -- Tidak --> E[Tampilkan pesan kesalahan]
    E --> C
    D -- Ya --> F[Kirim OTP ke nomor HP]
    F --> G[Pengguna memasukkan OTP]
    G --> H{OTP valid dan belum kedaluwarsa?}
    H -- Tidak --> I[Tampilkan pesan OTP tidak valid]
    I --> G
    H -- Ya --> J[Buat akun USER dan data Recipient]
    J --> K[Set status DALAM_PENGECEKAN]
    K --> L[Tampilkan konfirmasi pendaftaran berhasil]
    L --> M([Selesai])
```

### 4.2 Masuk Pengguna dan Melihat Status

1.  Pengguna membuka halaman `/masuk`.
2.  Pengguna memasukkan NIK yang digunakan saat pendaftaran.
3.  Sistem mencari data pengguna berdasarkan NIK.
4.  Jika data ditemukan, sistem mengirimkan OTP ke nomor telepon yang
    terdaftar.
5.  Pengguna memasukkan OTP.
6.  Sistem memverifikasi OTP.
7.  Jika berhasil, sistem membuat sesi pengguna.
8.  Pengguna diarahkan ke halaman `/pendaftar` untuk melihat status
    pendaftaran dan informasi bantuan.

**Diagram alur masuk pengguna:**

``` mermaid
flowchart TD
    A([Mulai]) --> B[Buka halaman /masuk]
    B --> C[Masukkan NIK]
    C --> D{NIK terdaftar?}
    D -- Tidak --> E[Tampilkan pesan data tidak ditemukan]
    E --> C
    D -- Ya --> F[Kirim OTP ke nomor HP terdaftar]
    F --> G[Pengguna memasukkan OTP]
    G --> H{OTP valid dan belum kedaluwarsa?}
    H -- Tidak --> I[Tampilkan pesan OTP tidak valid]
    I --> G
    H -- Ya --> J[Buat sesi pengguna]
    J --> K[Arahkan ke halaman /pendaftar]
    K --> L[Tampilkan status pendaftaran dan informasi bantuan]
    L --> M([Selesai])
```

### 4.3 Pengelolaan oleh Admin

1.  Admin membuka `/admin/login`.
2.  Admin memasukkan kredensial akun.
3.  Sistem memverifikasi password menggunakan hash scrypt.
4.  Jika valid, admin diarahkan ke `/admin/dashboard`.
5.  Admin dapat melihat dan mengelola data pendaftar, memperbarui
    status, serta mengelola data bantuan.
6.  Admin dapat membuka `/admin/settings` untuk mengatur konfigurasi
    aplikasi yang tersedia.

## 5. Status Pendaftaran

Status pendaftaran disimpan menggunakan enum `RecipientStatus`.

  -----------------------------------------------------------------------
  Status                              Keterangan
  ----------------------------------- -----------------------------------
  `DALAM_PENGECEKAN`                  Pendaftaran telah diterima sistem
                                      dan menunggu pemeriksaan

  `DIPROSES`                          Data sedang diproses oleh admin

  `DITOLAK`                           Pendaftaran tidak disetujui

  `DITERIMA`                          Pendaftaran disetujui
  -----------------------------------------------------------------------

Status awal setiap pendaftaran baru adalah `DALAM_PENGECEKAN`.

## 6. Jenis Bantuan

Jenis bantuan disimpan menggunakan enum `AidType`.

  -----------------------------------------------------------------------
  Jenis                               Keterangan
  ----------------------------------- -----------------------------------
  `TUNAI`                             Bantuan dalam bentuk uang tunai

  `SEMBAKO`                           Bantuan dalam bentuk kebutuhan
                                      pokok

  `BEASISWA`                          Bantuan pendidikan

  `LAINNYA`                           Jenis bantuan lain; detailnya diisi
                                      pada kolom `description`
  -----------------------------------------------------------------------

Data bantuan pada model `Aid` diisi dan dikelola oleh admin. Satu
penerima dapat memiliki beberapa jenis bantuan, tetapi kombinasi
penerima dan jenis bantuan harus unik.

## 7. Struktur Database

Database menggunakan PostgreSQL dan dikelola melalui Prisma ORM.

### 7.1 Enum

``` prisma
enum Role {
  ADMIN
  USER
}

enum RecipientStatus {
  DALAM_PENGECEKAN
  DIPROSES
  DITOLAK
  DITERIMA
}

enum AidType {
  TUNAI
  SEMBAKO
  BEASISWA
  LAINNYA
}
```

### 7.2 Model User

Menyimpan akun admin dan pengguna.

``` prisma
model User {
  id        String     @id @default(cuid())
  userId    String     @unique
  password  String?
  role      Role       @default(USER)
  createdAt DateTime   @default(now())
  recipient Recipient?

  @@map("users")
}
```

-   Admin menggunakan `userId = "admin"` dan password yang disimpan
    dalam bentuk hash scrypt.
-   Akun pengguna dibuat otomatis setelah pendaftaran berhasil.
-   Untuk pengguna, `userId` berisi NIK dalam bentuk plaintext atau
    HMAC-SHA256, sesuai mode keamanan.
-   Password pengguna bernilai `null` karena proses autentikasi pengguna
    menggunakan OTP.

### 7.3 Model Recipient

Menyimpan informasi pendaftar bantuan sosial.

``` prisma
model Recipient {
  id        String          @id @default(cuid())
  account   User            @relation(fields: [accountId], references: [id], onDelete: Cascade)
  accountId String          @unique
  nik       String          @unique
  kk        String
  fullName  String
  city      String
  district  String
  village   String
  phone     String
  status    RecipientStatus @default(DALAM_PENGECEKAN)
  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt
  aids      Aid[]

  @@index([kk])
  @@index([status])
  @@map("recipients")
}
```

-   `nik` menyimpan NIK dalam bentuk plaintext atau HMAC-SHA256.
-   `kk` menyimpan nomor KK dalam bentuk plaintext atau HMAC-SHA256.
-   Kolom `kk` tidak unik karena satu KK dapat memiliki beberapa anggota
    keluarga.
-   `accountId` menghubungkan data pendaftar dengan akun pengguna.
-   Status awal pendaftar adalah `DALAM_PENGECEKAN`.

### 7.4 Model Otp

Menyimpan data OTP untuk proses verifikasi.

``` prisma
model Otp {
  id        String   @id @default(cuid())
  phone     String
  code      String
  expiresAt DateTime
  used      Boolean  @default(false)
  attempts  Int      @default(0)
  createdAt DateTime @default(now())

  @@index([phone, createdAt])
  @@map("otps")
}
```

-   `code` menyimpan kode OTP dalam bentuk plaintext atau HMAC-SHA256,
    sesuai mode keamanan.
-   `expiresAt` menentukan batas waktu berlakunya OTP.
-   `used` menandai apakah OTP sudah digunakan.
-   `attempts` mencatat jumlah percobaan verifikasi.

### 7.5 Model Aid

Menyimpan informasi bantuan yang diberikan kepada penerima.

``` prisma
model Aid {
  id             String    @id @default(cuid())
  recipient      Recipient @relation(fields: [recipientId], references: [id], onDelete: Cascade)
  recipientId    String
  type           AidType
  description    String?
  queueNumber    Int
  pickupDate     DateTime?
  pickupLocation String?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  @@unique([recipientId, type])
  @@index([type, queueNumber])
  @@map("bansos")
}
```

-   `recipientId` menghubungkan bantuan dengan penerima.
-   `description` digunakan untuk menjelaskan bantuan jika jenisnya
    `LAINNYA`.
-   `queueNumber` merupakan nomor urut penerima bantuan.
-   `pickupDate` dan `pickupLocation` menyimpan jadwal serta lokasi
    pengambilan bantuan.
-   Kombinasi `recipientId` dan `type` bersifat unik.

### 7.6 Model Setting

Menyimpan pengaturan global aplikasi.

``` prisma
model Setting {
  key       String   @id
  value     String
  updatedAt DateTime @updatedAt

  @@map("settings")
}
```

Contoh pengaturan:

  -----------------------------------------------------------------------
  Key                     Value                   Keterangan
  ----------------------- ----------------------- -----------------------
  `security_mode`         `secure`                Menggunakan penyimpanan
                                                  identifier berbasis
                                                  HMAC-SHA256

  `security_mode`         `vulnerable`            Menyimpan identifier
                                                  sebagai plaintext
  -----------------------------------------------------------------------

## 8. Entity Relationship Diagram (ERD)

Diagram berikut menggambarkan relasi antartabel pada database.

``` mermaid
erDiagram
    User ||--o| Recipient : memiliki
    Recipient ||--o{ Aid : menerima

    User {
        String id PK
        String userId UK
        String password
        Role role
        DateTime createdAt
    }

    Recipient {
        String id PK
        String accountId FK,UK
        String nik UK
        String kk
        String fullName
        String city
        String district
        String village
        String phone
        RecipientStatus status
        DateTime createdAt
        DateTime updatedAt
    }

    Otp {
        String id PK
        String phone
        String code
        DateTime expiresAt
        Boolean used
        Int attempts
        DateTime createdAt
    }

    Aid {
        String id PK
        String recipientId FK
        AidType type
        String description
        Int queueNumber
        DateTime pickupDate
        String pickupLocation
        DateTime createdAt
        DateTime updatedAt
    }

    Setting {
        String key PK
        String value
        DateTime updatedAt
    }
```

**Penjelasan relasi:**

-   `User` dengan `Recipient`: satu akun pengguna dapat memiliki nol
    atau satu data pendaftar. Data pendaftar terhubung ke tepat satu
    akun.
-   `Recipient` dengan `Aid`: satu pendaftar dapat memiliki nol atau
    banyak data bantuan. Setiap data bantuan dimiliki oleh satu
    pendaftar.
-   `Otp` tidak memiliki foreign key langsung ke `User` atau
    `Recipient`; data OTP dikelola berdasarkan nomor telepon.
-   `Setting` menyimpan konfigurasi global dan tidak memiliki relasi
    langsung dengan tabel lainnya.

## 9. Konfigurasi Environment

Buat file `.env` pada direktori utama proyek.

``` env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME?schema=public"

IDENTIFIER_PEPPER=""

ALLOW_VULNERABLE_MODE="false"

SHOW_DEV_OTP="true"

SESSION_SECRET=""
```

### Keterangan Environment Variable

  -------------------------------------------------------------------------
  Variabel                  Fungsi                  Nilai/default
  ------------------------- ----------------------- -----------------------
  `DATABASE_URL`            Connection string       Wajib diisi
                            PostgreSQL yang         
                            digunakan Prisma        

  `IDENTIFIER_PEPPER`       Secret untuk HMAC NIK,  Wajib diisi untuk
                            KK, dan OTP pada secure secure mode
                            mode                    

  `ALLOW_VULNERABLE_MODE`   Mengizinkan penggunaan  `false`
                            vulnerable mode         

  `SHOW_DEV_OTP`            Mengizinkan OTP         `true`
                            ditampilkan pada        
                            lingkungan pengembangan 

  `SESSION_SECRET`          Secret untuk proses     Wajib diisi
                            penandatanganan atau    
                            pengamanan sesi         
  -------------------------------------------------------------------------

Generate secret menggunakan OpenSSL:

**IDENTIFIER_PEPPER**

``` bash
openssl rand -hex 32
```

**SESSION_SECRET**

``` bash
openssl rand -hex 32
```

Salin hasil masing-masing perintah ke variabel yang sesuai di file
`.env`. Gunakan nilai secret yang berbeda dan jangan membagikan file
`.env` ke publik atau memasukkannya ke version control.

> `SHOW_DEV_OTP=true` sebaiknya hanya digunakan untuk pengembangan
> lokal. Pada production, atur menjadi `false` dan gunakan penyedia
> pengiriman OTP yang sesuai.

## 10. Menjalankan Proyek

### 10.1 Instalasi Dependency

``` bash
npm install
```

### 10.2 Konfigurasi Database

Pastikan PostgreSQL aktif dan `DATABASE_URL` sudah sesuai dengan
konfigurasi database.

Jalankan migrasi Prisma:

``` bash
npx prisma migrate dev
```

Jika proyek menggunakan Prisma Client, generate client dengan:

``` bash
npx prisma generate
```

### 10.3 Seed Database

Jalankan perintah berikut untuk memasukkan data awal admin ke database:

``` bash
npx prisma seed
```

Seed membuat akun admin dengan ketentuan:

-   `userId`: `admin`
-   Password: disimpan dalam bentuk hash scrypt.
-   Role: `ADMIN`.

Password awal mengikuti nilai yang ditentukan pada script seed proyek.
Pastikan mengganti kredensial awal sesuai kebutuhan sebelum aplikasi
digunakan di lingkungan sebenarnya.

### 10.4 Menjalankan Development Server

``` bash
npm run dev
```

Aplikasi dapat diakses melalui:

``` text
http://localhost:3000
```

## 11. Ringkasan Keamanan

Proyek menyediakan secure mode dan vulnerable mode untuk membandingkan
dampak penerapan kontrol keamanan.

  Komponen         Secure mode   Vulnerable mode
  ---------------- ------------- -------------------------------
  NIK              HMAC-SHA256   Plaintext
  Nomor KK         HMAC-SHA256   Plaintext
  Kode OTP         HMAC-SHA256   Plaintext
  Password admin   Hash scrypt   Tetap menggunakan hash scrypt

Beberapa hal yang perlu diperhatikan:

1.  HMAC digunakan agar nilai identifier sensitif dapat dicocokkan tanpa
    menyimpan nilai aslinya secara langsung.
2.  `IDENTIFIER_PEPPER` harus dijaga kerahasiaannya. Kehilangan atau
    perubahan pepper dapat menyebabkan data HMAC lama tidak dapat
    dicocokkan kembali.
3.  Password admin tidak disimpan sebagai plaintext.
4.  OTP harus memiliki masa berlaku dan hanya dapat digunakan satu kali.
5.  Percobaan verifikasi OTP perlu dibatasi untuk mengurangi risiko
    brute force.
6.  Sesi admin dan pengguna harus dilindungi serta divalidasi pada
    setiap route yang memerlukan autentikasi.
7.  Vulnerable mode tidak boleh digunakan untuk data pribadi yang
    sebenarnya.

------------------------------------------------------------------------

**Catatan pengembangan:** Dokumentasi ini menjelaskan rancangan halaman,
alur aplikasi, model database, dan konfigurasi berdasarkan spesifikasi
proyek. Detail implementasi seperti penyedia SMS/OTP, kebijakan rate
limiting, mekanisme sesi, dan aturan otorisasi perlu disesuaikan dengan
kode aplikasi yang benar-benar digunakan.
