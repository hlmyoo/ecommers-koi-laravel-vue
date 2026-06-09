<script setup>
import { ref, onMounted, nextTick, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const router = useRouter()

const orders = ref([])
const loading = ref(true)
const errorMsg = ref('')

const cart = ref([])
const selectedOrder = ref(null)

const isProcessingPayment = ref(false)
const isCheckingOut = ref(false)

const showCart = ref(false)

// ==================== CART ====================
const loadCart = () => {
    const saved = localStorage.getItem('cart_peralatan')
    cart.value = saved ? JSON.parse(saved) : []
}

const saveCart = () => {
    localStorage.setItem('cart_peralatan', JSON.stringify(cart.value))
}

const cartTotal = computed(() =>
    cart.value.reduce((a, b) => a + (b.harga * b.jumlah), 0)
)

const updateQty = (item, delta) => {
    item.jumlah = Math.min(Math.max(1, item.jumlah + delta), item.stok)
    saveCart()
}

const hapusCartItem = (peralatan_id) => {
    cart.value = cart.value.filter(c => c.peralatan_id !== peralatan_id)
    saveCart()
}

// ==================== CHECKOUT ====================
const checkout = async () => {
    if (cart.value.length === 0) {
        alert('Keranjang masih kosong!')
        return
    }

    isCheckingOut.value = true

    const token = localStorage.getItem('token')

    if (!token) {
        router.push('/auth')
        return
    }

    try {

        await axios.post(
            'http://127.0.0.1:8000/api/orders-peralatan',
            {
                items: cart.value.map(c => ({
                    peralatan_id: c.peralatan_id,
                    jumlah: c.jumlah
                }))
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        cart.value = []
        saveCart()

        showCart.value = false

        alert('✅ Pesanan berhasil dibuat!')

        getMyOrders()

    } catch (err) {

        console.error(err)

        alert('❌ ' + (err.response?.data?.message || 'Gagal checkout'))

    } finally {

        isCheckingOut.value = false
    }
}

// ==================== BADGE ====================
const badgePesanan = (status) => {
    const map = {
        pending: {
            class: 'bg-warning text-dark',
            label: 'Pending'
        },
        disetujui: {
            class: 'bg-success',
            label: 'Disetujui'
        },
        ditolak: {
            class: 'bg-danger',
            label: 'Ditolak'
        },
    }

    return map[status] || {
        class: 'bg-secondary',
        label: status
    }
}

const badgePembayaran = (status) => {
    const map = {
        belum_bayar: {
            class: 'bg-danger',
            label: 'Belum Bayar'
        },
        menunggu_konfirmasi: {
            class: 'bg-warning text-dark',
            label: 'Menunggu'
        },
        lunas: {
            class: 'bg-success',
            label: 'Lunas'
        },
        ditolak: {
            class: 'bg-danger',
            label: 'Ditolak'
        },
    }

    return map[status] || {
        class: 'bg-secondary',
        label: status
    }
}

// ==================== STATUS PENGIRIMAN ====================
const badgePengiriman = (status) => {

    const map = {

        menunggu: {
            class: 'bg-secondary',
            label: 'Menunggu'
        },

        dikirim: {
            class: 'bg-info text-dark',
            label: 'Dikirim'
        },

        sampai: {
            class: 'bg-success',
            label: 'Sampai'
        }
    }

    return map[status] || {
        class: 'bg-secondary',
        label: status || '-'
    }
}

const formatTanggal = (dateStr) => {
    if (!dateStr) return '-'

    return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}

// ==================== BAYAR ====================
const handleBayar = async (order) => {

    if (order.status_pesanan !== 'disetujui') {
        alert('❌ Pesanan belum disetujui admin!')
        return
    }

    if (order.status_pembayaran === 'menunggu_konfirmasi') {
        alert('⏳ Menunggu konfirmasi admin.')
        return
    }

    if (order.status_pembayaran === 'lunas') {
        alert('✅ Pesanan sudah lunas.')
        return
    }

    selectedOrder.value = order

    await nextTick()

    const modalEl = document.getElementById('modalBayarPeralatan')

    if (modalEl) {
        bootstrap.Modal.getOrCreateInstance(modalEl).show()
    }
}

const prosesBayar = async () => {

    if (!selectedOrder.value) return

    isProcessingPayment.value = true

    const token = localStorage.getItem('token')

    try {

        const res = await axios.post(
            `http://127.0.0.1:8000/api/orders-peralatan/${selectedOrder.value.id}/pay`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        bootstrap.Modal
            .getInstance(document.getElementById('modalBayarPeralatan'))
            ?.hide()

        window.snap.pay(res.data.snap_token, {

            onSuccess: function () {
                updateStatusSetelahBayar(selectedOrder.value.id)
            },

            onPending: function () {
                alert('⏳ Pembayaran pending.')
                getMyOrders()
            },

            onError: function () {
                alert('❌ Pembayaran gagal.')
            },

            onClose: function () {
                alert('Popup ditutup.')
            }
        })

    } catch (err) {

        alert('❌ ' + (err.response?.data?.message || err.message))

    } finally {

        isProcessingPayment.value = false
    }
}

const updateStatusSetelahBayar = async (orderId) => {

    const token = localStorage.getItem('token')

    try {

        await axios.post(
            `http://127.0.0.1:8000/api/orders-peralatan/${orderId}/after-pay`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        alert('✅ Pembayaran berhasil!')

        getMyOrders()

    } catch (err) {

        getMyOrders()
    }
}

// ==================== FETCH ORDER ====================
const getMyOrders = async () => {

    loading.value = true
    errorMsg.value = ''

    const token = localStorage.getItem('token')

    if (!token) {
        router.push('/auth')
        return
    }

    try {

        const res = await axios.get(
            'http://127.0.0.1:8000/api/my-orders-peralatan',
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json'
                }
            }
        )

        orders.value = res.data.data || []

    } catch (err) {

        if (err.response?.status === 401) {

            router.push('/auth')

        } else {

            errorMsg.value = 'Gagal mengambil data pesanan'
        }

    } finally {

        loading.value = false
    }
}

onMounted(() => {

    loadCart()
    getMyOrders()

})
</script>

<template>
    <div class="min-vh-100 bg-dark text-white">

        <!-- NAVBAR -->
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top">
            <div class="container">

                <a class="navbar-brand d-flex align-items-center">
                    <img src="/img/koiicon.png" width="45" class="me-2">
                    <h4 class="text-primary m-0 fw-bold">MiraiKoi</h4>
                </a>

                <div class="collapse navbar-collapse">

                    <div class="navbar-nav ms-auto py-0 pe-4">
                        <router-link to="/user" class="nav-link">
                            Home
                        </router-link>
                    </div>

                </div>
            </div>
        </nav>

        <div class="container pt-5 mt-5 pb-5">

            <!-- RIWAYAT -->
            <div class="mb-4">
                <h3 class="fw-bold text-warning mb-1">
                    Pesanan Peralatan
                </h3>

                <p class="text-secondary mb-0">
                    Pantau status pesanan peralatan kamu
                </p>
            </div>

            <!-- LOADING -->
            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary"></div>

                <p class="mt-3 text-secondary">
                    Mengambil data...
                </p>
            </div>

            <!-- ERROR -->
            <div v-else-if="errorMsg" class="alert alert-danger">
                {{ errorMsg }}
            </div>

            <!-- EMPTY -->
            <div v-else-if="orders.length === 0" class="text-center py-5">

                <p class="text-secondary fs-5">
                    Belum ada pesanan peralatan.
                </p>

                <router-link to="/user-peralatan" class="btn btn-primary px-4">
                    🛒 Belanja Sekarang
                </router-link>
            </div>

            <!-- TABLE -->
            <div v-else class="card bg-dark border-secondary shadow-sm">

                <div class="card-body p-4">

                    <table class="table table-dark table-hover align-middle mb-0">

                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Item</th>
                                <th>Total</th>
                                <th>Status Pesanan</th>
                                <th>Status Pembayaran</th>
                                <th>Status Pengiriman</th>
                                <th>Tanggal</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>

                        <tbody>

                            <tr v-for="(order, index) in orders" :key="order.id">

                                <td class="text-secondary">
                                    {{ index + 1 }}
                                </td>

                                <td>
                                    <div
                                        v-for="item in order.items"
                                        :key="item.id"
                                        class="small"
                                    >
                                        {{ item.peralatan?.nama_peralatan }}
                                        x{{ item.jumlah }}
                                    </div>
                                </td>

                                <td class="text-warning fw-bold">
                                    Rp {{
                                        Number(
                                            order.items?.reduce(
                                                (a, b) => a + b.subtotal,
                                                0
                                            ) || 0
                                        ).toLocaleString('id-ID')
                                    }}
                                </td>

                                <!-- STATUS PESANAN -->
                                <td>
                                    <span
                                        class="badge"
                                        :class="badgePesanan(order.status_pesanan).class"
                                    >
                                        {{ badgePesanan(order.status_pesanan).label }}
                                    </span>
                                </td>

                                <!-- STATUS PEMBAYARAN -->
                                <td>
                                    <span
                                        class="badge"
                                        :class="badgePembayaran(order.status_pembayaran).class"
                                    >
                                        {{ badgePembayaran(order.status_pembayaran).label }}
                                    </span>
                                </td>

                                <!-- STATUS PENGIRIMAN -->
                                <td>
                                    <span
                                        class="badge"
                                        :class="badgePengiriman(order.status_pengiriman).class"
                                    >
                                        {{ badgePengiriman(order.status_pengiriman).label }}
                                    </span>
                                </td>

                                <td class="text-secondary">
                                    {{ formatTanggal(order.created_at) }}
                                </td>

                                <!-- AKSI -->
                                <td>

                                    <button
                                        class="btn btn-sm fw-bold"

                                        :class="{
                                            'btn-success':
                                                order.status_pesanan === 'disetujui'
                                                && order.status_pembayaran === 'belum_bayar',

                                            'btn-secondary':
                                                order.status_pesanan !== 'disetujui'
                                                || order.status_pembayaran !== 'belum_bayar'
                                        }"

                                        @click="handleBayar(order)"

                                        :disabled="
                                            order.status_pembayaran === 'lunas'
                                            || order.status_pembayaran === 'menunggu_konfirmasi'
                                            || order.status_pesanan === 'ditolak'
                                        "
                                    >

                                        <span v-if="order.status_pembayaran === 'lunas'">
                                            Lunas
                                        </span>

                                        <span v-else-if="order.status_pembayaran === 'menunggu_konfirmasi'">
                                            ⏳ Menunggu
                                        </span>

                                        <span v-else-if="order.status_pesanan === 'ditolak'">
                                            Ditolak
                                        </span>

                                        <span v-else>
                                            Bayar
                                        </span>

                                    </button>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>
            </div>
        </div>

        <!-- MODAL -->
        <div
            class="modal fade"
            id="modalBayarPeralatan"
            tabindex="-1"
        >

            <div class="modal-dialog">

                <div class="modal-content bg-dark text-white border-secondary">

                    <div class="modal-header border-secondary">

                        <h5 class="modal-title text-warning fw-bold">
                            Detail Pembayaran
                        </h5>

                        <button
                            type="button"
                            class="btn-close btn-close-white"
                            data-bs-dismiss="modal"
                        ></button>

                    </div>

                    <div class="modal-body" v-if="selectedOrder">

                        <div class="border border-secondary rounded p-3 mb-3">

                            <h6 class="text-primary fw-bold mb-3">
                                Item Pesanan
                            </h6>

                            <div
                                v-for="item in selectedOrder.items"
                                :key="item.id"
                                class="d-flex justify-content-between py-1 border-bottom border-secondary"
                            >
                                <span>
                                    {{ item.peralatan?.nama_peralatan }}
                                    x{{ item.jumlah }}
                                </span>

                                <span class="text-warning">
                                    Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}
                                </span>
                            </div>

                            <div class="d-flex justify-content-between mt-2">

                                <strong>Total</strong>

                                <strong class="text-warning">
                                    Rp {{
                                        Number(
                                            selectedOrder.items?.reduce(
                                                (a, b) => a + b.subtotal,
                                                0
                                            ) || 0
                                        ).toLocaleString('id-ID')
                                    }}
                                </strong>

                            </div>

                        </div>

                        <div class="alert alert-warning py-2 small mb-0">
                            Setelah pembayaran berhasil, pesanan akan menunggu konfirmasi admin.
                        </div>

                    </div>

                    <div class="modal-footer border-secondary">

                        <button
                            type="button"
                            class="btn btn-secondary"
                            data-bs-dismiss="modal"
                        >
                            Batal
                        </button>

                        <button
                            type="button"
                            class="btn btn-success px-4 fw-bold"
                            @click="prosesBayar"
                            :disabled="isProcessingPayment"
                        >

                            <span
                                v-if="isProcessingPayment"
                                class="spinner-border spinner-border-sm me-2"
                            ></span>

                            {{
                                isProcessingPayment
                                    ? 'Memproses...'
                                    : '💳 Lanjut Bayar'
                            }}

                        </button>

                    </div>

                </div>

            </div>

        </div>

    </div>
</template>