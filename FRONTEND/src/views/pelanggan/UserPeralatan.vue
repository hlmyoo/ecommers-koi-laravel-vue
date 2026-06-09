<script setup>
import { ref, onMounted, nextTick, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const router = useRouter()
const peralatanList = ref([])
const loading = ref(true)
const errorMsg = ref('')
const cart = ref([]) 
const selectedItem = ref(null)
const quantity = ref(1)
const showCart = ref(false) // Untuk toggle tampilan keranjang
const isCheckingOut = ref(false)

// ==================== LOAD & SAVE CART ====================
const loadCart = () => {
    const saved = localStorage.getItem('cart_peralatan')
    cart.value = saved ? JSON.parse(saved) : []
}

const saveCart = () => {
    localStorage.setItem('cart_peralatan', JSON.stringify(cart.value))
}

const cartCount = computed(() => cart.value.reduce((a, b) => a + b.jumlah, 0))

const cartTotal = computed(() =>
    cart.value.reduce((a, b) => a + (b.harga * b.jumlah), 0)
)

// ==================== LOGIC KERANJANG ====================
const tambahKeCart = () => {
    const existing = cart.value.find(c => c.peralatan_id === selectedItem.value.id)
    if (existing) {
        existing.jumlah = Math.min(existing.jumlah + quantity.value, selectedItem.value.stok)
    } else {
        cart.value.push({
            peralatan_id: selectedItem.value.id,
            nama_peralatan: selectedItem.value.nama_peralatan,
            harga: selectedItem.value.harga,
            jumlah: quantity.value,
            stok: selectedItem.value.stok
        })
    }
    saveCart()
    bootstrap.Modal.getInstance(document.getElementById('modalDetail'))?.hide()
    showCart.value = true // Otomatis buka keranjang setelah tambah barang
}

const updateQtyCart = (item, delta) => {
    const newQty = item.jumlah + delta
    if (newQty >= 1 && newQty <= item.stok) {
        item.jumlah = newQty
        saveCart()
    }
}

const hapusCartItem = (peralatan_id) => {
    cart.value = cart.value.filter(c => c.peralatan_id !== peralatan_id)
    saveCart()
}

// ==================== CHECKOUT ====================
const checkout = async () => {
    if (cart.value.length === 0) return
    
    isCheckingOut.value = true
    const token = localStorage.getItem('token')

    if (!token) {
        router.push('/auth')
        return
    }

    try {
        await axios.post('http://127.0.0.1:8000/api/orders-peralatan', {
            items: cart.value.map(c => ({
                peralatan_id: c.peralatan_id,
                jumlah: c.jumlah
            }))
        }, {
            headers: { Authorization: `Bearer ${token}` }
        })

        cart.value = []
        saveCart()
        showCart.value = false
        alert('✅ Pesanan berhasil dibuat! Silakan cek status di Riwayat Pesanan.')
        router.push('/my-orders-peralatan') // Setelah checkout sukses, arahkan ke riwayat

    } catch (err) {
        alert('❌ ' + (err.response?.data?.message || 'Gagal checkout'))
    } finally {
        isCheckingOut.value = false
    }
}

// ==================== MODAL DETAIL ====================
const showDetail = async (item) => {
    selectedItem.value = item
    quantity.value = 1
    await nextTick()
    const modalEl = document.getElementById('modalDetail')
    if (modalEl) bootstrap.Modal.getOrCreateInstance(modalEl).show()
}

const incrementQty = () => {
    if (quantity.value < (selectedItem.value?.stok || 1)) quantity.value++
}
const decrementQty = () => {
    if (quantity.value > 1) quantity.value--
}

// ==================== FETCH DATA ====================
const getPeralatan = async () => {
    loading.value = true
    errorMsg.value = ''
    try {
        const token = localStorage.getItem('token')
        const res = await axios.get('http://127.0.0.1:8000/api/peralatan', {
            headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
        })
        peralatanList.value = res.data?.data ?? []
    } catch (err) {
        errorMsg.value = 'Gagal memuat data peralatan'
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    getPeralatan()
    loadCart()
})
</script>

<template>
    <div class="min-vh-100 bg-dark text-white">
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top">
            <div class="container">
                <a class="navbar-brand d-flex align-items-center">
                    <img src="/img/koiicon.png" width="45" class="me-2">
                    <h4 class="text-primary m-0 fw-bold">MiraiKoi</h4>
                </a>
                <div class="collapse navbar-collapse">
                    <div class="navbar-nav ms-auto py-0 pe-4">
                        <router-link to="/user" class="nav-link">Home</router-link>
                    </div>
                    <button class="btn btn-outline-warning py-2 px-3 me-2 position-relative" @click="showCart = !showCart">
                        🛒
                        <span v-if="cartCount > 0"
                            class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                            {{ cartCount }}
                        </span>
                    </button>
                </div>
            </div>
        </nav>

        <div class="container pt-5 mt-5 pb-5">
            
            <div v-if="showCart" class="card bg-dark border-warning mb-5 shadow-lg">
                <div class="card-header border-warning d-flex justify-content-between align-items-center">
                    <h5 class="text-warning fw-bold mb-0">🛒 Keranjang Belanja</h5>
                    <button class="btn btn-sm btn-outline-secondary" @click="showCart = false">Tutup</button>
                </div>
                <div class="card-body">
                    <div v-if="cart.length === 0" class="text-center text-secondary py-3">
                        Keranjang masih kosong
                    </div>
                    <div v-else>
                        <div v-for="item in cart" :key="item.peralatan_id"
                             class="d-flex align-items-center justify-content-between border-bottom border-secondary py-2">
                            <div>
                                <p class="mb-0 fw-bold">{{ item.nama_peralatan }}</p>
                                <small class="text-secondary">
                                    Rp {{ Number(item.harga).toLocaleString('id-ID') }}
                                </small>
                            </div>
                            <div class="d-flex align-items-center gap-2">
                                <button class="btn btn-outline-secondary btn-sm" @click="updateQtyCart(item, -1)">−</button>
                                <span>{{ item.jumlah }}</span>
                                <button class="btn btn-outline-secondary btn-sm" @click="updateQtyCart(item, 1)" :disabled="item.jumlah >= item.stok">+</button>
                                <button class="btn btn-danger btn-sm" @click="hapusCartItem(item.peralatan_id)">🗑</button>
                            </div>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <h5 class="text-warning mb-0">Total: Rp {{ cartTotal.toLocaleString('id-ID') }}</h5>
                            <button class="btn btn-success px-4 fw-bold" @click="checkout" :disabled="isCheckingOut">
                                <span v-if="isCheckingOut" class="spinner-border spinner-border-sm me-2"></span>
                                {{ isCheckingOut ? 'Memproses...' : 'Checkout Sekarang' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mb-4">
                <h3 class="fw-bold text-warning mb-1">Katalog Peralatan Koi</h3>
                <p class="text-secondary mb-0">Temukan peralatan terbaik untuk kolam koi kamu</p>
            </div>

            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <p class="mt-3 text-secondary">Mengambil data...</p>
            </div>

            <div v-else-if="errorMsg" class="alert alert-danger">{{ errorMsg }}</div>

            <div v-else class="row g-4">
                <div v-for="item in peralatanList" :key="item.id" class="col-lg-4 col-md-6">
                    <div class="card bg-dark border-secondary h-100">
                        <img :src="item.gambar || '/img/default-peralatan.jpg'" class="card-img-top" style="height:200px; object-fit:cover;">
                        <div class="card-body d-flex flex-column">
                            <span class="badge bg-primary mb-2" style="width:fit-content">{{ item.kategori }}</span>
                            <h5 class="card-title text-white fw-bold">{{ item.nama_peralatan }}</h5>
                            <p class="text-secondary small flex-grow-1">
                                {{ item.deskripsi?.substring(0, 80) + '...' || 'Tidak ada deskripsi' }}
                            </p>
                            <div class="d-flex justify-content-between align-items-center mt-2">
                                <span class="text-warning fw-bold">Rp {{ Number(item.harga || 0).toLocaleString('id-ID') }}</span>
                                <span class="text-secondary small">Stok: {{ item.stok }}</span>
                            </div>
                        </div>
                        <div class="card-footer border-secondary">
                            <button class="btn btn-primary w-100" :disabled="item.stok === 0" @click="showDetail(item)">
                                {{ item.stok === 0 ? 'Stok Habis' : '🛒 Tambah ke Keranjang' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="modal fade" id="modalDetail" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content bg-dark text-white border-secondary">
                    <div class="modal-header border-secondary">
                        <h5 class="modal-title text-warning fw-bold">{{ selectedItem?.nama_peralatan }}</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" v-if="selectedItem">
                        <div class="row g-4">
                            <div class="col-md-5">
                                <img :src="selectedItem.gambar || '/img/default-peralatan.jpg'" class="img-fluid rounded" style="width:100%; height:300px; object-fit:cover;">
                            </div>
                            <div class="col-md-7">
                                <span class="badge bg-primary mb-2">{{ selectedItem.kategori }}</span>
                                <h4 class="text-success fw-bold">Rp {{ Number(selectedItem.harga || 0).toLocaleString('id-ID') }}</h4>
                                <p class="text-secondary">{{ selectedItem.deskripsi }}</p>
                                <p><strong>Stok:</strong> <span class="text-success">{{ selectedItem.stok }} unit</span></p>
                                <hr class="border-secondary">
                                <label class="form-label fw-bold">Jumlah:</label>
                                <div class="input-group mb-3" style="max-width:180px;">
                                    <button class="btn btn-outline-secondary" @click="decrementQty" :disabled="quantity <= 1">−</button>
                                    <input type="number" class="form-control text-center bg-dark text-white border-secondary" v-model.number="quantity" readonly>
                                    <button class="btn btn-outline-secondary" @click="incrementQty" :disabled="quantity >= selectedItem.stok">+</button>
                                </div>
                                <p class="fs-5">
                                    <strong>Total: </strong>
                                    <span class="text-warning fw-bold">Rp {{ ((selectedItem.harga || 0) * quantity).toLocaleString('id-ID') }}</span>
                                </p>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer border-secondary">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                        <button type="button" class="btn btn-warning px-4 fw-bold" @click="tambahKeCart">🛒 Tambah ke Keranjang</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>