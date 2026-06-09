<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '../components/Navbar.vue'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const router = useRouter()

const kois = ref([])
const loading = ref(true)
const errorMsg = ref('')
const selectedKoi = ref(null)
const quantity = ref(1)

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
    if (quantity.value < (selectedKoi.value?.stok || 1)) {
        quantity.value++
    }
}

const decrementQty = () => {
    if (quantity.value > 1) {
        quantity.value--
    }
}

// ==================== BELI (GUEST) ====================
const beliKoi = async () => {
    const detailModal = bootstrap.Modal.getInstance(
        document.getElementById('koiDetailModal')
    )

    if (detailModal) detailModal.hide()

    await nextTick()

    const loginModal = document.getElementById('loginAlertModal')

    if (loginModal) {
        const modal = bootstrap.Modal.getOrCreateInstance(loginModal)
        modal.show()
    }
}

// ==================== SELENGKAPNYA ACTION ====================
// Sama seperti beli 1 ekor dari modal
const handleSelengkapnya = async () => {
    quantity.value = 1
    await beliKoi()
}

// ==================== LOGIN ====================
const goToLogin = () => {
    const modal = bootstrap.Modal.getInstance(
        document.getElementById('loginAlertModal')
    )

    if (modal) modal.hide()

    router.push('/auth')
}

// ==================== FETCH DATA ====================
const getKoi = async () => {
    loading.value = true
    errorMsg.value = ''

    try {
        const res = await axios.get('http://127.0.0.1:8000/api/koi')

        let data = res.data.data || res.data || []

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

        <!-- Navbar -->
        <Navbar />

        <!-- ABOUT -->
        <div id="about" class="container-xxl py-5">
            <div class="container">
                <div class="row g-5 align-items-center">

                    <div class="col-lg-6">
                        <div class="row g-3">

                            <div class="col-6 text-start">
                                <img class="img-fluid rounded w-100" src="/img/about1.jpg">
                            </div>

                            <div class="col-6 text-start">
                                <img class="img-fluid rounded w-75" src="/img/about2.jpg" style="margin-top:25%;">
                            </div>

                            <div class="col-6 text-end">
                                <img class="img-fluid rounded w-75" src="/img/about3.jpg">
                            </div>

                            <div class="col-6 text-end">
                                <img class="img-fluid rounded w-100" src="/img/about4.jpg">
                            </div>

                        </div>
                    </div>

                    <div class="col-lg-6">
                        <h5 class="section-title text-primary">
                            About Us
                        </h5>

                        <h1 class="mb-4">
                            Welcome to
                            <img src="/img/koiicon.png" width="38" height="38"
                                style="vertical-align:middle; margin:0 6px;">
                            GenkKoi
                        </h1>

                        <p class="mb-4">
                            Kami menyediakan koi premium berkualitas tinggi dari Jepang
                            dan breeder lokal terbaik.
                        </p>

                        <p class="mb-4">
                            Dari baby koi hingga ukuran jumbo, kami siap membantu
                            mewujudkan kolam impian Anda.
                        </p>
                    </div>

                </div>
            </div>
        </div>

        <!-- KATALOG -->
        <div id="menu" class="container-xxl py-5">
            <div class="container">

                <div class="text-center mb-5">
                    <h5 class="section-title text-primary">
                        Katalog Koi
                    </h5>

                    <h1>Temukan koi impianmu</h1>
                </div>

                <!-- Loading -->
                <div v-if="loading" class="text-center py-5">
                    <div class="spinner-border text-primary"></div>
                    <p class="mt-3">Mengambil data Koi...</p>
                </div>

                <!-- Error -->
                <div v-else-if="errorMsg" class="alert alert-danger text-center">
                    {{ errorMsg }}
                </div>

                <!-- Data -->
                <div v-else class="row g-4">

                    <div v-for="koi in kois.slice(0, 4)" :key="koi.id" class="col-lg-6">
                        <div class="d-flex align-items-center">

                            <img class="flex-shrink-0 img-fluid rounded" :src="koi?.gambar || '/img/default-koi.jpg'"
                                style="width:80px;height:80px;object-fit:cover;">

                            <div class="w-100 d-flex flex-column text-start ps-4">

                                <h5 class="d-flex justify-content-between border-bottom pb-2">
                                    <span>{{ koi.nama_koi }}</span>

                                    <span class="text-primary fw-bold">
                                        Rp {{ Number(koi.harga).toLocaleString() }}
                                    </span>
                                </h5>

                                <small class="text-muted mb-3">
                                    {{
                                        koi.deskripsi
                                            ? koi.deskripsi.substring(0, 85) + '...'
                                            : 'Tidak ada deskripsi'
                                    }}
                                </small>

                                <button class="btn btn-primary btn-sm px-4" @click="showDetail(koi)">
                                    <i class="fa fa-eye me-2"></i>
                                    Detail & Beli
                                </button>

                            </div>
                        </div>
                    </div>

                    <!-- Selengkapnya -->
                    <div class="col-12 text-center mt-4">
                        <button class="btn btn-primary py-3 px-5" @click="handleSelengkapnya">
                            Selengkapnya
                            <i class="fa fa-arrow-right ms-2"></i>
                        </button>
                    </div>

                </div>

            </div>
        </div>

        <!-- MODAL DETAIL -->
        <div class="modal fade" id="koiDetailModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">

                    <div class="modal-header border-0">
                        <h5 class="modal-title fw-bold">
                            {{ selectedKoi?.nama_koi }}
                        </h5>

                        <button class="btn-close" data-bs-dismiss="modal"></button>
                    </div>

                    <div class="modal-body">
                        <div class="row g-4">

                            <div class="col-md-6">
                                <div class="modal-image-wrapper">
                                    <img :src="selectedKoi?.gambar || '/img/default-koi.jpg'" class="modal-koi-image">
                                </div>
                            </div>

                            <div class="col-md-6">

                                <h4 class="text-success fw-bold">
                                    Rp {{
                                        Number(selectedKoi?.harga || 0)
                                            .toLocaleString('id-ID')
                                    }}
                                </h4>

                                <p>
                                    <strong>Jenis:</strong>
                                    {{ selectedKoi?.jenis || '-' }}
                                </p>

                                <p>
                                    <strong>Ukuran:</strong>
                                    {{ selectedKoi?.ukuran || '-' }} cm
                                </p>

                                <p>
                                    {{ selectedKoi?.deskripsi }}
                                </p>

                                <p v-if="selectedKoi?.stok > 0">
                                    <strong>Stok:</strong>
                                    <span class="text-success fw-bold">
                                        {{ selectedKoi?.stok }} ekor
                                    </span>
                                </p>

                                <p v-else>
                                    <strong>Stok:</strong>
                                    <span class="text-danger fw-bold">
                                        Habis
                                    </span>
                                </p>

                                <hr>

                                <label class="fw-bold">Jumlah:</label>

                                <div class="input-group mb-3" style="max-width:180px;">

                                    <button class="btn btn-outline-secondary" @click="decrementQty">
                                        -
                                    </button>

                                    <input type="number" class="form-control text-center" v-model.number="quantity">

                                    <button class="btn btn-outline-secondary" @click="incrementQty">
                                        +
                                    </button>

                                </div>

                                <p class="fs-5">
                                    <strong>Total:</strong>
                                    <span class="text-primary fw-bold">
                                        Rp {{
                                            ((selectedKoi?.harga || 0) * quantity)
                                                .toLocaleString('id-ID')
                                        }}
                                    </span>
                                </p>

                            </div>

                        </div>
                    </div>

                    <div class="modal-footer border-0">

                        <button class="btn btn-secondary" data-bs-dismiss="modal">
                            Tutup
                        </button>

                        <button class="btn btn-warning px-5 fw-bold" @click="beliKoi">
                            <i class="fa fa-shopping-cart me-2"></i>
                            Beli {{ quantity }} Ekor
                        </button>

                    </div>

                </div>
            </div>
        </div>

        <!-- LOGIN MODAL -->
        <div class="modal fade" id="loginAlertModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">

                    <div class="modal-header border-0">
                        <h5 class="modal-title fw-bold">
                            Login Diperlukan
                        </h5>

                        <button class="btn-close" data-bs-dismiss="modal"></button>
                    </div>

                    <div class="modal-body text-center">
                        Kamu belum login, apakah mau login?
                    </div>

                    <div class="modal-footer border-0">

                        <button class="btn btn-secondary" data-bs-dismiss="modal">
                            Batal
                        </button>

                        <button class="btn btn-primary" @click="goToLogin">
                            Iya
                        </button>

                    </div>

                </div>
            </div>
        </div>

    </div>
</template>

<style scoped>
.modal-image-wrapper {
    width: 100%;
    height: 420px;
    background: #f8f9fa;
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
    object-position: center;
}
</style>