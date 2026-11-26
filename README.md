# BALACOCO — منصة تعليم علم المعاني

Platform pembelajaran Ilmu Ma'ani berbasis Next.js, TypeScript, Tailwind CSS, dan Supabase.

## Fitur
- Materi bertahap, analisis teks Arab, flashcard, kuis, dan ruang latihan.
- Registrasi mandiri siswa dan login email/password.
- Akun siswa otomatis diberi role `student`; tidak memerlukan persetujuan admin.
- Dashboard admin untuk melihat daftar siswa, progres materi, hasil kuis, latihan, dan flashcard.
- Progres belajar tersimpan di browser dan disinkronkan ke Supabase saat siswa login.
- Row Level Security (RLS): siswa hanya dapat membaca aktivitas miliknya; admin dapat memantau seluruh siswa.

## 1. Buat project Supabase khusus BALACOCO

Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard). Jangan jalankan skema BALACOCO pada project Supabase lama yang dipakai website lain.

Di project baru, buka **SQL Editor → New query**, salin seluruh isi `supabase/schema.sql`, lalu klik **Run**.

## 2. Ambil API credentials

Buka **Project Settings → API** (atau **API Keys** pada tampilan dashboard terbaru), lalu salin:
- Project URL
- anon / publishable key

Jangan pernah menaruh `service_role` key di website atau mengirimkannya melalui chat.

## 3. Atur environment variables

Buat file `.env.local` untuk pengembangan lokal:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

Di Vercel buka **Project → Settings → Environment Variables**, tambahkan kedua variabel yang sama untuk Production, Preview, dan Development, lalu lakukan Redeploy.

## 4. Pengaturan pendaftaran siswa

Di Supabase buka **Authentication → Settings** dan pastikan pendaftaran pengguna baru diizinkan (Allow new users to sign up). Lalu buka **Authentication → Providers → Email**.
- Jika ingin siswa langsung masuk setelah mendaftar, nonaktifkan **Confirm email**.
- Jika Confirm email tetap aktif, siswa tetap tidak memerlukan persetujuan admin, tetapi harus memverifikasi alamat email terlebih dahulu.

Tambahkan URL berikut di **Authentication → URL Configuration**:
- Site URL: `https://balacocoyeah.vercel.app`
- Redirect URL: `https://balacocoyeah.vercel.app/**`
- Untuk pengembangan lokal, tambahkan `http://localhost:3000/**`.

## 5. Buat akun admin pertama

1. Buka website BALACOCO dan daftar menggunakan email admin yang kamu kendalikan melalui `/daftar`.
2. Jika Confirm email aktif, verifikasi email lalu login.
3. Di Supabase buka **SQL Editor → New query** dan jalankan perintah berikut. Ganti email contoh dengan email admin yang baru didaftarkan:

```sql
update public.profiles
set role = 'admin'
where email = 'email-admin-kamu@example.com';
```

4. Logout lalu login kembali. Akun tersebut akan melihat tombol **Dashboard Admin**.

Jangan membuat menu pendaftaran admin publik. Semua pendaftaran dari `/daftar` selalu menjadi siswa. Role admin hanya diubah secara manual dari SQL Editor.

## 6. Jalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## 7. Deploy

Commit dan push perubahan ke GitHub. Vercel akan menjalankan deployment otomatis. Pastikan environment variables sudah ditambahkan di Vercel sebelum menguji login dan registrasi.

## Catatan keamanan
- Gunakan project Supabase baru khusus BALACOCO agar data website lain tidak tercampur.
- Hanya gunakan Project URL dan anon/publishable key di frontend.
- Jangan pernah mengirim atau memasukkan service-role key ke `.env.local` dengan awalan `NEXT_PUBLIC_`.
- Jalankan `supabase/schema.sql` hanya satu kali pada project BALACOCO yang baru (skrip menggunakan `if not exists` dan drop policy bernama BALACOCO sebelum membuatnya kembali).
