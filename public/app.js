// public/app.js - PinjamLab (versi pemula)
// File ini mengatur halaman: mengambil data dari server, menampilkannya,
// dan menangani klik tombol.

<<<<<<< HEAD
// statistik
const total = $('stat-total');
const tersedia = $('stat-available');
const dipinjam = $('stat-borrowed');

// isi tabel alat
const daftarAlat = $('equipment-list');
const daftarAlatHp = $('equipment-list-mobile');

// form pinjam
const formPinjam = $('borrow-form');
const inputNama = $('borrower-name');
const pilihAlat = $('equipment-id');
const tombolPinjam = $('btn-borrow');

// riwayat di tabel
const daftarRiwayat = $('loan-list');
const daftarRiwayatHp = $('loan-list-mobile');

// notifikasi
const pesan = $('message');

// muat ulang
const tombolMuat = $('refresh-btn');

// tanggal pinjam
const inputTanggal = $('tanggal');



const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const LENCANA = 'rounded-full px-2.5 py-0.5 text-xs font-medium ';
const TOMBOL = 'rounded-xl border-[1.5px] border-brand px-5 py-3 text-sm font-semibold text-brand-dark';

const aman = (teks) => {
  const div = document.createElement('div');
  div.textContent = teks;
  return div.innerHTML;
};

const hariIni = () => new Date().toLocaleDateString('en-CA');
const dua = (angka) => String(angka).padStart(2, '0');

const tulisTanggal = (teks) => {
  const t = new Date(teks);
  return `${t.getDate()} ${BULAN[t.getMonth()]} ${t.getFullYear()}, ${dua(t.getHours())}.${dua(t.getMinutes())}`;
};

const lencana = (ok, ya, tidak) => {
  const warna = ok ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-800';
  return `<span class="${LENCANA}${warna}">${ok ? ya : tidak}</span>`;
};
const lencanaAlat = (status) => lencana(status === 'available', 'Tersedia', 'Dipinjam');
const lencanaRiwayat = (status) => lencana(status === 'dikembalikan', 'Dikembalikan', 'Dipinjam');

let waktuPesan;
function tampilkanPesan(teks, gagal) {
  const warna = gagal ? 'bg-red-100 text-red-800' : 'bg-[#CCFBF1] text-teal-900';
  pesan.className = `rounded-xl px-4 py-3 text-sm font-medium ${warna}`;
  pesan.textContent = teks;
  clearTimeout(waktuPesan);
  waktuPesan = setTimeout(() => (pesan.className = 'hidden'), 4000);
=======
// Fungsi kecil untuk mengambil elemen HTML berdasarkan ID-nya
function ambil(id) {
  return document.getElementById(id);
>>>>>>> 69bfc7a76296291cd2943d25bbda19faf88c9691
}

// ---------------------------------------------------------
// 1. REQUEST: berbicara dengan server (API)
// ---------------------------------------------------------
async function request(url, method, body) {
  const pengaturan = { method: method || 'GET', headers: {} };

  // Kalau ada data yang dikirim, ubah menjadi JSON
  if (body) {
    pengaturan.headers['Content-Type'] = 'application/json';
    pengaturan.body = JSON.stringify(body);
  }

  const respons = await fetch(url, pengaturan);
  const data = await respons.json();
  data.kode = respons.status; // simpan kode status (200, 201, dst.)

  // Kalau server membalas error (400, 404, 409, 500), lempar pesannya
  if (respons.ok === false) {
    const error = new Error(data.message || 'Terjadi kesalahan');
    error.kode = respons.status; // simpan kode error (misalnya 409)
    throw error;
  }
  return data;
}

// ---------------------------------------------------------
// 2. PESAN: menampilkan tulisan di kotak pesan
// ---------------------------------------------------------
function tampilkanPesan(teks, berhasil) {
  const kotak = ambil('message');
  kotak.textContent = teks;
  if (berhasil) {
    kotak.className = 'mt-4 rounded-lg px-4 py-3 text-sm bg-green-100 text-green-800';
  } else {
    kotak.className = 'mt-4 rounded-lg px-4 py-3 text-sm bg-amber-100 text-amber-800';
  }
}

// ---------------------------------------------------------
// 3. RENDER: menggambar data ke halaman
// ---------------------------------------------------------

// Membuat satu kolom (td) berisi teks, lalu memasukkannya ke baris (tr)
function buatKolom(baris, teks, kelas) {
  const kolom = document.createElement('td');
  kolom.className = kelas || 'px-4 py-3';
  kolom.textContent = teks; // textContent lebih aman daripada innerHTML
  baris.appendChild(kolom);
  return kolom;
}

// Kartu ringkasan: total, tersedia, dipinjam
function tampilkanRingkasan(daftarAlat) {
  let jumlahDipinjam = 0;
  for (let i = 0; i < daftarAlat.length; i++) {
    if (daftarAlat[i].status === 'borrowed') {
      jumlahDipinjam = jumlahDipinjam + 1;
    }
  }
  ambil('stat-total').textContent = daftarAlat.length;
  ambil('stat-available').textContent = daftarAlat.length - jumlahDipinjam;
  ambil('stat-borrowed').textContent = jumlahDipinjam;
}

// Tabel daftar alat
function tampilkanDaftarAlat(daftarAlat) {
  const isiTabel = ambil('equipment-list');
  isiTabel.innerHTML = ''; // kosongkan dulu

  for (let i = 0; i < daftarAlat.length; i++) {
    const alat = daftarAlat[i];
    const dipinjam = alat.status === 'borrowed';
    const baris = document.createElement('tr');

    buatKolom(baris, i + 1);
    buatKolom(baris, alat.name);
    buatKolom(baris, alat.category);

    if (dipinjam) {
      // Alat yang dipinjam: baris berwarna kuning dan bisa diklik
      baris.className = 'bg-amber-50 cursor-pointer hover:bg-amber-100';
      buatKolom(baris, 'Dipinjam', 'px-4 py-3 font-semibold text-amber-700');

      // Kalau baris ini diklik, muncul pesan
      baris.addEventListener('click', function () {
        tampilkanPesan('Barang telah dipinjam', false);
      });
    } else {
      buatKolom(baris, 'Tersedia', 'px-4 py-3 font-semibold text-teal-700');
    }

    isiTabel.appendChild(baris);
  }
}

// Pilihan alat di form: semua alat tetap tampil (termasuk yang dipinjam)
function tampilkanPilihanAlat(daftarAlat) {
  const pilihan = ambil('equipment-id');
  pilihan.innerHTML = '<option value="">Pilih alat yang tersedia</option>';

  for (let i = 0; i < daftarAlat.length; i++) {
    const alat = daftarAlat[i];
    const opsi = document.createElement('option');
    opsi.value = alat.id;
    opsi.textContent = alat.name + ' (' + alat.category + ')';
    pilihan.appendChild(opsi);
  }
}

// Tabel riwayat peminjaman
function tampilkanRiwayat(daftarPinjam) {
  const isiTabel = ambil('loan-list');
  isiTabel.innerHTML = '';

  for (let i = 0; i < daftarPinjam.length; i++) {
    const pinjam = daftarPinjam[i];
    const masihDipinjam = pinjam.status === 'dipinjam';
    const baris = document.createElement('tr');

    buatKolom(baris, pinjam.equipment_name);
    buatKolom(baris, pinjam.borrower_name);
    buatKolom(baris, new Date(pinjam.borrowed_at).toLocaleString('id-ID'));

    if (masihDipinjam) {
      buatKolom(baris, 'Dipinjam', 'px-4 py-3 font-semibold text-amber-700');
    } else {
      buatKolom(baris, 'Dikembalikan', 'px-4 py-3 font-semibold text-teal-700');
    }

    // Kolom aksi: tombol Kembalikan hanya untuk yang masih dipinjam
    const kolomAksi = buatKolom(baris, '');
    if (masihDipinjam) {
      const tombol = document.createElement('button');
      tombol.type = 'button';
      tombol.textContent = 'Kembalikan';
      tombol.className = 'rounded-lg bg-teal-700 px-3 py-1 text-white hover:bg-teal-800';
      tombol.addEventListener('click', function () {
        kembalikan(pinjam.id, tombol);
      });
      kolomAksi.appendChild(tombol);
    }

    isiTabel.appendChild(baris);
  }
}

// ---------------------------------------------------------
// 4. REFRESH: ambil data terbaru lalu gambar ulang halaman
// ---------------------------------------------------------
async function refresh() {
  const alat = await request('/api/equipment');
  const pinjam = await request('/api/loans');

  tampilkanRingkasan(alat.data);
  tampilkanDaftarAlat(alat.data);
  tampilkanPilihanAlat(alat.data);
  tampilkanRiwayat(pinjam.data);
}

// ---------------------------------------------------------
// 5. AKSI: apa yang terjadi saat tombol diklik
// ---------------------------------------------------------

// Mengembalikan alat
async function kembalikan(idPinjam, tombol) {
  tombol.disabled = true; // cegah klik dua kali
  try {
    const hasil = await request('/api/loans/' + idPinjam + '/return', 'PATCH');
    tampilkanPesan(hasil.message || 'Berhasil dikembalikan', true);
    await refresh();
  } catch (error) {
    tampilkanPesan(error.message, false);
    tombol.disabled = false;
  }
}

// Form pinjam
ambil('borrow-form').addEventListener('submit', async function (event) {
  event.preventDefault(); // cegah halaman reload

  const tombol = ambil('btn-borrow');
  tombol.disabled = true;

  try {
    const hasil = await request('/api/loans', 'POST', {
      equipment_id: Number(ambil('equipment-id').value),
      borrower_name: ambil('borrower-name').value.trim(),
    });
    tampilkanPesan(hasil.message || 'Berhasil dipinjam', true);
    ambil('borrower-name').value = '';
    await refresh();
    console.log('Berhasil dipinjam - kode ' + hasil.kode, hasil); // lihat di F12
    alert('Berhasil dipinjam');
  } catch (error) {
    if (error.kode === 409) {
      // Alat yang dipilih sedang dipinjam
      tampilkanPesan('Barang telah dipinjam', false);
      alert('Barang telah dipinjam');
    } else {
      tampilkanPesan(error.message, false);
    }
    console.error('Gagal meminjam - kode ' + error.kode + ': ' + error.message); // lihat di F12
  }

  tombol.disabled = false;
});

// Tombol muat ulang
ambil('refresh-btn').addEventListener('click', function () {
  refresh().catch(function (error) {
    tampilkanPesan(error.message, false);
  });
});

<<<<<<< HEAD
function kembalikan(e) {
  const id = e.target.dataset.id;
  if (id) jalankan(() => panggil(`/loans/${id}/return`, { method: 'PATCH' }));
}

[daftarRiwayat, daftarRiwayatHp].forEach((el) => el.addEventListener('click', kembalikan));

inputTanggal.value = hariIni();

// jalankan data
muatData();

=======
// Saat halaman pertama kali dibuka, langsung ambil data
refresh().catch(function (error) {
  tampilkanPesan(error.message, false);
});
>>>>>>> 69bfc7a76296291cd2943d25bbda19faf88c9691
