<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const laporanKoi = ref([])
const laporanPeralatan = ref([])
const loading = ref(true)
const filterPeriode = ref('hari_ini')

const formatTanggal = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}

const formatRupiah = (val) => {
    return 'Rp ' + Number(val || 0).toLocaleString('id-ID')
}

// ==================== FILTER DATA ====================
const filterData = (data) => {
    const now = new Date()

    return data.filter(order => {

        // ✅ HANYA PESANAN LUNAS
        if (order.status_pembayaran !== 'lunas') {
            return false
        }

        const tgl = new Date(order.created_at)

        // HARI INI
        if (filterPeriode.value === 'hari_ini') {
            return tgl.toDateString() === now.toDateString()
        }

        // BULAN INI
        else if (filterPeriode.value === 'bulan_ini') {
            return (
                tgl.getMonth() === now.getMonth() &&
                tgl.getFullYear() === now.getFullYear()
            )
        }

        // SEMUA
        return true
    })
}

const filteredKoi = () => filterData(laporanKoi.value)
const filteredPeralatan = () => filterData(laporanPeralatan.value)

// ==================== TOTAL ====================
const totalKoi = () => {
    return filteredKoi().reduce((a, b) => a + (b.subtotal || 0), 0)
}

const totalPeralatan = () => {
    return filteredPeralatan().reduce((a, b) => {
        return a + (b.items?.reduce((x, y) => x + y.subtotal, 0) || 0)
    }, 0)
}

const grandTotal = () => {
    return totalKoi() + totalPeralatan()
}

// ==================== FETCH DATA ====================
const getData = async () => {
    loading.value = true

    const token = localStorage.getItem('token')

    try {

        const [resKoi, resPeralatan] = await Promise.all([

            axios.get('http://127.0.0.1:8000/api/orders', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }),

            axios.get('http://127.0.0.1:8000/api/orders-peralatan', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

        ])

        laporanKoi.value = resKoi.data.data || []
        laporanPeralatan.value = resPeralatan.data.data || []

    } catch (err) {

        console.error(err)

    } finally {

        loading.value = false
    }
}

// ==================== PRINT ====================
const cetak = () => {
    const judulAsli = document.title

    document.title = 'Laporan Penjualan MiraiKoi'

    window.print()

    document.title = judulAsli
}

onMounted(getData)
</script>

<template>
    <div class="min-vh-100 bg-dark text-white">

        <!-- NAVBAR -->
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top no-print">
            <div class="container">

                <a href="#" class="navbar-brand d-flex align-items-center">
                    <img src="/img/koiicon.png"
                         width="45"
                         height="45"
                         class="me-2">

                    <h4 class="text-primary m-0 fw-bold">
                        MiraiKoi
                    </h4>
                </a>

                <div class="collapse navbar-collapse">
                    <div class="navbar-nav ms-auto py-0 pe-4">
                        <router-link to="/admin"
                                     class="nav-item nav-link">
                            Home
                        </router-link>
                    </div>
                </div>

            </div>
        </nav>

        <!-- HEADER -->
        <div class="container pt-5 mt-5 pb-4 no-print">

            <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

                <h3 class="text-warning fw-bold mb-0">
                    Laporan Penjualan
                </h3>

                <div class="d-flex gap-2 align-items-center flex-wrap">

                    <select v-model="filterPeriode"
                            class="form-select bg-dark text-white border-secondary"
                            style="width: auto;">

                        <option value="hari_ini">Hari Ini</option>
                        <option value="bulan_ini">Bulan Ini</option>
                        <option value="semua">Semua</option>

                    </select>

                    <button class="btn btn-success px-4 fw-bold"
                            @click="cetak">

                        🖨️ Cetak / Save PDF

                    </button>

                </div>

            </div>

            <!-- CARD SUMMARY -->
            <div class="row g-3 mb-2">

                <div class="col-md-4">
                    <div class="card bg-dark border-primary text-center p-3">

                        <p class="text-secondary mb-1">
                            Total Pesanan Koi
                        </p>

                        <h4 class="text-primary fw-bold">
                            {{ filteredKoi().length }} Pesanan
                        </h4>

                        <p class="text-warning mb-0">
                            {{ formatRupiah(totalKoi()) }}
                        </p>

                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card bg-dark border-warning text-center p-3">

                        <p class="text-secondary mb-1">
                            Total Pesanan Peralatan
                        </p>

                        <h4 class="text-warning fw-bold">
                            {{ filteredPeralatan().length }} Pesanan
                        </h4>

                        <p class="text-warning mb-0">
                            {{ formatRupiah(totalPeralatan()) }}
                        </p>

                    </div>
                </div>

                <div class="col-md-4">
                    <div class="card bg-dark border-success text-center p-3">

                        <p class="text-secondary mb-1">
                            Grand Total
                        </p>

                        <h4 class="text-success fw-bold">
                            {{ filteredKoi().length + filteredPeralatan().length }}
                            Pesanan
                        </h4>

                        <p class="text-warning mb-0">
                            {{ formatRupiah(grandTotal()) }}
                        </p>

                    </div>
                </div>

            </div>

        </div>

        <!-- PRINT AREA -->
        <div class="container print-area">

            <!-- PRINT HEADER -->
            <div class="print-header text-center mb-4">

                <h2 class="fw-bold">
                    LAPORAN PENJUALAN MIRAIKOI
                </h2>

                <p class="mb-0">

                    Periode:

                    <strong>
                        {{
                            filterPeriode === 'hari_ini'
                            ? 'Hari Ini'
                            : filterPeriode === 'bulan_ini'
                            ? 'Bulan Ini'
                            : 'Semua'
                        }}
                    </strong>

                    — Dicetak:
                    {{ formatTanggal(new Date().toISOString()) }}

                </p>

                <hr>

            </div>

            <!-- LOADING -->
            <div v-if="loading"
                 class="text-center py-5 no-print">

                <div class="spinner-border text-primary"></div>

                <p class="mt-3">
                    Mengambil data...
                </p>

            </div>

            <!-- CONTENT -->
            <div v-else>

                <!-- SUMMARY -->
                <div class="print-summary mb-4">

                    <table class="w-100 mb-2">

                        <tbody>

                            <tr>
                                <td><strong>Total Pesanan Koi</strong></td>
                                <td>: {{ filteredKoi().length }} pesanan</td>
                                <td><strong>{{ formatRupiah(totalKoi()) }}</strong></td>
                            </tr>

                            <tr>
                                <td><strong>Total Pesanan Peralatan</strong></td>
                                <td>: {{ filteredPeralatan().length }} pesanan</td>
                                <td><strong>{{ formatRupiah(totalPeralatan()) }}</strong></td>
                            </tr>

                            <tr>
                                <td><strong>Grand Total</strong></td>
                                <td>: {{ filteredKoi().length + filteredPeralatan().length }} pesanan</td>
                                <td><strong>{{ formatRupiah(grandTotal()) }}</strong></td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <!-- LAPORAN KOI -->
                <h5 class="fw-bold mb-2">
                    A. Pesanan Koi
                </h5>

                <table class="table table-bordered table-sm print-table mb-4">

                    <thead class="table-dark">

                        <tr>
                            <th>#</th>
                            <th>Nama Pelanggan</th>
                            <th>Nama Koi</th>
                            <th>Jumlah</th>
                            <th>Total</th>
                            <th>Status Pesanan</th>
                            <th>Status Bayar</th>
                            <th>Tanggal</th>
                        </tr>

                    </thead>

                    <tbody>

                        <tr v-for="(order, i) in filteredKoi()"
                            :key="order.id">

                            <td>{{ i + 1 }}</td>

                            <td>{{ order.user?.name || '-' }}</td>

                            <td>{{ order.koi?.nama_koi || '-' }}</td>

                            <td>{{ order.jumlah }} ekor</td>

                            <td>{{ formatRupiah(order.subtotal) }}</td>

                            <td>{{ order.status_pesanan }}</td>

                            <td>{{ order.status_pembayaran }}</td>

                            <td>{{ formatTanggal(order.created_at) }}</td>

                        </tr>

                        <tr v-if="filteredKoi().length === 0">

                            <td colspan="8"
                                class="text-center">

                                Tidak ada data

                            </td>

                        </tr>

                        <tr class="fw-bold">

                            <td colspan="4"
                                class="text-end">

                                Total:

                            </td>

                            <td colspan="4">
                                {{ formatRupiah(totalKoi()) }}
                            </td>

                        </tr>

                    </tbody>

                </table>

                <!-- LAPORAN PERALATAN -->
                <h5 class="fw-bold mb-2">
                    B. Pesanan Peralatan
                </h5>

                <table class="table table-bordered table-sm print-table mb-4">

                    <thead class="table-dark">

                        <tr>
                            <th>#</th>
                            <th>Nama Pelanggan</th>
                            <th>Item Dibeli</th>
                            <th>Total</th>
                            <th>Status Pesanan</th>
                            <th>Status Bayar</th>
                            <th>Tanggal</th>
                        </tr>

                    </thead>

                    <tbody>

                        <tr v-for="(order, i) in filteredPeralatan()"
                            :key="order.id">

                            <td>{{ i + 1 }}</td>

                            <td>{{ order.user?.name || '-' }}</td>

                            <td>

                                <div v-for="item in order.items"
                                     :key="item.id"
                                     class="small">

                                    {{ item.peralatan?.nama_peralatan }}
                                    x{{ item.jumlah }}

                                </div>

                            </td>

                            <td>

                                {{
                                    formatRupiah(
                                        order.items?.reduce(
                                            (a, b) => a + b.subtotal,
                                            0
                                        ) || 0
                                    )
                                }}

                            </td>

                            <td>{{ order.status_pesanan }}</td>

                            <td>{{ order.status_pembayaran }}</td>

                            <td>{{ formatTanggal(order.created_at) }}</td>

                        </tr>

                        <tr v-if="filteredPeralatan().length === 0">

                            <td colspan="7"
                                class="text-center">

                                Tidak ada data

                            </td>

                        </tr>

                        <tr class="fw-bold">

                            <td colspan="3"
                                class="text-end">

                                Total:

                            </td>

                            <td colspan="4">
                                {{ formatRupiah(totalPeralatan()) }}
                            </td>

                        </tr>

                    </tbody>

                </table>

                <!-- TTD -->
                <div class="print-ttd mt-5">

                    <div class="row">

                        <div class="col-6 text-center">

                            <p>Mengetahui,</p>

                            <br><br><br>

                            <p>( ________________________ )</p>

                            <p>Admin MiraiKoi</p>

                        </div>

                        <div class="col-6 text-end">

                            <p>
                                Dicetak pada:
                                {{ formatTanggal(new Date().toISOString()) }}
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    </div>
</template>

<style scoped>
.print-area {
    padding-top: 40px;
    padding-bottom: 40px;
}

.print-header,
.print-summary,
.print-ttd {
    display: none;
}

@media print {

    .no-print {
        display: none !important;
    }

    .print-header,
    .print-summary,
    .print-ttd {
        display: block !important;
    }

    body,
    .min-vh-100 {
        background: white !important;
        color: black !important;
    }

    .print-area {
        padding-top: 0 !important;
    }

    .print-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
    }

    .print-table th,
    .print-table td {
        border: 1px solid #333 !important;
        padding: 4px 8px !important;
        color: black !important;
        background: white !important;
    }

    .print-table thead th {
        background: #333 !important;
        color: white !important;
    }

    table {
        page-break-inside: auto;
    }

    tr {
        page-break-inside: avoid;
        page-break-after: auto;
    }

    thead {
        display: table-header-group;
    }

    @page {
        margin: 1.5cm;
    }
}
</style>