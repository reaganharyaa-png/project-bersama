// app.js - PinjamLab
// Alur kerja file ini:
//   1. Ambil data dari database (lewat API)
//   2. Simpan di variabel
//   3. Tampilkan ke halaman
// Kalau ada error, KODE ERROR-nya muncul di Console (tekan F12 lalu buka tab Console).
//
// File ini bisa dipakai dengan dua jenis index.html:
//   - Jenis A: "equipment-list" dan "loan-list" adalah <tbody> (tabel), ditambah daftar HP
//              "equipment-list-mobile" dan "loan-list-mobile" (boleh tidak ada).
//   - Jenis B: "equipment-list" dan "loan-list" adalah <ul> yang dipakai desktop dan HP sekaligus.

const BATAS_PINJAM = 2; // satu orang maksimal meminjam 2 alat

let dataAlat = [];   // data alat dari database
let dataPinjam = []; // data riwayat peminjaman dari database

// Mengambil elemen HTML berdasarkan id
function ambil(id) {
  return document.getElementById(id);
}

// Cek: id ini WAJIB ada di index.html. Kalau ada yang hilang, namanya muncul di Console (F12).
const ID_WAJIB = ['refresh-btn', 'message', 'stat-total', 'stat-available', 'stat-borrowed',
  'equipment-list', 'loan-list', 'borrow-form', 'borrower-name', 'equipment-id', 'btn-borrow',
  'equipment-name', 'equipment-category', 'btn-add-equipment'];
for (let i = 0; i < ID_WAJIB.length; i++) {
  if (ambil(ID_WAJIB[i]) === null) {
    console.error('ID "' + ID_WAJIB[i] + '" tidak ada di index.html');
  }
}

// Mengamankan teks supaya tidak dibaca sebagai kode HTML
function aman(teks) {
  const div = document.createElement('div');
  div.textContent = teks;
  return div.innerHTML;
}

// ---------------------------------------------------------
// 1. API: bicara dengan database
// ---------------------------------------------------------
async function panggilApi(alamat, metode, isi) {
  const pengaturan = { method: metode || 'GET', headers: { 'Content-Type': 'application/json' } };
  if (isi) {
    pengaturan.body = JSON.stringify(isi);
  }

  const respon = await fetch(alamat, pengaturan); // kalau server mati, error terjadi di sini
  const hasil = await respon.json().catch(function () {
    return {}; // kalau balasan bukan JSON
  });

  if (respon.ok === false) {
    // Kode error (400, 404, 409, 500, dst.) muncul di F12 > Console
    console.error('ERROR ' + respon.status + ' | ' + (metode || 'GET') + ' ' + alamat + ' | ' + (hasil.message || 'tanpa pesan'));
    const error = new Error(hasil.message || 'Terjadi kesalahan');
    error.kode = respon.status;
    throw error;
  }
  return hasil;
}

// ---------------------------------------------------------
// 2. PESAN di atas halaman
// ---------------------------------------------------------
function tampilkanPesan(teks, berhasil) {
  const kotak = ambil('message');
  kotak.textContent = teks;
  if (berhasil) {
    kotak.className = 'rounded-xl bg-[#CCFBF1] px-4 py-3 text-sm text-[#115E59]';
  } else {
    kotak.className = 'rounded-xl bg-[#FEF3C7] px-4 py-3 text-sm text-[#92400E]';
  }
}

function tampilkanError(error) {
  if (error.kode) {
    tampilkanPesan(error.message + ' (kode ' + error.kode + ')', false);
  } else {
    // Tidak ada kode = server tidak bisa dihubungi, atau ada salah tulis di kode
    console.error('ERROR tanpa kode:', error);
    tampilkanPesan('Tidak dapat terhubung ke server', false);
  }
}

// ---------------------------------------------------------
// 3. TAMPILKAN data ke halaman
// ---------------------------------------------------------

// Label kecil: kuning = Dipinjam, hijau = Tersedia / Dikembalikan
function label(teks, kuning) {
  let warna = 'bg-[#CCFBF1] text-[#0F766E]';
  if (kuning) {
    warna = 'bg-[#FEF3C7] text-[#B45309]';
  }
  return '<span class="inline-block rounded-full px-3 py-[3px] text-xs font-medium ' + warna + '">' + teks + '</span>';
}

function tampilkanAlat() {
  let barisTabel = '';   // untuk <tbody>
  let itemHp = '';       // untuk daftar HP (jenis A)
  let itemGabungan = ''; // untuk <ul> desktop + HP sekaligus (jenis B)
  let pilihan = '<option value="">Pilih alat</option>';
  let jumlahDipinjam = 0;

  for (let i = 0; i < dataAlat.length; i++) {
    const a = dataAlat[i];
    const dipinjam = a.status === 'borrowed';
    let klik = ''; // alat yang dipinjam bisa diklik
    let tulisanPilihan = aman(a.name) + ' (' + aman(a.category) + ')';

    if (dipinjam) {
      jumlahDipinjam = jumlahDipinjam + 1;
      klik = 'onclick="klikAlat(' + a.id + ')" style="cursor:pointer"';
      tulisanPilihan = tulisanPilihan + ' - sedang dipinjam';
    }

    const status = label(dipinjam ? 'Dipinjam' : 'Tersedia', dipinjam);

    barisTabel += '<tr ' + klik + ' class="border-b border-[#DCEBEE]">' +
      '<td class="py-4 text-[#5B7480]">' + (i + 1) + '</td>' +
      '<td class="py-4 font-semibold">' + aman(a.name) + '</td>' +
      '<td class="py-4">' + aman(a.category) + '</td>' +
      '<td class="py-4">' + status + '</td></tr>';

    itemHp += '<li ' + klik + ' class="flex items-center justify-between border-b border-[#DCEBEE] py-3">' +
      '<div><p class="font-semibold">' + aman(a.name) + '</p>' +
      '<p class="text-xs text-[#5B7480]">' + aman(a.category) + '</p></div>' + status + '</li>';

    itemGabungan += '<li ' + klik + ' class="grid grid-cols-[1fr_auto] items-center gap-x-2 border-b border-[#DCEBEE] py-3 md:min-h-[58px] md:grid-cols-[56px_1fr_170px_150px]">' +
      '<span class="hidden text-[#5B7480] md:block">' + (i + 1) + '</span>' +
      '<b class="col-start-1 font-semibold md:col-start-auto">' + aman(a.name) + '</b>' +
      '<span class="col-start-1 text-xs text-[#5B7480] md:col-start-auto md:text-[15px] md:text-[#0F2A35]">' + aman(a.category) + '</span>' +
      '<span class="col-start-2 row-span-2 row-start-1 self-center md:col-start-auto md:row-span-1 md:row-start-auto">' + status + '</span></li>';

    pilihan += '<option value="' + a.id + '">' + tulisanPilihan + '</option>';
  }

  const daftar = ambil('equipment-list');
  const daftarHp = ambil('equipment-list-mobile'); // boleh tidak ada
  if (daftar.tagName === 'TBODY') {
    daftar.innerHTML = barisTabel;
    if (daftarHp) {
      daftarHp.innerHTML = itemHp;
    }
  } else {
    daftar.innerHTML = itemGabungan;
  }

  const pilihanLama = ambil('equipment-id').value; // ingat pilihan sebelum di-refresh
  ambil('equipment-id').innerHTML = pilihan;
  ambil('equipment-id').value = pilihanLama;

  // Kartu ringkasan
  ambil('stat-total').textContent = dataAlat.length;
  ambil('stat-available').textContent = dataAlat.length - jumlahDipinjam;
  ambil('stat-borrowed').textContent = jumlahDipinjam;
}

function tampilkanRiwayat() {
  let barisTabel = '';
  let kartuHp = '';
  let itemGabungan = '';

  for (let i = 0; i < dataPinjam.length; i++) {
    const p = dataPinjam[i];
    const masihDipinjam = p.status === 'dipinjam';
    const tanggal = new Date(p.borrowed_at).toLocaleString('id-ID');
    const status = label(masihDipinjam ? 'Dipinjam' : 'Dikembalikan', masihDipinjam);
    const kelasTombol = 'border-[#0E7490] bg-white font-semibold text-[#0E7490] hover:bg-[#EEF6F8] border-[1.5px] rounded-xl';

    let tombolTabel = '-';
    let tombolHp = '';
    let aksiGabungan = '<span class="order-5 hidden text-[#5B7480] md:block">-</span>';
    if (masihDipinjam) {
      const klik = 'onclick="kembalikan(' + p.id + ')"';
      tombolTabel = '<button type="button" ' + klik + ' class="h-[38px] px-5 text-sm ' + kelasTombol + '">Kembali</button>';
      tombolHp = '<button type="button" ' + klik + ' class="mt-3 h-[46px] w-full ' + kelasTombol + '">Kembali</button>';
      aksiGabungan = '<span class="order-5 col-span-2 mt-2 md:col-span-1 md:mt-0">' +
        '<button type="button" ' + klik + ' class="h-[46px] w-full md:h-[38px] md:w-auto md:px-5 md:text-sm ' + kelasTombol + '">Kembali</button></span>';
    }

    barisTabel += '<tr class="border-b border-[#DCEBEE]">' +
      '<td class="py-3 font-semibold">' + aman(p.equipment_name) + '</td>' +
      '<td class="py-3">' + aman(p.borrower_name) + '</td>' +
      '<td class="py-3">' + tanggal + '</td>' +
      '<td class="py-3">' + status + '</td>' +
      '<td class="py-3">' + tombolTabel + '</td></tr>';

    kartuHp += '<div class="rounded-xl bg-[#EEF6F8] p-3">' +
      '<div class="flex items-center justify-between gap-2"><p class="font-semibold">' + aman(p.equipment_name) + '</p>' + status + '</div>' +
      '<p class="mt-2 text-[13px]">Peminjam: ' + aman(p.borrower_name) + '</p>' +
      '<p class="text-[13px]">Tanggal: ' + tanggal + '</p>' + tombolHp + '</div>';

    itemGabungan += '<li class="grid grid-cols-2 items-center gap-x-2 gap-y-0.5 rounded-xl bg-[#EEF6F8] p-3 text-[13px] md:min-h-[58px] md:grid-cols-[1.5fr_1fr_1.4fr_1fr_120px] md:gap-0 md:rounded-none md:border-b md:border-[#DCEBEE] md:bg-transparent md:p-0 md:py-3 md:text-[15px]">' +
      '<b class="order-1 text-[15px] font-semibold">' + aman(p.equipment_name) + '</b>' +
      '<span class="order-2 justify-self-end md:order-4 md:justify-self-start">' + status + '</span>' +
      '<span class="order-3 col-span-2 mt-2 md:order-2 md:col-span-1 md:mt-0"><span class="md:hidden">Peminjam: </span>' + aman(p.borrower_name) + '</span>' +
      '<span class="order-4 col-span-2 md:order-3 md:col-span-1"><span class="md:hidden">Tanggal: </span>' + tanggal + '</span>' +
      aksiGabungan + '</li>';
  }

  const daftar = ambil('loan-list');
  const daftarHp = ambil('loan-list-mobile'); // boleh tidak ada
  if (daftar.tagName === 'TBODY') {
    daftar.innerHTML = barisTabel;
    if (daftarHp) {
      daftarHp.innerHTML = kartuHp;
    }
  } else {
    daftar.innerHTML = itemGabungan;
  }
}

// ---------------------------------------------------------
// 4. MUAT DATA dari database lalu tampilkan
// ---------------------------------------------------------
async function muatData() {
  try {
    const alat = await panggilApi('/api/equipment');
    const pinjam = await panggilApi('/api/loans');
    dataAlat = alat.data;
    dataPinjam = pinjam.data;
    tampilkanAlat();
    tampilkanRiwayat();
  } catch (error) {
    tampilkanError(error);
  }
}

// ---------------------------------------------------------
// 5. FUNGSI BANTU
// ---------------------------------------------------------

// Mencari satu alat berdasarkan id
function cariAlat(id) {
  for (let i = 0; i < dataAlat.length; i++) {
    if (dataAlat[i].id === id) {
      return dataAlat[i];
    }
  }
  return null;
}

// Menghitung berapa alat yang sedang dipinjam satu orang
function hitungPinjaman(nama) {
  let jumlah = 0;
  for (let i = 0; i < dataPinjam.length; i++) {
    const samaNama = dataPinjam[i].borrower_name.toLowerCase() === nama.toLowerCase();
    if (samaNama && dataPinjam[i].status === 'dipinjam') {
      jumlah = jumlah + 1;
    }
  }
  return jumlah;
}

// Popup kalau alat sedang dipinjam
function popupAlatDipinjam(alat) {
  alert(alat.name + ' sedang dipinjam. Pilih alat lain atau tunggu sampai dikembalikan.');
}

// Dipanggil dari HTML saat baris alat yang dipinjam diklik
function klikAlat(id) {
  const alat = cariAlat(id);
  if (alat !== null) {
    popupAlatDipinjam(alat);
  }
}

// ---------------------------------------------------------
// 6. AKSI tombol
// ---------------------------------------------------------

// Dipanggil dari HTML saat tombol "Kembali" diklik
async function kembalikan(idPinjam) {
  try {
    const hasil = await panggilApi('/api/loans/' + idPinjam + '/return', 'PATCH');
    tampilkanPesan(hasil.message || 'Berhasil dikembalikan', true);
    await muatData();
  } catch (error) {
    tampilkanError(error);
  }
}

// Form pinjam
async function pinjamAlat(event) {
  event.preventDefault(); // cegah halaman reload

  const idAlat = Number(ambil('equipment-id').value);
  const nama = ambil('borrower-name').value.trim();

  // Cek isi form
  if (nama.length < 2 || nama.length > 80) {
    tampilkanPesan('Nama peminjam harus 2 sampai 80 karakter', false);
    return;
  }
  if (idAlat === 0) {
    tampilkanPesan('Pilih alat terlebih dahulu', false);
    return;
  }

  // Cek: alat sedang dipinjam?
  const alat = cariAlat(idAlat);
  if (alat !== null && alat.status === 'borrowed') {
    popupAlatDipinjam(alat);
    return;
  }

  // Cek: satu orang maksimal 2 alat
  if (hitungPinjaman(nama) >= BATAS_PINJAM) {
    alert(nama + ' sudah meminjam ' + BATAS_PINJAM + ' alat. Kembalikan dulu salah satunya.');
    return;
  }

  // Semua cek lolos, kirim ke database
  ambil('btn-borrow').disabled = true;
  try {
    const hasil = await panggilApi('/api/loans', 'POST', { equipment_id: idAlat, borrower_name: nama });
    tampilkanPesan(hasil.message || 'Berhasil dipinjam', true);
    ambil('borrower-name').value = '';
    ambil('equipment-id').value = '';
    isiTanggal();
    await muatData();
    alert('Berhasil dipinjam');
  } catch (error) {
    tampilkanError(error);
    if (error.kode === 409) {
      alert('Alat sedang dipinjam orang lain');
      muatData(); // segarkan supaya status terbaru tampil
    }
  } finally {
    ambil('btn-borrow').disabled = false; // jalan baik berhasil maupun gagal
  }
}

// Form tambah alat
async function tambahAlat(event) {
  event.preventDefault();

  const nama = ambil('equipment-name').value.trim();
  const kategori = ambil('equipment-category').value.trim();

  if (nama === '' || kategori === '') {
    tampilkanPesan('Nama alat dan kategori harus diisi', false);
    return;
  }

  ambil('btn-add-equipment').disabled = true;
  try {
    const hasil = await panggilApi('/api/equipment', 'POST', { name: nama, category: kategori });
    tampilkanPesan(hasil.message || 'Alat berhasil ditambahkan', true);
    ambil('equipment-name').value = '';
    ambil('equipment-category').value = '';
    await muatData();
  } catch (error) {
    tampilkanError(error);
  } finally {
    ambil('btn-add-equipment').disabled = false;
  }
}

// Isi kolom tanggal dengan hari ini. Id-nya bisa "tanggal" atau "borrow-date"; kalau tidak ada, dilewati.
function isiTanggal() {
  const kolom = ambil('tanggal') || ambil('borrow-date');
  if (kolom) {
    kolom.value = new Date().toLocaleDateString('en-CA'); // format yyyy-mm-dd
  }
}

// ---------------------------------------------------------
// 7. PASANG tombol dan form, lalu MULAI
// ---------------------------------------------------------

// Id form tambah alat bisa "formTambahAlat" atau "add-form"
const formTambah = ambil('formTambahAlat') || ambil('add-form');
if (formTambah) {
  formTambah.addEventListener('submit', tambahAlat);
} else {
  console.error('Form tambah alat tidak ditemukan. Beri id="formTambahAlat" pada <form> Tambah alat di index.html.');
}

ambil('borrow-form').addEventListener('submit', pinjamAlat);
ambil('refresh-btn').addEventListener('click', muatData);

// Memilih alat yang sedang dipinjam di dropdown -> langsung muncul popup
ambil('equipment-id').addEventListener('change', function () {
  const alat = cariAlat(Number(this.value));
  if (alat !== null && alat.status === 'borrowed') {
    this.value = '';
    popupAlatDipinjam(alat);
  }
});

isiTanggal();
muatData();