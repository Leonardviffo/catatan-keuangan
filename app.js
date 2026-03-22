let dataCatat = JSON.parse(localStorage.getItem("dataCatat")) || [];

function saveToLocalStorage() {
  localStorage.setItem("dataCatat", JSON.stringify(dataCatat));
}

const listData = document.querySelector(".list");
const dataPengguna = document.getElementById("list-data");
const deskripsi = document.getElementById("deskripsi");
const jumlahUang = document.getElementById("jumlah");
const tipe = document.getElementById("tipe");
const btnTambah = document.getElementById("btnTambah");
const totalMasuk = document.getElementById("total-masuk");
const totalKeluar = document.getElementById("total-keluar");
const totalSaldo = document.getElementById("total-saldo");
const form = document.getElementById("form-keuangan");
const btnSubmit = document.getElementById("btnSubmit");

function dataLoop() {
  let data = "";
  dataCatat.forEach(
    ({ id, deskripsi, jumlah_uang, tipe, tanggal_input }, i) => {
      data += `
    <tr>
       <td>${i + 1}</td>
       <td>
  ${
    tipe == "Masuk"
      ? `<span class="masuk">${formatRupiah(jumlah_uang)}</span>`
      : `<span class="keluar">${formatRupiah(jumlah_uang)}</span>`
  }
</td>
       <td>${deskripsi}</td>
       <td>${tipe}</td>
       <td>${tanggal_input}</td>
       <td>
            <button data-id="${id}" class="btn-Ubah">Ubah</button>
            <button data-id="${id}" class="btn-Hapus">Hapus</button>
        </td>
    </tr>
      `;
    },
  );
  // cek jika data masih kosong
  if (dataCatat.length === 0) {
    dataPengguna.innerHTML = `
    <td colspan="6" class="datakosong">Belum ada data.</td>`;
    return;
  }
  dataPengguna.innerHTML = data;
}

//format uang

function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka);
}

//tambah data

btnTambah.addEventListener("submit", (e) => {
  let dataBaru = {};
  e.preventDefault();

  if (deskripsi.value !== "" && tipe.value !== "") {
    dataBaru.id = Date.now();
    dataBaru.deskripsi =
      deskripsi.value.charAt(0).toUpperCase() + deskripsi.value.slice(1);
    dataBaru.jumlah_uang = Number(jumlahUang.value);
    dataBaru.tipe = tipe.value;
    dataBaru.tanggal_input = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    dataCatat.push(dataBaru);
    console.log(dataCatat);
  } else {
    alert("masukan data dahulu");
  }

  deskripsi.value = "";
  jumlahUang.value = "";
  updateUI();
  saveToLocalStorage();
});

//hitung total

function hitungTotal() {
  function pemasukanDana() {
    const totalPemasukan = dataCatat.reduce((total, item) => {
      if (item.tipe === "Masuk") {
        total += item.jumlah_uang;
      }
      return total;
    }, 0);

    totalMasuk.textContent = formatRupiah(totalPemasukan);
  }

  function pengeluaranDana() {
    const totalPengeluaran = dataCatat.reduce((total, item) => {
      if (item.tipe === "Keluar") {
        total += item.jumlah_uang;
      }
      return total;
    }, 0);

    totalKeluar.textContent = formatRupiah(totalPengeluaran);
  }

  function totalKeuangan() {
    const totalDana = dataCatat.reduce((total, item) => {
      if (item.tipe === "Masuk") {
        return total + item.jumlah_uang;
      } else {
        return total - item.jumlah_uang;
      }
    }, 0);

    totalSaldo.textContent = formatRupiah(totalDana);
  }

  totalKeuangan();
  pengeluaranDana();
  pemasukanDana();
  saveToLocalStorage();
}

// edit data

let isEdit = false;
let idEdit = null;

dataPengguna.addEventListener("click", (e) => {
  const id = Number(e.target.dataset.id);

  // ===== DELETE =====
  if (e.target.classList.contains("btn-Hapus")) {
    if (isEdit) {
      alert("Sedang mengedit data, tidak bisa menghapus!");
      return;
    }

    dataCatat = dataCatat.filter((item) => item.id !== id);
    updateUI();
  }

  // ===== EDIT =====
  if (e.target.classList.contains("btn-Ubah")) {
    const editData = dataCatat.find((item) => item.id === id);

    // isi form
    deskripsi.value = editData.deskripsi;
    jumlahUang.value = editData.jumlah_uang;
    tipe.value = editData.tipe;

    // aktifkan mode edit
    isEdit = true;
    idEdit = id;

    // ubah tombol
    btnTambah.textContent = "Update";
    saveToLocalStorage();
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (deskripsi.value === "" || jumlahUang.value === "" || tipe.value === "") {
    alert("Isi semua data!");
    return;
  }

  if (isEdit) {
    // ===== UPDATE DATA =====
    const index = dataCatat.findIndex((item) => item.id === idEdit);

    if (index === -1) {
      alert("Data tidak ditemukan!");
      return;
    }

    dataCatat[index].deskripsi =
      deskripsi.value.charAt(0).toUpperCase() + deskripsi.value.slice(1);

    dataCatat[index].jumlah_uang = Number(jumlahUang.value);
    dataCatat[index].tipe = tipe.value;

    // reset mode edit
    isEdit = false;
    idEdit = null;

    btnTambah.textContent = "Tambah";
    saveToLocalStorage();
  } else {
    // ===== TAMBAH DATA =====
    const dataBaru = {
      id: Date.now(),
      deskripsi:
        deskripsi.value.charAt(0).toUpperCase() + deskripsi.value.slice(1),
      jumlah_uang: Number(jumlahUang.value),
      tipe: tipe.value,
      tanggal_input: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };

    dataCatat.push(dataBaru);
    saveToLocalStorage();
  }

  // reset form
  deskripsi.value = "";
  jumlahUang.value = "";
  tipe.value = "";

  updateUI();
  saveToLocalStorage();
});

//render UI

function updateUI() {
  dataLoop();
  hitungTotal();
}

updateUI();
