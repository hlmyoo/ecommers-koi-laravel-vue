<script setup>
import { ref, onMounted, computed } from 'vue'
import Navbar from '../../components/Navbar.vue'
import axios from 'axios'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler
} from 'chart.js'
import { Bar, Doughnut } from 'vue-chartjs'

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler
)

const loading = ref(true)
const koiOrders = ref([])
const peralatanOrders = ref([])
const koiData = ref([])
const peralatanData = ref([])

const totalPendapatanKoi = computed(() =>
    koiOrders.value.reduce((a, b) => a + Number(b.subtotal || 0), 0)
)

const totalPendapatanPeralatan = computed(() =>
    peralatanOrders.value.reduce((a, b) =>
        a + (b.items?.reduce((x, y) => x + Number(y.subtotal || 0), 0) || 0), 0)
)

const totalPendapatan       = computed(() => totalPendapatanKoi.value + totalPendapatanPeralatan.value)
const totalPesanan          = computed(() => koiOrders.value.length + peralatanOrders.value.length)
const totalKoiTerjual       = computed(() => koiOrders.value.reduce((a, b) => a + Number(b.jumlah || 0), 0))
const totalPeralatanTerjual = computed(() =>
    peralatanOrders.value.reduce((a, o) =>
        a + (o.items?.reduce((x, y) => x + Number(y.jumlah || 0), 0) || 0), 0)
)

const formatRupiah = (val) => 'Rp ' + Number(val || 0).toLocaleString('id-ID')

const getDashboard = async () => {
    loading.value = true
    try {
        const token = localStorage.getItem('token')
        const [koiRes, peralatanRes, koiListRes, peralatanListRes] = await Promise.all([
            axios.get('http://127.0.0.1:8000/api/orders',           { headers: { Authorization: `Bearer ${token}` } }),
            axios.get('http://127.0.0.1:8000/api/orders-peralatan', { headers: { Authorization: `Bearer ${token}` } }),
            axios.get('http://127.0.0.1:8000/api/koi'),
            axios.get('http://127.0.0.1:8000/api/peralatan',        { headers: { Authorization: `Bearer ${token}` } }),
        ])
        koiOrders.value        = (koiRes.data.data || []).filter(o => o.status_pembayaran === 'lunas')
        peralatanOrders.value  = (peralatanRes.data.data || []).filter(o => o.status_pembayaran === 'lunas')
        koiData.value          = koiListRes.data.data || koiListRes.data || []
        peralatanData.value    = peralatanListRes.data.data || peralatanListRes.data || []
    } catch (err) {
        console.error(err)
    } finally {
        loading.value = false
    }
}

onMounted(getDashboard)

// ===== CHART CONFIG =====
const chartPenjualan = computed(() => ({
    labels: ['Koi', 'Peralatan'],
    datasets: [{
        label: 'Jumlah Terjual',
        data: [totalKoiTerjual.value, totalPeralatanTerjual.value],
        backgroundColor: ['rgba(99,179,237,0.85)', 'rgba(154,117,234,0.85)'],
        borderColor:     ['#63b3ed', '#9a75ea'],
        borderWidth: 2,
        borderRadius: 10,
        borderSkipped: false,
    }]
}))

const chartPendapatan = computed(() => ({
    labels: ['Pendapatan Koi', 'Pendapatan Peralatan'],
    datasets: [{
        data: [totalPendapatanKoi.value, totalPendapatanPeralatan.value],
        backgroundColor: ['rgba(99,179,237,0.85)', 'rgba(154,117,234,0.85)'],
        borderColor:     ['#63b3ed', '#9a75ea'],
        borderWidth: 2,
        hoverOffset: 12,
    }]
}))

const chartStok = computed(() => ({
    labels: ['Koi', 'Peralatan'],
    datasets: [{
        label: 'Total Stok',
        data: [
            koiData.value.reduce((a, b) => a + Number(b.stok || 0), 0),
            peralatanData.value.reduce((a, b) => a + Number(b.stok || 0), 0),
        ],
        backgroundColor: ['rgba(72,209,150,0.85)', 'rgba(246,173,85,0.85)'],
        borderColor:     ['#48d196', '#f6ad55'],
        borderWidth: 2,
        borderRadius: 10,
        borderSkipped: false,
    }]
}))

const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 } }
        },
        tooltip: {
            backgroundColor: '#1a1a2e',
            titleColor: '#fff',
            bodyColor: 'rgba(255,255,255,0.7)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 10,
        }
    },
    scales: {
        x: {
            ticks: { color: 'rgba(255,255,255,0.45)' },
            grid:  { color: 'rgba(255,255,255,0.05)' },
        },
        y: {
            ticks: { color: 'rgba(255,255,255,0.45)' },
            grid:  { color: 'rgba(255,255,255,0.05)' },
        }
    }
}

const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
        legend: {
            position: 'bottom',
            labels: { color: 'rgba(255,255,255,0.6)', font: { size: 12 }, padding: 20 }
        },
        tooltip: {
            backgroundColor: '#1a1a2e',
            titleColor: '#fff',
            bodyColor: 'rgba(255,255,255,0.7)',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 10,
            callbacks: {
                label: (ctx) => ' ' + formatRupiah(ctx.parsed)
            }
        }
    }
}
</script>

<template>
    <div class="admin-shell">
        <Navbar />

        <div class="dashboard-page">
            <div class="dash-container">

                <!-- HEADER -->
                <div class="dash-header">
                    <div>
                        <p class="dash-eyebrow">ADMIN PANEL</p>
                        <h1 class="dash-title">Dashboard <span>MiraiKoi</span></h1>
                        <p class="dash-sub">Monitoring penjualan koi dan peralatan secara realtime.</p>
                    </div>
                    <button class="btn-refresh" @click="getDashboard" :disabled="loading">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14">
                            <polyline points="23 4 23 10 17 10"/>
                            <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
                        </svg>
                        Refresh
                    </button>
                </div>

                <!-- LOADING -->
                <div v-if="loading" class="loading-state">
                    <div class="loader-ring"></div>
                    <p>Memuat dashboard...</p>
                </div>

                <div v-else>

                    <!-- STAT CARDS -->
                    <div class="stat-grid">

                        <div class="stat-card blue">
                            <div class="stat-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                                    <line x1="3" y1="6" x2="21" y2="6"/>
                                    <path d="M16 10a4 4 0 01-8 0"/>
                                </svg>
                            </div>
                            <div class="stat-info">
                                <span class="stat-label">Total Pesanan</span>
                                <span class="stat-value">{{ totalPesanan }}</span>
                            </div>
                            <div class="stat-glow blue-glow"></div>
                        </div>

                        <div class="stat-card green">
                            <div class="stat-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
                                </svg>
                            </div>
                            <div class="stat-info">
                                <span class="stat-label">Koi Terjual</span>
                                <span class="stat-value">{{ totalKoiTerjual }} <small>ekor</small></span>
                            </div>
                            <div class="stat-glow green-glow"></div>
                        </div>

                        <div class="stat-card purple">
                            <div class="stat-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <rect x="2" y="3" width="20" height="14" rx="2"/>
                                    <path d="M8 21h8M12 17v4"/>
                                </svg>
                            </div>
                            <div class="stat-info">
                                <span class="stat-label">Peralatan Terjual</span>
                                <span class="stat-value">{{ totalPeralatanTerjual }} <small>item</small></span>
                            </div>
                            <div class="stat-glow purple-glow"></div>
                        </div>

                        <div class="stat-card gold">
                            <div class="stat-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <line x1="12" y1="1" x2="12" y2="23"/>
                                    <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                                </svg>
                            </div>
                            <div class="stat-info">
                                <span class="stat-label">Total Pendapatan</span>
                                <span class="stat-value small-val">{{ formatRupiah(totalPendapatan) }}</span>
                            </div>
                            <div class="stat-glow gold-glow"></div>
                        </div>

                    </div>

                    <!-- BREAKDOWN ROW -->
                    <div class="breakdown-row">
                        <div class="breakdown-item">
                            <span class="bd-dot blue-dot"></span>
                            <span class="bd-label">Pendapatan Koi</span>
                            <span class="bd-val">{{ formatRupiah(totalPendapatanKoi) }}</span>
                        </div>
                        <div class="bd-sep"></div>
                        <div class="breakdown-item">
                            <span class="bd-dot purple-dot"></span>
                            <span class="bd-label">Pendapatan Peralatan</span>
                            <span class="bd-val">{{ formatRupiah(totalPendapatanPeralatan) }}</span>
                        </div>
                    </div>

                    <!-- CHARTS ROW 1 -->
                    <div class="chart-row">

                        <div class="chart-card wide">
                            <div class="chart-head">
                                <div>
                                    <p class="chart-eyebrow">Penjualan</p>
                                    <h3 class="chart-title">Grafik Penjualan Produk</h3>
                                </div>
                                <div class="chart-badge blue-badge">Unit Terjual</div>
                            </div>
                            <div class="chart-body">
                                <Bar :data="chartPenjualan" :options="barOptions" />
                            </div>
                        </div>

                        <div class="chart-card">
                            <div class="chart-head">
                                <div>
                                    <p class="chart-eyebrow">Pendapatan</p>
                                    <h3 class="chart-title">Distribusi Pendapatan</h3>
                                </div>
                            </div>
                            <div class="chart-body">
                                <Doughnut :data="chartPendapatan" :options="doughnutOptions" />
                            </div>
                        </div>

                    </div>

                    <!-- CHARTS ROW 2 -->
                    <div class="chart-card full mb-5">
                        <div class="chart-head">
                            <div>
                                <p class="chart-eyebrow">Inventaris</p>
                                <h3 class="chart-title">Total Stok Sistem</h3>
                            </div>
                            <div class="chart-badge green-badge">Stok Tersedia</div>
                        </div>
                        <div class="chart-body">
                            <Bar :data="chartStok" :options="barOptions" />
                        </div>
                    </div>

                    <!-- ==================== ABOUT US SECTION ==================== -->
                    <div id="about" class="container-xxl py-5 border-top border-secondary mt-5">
                        <div class="container p-0">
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
                                    <h5 class="section-title text-primary text-uppercase" style="letter-spacing: 2px;">
                                        About Us
                                    </h5>
                                    <h1 class="mb-4 text-white">
                                        Welcome to
                                        <img src="/img/koiicon.png" width="38" height="38" style="vertical-align:middle; margin:0 6px;">
                                        MiraiKoi
                                    </h1>
                                    <p class="mb-4 text-secondary">
                                        Kami menyediakan koi premium berkualitas tinggi dari Jepang dan breeder lokal terbaik.
                                    </p>
                                    <p class="mb-4 text-secondary">
                                        Dari baby koi hingga ukuran jumbo, kami siap membantu mewujudkan kolam impian Anda.
                                    </p>
                                </div>

                            </div>
                        </div>
                    </div>

                    <!-- ==================== SERVICE START ==================== -->
                    <div class="container-xxl py-5">
                        <div class="container p-0">
                            <div class="row g-4">
                                <div class="col-lg-3 col-sm-6">
                                    <div class="service-item bg-dark border border-secondary text-center p-4 h-100 rounded">
                                        <i class="fa fa-fish text-primary mb-3" style="font-size: 3rem;"></i>
                                        <h5 class="mb-3 text-white">Premium Koi</h5>
                                        <p class="mb-0 text-secondary small">
                                            Kami hanya menyediakan ikan koi berkualitas tinggi dari Jepang dan peternakan terbaik Indonesia dengan pola dan warna yang indah.
                                        </p>
                                    </div>
                                </div>
                                <div class="col-lg-3 col-sm-6">
                                    <div class="service-item bg-dark border border-secondary text-center p-4 h-100 rounded">
                                        <i class="fa fa-shield-alt text-primary mb-3" style="font-size: 3rem;"></i>
                                        <h5 class="mb-3 text-white">Garansi Kesehatan</h5>
                                        <p class="mb-0 text-secondary small">
                                            Each ikan koi yang kami jual melalui proses karantina dan seleksi ketat. Garansi kesehatan 100%.
                                        </p>
                                    </div>
                                </div>
                                <div class="col-lg-3 col-sm-6">
                                    <div class="service-item bg-dark border border-secondary text-center p-4 h-100 rounded">
                                        <i class="fa fa-truck text-primary mb-3" style="font-size: 3rem;"></i>
                                        <h5 class="mb-3 text-white">Pengiriman</h5>
                                        <p class="mb-0 text-secondary small">
                                            Pengiriman cepat dan aman ke seluruh Indonesia dengan sistem packing khusus ikan hidup.
                                        </p>
                                    </div>
                                </div>
                                <div class="col-lg-3 col-sm-6">
                                    <div class="service-item bg-dark border border-secondary text-center p-4 h-100 rounded">
                                        <i class="fa fa-lightbulb text-primary mb-3" style="font-size: 3rem;"></i>
                                        <h5 class="mb-3 text-white">Fun Fact Koi</h5>
                                        <p class="mb-0 text-secondary small">
                                            Dapatkan informasi mendalam seputar setiap ikan koi yang kami jual. Kami siap berbagi pengetahuan tentang asal-usul, karakter, pola warna, serta tips perawatan agar ikan koi Anda tumbuh sehat.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- Service End -->

                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

* { box-sizing: border-box; }

.admin-shell {
    background: #080b14;
    min-height: 100vh;
    font-family: 'Inter', sans-serif;
    color: #e2e8f0;
}

.dashboard-page { padding: 40px; }
.dash-container  { max-width: 1300px; margin: 0 auto; }

/* ===== HEADER ===== */
.dash-header {
    display: flex; justify-content: space-between; align-items: flex-start;
    margin-bottom: 40px; gap: 16px; flex-wrap: wrap;
}

.dash-eyebrow {
    font-size: 10px; font-weight: 600; letter-spacing: 4px;
    color: #63b3ed; text-transform: uppercase; margin: 0 0 8px;
}

.dash-title {
    font-size: 36px; font-weight: 700; color: #fff;
    margin: 0 0 8px; line-height: 1.1;
}
.dash-title span { color: #63b3ed; }

.dash-sub { font-size: 13px; font-weight: 300; color: rgba(255,255,255,0.35); margin: 0; }

.btn-refresh {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px; color: rgba(255,255,255,0.5);
    font-family: 'Inter',sans-serif; font-size: 12px; font-weight: 500;
    padding: 10px 16px; cursor: pointer; transition: all 0.2s;
}
.btn-refresh:hover:not(:disabled) { background: rgba(255,255,255,0.08); color: #fff; }
.btn-refresh:disabled { opacity: 0.4; cursor: not-allowed; }

/* ===== LOADING ===== */
.loading-state {
    display: flex; flex-direction: column; align-items: center;
    padding: 100px 0; gap: 16px; color: rgba(255,255,255,0.2); font-size: 13px;
}
.loader-ring {
    width: 40px; height: 40px;
    border: 2px solid rgba(99,179,237,0.1); border-top-color: #63b3ed;
    border-radius: 50%; animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ===== STAT CARDS ===== */
.stat-grid {
    display: grid; grid-template-columns: repeat(4, 1fr);
    gap: 18px; margin-bottom: 16px;
}

.stat-card {
    border-radius: 16px; padding: 24px;
    display: flex; align-items: center; gap: 18px;
    position: relative; overflow: hidden;
    border: 1px solid rgba(255,255,255,0.06);
    transition: transform 0.25s, border-color 0.25s;
    background: #0f1322;
}
.stat-card:hover { transform: translateY(-3px); }

.stat-card.blue   { border-color: rgba(99,179,237,0.2); }
.stat-card.green  { border-color: rgba(72,209,150,0.2); }
.stat-card.purple { border-color: rgba(154,117,234,0.2); }
.stat-card.gold   { border-color: rgba(246,173,85,0.2); }

.stat-icon {
    width: 48px; height: 48px; border-radius: 12px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
}
.stat-icon svg { width: 22px; height: 22px; }

.blue   .stat-icon { background: rgba(99,179,237,0.12); color: #63b3ed; }
.green  .stat-icon { background: rgba(72,209,150,0.12); color: #48d196; }
.purple .stat-icon { background: rgba(154,117,234,0.12); color: #9a75ea; }
.gold   .stat-icon { background: rgba(246,173,85,0.12); color: #f6ad55; }

.stat-info { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
.stat-label { font-size: 10px; font-weight: 500; letter-spacing: 1px; text-transform: uppercase; color: rgba(255,255,255,0.3); }
.stat-value { font-size: 28px; font-weight: 700; color: #fff; line-height: 1; }
.stat-value small { font-size: 13px; font-weight: 400; color: rgba(255,255,255,0.4); }
.stat-value.small-val { font-size: 18px; }
.small-val { font-size: 18px !important; }

.stat-glow {
    position: absolute; right: -20px; bottom: -20px;
    width: 80px; height: 80px; border-radius: 50%; opacity: 0.08; filter: blur(20px);
}
.blue-glow   { background: #63b3ed; }
.green-glow  { background: #48d196; }
.purple-glow { background: #9a75ea; }
.gold-glow   { background: #f6ad55; }

/* ===== BREAKDOWN ROW ===== */
.breakdown-row {
    display: flex; align-items: center; gap: 0;
    background: #0f1322; border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px; padding: 16px 24px;
    margin-bottom: 24px;
}

.breakdown-item { display: flex; align-items: center; gap: 10px; flex: 1; }
.bd-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.blue-dot   { background: #63b3ed; }
.purple-dot { background: #9a75ea; }
.bd-label { font-size: 12px; color: rgba(255,255,255,0.4); flex: 1; }
.bd-val   { font-size: 14px; font-weight: 600; color: #fff; }
.bd-sep   { width: 1px; height: 32px; background: rgba(255,255,255,0.07); margin: 0 24px; }

/* ===== CHARTS ===== */
.chart-row {
    display: grid; grid-template-columns: 1.5fr 1fr;
    gap: 18px; margin-bottom: 18px;
}

.chart-card {
    background: #0f1322; border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px; padding: 28px;
}

.chart-head {
    display: flex; justify-content: space-between; align-items: flex-start;
    margin-bottom: 24px;
}

.chart-eyebrow {
    font-size: 9px; font-weight: 600; letter-spacing: 3px;
    text-transform: uppercase; color: rgba(255,255,255,0.25); margin: 0 0 6px;
}

.chart-title {
    font-size: 16px; font-weight: 600; color: #f0f0f0;
    margin: 0; letter-spacing: 0.3px;
}

.chart-badge {
    font-size: 10px; font-weight: 600; letter-spacing: 1px;
    text-transform: uppercase; padding: 5px 12px; border-radius: 20px;
    flex-shrink: 0;
}
.blue-badge  { background: rgba(99,179,237,0.1);  color: #63b3ed; border: 1px solid rgba(99,179,237,0.2); }
.green-badge { background: rgba(72,209,150,0.1);  color: #48d196; border: 1px solid rgba(72,209,150,0.2); }

.chart-body { height: 300px; }

/* ===== RESPONSIVE ===== */
@media (max-width: 1100px) {
    .stat-grid  { grid-template-columns: repeat(2, 1fr); }
    .chart-row  { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
    .dashboard-page { padding: 20px; }
    .stat-grid  { grid-template-columns: 1fr 1fr; gap: 12px; }
    .dash-title { font-size: 28px; }
    .stat-value { font-size: 22px; }
    .breakdown-row { flex-direction: column; gap: 12px; }
    .bd-sep { width: 100%; height: 1px; margin: 0; }
}
</style>