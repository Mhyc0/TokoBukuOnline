// PASTIKAN FILE data.js SUDAH DILINK SEBELUM script.js di HTML

/*
================================
1. Halaman Login (login.html)
================================
*/

function handleLogin(event) {
    event.preventDefault(); 
    const emailInput = document.getElementById('email').value;
    const passwordInput = document.getElementById('password').value;
    const user = dataPengguna.find(u => u.email === emailInput && u.password === passwordInput);

    if (user) {
        alert(`Login Berhasil! Selamat datang, ${user.nama} (${user.role}).`);
        sessionStorage.setItem('loggedInUser', JSON.stringify(user)); 
        window.location.href = 'dashboard.html'; 
    } else {
        alert("email/password yang anda masukkan salah");
    }
}

function showModal(message) {
    const modal = document.getElementById('modalBox');
    const modalMessage = document.getElementById('modalMessage');
    if (modal && modalMessage) {
        modalMessage.innerHTML = message;
        modal.style.display = "block"; 
    }
}

/*
================================
2. Halaman Dashboard (dashboard.html)
================================
*/

function setGreeting() {
    const greetingElement = document.getElementById('greetingMessage');
    if (!greetingElement) return; 

    const now = new Date();
    const hour = now.getHours();
    let greeting;

    if (hour >= 5 && hour < 12) {
        greeting = "Selamat Pagi";
    } else if (hour >= 12 && hour < 15) {
        greeting = "Selamat Siang";
    } else if (hour >= 15 && hour < 18) {
        greeting = "Selamat Sore";
    } else {
        greeting = "Selamat Malam";
    }
    greetingElement.textContent = greeting; 
}

/*
================================
3. Halaman Stok (stok.html)
================================
*/

function renderKatalog() {
    const katalogBody = document.getElementById('katalogBody');
    if (!katalogBody) return; 

    katalogBody.innerHTML = ''; 

    dataKatalogBuku.forEach(buku => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${buku.kodeBarang}</td>
            <td>${buku.namaBarang}</td>
            <td>${buku.jenisBarang}</td>
            <td>${buku.edisi}</td>
            <td>${buku.stok}</td>
            <td>${buku.harga}</td>
            <td><img src="${buku.cover}" alt="${buku.namaBarang}" class="cover-thumb"></td>
            <td><button class="btn-beli" data-kode="${buku.kodeBarang}">+ Keranjang</button></td>
        `;
        katalogBody.appendChild(row);
    });
}

function tambahBukuBaru() {
    const namaBuku = prompt("Masukkan Nama Barang:", "Buku Baru");
    const kodeBuku = prompt("Masukkan Kode Barang:", "NEW001");
    if (!namaBuku || !kodeBuku) {
        alert("Penambahan buku dibatalkan.");
        return;
    }
    const bukuBaru = {
        kodeBarang: kodeBuku,
        namaBarang: namaBuku,
        jenisBarang: "Buku Ajar",
        edisi: "1",
        stok: 1,
        harga: "Rp 100.000",
        cover: "assets/logo.png" 
    };
    dataKatalogBuku.push(bukuBaru);
    renderKatalog();
    alert(`Buku "${namaBuku}" berhasil ditambahkan!`);
}

/*
================================
4. Halaman Tracking (tracking.html)
================================
*/

function handleTracking(event) {
    event.preventDefault(); 
    const nomorDOInput = document.getElementById('nomorDO').value;
    const resultDiv = document.getElementById('trackingResult');
    const notFoundDiv = document.getElementById('trackingNotFound');
    const perjalananBody = document.getElementById('perjalananBody');
    
    let allTrackingData = JSON.parse(sessionStorage.getItem('allTrackingData')) || dataTracking;
    const data = allTrackingData[nomorDOInput]; 

    if (data) {
        // Data DITEMUKAN
        document.getElementById('namaPemesan').textContent = data.nama;
        document.getElementById('ekspedisiDetail').textContent = data.ekspedisi;
        document.getElementById('tanggalKirim').textContent = data.tanggalKirim;
        document.getElementById('jenisPaket').textContent = data.paket;
        document.getElementById('totalBayar').textContent = data.total;
        document.getElementById('statusPengiriman').textContent = data.status;

        perjalananBody.innerHTML = ''; 
        data.perjalanan.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.waktu}</td>
                <td>${item.keterangan}</td>
            `;
            perjalananBody.appendChild(row);
        });

        resultDiv.style.display = 'block';
        notFoundDiv.style.display = 'none';

        const progressBar = document.getElementById('progressBar');
        if (data.status === "Selesai Antar" || data.status === "Dikirim") {
            progressBar.style.width = '100%';
            progressBar.style.backgroundColor = '#4CAF50'; 
        } else if (data.status === "Dalam Perjalanan") {
            progressBar.style.width = '60%';
            progressBar.style.backgroundColor = '#2196F3'; 
        } else {
            progressBar.style.width = '20%';
            progressBar.style.backgroundColor = '#f44336'; 
        }

    } else {
        // Data TIDAK DITEMUKAN
        resultDiv.style.display = 'none';
        notFoundDiv.style.display = 'block';
    }
}

/*
================================
5. Halaman Checkout (checkout.html)
================================
*/

function generateDONumber() {
    return Date.now().toString().slice(-6); // Kode 6 digit pendek
}

function handleCheckout(event) {
    event.preventDefault(); 

    const nama = document.getElementById('nama').value;
    const alamat = document.getElementById('alamat').value;
    const telepon = document.getElementById('telepon').value;
    const ekspedisi = document.getElementById('ekspedisi').value;
    const metodeBayar = document.getElementById('metodeBayar').value;

    if (!nama || !alamat || !telepon || !ekspedisi || !metodeBayar) {
        alert("Validasi Gagal! Harap isi semua data pemesan dan pembayaran.");
    } else {
        
        const newDO = generateDONumber();
        const totalHarga = document.getElementById('totalHarga').textContent;
        const tanggalHariIni = new Date().toISOString().split('T')[0]; 

        const newOrderData = {
            nomorDO: newDO,
            nama: nama, 
            status: "Pesanan Diterima", 
            ekspedisi: ekspedisi, 
            tanggalKirim: tanggalHariIni,
            paket: "0JKT01", 
            total: totalHarga, 
            perjalanan: [
                {
                    waktu: new Date().toLocaleString('id-ID'), 
                    keterangan: "Pesanan Diterima. Menunggu pengambilan oleh kurir."
                }
            ]
        };

        let allTrackingData = JSON.parse(sessionStorage.getItem('allTrackingData')) || dataTracking;
        allTrackingData[newDO] = newOrderData;
        sessionStorage.setItem('allTrackingData', JSON.stringify(allTrackingData));
        
        alert(
            "Pemesanan Berhasil!\n\n" +
            "Terima kasih, " + nama + ".\n" +
            "KODE TRACKING ANDA: " + newDO +
            "\n\n(Harap simpan kode ini untuk melacak pesanan Anda)"
        );
        
        sessionStorage.removeItem('keranjang');
        window.location.href = 'dashboard.html';
    }
}


/*
================================
6. Logika Keranjang Belanja
================================
*/

function tambahKeKeranjang(kodeBarang) {
    const buku = dataKatalogBuku.find(b => b.kodeBarang === kodeBarang);
    if (!buku) return;
    let keranjang = JSON.parse(sessionStorage.getItem('keranjang')) || [];
    const itemIndex = keranjang.findIndex(item => item.kodeBarang === kodeBarang);
    if (itemIndex > -1) {
        keranjang[itemIndex].qty += 1;
    } else {
        keranjang.push({ ...buku, qty: 1 });
    }
    sessionStorage.setItem('keranjang', JSON.stringify(keranjang));
    alert(`"${buku.namaBarang}" telah ditambahkan ke keranjang!`);
}

function renderKeranjang() {
    const keranjangContainer = document.getElementById('keranjangPemesanan');
    if (!keranjangContainer) return; 
    const keranjang = JSON.parse(sessionStorage.getItem('keranjang')) || [];
    if (keranjang.length === 0) {
        keranjangContainer.innerHTML = "<p>Keranjang Anda kosong.</p>";
        updateTotalKeranjang();
        return;
    }
    keranjangContainer.innerHTML = ''; 
    keranjang.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <img src="${item.cover}" alt="${item.namaBarang}" class="cover-thumb">
            <div class="item-details">
                <p class="item-title">${item.namaBarang}</p>
                <p class="item-price">${item.harga} x ${item.qty}</p>
            </div>
            <button class="btn-hapus-item" data-kode="${item.kodeBarang}">Hapus</button>
        `;
        keranjangContainer.appendChild(itemElement);
    });
    updateTotalKeranjang();
}

function hapusItemKeranjang(kodeBarang) {
    let keranjang = JSON.parse(sessionStorage.getItem('keranjang')) || [];
    keranjang = keranjang.filter(item => item.kodeBarang !== kodeBarang);
    sessionStorage.setItem('keranjang', JSON.stringify(keranjang));
    renderKeranjang();
}

function updateTotalKeranjang() {
    const keranjang = JSON.parse(sessionStorage.getItem('keranjang')) || [];
    const parseHarga = (hargaStr) => {
        return parseFloat(hargaStr.replace(/[^0-9]/g, ''));
    };
    let subtotal = 0;
    keranjang.forEach(item => {
        subtotal += parseHarga(item.harga) * item.qty;
    });
    const ongkir = 10000; 
    const total = subtotal + ongkir;
    const subtotalEl = document.getElementById('subtotalHarga');
    const ongkirEl = document.getElementById('ongkirHarga');
    const totalEl = document.getElementById('totalHarga');
    if (subtotalEl) subtotalEl.textContent = `Rp ${subtotal.toLocaleString('id-ID')}`;
    if (ongkirEl) ongkirEl.textContent = `Rp ${ongkir.toLocaleString('id-ID')}`;
    if (totalEl) totalEl.textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

/*
================================
7. Halaman History (history.html) - BARU
================================
*/

function renderHistory() {
    const historyBody = document.getElementById('historyBody');
    if (!historyBody) return; // Hanya jalankan di history.html

    let allTrackingData = JSON.parse(sessionStorage.getItem('allTrackingData')) || dataTracking;
    historyBody.innerHTML = ''; 
    const dataArray = Object.values(allTrackingData);

    if (dataArray.length === 0) {
        historyBody.innerHTML = '<tr><td colspan="5">Belum ada riwayat transaksi.</td></tr>';
        return;
    }

    dataArray.forEach(data => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${data.nomorDO}</td>
            <td>${data.nama}</td>
            <td>${data.tanggalKirim}</td>
            <td>${data.total}</td>
            <td>${data.status}</td>
        `;
        historyBody.appendChild(row);
    });
}


/*
================================
8. Event Listener Utama (DOMContentLoaded) - VERSI FINAL
================================
*/
document.addEventListener('DOMContentLoaded', () => {
    
    // --- Logika Halaman Login ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    const lupaPasswordButton = document.getElementById('lupaPasswordButton');
    if (lupaPasswordButton) {
        lupaPasswordButton.addEventListener('click', () => {
            const message = "<h3>Lupa Password</h3><p>Fitur ini masih dalam pengembangan.</p>";
            showModal(message);
        });
    }
    const daftarButton = document.getElementById('daftarButton');
    if (daftarButton) {
        daftarButton.addEventListener('click', () => {
            const message = "<h3>Pendaftaran Akun Baru</h3><p>Fitur ini masih dalam pengembangan.</p>";
            showModal(message);
        });
    }
    const modal = document.getElementById('modalBox');
    const closeButton = document.querySelector('.close-button');
    if (closeButton) {
        closeButton.addEventListener('click', () => { modal.style.display = "none"; });
    }
    window.onclick = function(event) {
        if (event.target == modal) { modal.style.display = "none"; }
    }

    // --- Logika Halaman Dashboard ---
    setGreeting(); 
    
    // --- Logika Halaman Stok ---
    renderKatalog(); 
    const tambahStokButton = document.getElementById('tambahStokButton');
    if (tambahStokButton) {
        tambahStokButton.addEventListener('click', tambahBukuBaru);
    }
    const katalogBody = document.getElementById('katalogBody');
    if (katalogBody) {
        katalogBody.addEventListener('click', function(event) {
            if (event.target.classList.contains('btn-beli')) {
                const kodeBarang = event.target.getAttribute('data-kode');
                tambahKeKeranjang(kodeBarang);
            }
        });
    }

    // --- Logika Halaman Tracking ---
    const trackingForm = document.getElementById('trackingForm');
    if (trackingForm) {
        trackingForm.addEventListener('submit', handleTracking);
    }

    // --- Logika Halaman Checkout ---
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }
    renderKeranjang(); 
    const keranjangContainer = document.getElementById('keranjangPemesanan');
    if (keranjangContainer) {
        keranjangContainer.addEventListener('click', function(event) {
            if (event.target.classList.contains('btn-hapus-item')) {
                const kodeBarang = event.target.getAttribute('data-kode');
                if (confirm("Anda yakin ingin menghapus item ini?")) {
                    hapusItemKeranjang(kodeBarang);
                }
            }
        });
    }

    // --- Logika Halaman History (BARU) ---
    renderHistory();
});