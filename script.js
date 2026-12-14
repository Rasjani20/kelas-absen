
// ===================================
// SISTEM ABSENSI SEKOLAH
// Penyimpanan menggunakan LocalStorage
// ===================================

let siswa = JSON.parse(localStorage.getItem("dataSiswa")) || [];
let absensi = JSON.parse(localStorage.getItem("dataAbsensi")) || [];

const hariIni = new Date().toLocaleDateString("en-CA");

document.getElementById("tanggalSekarang").textContent =
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

document.getElementById("tanggalAbsensi").value = hariIni;
document.getElementById("bulanRekap").value = hariIni.slice(0, 7);
document.getElementById("tahunRekap").value = new Date().getFullYear();

// Simpan data ke browser
function simpanStorage() {
    localStorage.setItem("dataSiswa", JSON.stringify(siswa));
    localStorage.setItem("dataAbsensi", JSON.stringify(absensi));
}

// Navigasi halaman
function pindahHalaman(id) {
    document.querySelectorAll(".page").forEach(p => {
        p.classList.add("hidden");
    });

    document.getElementById(id).classList.remove("hidden");

    document.querySelectorAll(".menu-item").forEach(b => {
        b.classList.toggle("active", b.dataset.page === id);
    });

    const judul = {
        dashboard: "Dashboard",
        siswa: "Data Siswa",
        absensi: "Absensi Harian",
        rekap: "Rekap Absensi"
    };

    document.getElementById("judulHalaman").textContent = judul[id];

    if (id === "dashboard") dashboard();
    if (id === "siswa") tampilkanSiswa();
    if (id === "absensi") tampilkanAbsensi();
    if (id === "rekap") tampilkanRekap();
}

document.querySelectorAll(".menu-item").forEach(button => {
    button.addEventListener("click", () => {
        pindahHalaman(button.dataset.page);
    });
});

// ===================================
// DATA SISWA
// ===================================

function bukaForm() {
    document.getElementById("formSiswa").classList.remove("hidden");
    document.getElementById("judulForm").textContent = "Tambah Siswa";
    document.getElementById("editId").value = "";
    document.getElementById("nis").value = "";
    document.getElementById("nama").value = "";
    document.getElementById("kelas").value = "";
}

function tutupForm() {
    document.getElementById("formSiswa").classList.add("hidden");
}

function simpanSiswa() {
    const id = document.getElementById("editId").value;
    const nis = document.getElementById("nis").value.trim();
    const nama = document.getElementById("nama").value.trim();
    const kelas = document.getElementById("kelas").value.trim();

    if (!nis || !nama || !kelas) {
        alert("Semua data harus diisi!");
        return;
    }

    const duplikat = siswa.find(s =>
        s.nis === nis && s.id !== id
    );

    if (duplikat) {
        alert("NIS sudah terdaftar!");
        return;
    }

    if (id) {
        const index = siswa.findIndex(s => s.id === id);

        siswa[index] = { id, nis, nama, kelas };
    } else {
        siswa.push({
            id: Date.now().toString(),
            nis,
            nama,
            kelas
        });
    }

    simpanStorage();
    tutupForm();
    tampilkanSiswa();
    perbaruiFilter();
    dashboard();

    alert("Data siswa berhasil disimpan!");
}

function tampilkanSiswa() {
    const tabel = document.getElementById("tabelSiswa");
    const cari = document.getElementById("cariSiswa").value.toLowerCase();

    const hasil = siswa.filter(s =>
        s.nama.toLowerCase().includes(cari) ||
        s.nis.toLowerCase().includes(cari) ||
        s.kelas.toLowerCase().includes(cari)
    );

    if (hasil.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center">
                    Belum ada data siswa.
                </td>
            </tr>`;
        return;
    }

    tabel.innerHTML = hasil.map((s, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${aman(s.nis)}</td>
            <td>${aman(s.nama)}</td>
            <td>${aman(s.kelas)}</td>
            <td>
                <button class="action-btn" onclick="editSiswa('${s.id}')">Edit</button>
                <button class="action-btn delete-btn" onclick="hapusSiswa('${s.id}')">Hapus</button>
            </td>
        </tr>
    `).join("");
}

function aman(teks) {
    return String(teks).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

function editSiswa(id) {
    const s = siswa.find(x => x.id === id);
    if (!s) return;

    document.getElementById("formSiswa").classList.remove("hidden");
    document.getElementById("judulForm").textContent = "Edit Siswa";
    document.getElementById("editId").value = s.id;
    document.getElementById("nis").value = s.nis;
    document.getElementById("nama").value = s.nama;
    document.getElementById("kelas").value = s.kelas;
}

function hapusSiswa(id) {
    if (!confirm("Yakin ingin menghapus siswa ini?")) return;

    siswa = siswa.filter(s => s.id !== id);

    // Hapus juga catatan absensi milik siswa tersebut
    absensi = absensi.filter(a => a.siswaId !== id);

    simpanStorage();
    tampilkanSiswa();
    perbaruiFilter();
    dashboard();
    alert("Data berhasil dihapus!");
}

// ===================================
// FILTER KELAS
// ===================================

function perbaruiFilter() {
    const kelas = [...new Set(siswa.map(s => s.kelas))].sort();

    ["filterKelas", "kelasRekap"].forEach(id => {
        const el = document.getElementById(id);
        const nilaiLama = el.value;

        el.innerHTML = '<option value="">Semua Kelas</option>';

        kelas.forEach(k => {
            const option = document.createElement("option");
            option.value = k;
            option.textContent = k;
            el.appendChild(option);
        });

        el.value = nilaiLama;
    });
}

// ===================================
// ABSENSI HARIAN
// ===================================

function tampilkanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;
    const kelas = document.getElementById("filterKelas").value;
    const tabel = document.getElementById("tabelAbsensi");

    const hasil = siswa.filter(s =>
        !kelas || s.kelas === kelas
    );

    if (!hasil.length) {
        tabel.innerHTML = `
            <tr><td colspan="5" style="text-align:center">
                Belum ada siswa. Tambahkan data siswa terlebih dahulu.
            </td></tr>`;
        return;
    }

    tabel.innerHTML = hasil.map((s, i) => {
        const data = absensi.find(a =>
            a.siswaId === s.id && a.tanggal === tanggal
        );

        const status = data ? data.status : "Hadir";

        return `
            <tr>
                <td>${i + 1}</td>
                <td>${aman(s.nis)}</td>
                <td>${aman(s.nama)}</td>
                <td>${aman(s.kelas)}</td>
                <td>
                    <select class="status-select"
                        data-id="${s.id}">
                        <option value="Hadir" ${status === "Hadir" ? "selected" : ""}>Hadir</option>
                        <option value="Izin" ${status === "Izin" ? "selected" : ""}>Izin</option>
                        <option value="Sakit" ${status === "Sakit" ? "selected" : ""}>Sakit</option>
                        <option value="Alpa" ${status === "Alpa" ? "selected" : ""}>Alpa</option>
                    </select>
                </td>
            </tr>
        `;
    }).join("");
}

function simpanAbsensi() {
    const tanggal = document.getElementById("tanggalAbsensi").value;

    if (!tanggal) {
        alert("Pilih tanggal terlebih dahulu!");
        return;
    }

    const pilihan = document.querySelectorAll(
        "#tabelAbsensi .status-select"
    );

    if (!pilihan.length) {
        alert("Belum ada siswa yang dimuat!");
        return;
    }

    pilihan.forEach(el => {
        const siswaId = el.dataset.id;
        const status = el.value;

        const index = absensi.findIndex(a =>
            a.siswaId === siswaId && a.tanggal === tanggal
        );

        const data = {
            siswaId,
            tanggal,
            status
        };

        if (index >= 0) {
            absensi[index] = data;
        } else {
            absensi.push(data);
        }
    });

    simpanStorage();

    dashboard();
    tampilkanRekap();

    alert("Absensi berhasil disimpan!");
}

// ===================================
// DASHBOARD
// ===================================

function dashboard() {
    const catatan = absensi.filter(a =>
        a.tanggal === hariIni
    );

    const hadir = catatan.filter(a => a.status === "Hadir").length;
    const izin = catatan.filter(a => a.status === "Izin").length;
    const sakit = catatan.filter(a => a.status === "Sakit").length;
    const alpa = catatan.filter(a => a.status === "Alpa").length;

    const persen = catatan.length
        ? Math.round(hadir / catatan.length * 100)
        : 0;

    document.getElementById("totalSiswa").textContent = siswa.length;
    document.getElementById("totalHadir").textContent = hadir;
    document.getElementById("totalIzinSakit").textContent = izin + sakit;
    document.getElementById("totalAlpa").textContent = alpa;

    document.getElementById("persenHariIni").textContent = persen + "%";
    document.getElementById("barHariIni").style.width = persen + "%";
}

// ===================================
// REKAP BULANAN DAN TAHUNAN
// ===================================

function ubahJenisRekap() {
    const jenis = document.getElementById("jenisRekap").value;

    document.getElementById("bulanRekap")
        .classList.toggle("hidden", jenis !== "bulan");

    document.getElementById("tahunRekap")
        .classList.toggle("hidden", jenis !== "tahun");
}

function tampilkanRekap() {
    const jenis = document.getElementById("jenisRekap").value;
    const kelas = document.getElementById("kelasRekap").value;

    let periode;

    if (jenis === "bulan") {
        periode = document.getElementById("bulanRekap").value;

        if (!periode) {
            alert("Pilih bulan terlebih dahulu!");
            return;
        }
    } else {
        periode = document.getElementById("tahunRekap").value;

        if (!periode) {
            alert("Masukkan tahun terlebih dahulu!");
            return;
        }
    }

    const daftar = siswa.filter(s =>
        !kelas || s.kelas === kelas
    );

    let totalHadir = 0;
    let totalCatatan = 0;

    const tabel = document.getElementById("tabelRekap");

    tabel.innerHTML = daftar.map((s, i) => {
        const catatan = absensi.filter(a => {
            const cocokSiswa = a.siswaId === s.id;
            const cocokKelas = !kelas || s.kelas === kelas;

            const cocokPeriode = jenis === "bulan"
                ? a.tanggal.startsWith(periode)
                : a.tanggal.startsWith(periode);

            return cocokSiswa && cocokKelas && cocokPeriode;
        });

        const hitung = status =>
            catatan.filter(a => a.status === status).length;

        const hadir = hitung("Hadir");
        const izin = hitung("Izin");
        const sakit = hitung("Sakit");
        const alpa = hitung("Alpa");

        const total = catatan.length;
        const persen = total
            ? Math.round(hadir / total * 100)
            : 0;

        totalHadir += hadir;
        totalCatatan += total;

        return `
            <tr>
                <td>${i + 1}</td>
                <td>${aman(s.nis)}</td>
                <td>${aman(s.nama)}</td>
                <td>${aman(s.kelas)}</td>
                <td>${hadir}</td>
                <td>${izin}</td>
                <td>${sakit}</td>
                <td>${alpa}</td>
                <td><b>${persen}%</b></td>
            </tr>
        `;
    }).join("");

    if (!daftar.length) {
        tabel.innerHTML = `
            <tr><td colspan="9" style="text-align:center">
                Belum ada data siswa.
            </td></tr>`;
    }

    const persentase = totalCatatan
        ? Math.round(totalHadir / totalCatatan * 100)
        : 0;

    document.getElementById("persenRekap").textContent =
        persentase + "%";

    document.getElementById("jumlahCatatan").textContent =
        totalCatatan;
}

// ===================================
// JALANKAN SAAT WEBSITE DIBUKA
// ===================================

function mulaiAplikasi() {
    perbaruiFilter();
    dashboard();
    tampilkanSiswa();
    tampilkanAbsensi();
    tampilkanRekap();
}

mulaiAplikasi();
