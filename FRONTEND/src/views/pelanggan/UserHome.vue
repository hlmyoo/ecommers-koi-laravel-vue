<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '../../components/Navbar.vue'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const router = useRouter()

const kois = ref([])
const loading = ref(true)
const errorMsg = ref('')
const selectedKoi = ref(null)
const quantity = ref(1)
const isBuying = ref(false)   // ← tambahan untuk loading button

// ==================== SHOW DETAIL MODAL ====================
const showDetail = async (koi) => {
    selectedKoi.value = koi
    quantity.value = 1

    await nextTick()
    const modalElement = document.getElementById('koiDetailModal')
    if (modalElement) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement)
        modal.show()
    }
}

// ==================== QUANTITY ====================
const incrementQty = () => {
    if (quantity.value < (selectedKoi.value?.stok || 1)) quantity.value++
}

const decrementQty = () => {
    if (quantity.value > 1) quantity.value--
}

// ==================== BELI KOI (SUDAH DIPERBAIKI) ====================
const beliKoi = async () => {
    const token = localStorage.getItem('token')

    console.log('%c=== DEBUG BELI KOI ===', 'color: orange; font-weight: bold')
    console.log('Token tersimpan:', token ? 'ADA (panjang: ' + token.length + ')' : 'TIDAK ADA')
    console.log('Koi ID:', selectedKoi.value?.id)
    console.log('Jumlah:', quantity.value)

    if (!token) {
        alert('Token tidak ditemukan. Silakan login ulang.')
        router.push('/auth')
        return
    }

    if (!selectedKoi.value?.id) {
        alert('Data koi tidak valid')
        return
    }

    isBuying.value = true

    try {
        const payload = {
            koi_id: selectedKoi.value.id,
            jumlah: quantity.value
        }

        console.log('Payload yang dikirim:', payload)

        const response = await axios.post(
            'http://127.0.0.1:8000/api/orders',
            payload,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            }
        )

        console.log('✅ Response Sukses:', response.data)
        alert(`Berhasil memesan ${quantity.value} ekor ${selectedKoi.value.nama_koi}!`)

        quantity.value = 1
        bootstrap.Modal.getInstance(document.getElementById('koiDetailModal')).hide()
        router.push('/my-orders')

    } catch (error) {
        console.error('❌ ERROR DETAIL:')
        console.error('Status:', error.response?.status)
        console.error('Response Data:', error.response?.data)
        console.error('Full Error:', error)

        let pesanError = 'Gagal membuat pesanan'

        if (error.response?.status === 401) {
            pesanError = '❌ Token tidak valid atau expired. Silakan login ulang.'
        }
        else if (error.response?.status === 422) {
            const errors = error.response.data.errors || error.response.data
            pesanError = '❌ Validasi gagal: ' +
                (Object.values(errors).flat().join(', ') || error.response.data.message || 'Cek field koi_id / jumlah')
        }
        else if (error.response?.data?.message) {
            pesanError = '❌ ' + error.response.data.message
        }

        alert(pesanError)
    } finally {
        isBuying.value = false
    }
}

// ==================== FETCH DATA KOI ====================
const getKoi = async () => {
    loading.value = true
    errorMsg.value = ''

    try {
        const res = await axios.get('http://127.0.0.1:8000/api/koi')
        let data = res.data.data || res.data || []

        // Convert base64 jika diperlukan
        data = data.map(koi => {
            if (koi.gambar && !koi.gambar.startsWith('data:')) {
                koi.gambar = 'data:image/jpeg;base64,' + koi.gambar
            }
            return koi
        })

        kois.value = data
    } catch (err) {
        console.error(err)
        errorMsg.value = 'Gagal mengambil data Koi dari server'
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    getKoi()
})
</script>

<template>
    <div class="container-fluid p-0">


        <!-- Navbar & Hero Start -->
        <Navbar />
        <!-- Navbar & Hero End -->



        <!-- About Start -->
        <div id="about" class="container-xxl py-5">
            <div class="container">
                <div class="row g-5 align-items-center">
                    <div class="col-lg-6">
                        <div class="row g-3">
                            <div class="col-6 text-start">
                                <img class="img-fluid rounded w-100 wow zoomIn" data-wow-delay="0.1s"
                                    src="/img/about1.jpg">
                            </div>
                            <div class="col-6 text-start">
                                <img class="img-fluid rounded w-75 wow zoomIn" data-wow-delay="0.3s"
                                    src="/img/about2.jpg" style="margin-top: 25%;">
                            </div>
                            <div class="col-6 text-end">
                                <img class="img-fluid rounded w-75 wow zoomIn" data-wow-delay="0.5s"
                                    src="/img/about3.jpg">
                            </div>
                            <div class="col-6 text-end">
                                <img class="img-fluid rounded w-100 wow zoomIn" data-wow-delay="0.7s"
                                    src="/img/about4.jpg">
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <h5 class="section-title ff-secondary text-start text-primary fw-normal">About Us</h5>
                        <h1 class="mb-4">
                            Welcome to
                            <img src="/img/koiicon.png" alt="Koi Icon" width="38" height="38"
                                style="vertical-align:middle; margin:0 6px;">
                            MiraiKoi
                        </h1>
                        <p class="mb-4">Kami menyediakan koi premium berkualitas tinggi dari Jepang dan breeder lokal
                            terbaik. Setiap ikan dipilih teliti untuk warna, bentuk, dan kesehatan yang optimal.</p>
                        <p class="mb-4">Dari baby koi hingga ukuran jumbo, kami siap membantu mewujudkan kolam impian
                            Anda.</p>
                        <div class="row g-4 mb-4">
                            <div class="col-sm-6">
                                <div class="d-flex align-items-center border-start border-5 border-primary px-3">
                                    <h1 class="flex-shrink-0 display-5 text-primary mb-0" data-toggle="counter-up">5
                                    </h1>
                                    <div class="ps-4">
                                        <p class="mb-0">Years of</p>
                                        <h6 class="text-uppercase mb-0">Experience</h6>
                                    </div>
                                </div>
                            </div>
                            <div class="col-sm-6">
                                <div class="d-flex align-items-center border-start border-5 border-primary px-3">
                                    <h1 class="flex-shrink-0 display-5 text-primary mb-0" data-toggle="counter-up">200+
                                    </h1>
                                    <div class="ps-4">
                                        <p class="mb-0">stock</p>
                                        <h6 class="text-uppercase mb-0">of popular koi</h6>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <a class="btn btn-primary py-3 px-5 mt-2" href="">Read More</a>
                    </div>
                </div>
            </div>
        </div>
        <!-- About End -->


        <!-- KOI Start -->
        <div id="menu" class="container-xxl py-5">
            <div class="container">
                <div class="text-center wow fadeInUp" data-wow-delay="0.1s">
                    <h5 class="section-title ff-secondary text-center text-primary fw-normal">
                        Katalog Koi
                    </h5>
                    <h1 class="mb-5">Temukan koi impianmu</h1>
                </div>

                <div class="tab-class text-center wow fadeInUp" data-wow-delay="0.1s">
                    <div class="tab-content">
                        <div id="tab-1" class="tab-pane fade show p-0 active">

                            <!-- LOADING -->
                            <div v-if="loading" class="text-center py-5">
                                <div class="spinner-border text-primary"></div>
                                <p class="mt-3">Mengambil data Koi...</p>
                            </div>

                            <!-- ERROR -->
                            <div v-else-if="errorMsg" class="alert alert-danger text-center">
                                {{ errorMsg }}
                            </div>

                            <!-- DATA KOI -->
                            <div v-else class="row g-4">

                                <div v-for="koi in kois.slice(0, 4)" :key="koi.id" class="col-lg-6">
                                    <div class="d-flex align-items-center">

                                        <!-- GAMBAR -->
                                        <img class="flex-shrink-0 img-fluid rounded"
                                            :src="koi?.gambar || '/img/default-koi.jpg'" alt="koi"
                                            style="width: 80px; height: 80px; object-fit: cover;">

                                        <!-- INFO -->
                                        <div class="w-100 d-flex flex-column text-start ps-4">

                                            <h5 class="d-flex justify-content-between border-bottom pb-2">
                                                <span class="text-dark">
                                                    {{ koi?.nama_koi || 'Nama tidak tersedia' }}
                                                </span>

                                                <span class="text-primary fw-bold">
                                                    Rp {{ Number(koi?.harga || 0).toLocaleString() }}
                                                </span>
                                            </h5>

                                            <small class="fst-italic text-muted mb-3">
                                                {{ koi?.deskripsi
                                                    ? koi.deskripsi.substring(0, 85) + '...'
                                                    : 'Tidak ada deskripsi'
                                                }}
                                            </small>

                                            <!-- BUTTON DETAIL -->
                                            <button @click="showDetail(koi)" class="btn btn-primary btn-sm px-4">
                                                <i class="fa fa-eye me-2"></i> Detail & Beli
                                            </button>

                                        </div>
                                    </div>
                                </div>

                                <!-- Jika tidak ada data -->
                                <div v-if="kois.length === 0 && !loading" class="col-12 text-center py-5">
                                    <p class="text-muted">Belum ada data Koi</p>
                                </div>

                                <!-- Tambahkan setelah div v-if="kois.length === 0" -->
                                <div class="col-12 text-center mt-4">
                                    <router-link to="/katalog-koi" class="btn btn-primary py-3 px-5">
                                        Selengkapnya <i class="fa fa-arrow-right ms-2"></i>
                                    </router-link>
                                </div>

                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- KOI End -->

        <!-- DETAIL START -->
        <div class="modal fade" id="koiDetailModal" tabindex="-1" aria-labelledby="koiDetailModalLabel"
            aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header border-0">
                        <h5 class="modal-title fw-bold text-dark" id="koiDetailModalLabel">
                            {{ selectedKoi?.nama_koi }}
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
                    </div>

                    <div class="modal-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="modal-image-wrapper">
                                    <img :src="selectedKoi?.gambar || '/img/default-koi.jpg'" class="modal-koi-image"
                                        :alt="selectedKoi?.nama_koi || 'Koi'">
                                </div>
                            </div>

                            <div class="col-md-6 d-flex flex-column justify-content-between">
                                <div>
                                    <h4 class="text-success fw-bold">
                                        Rp {{ Number(selectedKoi?.harga || 0).toLocaleString('id-ID') }}
                                    </h4>
                                    <p class="mb-1"><strong>Jenis:</strong> {{ selectedKoi?.jenis || '-' }}</p>
                                    <p class="mb-1"><strong>Ukuran:</strong> {{ selectedKoi?.ukuran || '-' }} cm</p>
                                    <p class="mb-2 text-muted">{{ selectedKoi?.deskripsi || 'Tidak ada deskripsi' }}</p>

                                    <!-- Stok -->
                                    <p v-if="selectedKoi?.stok > 0">
                                        <strong>Stok Tersedia:</strong>
                                        <span class="text-success fw-bold">{{ selectedKoi?.stok }} ekor</span>
                                    </p>
                                    <p v-else>
                                        <strong>Stok Tersedia:</strong>
                                        <span class="text-danger fw-bold">⚠️ Stok Habis</span>
                                    </p>
                                </div>

                                <div>
                                    <hr>

                                    <!-- Quantity -->
                                    <label class="form-label fw-bold">Jumlah yang dibeli:</label>
                                    <div class="input-group mb-3" style="max-width: 180px;">
                                        <button class="btn btn-outline-secondary" @click="decrementQty"
                                            :disabled="quantity <= 1">−</button>

                                        <input type="number" class="form-control text-center" v-model.number="quantity"
                                            min="1" :max="selectedKoi?.stok"
                                            @input="quantity = Math.min(Math.max(1, quantity), selectedKoi?.stok || 1)">

                                        <button class="btn btn-outline-secondary" @click="incrementQty"
                                            :disabled="quantity >= (selectedKoi?.stok || 1)">+</button>
                                    </div>

                                    <!-- Total harga - fix operator precedence -->
                                    <p class="fs-5">
                                        <strong>Total Harga: </strong>
                                        <span class="text-primary fw-bold">
                                            Rp {{ ((selectedKoi?.harga || 0) * quantity).toLocaleString('id-ID') }}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="modal-footer border-0">
                        <button type="button" class="btn btn-secondary px-4" data-bs-dismiss="modal">Tutup</button>

                        <button type="button" class="btn btn-warning px-5 fw-bold" @click="beliKoi"
                            :disabled="isBuying || !selectedKoi?.stok">
                            <span v-if="isBuying" class="spinner-border spinner-border-sm me-2"></span>
                            <i v-else class=" me-2"></i>
                            {{ isBuying ? 'Memproses...' : selectedKoi?.stok ? `Beli ${quantity} Ekor` : 'Stok Habis' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <!-- DETAIL END -->

        <!-- Service Start -->
        <div class="container-xxl py-5">
            <div class="container">
                <div class="row g-4">
                    <div class="col-lg-3 col-sm-6">
                        <div class="service-item bg-white text-center p-4 h-100">
                            <i class="fa fa-fish text-primary mb-3" style="font-size: 3rem;"></i>
                            <h5 class="mb-3">Premium Koi</h5>
                            <p class="mb-0">
                                Kami hanya menyediakan ikan koi berkualitas tinggi dari Jepang dan peternakan terbaik
                                Indonesia dengan pola dan warna yang indah.
                            </p>
                        </div>
                    </div>
                    <div class="col-lg-3 col-sm-6">
                        <div class="service-item bg-white text-center p-4 h-100">
                            <i class="fa fa-shield-alt text-primary mb-3" style="font-size: 3rem;"></i>
                            <h5 class="mb-3">Garansi Kesehatan</h5>
                            <p class="mb-0">
                                Setiap ikan koi yang kami jual melalui proses karantina dan seleksi ketat. Garansi
                                kesehatan 100%.
                            </p>
                        </div>
                    </div>
                    <div class="col-lg-3 col-sm-6">
                        <div class="service-item bg-white text-center p-4 h-100">
                            <i class="fa fa-truck text-primary mb-3" style="font-size: 3rem;"></i>
                            <h5 class="mb-3">Pengiriman</h5>
                            <p class="mb-0">
                                Pengiriman cepat dan aman ke seluruh Indonesia dengan sistem packing khusus ikan hidup.
                            </p>
                        </div>
                    </div>
                    <div class="col-lg-3 col-sm-6">
                        <div class="service-item bg-white text-center p-4 h-100">
                            <i class="fa fa-lightbulb text-primary mb-3" style="font-size: 3rem;"></i>
                            <h5 class="mb-3">Fun Fact Koi</h5>
                            <p class="mb-0">
                                Dapatkan informasi mendalam seputar setiap ikan koi yang kami jual. Kami siap berbagi
                                pengetahuan tentang asal-usul, karakter, pola warna, serta tips perawatan agar ikan koi
                                Anda tumbuh sehat dan semakin indah seiring waktu.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- Service End -->


        <!-- Footer Start -->
        <!-- Footer Start -->
<div class="container-fluid bg-dark text-light footer pt-5 mt-5 border-top border-secondary">
    <div class="container py-5">

        <div class="row g-5">

            <!-- Tentang MiraiKoi -->
            <div class="col-lg-4 col-md-6">
                <h4 class="text-primary fw-bold mb-4">
                    MiraiKoi
                </h4>

                <p class="mb-3 text-secondary">
                    MiraiKoi adalah platform penjualan ikan koi dan peralatan kolam
                    yang menyediakan koi premium berkualitas tinggi dari breeder
                    terpercaya.
                </p>

                <p class="mb-0 text-secondary">
                    Kami berkomitmen memberikan pelayanan terbaik,
                    transaksi aman, serta pengiriman yang cepat dan terpercaya.
                </p>
            </div>

            <!-- Kontak -->
            <div class="col-lg-4 col-md-6">
                <h4 class="text-primary fw-bold mb-4">
                    Kontak & Lokasi
                </h4>

                <p class="mb-3">
                    <i class="fa fa-map-marker-alt me-3 text-primary"></i>
                    Gumuksari, Tegal Besar, Kaliwates, Jember Regency, East Java
                </p>

                <p class="mb-3">
                    <i class="fa fa-phone-alt me-3 text-primary"></i>
                    +62 812-3456-7890
                </p>

                <p class="mb-3">
                    <i class="fa fa-envelope me-3 text-primary"></i>
                    miraikoi@gmail.com
                </p>

                <p class="mb-0">
                    <i class="fa fa-clock me-3 text-primary"></i>
                    Buka Setiap Hari • 09:00 - 21:00
                </p>
            </div>

            <!-- Media Sosial -->
            <div class="col-lg-4 col-md-6">
                <h4 class="text-primary fw-bold mb-4">
                    Media Sosial
                </h4>

                <p class="text-secondary mb-4">
                    Ikuti media sosial kami untuk mendapatkan update koi terbaru,
                    promo peralatan, dan tips perawatan koi.
                </p>

                <div class="d-flex gap-3">

                    <a class="btn btn-outline-light btn-social rounded-circle"
                        href="#">
                        <i class="fab fa-instagram"></i>
                    </a>

                    <a class="btn btn-outline-light btn-social rounded-circle"
                        href="#">
                        <i class="fab fa-facebook-f"></i>
                    </a>

                    <a class="btn btn-outline-light btn-social rounded-circle"
                        href="#">
                        <i class="fab fa-youtube"></i>
                    </a>

                    

                </div>

                <div class="mt-4">
                    <small class="text-secondary">
                        Customer Service aktif setiap hari untuk membantu
                        konsultasi koi dan peralatan kolam.
                    </small>
                </div>
            </div>

        </div>

    </div>

    <!-- Copyright -->
    <div class="container border-top border-secondary pt-4 pb-3">
        <div class="row">

            <div class="col-md-6 text-center text-md-start mb-3 mb-md-0">
                <span class="text-secondary">
                    &copy; 2026
                </span>

                <span class="text-primary fw-bold">
                    MiraiKoi
                </span>

                <span class="text-secondary">
                    — All Rights Reserved
                </span>
            </div>

            <div class="col-md-6 text-center text-md-end">

                <div class="footer-menu d-flex justify-content-center justify-content-md-end gap-3">

                    <a href="#about" class="text-decoration-none text-secondary">
                        About
                    </a>

                    <a href="#" class="text-decoration-none text-secondary">
                        Kontak
                    </a>

                    <a href="#" class="text-decoration-none text-secondary">
                        Bantuan
                    </a>

                    <a href="#" class="text-decoration-none text-secondary">
                        FAQ
                    </a>

                </div>

            </div>

        </div>
    </div>
</div>
<!-- Footer End -->
        <!-- Footer End -->


        <!-- Back to Top -->
        <a href="#" class="btn btn-lg btn-primary btn-lg-square back-to-top"><i class="bi bi-arrow-up"></i></a>
    </div>



</template>
<!--css modal -->
<style scoped>
.modal-image-wrapper {
    width: 100%;
    height: 420px;
    /* Tinggi gambar, bisa kamu ubah */
    background-color: #f8f9fa;
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #eee;
}

.modal-koi-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    /* Gambar memenuhi kotak (rekomendasi) */
    object-position: center;
}
</style>
