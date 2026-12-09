// public/app.js - PinjamLab (JavaScript vanila, versi pemula)
// File ini mengatur halaman: mengambil data dari server, menampilkannya,
// dan menangani klik tombol.

// Batas maksimal alat yang boleh dipinjam satu orang pada waktu yang sama
const BATAS_PINJAM = 2;

// Tempat menyimpan data terbaru dari server (dipakai untuk pengecekan di form)
let dataAlat = [];
let dataPinjam = [];

// Fungsi kecil untuk mengambil elemen HTML berdasarkan ID-nya
function ambil(id) {
  return document.getElementById(id);
}

// Fungsi kecil untuk membuat elemen HTML baru (div, span, b, li, dst.)
function buatElemen(tag, kelas, teks) {
  const elemen = document.createElement(tag);
  if (kelas) {
    elemen.className = kelas;
  }
  if (teks) {
    elemen.textContent = teks; // textContent lebih aman daripada innerHTML
  }
  return elemen;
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

  // Kalau server mati / alamat salah, fetch akan gagal di sini
  let respons;
  try {
    respons = await fetch(url, pengaturan);
  } catch (e) {
    throw new Error('Tidak dapat terhubung ke server.');
  }

  // Kalau balasan bukan JSON (misalnya halaman 404), jangan sampai error aneh
  let data = {};
  try {
    data = await respons.json();
  } catch (e) {
    data = {};
  }
  data.kode = respons.status; // simpan kode status (200, 201, dst.)

  // Kalau server membalas error (400, 404, 409, 500), lempar pesannya
  if (respons.ok === false) {
    const error = new Error(data.message || 'Terjadi kesalahan (kode ' + respons.status + ')');
    error.kode = respons.status;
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
    kotak.className = 'rounded-xl bg-[#CCFBF1] px-4 py-3 text-sm text-[#115E59]';
  } else {
    kotak.className = 'rounded-xl bg-[#FEF3C7] px-4 py-3 text-sm text-[#92400E]';
  }
}

// ---------------------------------------------------------
// 3. RENDER: menggambar data ke halaman
// ---------------------------------------------------------

// Label kecil berbentuk pil: "Tersedia", "Dipinjam", atau "Dikembalikan"
function buatLabelStatus(teks, kuning) {
  let warna = 'bg-[#CCFBF1] text-[#0F766E]'; // hijau
  if (kuning) {
    warna = 'bg-[#FEF3C7] text-[#B45309]'; // kuning
  }
  return buatElemen('span', 'inline-block rounded-full px-3 py-[3px] text-xs font-medium ' + warna, teks);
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

// Daftar alat
function tampilkanDaftarAlat(daftarAlat) {
  const daftar = ambil('equipment-list');
  daftar.innerHTML = ''; // kosongkan dulu

  for (let i = 0; i < daftarAlat.length; i++) {
    const alat = daftarAlat[i];
    const dipinjam = alat.status === 'borrowed';

    // Satu baris (li)
    let kelasBaris = 'grid grid-cols-[1fr_auto] items-center gap-x-2 border-b border-[#DCEBEE] py-3 md:min-h-[58px] md:grid-cols-[56px_1fr_170px_150px]';
    if (dipinjam) {
      // Alat yang dipinjam: bisa diklik dan berubah warna saat disorot
      kelasBaris = kelasBaris + ' cursor-pointer hover:bg-[#FEF3C7]/50';
    }
    const baris = buatElemen('li', kelasBaris);

    // Kolom nomor (hanya tampil di layar lebar)
    baris.appendChild(buatElemen('span', 'hidden text-[#5B7480] md:block', i + 1));

    // Kolom nama dan kategori
    baris.appendChild(buatElemen('b', 'col-start-1 font-semibold md:col-start-auto', alat.name));
    baris.appendChild(buatElemen('span', 'col-start-1 text-xs text-[#5B7480] md:col-start-auto md:text-[15px] md:text-[#0F2A35]', alat.category));

    // Kolom status
    const kolomStatus = buatElemen('span', 'col-start-2 row-span-2 row-start-1 self-center md:col-start-auto md:row-span-1 md:row-start-auto');
    if (dipinjam) {
      kolomStatus.appendChild(buatLabelStatus('Dipinjam', true));
      baris.addEventListener('click', function () {
        tampilkanPesan('Alat sedang dipinjam', false);
      });
    } else {
      kolomStatus.appendChild(buatLabelStatus('Tersedia', false));
    }
    baris.appendChild(kolomStatus);

    daftar.appendChild(baris);
  }
}

// Pilihan alat di form: SEMUA alat tetap tampil (termasuk yang dipinjam)
function tampilkanPilihanAlat(daftarAlat) {
  const pilihan = ambil('equipment-id');
  const pilihanSebelumnya = pilihan.value; // ingat pilihan agar tidak hilang saat refresh
  pilihan.innerHTML = '<option value="">Pilih alat</option>';

  for (let i = 0; i < daftarAlat.length; i++) {
    const alat = daftarAlat[i];
    const opsi = document.createElement('option');
    opsi.value = alat.id;

    if (alat.status === 'borrowed') {
      opsi.textContent = alat.name + ' (' + alat.category + ') - sedang dipinjam';
    } else {
      opsi.textContent = alat.name + ' (' + alat.category + ')';
    }
    pilihan.appendChild(opsi);
  }

  pilihan.value = pilihanSebelumnya;
}

// Riwayat peminjaman
function tampilkanRiwayat(daftarPinjam) {
  const daftar = ambil('loan-list');
  daftar.innerHTML = '';

  for (let i = 0; i < daftarPinjam.length; i++) {
    const pinjam = daftarPinjam[i];
    const masihDipinjam = pinjam.status === 'dipinjam';

    const baris = buatElemen('li', 'grid grid-cols-2 items-center gap-x-2 gap-y-0.5 rounded-xl bg-[#EEF6F8] p-3 text-[13px] md:min-h-[58px] md:grid-cols-[1.5fr_1fr_1.4fr_1fr_120px] md:gap-0 md:rounded-none md:border-b md:border-[#DCEBEE] md:bg-transparent md:p-0 md:py-3 md:text-[15px]');

    // Nama alat
    baris.appendChild(buatElemen('b', 'order-1 text-[15px] font-semibold', pinjam.equipment_name));

    // Status
    const kolomStatus = buatElemen('span', 'order-2 justify-self-end md:order-4 md:justify-self-start');
    if (masihDipinjam) {
      kolomStatus.appendChild(buatLabelStatus('Dipinjam', true));
    } else {
      kolomStatus.appendChild(buatLabelStatus('Dikembalikan', false));
    }
    baris.appendChild(kolomStatus);

    // Nama peminjam (tulisan "Peminjam:" hanya tampil di HP)
    const kolomPeminjam = buatElemen('span', 'order-3 col-span-2 mt-2 md:order-2 md:col-span-1 md:mt-0');
    kolomPeminjam.appendChild(buatElemen('span', 'md:hidden', 'Peminjam: '));
    kolomPeminjam.appendChild(document.createTextNode(pinjam.borrower_name));
    baris.appendChild(kolomPeminjam);

    // Tanggal (tulisan "Tanggal:" hanya tampil di HP)
    const kolomTanggal = buatElemen('span', 'order-4 col-span-2 md:order-3 md:col-span-1');
    kolomTanggal.appendChild(buatElemen('span', 'md:hidden', 'Tanggal: '));
    kolomTanggal.appendChild(document.createTextNode(new Date(pinjam.borrowed_at).toLocaleString('id-ID')));
    baris.appendChild(kolomTanggal);

    // Kolom aksi: tombol Kembali hanya untuk yang masih dipinjam
    if (masihDipinjam) {
      const kolomAksi = buatElemen('span', 'order-5 col-span-2 mt-2 md:col-span-1 md:mt-0');
      const tombol = buatElemen('button', 'h-[46px] w-full rounded-xl border-[1.5px] border-[#0E7490] bg-white font-semibold text-[#0E7490] hover:bg-[#EEF6F8] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0E7490]/30 disabled:opacity-60 md:h-[38px] md:w-auto md:px-5 md:text-sm', 'Kembali');
      tombol.type = 'button';
      tombol.setAttribute('aria-label', 'Kembalikan ' + pinjam.equipment_name);
      tombol.addEventListener('click', function () {
        kembalikan(pinjam.id, tombol);
      });
      kolomAksi.appendChild(tombol);
      baris.appendChild(kolomAksi);
    } else {
      baris.appendChild(buatElemen('span', 'order-5 hidden text-[#5B7480] md:block', '-'));
    }

    daftar.appendChild(baris);
  }
}

// ---------------------------------------------------------
// 4. REFRESH: ambil data terbaru lalu gambar ulang halaman
// ---------------------------------------------------------
async function refresh() {
  const alat = await request('/api/equipment');
  const pinjam = await request('/api/loans');

  // Simpan data terbaru supaya bisa dipakai untuk pengecekan
  dataAlat = alat.data;
  dataPinjam = pinjam.data;

  tampilkanRingkasan(dataAlat);
  tampilkanDaftarAlat(dataAlat);
  tampilkanPilihanAlat(dataAlat);
  tampilkanRiwayat(dataPinjam);
}

// ---------------------------------------------------------
// 5. FUNGSI BANTU: pengecekan sebelum meminjam
// ---------------------------------------------------------

// Mencari satu alat berdasarkan id
function cariAlat(id) {
  for (let i = 0; i < dataAlat.length; i++) {
    if (dataAlat[i].id === id) {
      return dataAlat[i];
    }
  }
  return null; // tidak ketemu
}

// Menghitung berapa alat yang SEDANG dipinjam oleh satu orang
function hitungPinjamanAktif(namaPeminjam) {
  let jumlah = 0;
  const namaCari = namaPeminjam.toLowerCase();

  for (let i = 0; i < dataPinjam.length; i++) {
    const sama = dataPinjam[i].borrower_name.toLowerCase() === namaCari;
    const masihDipinjam = dataPinjam[i].status === 'dipinjam';
    if (sama && masihDipinjam) {
      jumlah = jumlah + 1;
    }
  }
  return jumlah;
}

// ---------------------------------------------------------
// 6. AKSI: apa yang terjadi saat tombol diklik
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

// Form pinjam alat
ambil('borrow-form').addEventListener('submit', async function (event) {
  event.preventDefault(); // cegah halaman reload

  const idAlat = Number(ambil('equipment-id').value);
  const namaPeminjam = ambil('borrower-name').value.trim();

  // Pengecekan 1: form harus diisi
  if (namaPeminjam.length < 2) {
    tampilkanPesan('Nama peminjam minimal 2 karakter', false);
    return;
  }
  if (idAlat === 0) {
    tampilkanPesan('Pilih alat terlebih dahulu', false);
    return;
  }

  // Pengecekan 2: alat sedang dipinjam?
  const alat = cariAlat(idAlat);
  if (alat !== null && alat.status === 'borrowed') {
    tampilkanPesan('Alat sedang dipinjam', false);
    alert('Alat sedang dipinjam');
    return;
  }

  // Pengecekan 3: satu orang maksimal meminjam 2 alat
  if (hitungPinjamanAktif(namaPeminjam) >= BATAS_PINJAM) {
    const pesanBatas = namaPeminjam + ' sudah meminjam ' + BATAS_PINJAM + ' alat. Kembalikan dulu salah satunya.';
    tampilkanPesan(pesanBatas, false);
    alert(pesanBatas);
    return;
  }

  // Semua pengecekan lolos, kirim ke server
  const tombol = ambil('btn-borrow');
  tombol.disabled = true;

  try {
    const hasil = await request('/api/loans', 'POST', {
      equipment_id: idAlat,
      borrower_name: namaPeminjam,
    });
    tampilkanPesan(hasil.message || 'Berhasil dipinjam', true);
    ambil('borrower-name').value = '';
    ambil('equipment-id').value = '';
    await refresh();
    console.log('Berhasil dipinjam - kode ' + hasil.kode, hasil); // lihat di F12
    alert('Berhasil dipinjam');
  } catch (error) {
    if (error.kode === 409) {
      // Server bilang alat sudah dipinjam orang lain
      tampilkanPesan('Alat sedang dipinjam', false);
      alert('Alat sedang dipinjam');
      await refresh(); // segarkan data supaya status terbaru tampil
    } else {
      tampilkanPesan(error.message, false);
    }
    console.error('Gagal meminjam - kode ' + error.kode + ': ' + error.message); // lihat di F12
  }

  tombol.disabled = false;
});

// Form tambah alat
ambil('add-form').addEventListener('submit', async function (event) {
  event.preventDefault();

  const nama = ambil('equipment-name').value.trim();
  const kategori = ambil('equipment-category').value.trim();

  if (nama === '' || kategori === '') {
    tampilkanPesan('Nama alat dan kategori harus diisi', false);
    return;
  }

  const tombol = ambil('btn-add-equipment');
  tombol.disabled = true;

  try {
    const hasil = await request('/api/equipment', 'POST', {
      name: nama,
      category: kategori,
    });
    tampilkanPesan(hasil.message || 'Alat berhasil ditambahkan', true);
    ambil('equipment-name').value = '';
    ambil('equipment-category').value = '';
    await refresh();
  } catch (error) {
    tampilkanPesan(error.message, false);
  }

  tombol.disabled = false;
});

// Tombol muat ulang
ambil('refresh-btn').addEventListener('click', function () {
  refresh().catch(function (error) {
    tampilkanPesan(error.message, false);
  });
});

// Saat halaman pertama kali dibuka, langsung ambil data
refresh().catch(function (error) {
  tampilkanPesan(error.message, false);
});