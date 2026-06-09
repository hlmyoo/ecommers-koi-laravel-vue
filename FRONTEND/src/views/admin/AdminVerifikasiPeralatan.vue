<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const orders = ref([])
const loading = ref(true)
const errorMsg = ref('')

// ==================== BADGE STATUS PESANAN ====================
const badgePesanan = (status) => {
    const map = {
        pending:   { class: 'bg-warning text-dark', label: 'Pending' },
        disetujui: { class: 'bg-success', label: 'Disetujui' },
        ditolak:   { class: 'bg-danger', label: 'Ditolak' },
    }
    return map[status] || { class: 'bg-secondary', label: status }
}

// ==================== BADGE STATUS PEMBAYARAN ====================
const badgePembayaran = (status) => {
    const map = {
        belum_bayar:         { class: 'bg-danger', label: 'Belum Bayar' },
        menunggu_konfirmasi: { class: 'bg-warning text-dark', label: 'Menunggu' },
        lunas:               { class: 'bg-success', label: 'Lunas' },
        ditolak:             { class: 'bg-danger', label: 'Ditolak' },
    }
    return map[status] || { class: 'bg-secondary', label: status }
}

// ==================== BADGE STATUS PENGIRIMAN ====================
const badgePengiriman = (status) => {
    const map = {
        menunggu: { class: 'bg-secondary', label: 'Menunggu' },
        dikirim:  { class: 'bg-info text-dark', label: 'Dikirim' },
        sampai:   { class: 'bg-success', label: 'Sampai' },
    }

    return map[status] || { class: 'bg-secondary', label: status || '-' }
}

// ==================== FORMAT TANGGAL ====================
const formatTanggal = (dateStr) => {
    if (!dateStr) return '-'

    return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}

// ==================== GET DATA ====================
const getOrders = async () => {
    loading.value = true
    errorMsg.value = ''

    try {
        const token = localStorage.getItem('token')

        const res = await axios.get(
            'http://127.0.0.1:8000/api/orders-peralatan',
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        orders.value = res.data.data || []

    } catch (err) {
        console.error(err)
        errorMsg.value = 'Gagal mengambil data pesanan'
    } finally {
        loading.value = false
    }
}

// ==================== UPDATE STATUS PESANAN ====================
const updateStatusPesanan = async (id, status) => {
    try {
        const token = localStorage.getItem('token')

        await axios.put(
            `http://127.0.0.1:8000/api/orders-peralatan/${id}/status-pesanan`,
            {
                status_pesanan: status
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        alert('✅ Status pesanan berhasil diupdate')
        getOrders()

    } catch (err) {
        console.error(err)
        alert('❌ ' + (err.response?.data?.message || 'Gagal update status pesanan'))
    }
}

// ==================== UPDATE STATUS PEMBAYARAN ====================
const updateStatusPembayaran = async (id, status) => {
    try {
        const token = localStorage.getItem('token')

        const res = await axios.put(
            `http://127.0.0.1:8000/api/orders-peralatan/${id}/status-pembayaran`,
            {
                status_pembayaran: status
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        if (res.data.success) {
            alert('✅ Status pembayaran berhasil diupdate')
            getOrders()
        } else {
            alert('❌ ' + (res.data.message || 'Gagal'))
        }

    } catch (err) {
        console.error(err)
        alert('❌ ' + (err.response?.data?.message || 'Gagal update pembayaran'))
    }
}

// ==================== UPDATE STATUS PENGIRIMAN ====================
const updateStatusPengiriman = async (id, status) => {
    try {
        const token = localStorage.getItem('token')

        const res = await axios.put(
            `http://127.0.0.1:8000/api/orders-peralatan/${id}/status-pengiriman`,
            {
                status_pengiriman: status
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        if (res.data.success) {
            alert('✅ Status pengiriman berhasil diupdate')
            getOrders()
        } else {
            alert('❌ ' + (res.data.message || 'Gagal'))
        }

    } catch (err) {
        console.error(err)
        alert('❌ ' + (err.response?.data?.message || 'Gagal update pengiriman'))
    }
}

onMounted(getOrders)
</script>

<template>
    <div class="min-vh-100 bg-dark text-white">

        <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top">
            <div class="container">
                <a href="#" class="navbar-brand d-flex align-items-center">
                    <img src="/img/koiicon.png" width="45" height="45" class="me-2">
                    <h4 class="text-primary m-0 fw-bold">MiraiKoi</h4>
                </a>

                <div class="collapse navbar-collapse">
                    <div class="navbar-nav ms-auto py-0 pe-4">
                        <router-link to="/admin" class="nav-item nav-link">
                            Home
                        </router-link>
                    </div>
                </div>
            </div>
        </nav>

        <div class="container pt-5 mt-5 pb-5">

            <h3 class="text-warning mb-4 fw-bold">
                Pesanan Peralatan Pelanggan
            </h3>

            <div v-if="loading" class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <p class="mt-3 text-secondary">
                    Mengambil data...
                </p>
            </div>

            <div v-else-if="errorMsg" class="alert alert-danger">
                {{ errorMsg }}
            </div>

            <div v-else class="card bg-dark border-secondary shadow-sm">

                <div class="card-body p-4">

                    <div class="table-responsive">

                        <table class="table table-dark table-hover align-middle mb-0">

                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Nama User</th>
                                    <th>Item Dibeli</th>
                                    <th>Total</th>
                                    <th>Status Pesanan</th>
                                    <th>Status Pembayaran</th>
                                    <th>Status Pengiriman</th>
                                    <th>Tanggal</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>

                                <tr v-for="(order, i) in orders" :key="order.id">

                                    <td>{{ i + 1 }}</td>

                                    <td>
                                        {{ order.user?.name || '-' }}
                                    </td>

                                    <td>
                                        <div
                                            v-for="item in order.items"
                                            :key="item.id"
                                            class="small mb-1"
                                        >
                                            • {{ item.peralatan?.nama_peralatan }}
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

                                    <td>
                                        <span
                                            class="badge"
                                            :class="badgePesanan(order.status_pesanan).class"
                                        >
                                            {{ badgePesanan(order.status_pesanan).label }}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            class="badge"
                                            :class="badgePembayaran(order.status_pembayaran).class"
                                        >
                                            {{ badgePembayaran(order.status_pembayaran).label }}
                                        </span>
                                    </td>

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

                                    <td>

                                        <div
                                            v-if="order.status_pesanan === 'pending'"
                                            class="mb-2 d-flex gap-1"
                                        >
                                            <button
                                                class="btn btn-success btn-sm"
                                                @click="updateStatusPesanan(order.id, 'disetujui')"
                                            >
                                                Setujui
                                            </button>

                                            <button
                                                class="btn btn-danger btn-sm"
                                                @click="updateStatusPesanan(order.id, 'ditolak')"
                                            >
                                                Tolak
                                            </button>
                                        </div>

                                        <div
                                            v-if="
                                                order.status_pesanan === 'disetujui' &&
                                                !['lunas', 'ditolak'].includes(order.status_pembayaran)
                                            "
                                            class="d-flex gap-1 mb-2"
                                        >
                                            <button
                                                class="btn btn-primary btn-sm"
                                                @click="updateStatusPembayaran(order.id, 'lunas')"
                                            >
                                                Lunas
                                            </button>

                                            <button
                                                class="btn btn-warning btn-sm"
                                                @click="updateStatusPembayaran(order.id, 'ditolak')"
                                            >
                                                Tolak Bayar
                                            </button>
                                        </div>

                                        <div
                                            v-if="order.status_pembayaran === 'lunas'"
                                            class="d-flex gap-2 align-items-center"
                                        >
                                            <select
                                                class="form-select form-select-sm bg-dark text-white border-secondary"
                                                :value="order.status_pengiriman"
                                                @change="updateStatusPengiriman(order.id, $event.target.value)"
                                                style="min-width: 130px;"
                                            >
                                                <option value="menunggu">Menunggu</option>
                                                <option value="dikirim">Dikirim</option>
                                                <option value="sampai">Sampai</option>
                                            </select>
                                        </div>

                                    </td>

                                </tr>

                                <tr v-if="orders.length === 0">
                                    <td colspan="9" class="text-center text-secondary py-5">
                                        Belum ada pesanan
                                    </td>
                                </tr>

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </div>
    </div>
</template>

<style scoped>
</style>