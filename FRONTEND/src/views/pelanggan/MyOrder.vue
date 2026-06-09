<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import * as bootstrap from 'bootstrap'

const router = useRouter()

const orders = ref([])
const loading = ref(true)
const errorMsg = ref('')
const selectedOrder = ref(null)
const isProcessingPayment = ref(false)

// ================= ONGKIR =================
const ongkirResult = ref([])
const loadingOngkir = ref(false)
const errorOngkirMessage = ref('')

// ================= BADGE STATUS =================
const badgePesanan = (status) => {
    const map = {
        pending: { class: 'bg-warning text-dark', label: 'Pending' },
        disetujui: { class: 'bg-success', label: 'Disetujui' },
        ditolak: { class: 'bg-danger', label: 'Ditolak' },
    }
    return map[status] || { class: 'bg-secondary', label: status }
}

const badgePembayaran = (status) => {
    const map = {
        belum_bayar: {
            class: 'bg-danger',
            label: 'Belum Bayar'
        },
        menunggu_konfirmasi: {
            class: 'bg-warning text-dark',
            label: 'Menunggu Konfirmasi'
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

// ================= STATUS PENGIRIMAN =================
const badgePengiriman = (status) => {
    const map = {
        menunggu: {
            class: 'bg-warning text-dark',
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

// ================= ONGKIR =================
const hitungPrediksiOngkir = async (order) => {

    if (!order || !order.user || !order.user.kota) {
        ongkirResult.value = []
        errorOngkirMessage.value = 'Data lokasi kota pembeli tidak ditemukan.'
        return
    }

    loadingOngkir.value = true
    ongkirResult.value = []
    errorOngkirMessage.value = ''

    const token = localStorage.getItem('token')

    try {
        let kotaTujuan = order.user.kota

        const res = await axios.post(
            'http://127.0.0.1:8000/api/rajaongkir/cost',
            {
                destination: kotaTujuan,
                weight: 1,
                courier: 'jne'
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        if (res.data && res.data.data) {
            ongkirResult.value = res.data.data
        }

    } catch (err) {
        console.error(err)
        errorOngkirMessage.value =
            err.response?.data?.message || 'Gagal menghitung ongkir'
    } finally {
        loadingOngkir.value = false
    }
}

// ================= HANDLE BAYAR =================
const handleBayar = async (order) => {

    if (order.status_pesanan !== 'disetujui') {
        alert('❌ Pesanan belum disetujui admin!')
        return
    }

    if (order.status_pembayaran === 'lunas') {
        alert('✅ Pesanan sudah lunas')
        return
    }

    selectedOrder.value = order

    await nextTick()

    hitungPrediksiOngkir(order)

    const modalEl = document.getElementById('modalBayar')

    if (modalEl) {
        bootstrap.Modal
            .getOrCreateInstance(modalEl)
            .show()
    }
}

// ================= BAYAR MIDTRANS =================
const generateQR = async () => {

    if (!selectedOrder.value) return

    isProcessingPayment.value = true

    const token = localStorage.getItem('token')

    try {
        const res = await axios.post(
            `http://127.0.0.1:8000/api/orders/${selectedOrder.value.id}/pay`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const snapToken = res.data.snap_token

        window.snap.pay(snapToken, {

            onSuccess: async function() {
                try {
                    await axios.post(
                        `http://127.0.0.1:8000/api/orders/${selectedOrder.value.id}/after-pay`,
                        {},
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    )

                    alert('✅ Pembayaran berhasil')

                    const modalEl = document.getElementById('modalBayar')
                    if (modalEl) {
                        bootstrap.Modal.getInstance(modalEl)?.hide()
                    }

                    getMyOrders()

                } catch (err) {
                    console.log(err)
                    alert('❌ Gagal update pembayaran')
                }
            },

            onPending: function() {
                alert('⏳ Menunggu pembayaran')
            },

            onError: function() {
                alert('❌ Pembayaran gagal')
            },

            onClose: function() {
                console.log('Popup ditutup')
            }
        })

    } catch (err) {
        console.error(err)
        alert(
            '❌ Gagal membuat pembayaran: ' +
            (err.response?.data?.message || err.message)
        )
    } finally {
        isProcessingPayment.value = false
    }
}

// ================= GET ORDERS =================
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
            'http://127.0.0.1:8000/api/my-orders',
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json'
                }
            }
        )

        orders.value = res.data.data || []

    } catch (err) {
        console.error(err)
        if (err.response?.status === 401) {
            router.push('/auth')
        } else {
            errorMsg.value = 'Gagal mengambil data pesanan'
        }
    } finally {
        loading.value = false
    }
}

onMounted(getMyOrders)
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
                    <router-link to="/user" class="nav-link">
                        Home
                    </router-link>
                </div>
            </div>

        </div>
    </nav>

    <div class="container pt-5 mt-5 pb-5">

        <div class="mb-4">
            <h3 class="fw-bold text-warning mb-1">
                Pesanan Kamu
            </h3>

            <p class="text-secondary mb-0">
                Pantau status pesanan dan pengiriman
            </p>
        </div>

        <div v-if="loading" class="text-center py-5">
            <div class="spinner-border text-primary"></div>

            <p class="mt-3 text-secondary">
                Mengambil data pesanan...
            </p>
        </div>

        <div v-else-if="errorMsg" class="alert alert-danger">
            {{ errorMsg }}
        </div>

        <div v-else-if="orders.length === 0" class="text-center py-5">

            <i class="fa fa-box-open fa-3x text-secondary mb-3"></i>

            <p class="text-secondary fs-5">
                Kamu belum punya pesanan.
            </p>

            <router-link to="/katalog-koi" class="btn btn-primary px-4">
                Mulai Belanja
            </router-link>
        </div>

        <div v-else class="card bg-dark border-secondary shadow-sm">

            <div class="card-body p-4">

                <div class="table-responsive">

                    <table class="table table-dark table-hover align-middle mb-0">

                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Nama Koi</th>
                                <th>Jumlah</th>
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

                                <td>{{ index + 1 }}</td>

                                <td class="fw-bold">
                                    {{ order.koi?.nama_koi || '-' }}
                                </td>

                                <td>
                                    {{ order.jumlah || '-' }} ekor
                                </td>

                                <td class="text-warning fw-bold">
                                    Rp {{
                                        Number(order.subtotal || 0)
                                        .toLocaleString('id-ID')
                                    }}
                                </td>

                                <td>
                                    <span class="badge" :class="badgePesanan(order.status_pesanan).class">
                                        {{ badgePesanan(order.status_pesanan).label }}
                                    </span>
                                </td>

                                <td>
                                    <span class="badge" :class="badgePembayaran(order.status_pembayaran).class">
                                        {{ badgePembayaran(order.status_pembayaran).label }}
                                    </span>
                                </td>

                                <td>
                                    <span class="badge" :class="badgePengiriman(order.status_pengiriman).class">
                                        {{ badgePengiriman(order.status_pengiriman).label }}
                                    </span>
                                </td>

                                <td class="text-secondary">
                                    {{ formatTanggal(order.created_at) }}
                                </td>

                                <td>

                                    <button
                                        class="btn btn-sm fw-bold"
                                        :class="{
                                            'btn-success':
                                                order.status_pesanan === 'disetujui'
                                                &&
                                                order.status_pembayaran === 'belum_bayar',

                                            'btn-secondary':
                                                order.status_pesanan !== 'disetujui'
                                                ||
                                                order.status_pembayaran !== 'belum_bayar'
                                        }"

                                        @click="handleBayar(order)"

                                        :disabled="
                                            order.status_pembayaran === 'lunas'
                                            ||
                                            order.status_pembayaran === 'menunggu_konfirmasi'
                                            ||
                                            order.status_pesanan === 'ditolak'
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

    </div>

    <div class="modal fade" id="modalBayar" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content bg-dark text-white border-secondary">

                <div class="modal-header border-secondary">
                    <h5 class="modal-title text-warning fw-bold">
                        Detail Pembayaran
                    </h5>

                    <button type="button"
                        class="btn-close btn-close-white"
                        data-bs-dismiss="modal">
                    </button>
                </div>

                <div class="modal-body" v-if="selectedOrder">

                    <div class="alert alert-danger d-flex align-items-center py-3 mb-3 border-danger border-opacity-20" role="alert">
                        <i class="fa fa-exclamation-triangle fs-4 me-3 text-danger"></i>
                        <div>
                            <strong class="text-white d-block mb-1">PENTING! Perhatian Mengenai Pengiriman:</strong>
                            <span class="text-light small">
                                Harga produk ikan koi yang tertera di bawah ini **BELUM TERMASUK** biaya ongkos kirim asli. 
                                Prediksi ongkir di bawah hanyalah simulasi awal sistem. Informasi pembayaran ongkir asli akan dikoordinasikan lebih lanjut.
                            </span>
                        </div>
                    </div>

                    <div class="border border-secondary rounded p-3 mb-3">

                        <h6 class="text-primary fw-bold mb-3">
                            Detail Pesanan
                        </h6>

                        <div class="row g-2">

                            <div class="col-5 text-secondary">
                                Nama Koi
                            </div>

                            <div class="col-7">
                                {{ selectedOrder.koi?.nama_koi }}
                            </div>

                            <div class="col-5 text-secondary">
                                Jumlah
                            </div>

                            <div class="col-7">
                                {{ selectedOrder.jumlah }} ekor
                            </div>

                            <div class="col-5 text-secondary">
                                Total
                            </div>

                            <div class="col-7 text-warning fw-bold">
                                Rp {{
                                    Number(selectedOrder.subtotal || 0)
                                    .toLocaleString('id-ID')
                                }}
                            </div>

                        </div>

                    </div>

                    <div class="border border-secondary rounded p-3 mb-3">

                        <h6 class="text-primary fw-bold mb-3">
                            Estimasi Ongkir
                        </h6>

                        <div v-if="loadingOngkir" class="text-center py-3">
                            <div class="spinner-border spinner-border-sm text-warning"></div>
                        </div>

                        <div v-else-if="errorOngkirMessage" class="alert alert-danger py-2">
                            {{ errorOngkirMessage }}
                        </div>

                        <div v-else>
                            <div v-for="(item, index) in ongkirResult" :key="index" class="border-bottom border-secondary py-2">
                                <div class="d-flex justify-content-between">
                                    <strong>
                                        {{ item.description }} ({{ item.service }})
                                    </strong>
                                    <span class="text-warning">
                                        Rp {{ Number(item.cost).toLocaleString('id-ID') }}
                                    </span>
                                </div>
                                <small class="text-secondary">
                                    Estimasi {{ item.etd }}
                                </small>
                            </div>
                        </div>

                    </div>

                    <div class="alert alert-warning py-2 small mb-0">
                        Setelah pembayaran berhasil,
                        admin akan memverifikasi pesanan kamu.
                    </div>

                </div>

                <div class="modal-footer border-secondary">

                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                        Batal
                    </button>

                    <button type="button" class="btn btn-success fw-bold px-4" @click="generateQR" :disabled="isProcessingPayment">
                        <span v-if="isProcessingPayment" class="spinner-border spinner-border-sm me-2"></span>
                        {{ isProcessingPayment ? 'Memproses...' : '💳 Bayar Sekarang' }}
                    </button>

                </div>

            </div>
        </div>
    </div>

</div>
</template>