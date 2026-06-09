<script setup>
import { ref, onMounted, nextTick, computed } from 'vue'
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
const isBuying = ref(false)
const searchQuery = ref('')

const filteredKois = computed(() => {
    if (!searchQuery.value) return kois.value
    return kois.value.filter(k =>
        k.nama_koi?.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        k.jenis?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
})

const showDetail = async (koi) => {
    selectedKoi.value = koi
    quantity.value = 1
    await nextTick()
    const modalElement = document.getElementById('koiDetailModal')
    if (modalElement) bootstrap.Modal.getOrCreateInstance(modalElement).show()
}

const incrementQty = () => {
    if (quantity.value < (selectedKoi.value?.stok || 1)) quantity.value++
}
const decrementQty = () => {
    if (quantity.value > 1) quantity.value--
}

const beliKoi = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
        alert('Silakan login terlebih dahulu.')
        router.push('/auth')
        return
    }
    if (!selectedKoi.value?.id) {
        alert('Data koi tidak valid')
        return
    }
    isBuying.value = true
    try {
        await axios.post(
            'http://127.0.0.1:8000/api/orders',
            { koi_id: selectedKoi.value.id, jumlah: quantity.value },
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            }
        )
        alert(`Berhasil memesan ${quantity.value} ekor ${selectedKoi.value.nama_koi}!`)
        quantity.value = 1
        bootstrap.Modal.getInstance(document.getElementById('koiDetailModal')).hide()
        router.push('/my-orders')
    } catch (error) {
        let pesanError = 'Gagal membuat pesanan'
        if (error.response?.status === 401) pesanError = 'Token tidak valid. Silakan login ulang.'
        else if (error.response?.data?.message) pesanError = error.response.data.message
        alert(pesanError)
    } finally {
        isBuying.value = false
    }
}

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

onMounted(getKoi)
</script>

<template>
    <div class="min-vh-100 bg-dark text-white">

        <!-- NAVBAR SAMA SEPERTI KELOLA KOI -->
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top">
            <div class="container">
                <a href="#" class="navbar-brand d-flex align-items-center">
                    <img src="/img/koiicon.png" alt="Koi Icon" width="45" height="45" class="me-2">
                    <h4 class="text-primary m-0 fw-bold">MiraiKoi</h4>
                </a>
                <div class="collapse navbar-collapse" id="navbarCollapse">
                    <div class="navbar-nav ms-auto py-0 pe-4">
                        <router-link to="/user" class="nav-item nav-link">Home</router-link>
                    </div>
                </div>
            </div>
        </nav>

        <!-- CONTENT -->
        <div class="container pt-5 mt-5 pb-5">

            <!-- Header + Search -->
            <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                <div>
                    <h2 class="text-primary mb-1">Katalog Koi</h2>
                    <p class="text-secondary mb-0">
                        Menampilkan <strong class="text-white">{{ filteredKois.length }}</strong> koi
                        <span v-if="searchQuery"> untuk "<strong class="text-white">{{ searchQuery }}</strong>"</span>
                    </p>
                </div>

                <div class="d-flex gap-2">
                    <div class="input-group" style="width: 280px;">
                        <span class="input-group-text bg-dark text-white border-secondary">
                            <i class="fa fa-search"></i>
                        </span>
                        <input
                            v-model="searchQuery"
                            type="text"
                            class="form-control bg-dark text-white border-secondary"
                            placeholder="Cari nama / jenis..."
                        >
                        <button
                            v-if="searchQuery"
                            class="btn btn-outline-secondary"
                            @click="searchQuery = ''"
                        >
                            <i class="fa fa-times"></i>
                        </button>
                    </div>
                    <router-link to="/user" class="btn btn-secondary">
                        <i class="fa fa-arrow-left me-1"></i> Kembali
                    </router-link>
                </div>
            </div>

            <!-- LOADING -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <p class="mt-3 text-secondary">Mengambil data Koi...</p>
            </div>

            <!-- ERROR -->
            <div v-else-if="errorMsg" class="alert alert-danger">{{ errorMsg }}</div>

            <!-- DATA KOI -->
            <div v-else class="card bg-dark border-secondary shadow-sm">
                <div class="card-body p-4">

                    <!-- Kosong -->
                    <div v-if="filteredKois.length === 0" class="text-center py-5">
                        <i class="fa fa-fish fa-3x text-secondary mb-3 d-block"></i>
                        <p class="text-secondary">
                            {{ searchQuery ? 'Tidak ada koi yang cocok dengan pencarianmu' : 'Belum ada data Koi' }}
                        </p>
                        <button v-if="searchQuery" @click="searchQuery = ''" class="btn btn-outline-secondary btn-sm">
                            Reset Pencarian
                        </button>
                    </div>

                    <!-- Grid Koi -->
                    <div v-else class="row g-4">
                        <div v-for="koi in filteredKois" :key="koi.id" class="col-lg-6">
                            <div class="d-flex align-items-center p-3 rounded border border-secondary">

                                <!-- GAMBAR -->
                                <img
                                    :src="koi?.gambar || '/img/default-koi.jpg'"
                                    alt="koi"
                                    class="flex-shrink-0 rounded"
                                    style="width: 90px; height: 90px; object-fit: cover; border: 2px solid #555;"
                                >

                                <!-- INFO -->
                                <div class="w-100 d-flex flex-column text-start ps-4">
                                    <div class="d-flex justify-content-between align-items-start mb-1">
                                        <h5 class="mb-0 text-white fw-bold">
                                            {{ koi?.nama_koi || 'Nama tidak tersedia' }}
                                        </h5>
                                        <span class="text-warning fw-bold ms-2 text-nowrap">
                                            Rp {{ Number(koi?.harga || 0).toLocaleString('id-ID') }}
                                        </span>
                                    </div>

                                    <small class="text-secondary mb-1">
                                        {{ koi?.jenis || '-' }} • {{ koi?.ukuran || '-' }} cm
                                    </small>

                                    <small class="fst-italic text-secondary mb-3">
                                        {{ koi?.deskripsi
                                            ? koi.deskripsi.substring(0, 80) + '...'
                                            : 'Tidak ada deskripsi'
                                        }}
                                    </small>

                                    <div class="d-flex align-items-center gap-2">
                                        <button
                                            @click="showDetail(koi)"
                                            class="btn btn-primary btn-sm px-3"
                                            :disabled="koi.stok === 0"
                                        >
                                            <i class="fa fa-eye me-1"></i>
                                            {{ koi.stok === 0 ? 'Stok Habis' : 'Detail & Beli' }}
                                        </button>
                                        <span v-if="koi.stok > 0" class="badge bg-success">{{ koi.stok }} ekor</span>
                                        <span v-else class="badge bg-danger">Habis</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>

        <!-- MODAL DETAIL -->
        <div class="modal fade" id="koiDetailModal" tabindex="-1"
             aria-labelledby="koiDetailModalLabel" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content bg-dark text-white border-secondary">
                    <div class="modal-header border-secondary">
                        <h5 class="modal-title fw-bold" id="koiDetailModalLabel">
                            {{ selectedKoi?.nama_koi }}
                        </h5>
                        <button type="button" class="btn-close btn-close-white"
                                data-bs-dismiss="modal" aria-label="Tutup"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div style="width:100%; height:300px; border-radius:12px; overflow:hidden; border:1px solid #555;">
                                    <img
                                        :src="selectedKoi?.gambar || '/img/default-koi.jpg'"
                                        :alt="selectedKoi?.nama_koi"
                                        style="width:100%; height:100%; object-fit:cover;"
                                    >
                                </div>
                            </div>
                            <div class="col-md-6 d-flex flex-column justify-content-between">
                                <div>
                                    <h4 class="text-success fw-bold">
                                        Rp {{ Number(selectedKoi?.harga || 0).toLocaleString('id-ID') }}
                                    </h4>
                                    <p class="mb-1"><strong>Jenis:</strong> {{ selectedKoi?.jenis || '-' }}</p>
                                    <p class="mb-1"><strong>Ukuran:</strong> {{ selectedKoi?.ukuran || '-' }} cm</p>
                                    <p class="mb-2 text-secondary">{{ selectedKoi?.deskripsi || 'Tidak ada deskripsi' }}</p>
                                    <p v-if="selectedKoi?.stok > 0">
                                        <strong>Stok:</strong>
                                        <span class="text-success fw-bold">{{ selectedKoi?.stok }} ekor</span>
                                    </p>
                                    <p v-else>
                                        <strong>Stok:</strong>
                                        <span class="text-danger fw-bold">Habis</span>
                                    </p>
                                </div>
                                <div>
                                    <hr class="border-secondary">
                                    <label class="form-label fw-bold">Jumlah yang dibeli:</label>
                                    <div class="input-group mb-3" style="max-width: 180px;">
                                        <button class="btn btn-outline-secondary" @click="decrementQty" :disabled="quantity <= 1">−</button>
                                        <input type="number" class="form-control text-center bg-dark text-white border-secondary"
                                               v-model.number="quantity" min="1" :max="selectedKoi?.stok"
                                               @input="quantity = Math.min(Math.max(1, quantity), selectedKoi?.stok || 1)">
                                        <button class="btn btn-outline-secondary" @click="incrementQty" :disabled="quantity >= (selectedKoi?.stok || 1)">+</button>
                                    </div>
                                    <p class="fs-5">
                                        <strong>Total: </strong>
                                        <span class="text-warning fw-bold">
                                            Rp {{ ((selectedKoi?.harga || 0) * quantity).toLocaleString('id-ID') }}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer border-secondary">
                        <button type="button" class="btn btn-secondary px-4" data-bs-dismiss="modal">Tutup</button>
                        <button type="button" class="btn btn-warning px-5 fw-bold"
                                @click="beliKoi" :disabled="isBuying || !selectedKoi?.stok">
                            <span v-if="isBuying" class="spinner-border spinner-border-sm me-2"></span>
                            <i v-else class=" me-2"></i>
                            {{ isBuying ? 'Memproses...' : selectedKoi?.stok ? `Beli ${quantity} Ekor` : 'Stok Habis' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>

    </div>
</template>