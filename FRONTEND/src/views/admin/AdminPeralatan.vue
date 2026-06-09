<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const mode = ref('list')
const peralatanList = ref([])
const loading = ref(true)
const errorMsg = ref('')
const isEdit = ref(false)
const selectedId = ref(null)
const isSubmitting = ref(false)

const form = ref({
    nama_peralatan: '',
    kategori: '',
    harga: '',
    stok: '',
    deskripsi: '',
    gambar: null
})

const handleFile = (e) => {
    const file = e.target.files[0]
    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            alert('❌ Ukuran gambar maksimal 2MB!')
            e.target.value = ''
            return
        }
        form.value.gambar = file
    }
}

const editPeralatan = (item) => {
    mode.value = 'form'
    isEdit.value = true
    selectedId.value = item.id
    form.value = {
        nama_peralatan: item.nama_peralatan,
        kategori: item.kategori,
        harga: item.harga,
        stok: item.stok,
        deskripsi: item.deskripsi,
        gambar: null
    }
}

const getPeralatan = async () => {
    loading.value = true
    errorMsg.value = ''

    try {
        const token = localStorage.getItem('token')

        const res = await axios.get('http://127.0.0.1:8000/api/peralatan', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        peralatanList.value = res.data.data || []
    } catch (err) {
        console.error(err)

        if (err.response?.status === 401) {
            errorMsg.value = 'Unauthorized, silakan login ulang'
        } else {
            errorMsg.value = 'Gagal mengambil data peralatan'
        }
    } finally {
        loading.value = false
    }
}

const tambahPeralatan = async () => {
    // Validasi peringatan data tidak valid saat ditekan tombol simpan
    if (Number(form.value.harga) < 0 || Number(form.value.stok) < 0) {
        alert('⚠️ Data tidak valid! Stok dan harga tidak boleh di bawah 0.')
        return
    }

    isSubmitting.value = true
    const formData = new FormData()
    formData.append('nama_peralatan', form.value.nama_peralatan)
    formData.append('kategori', form.value.kategori)
    formData.append('harga', form.value.harga || 0)
    formData.append('stok', form.value.stok || 0)
    formData.append('deskripsi', form.value.deskripsi || '')
    if (form.value.gambar) formData.append('gambar', form.value.gambar)

    try {
        await axios.post('http://127.0.0.1:8000/api/peralatan', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        })
        alert('✅ Peralatan berhasil ditambahkan!')
        resetForm()
        mode.value = 'list'
        await getPeralatan()
    } catch (err) {
        console.error(err)
        if (err.response?.status === 422) {
            const errors = err.response.data.errors
            let msg = 'Validasi gagal:\n'
            Object.keys(errors).forEach(k => msg += `• ${k}: ${errors[k][0]}\n`)
            alert(msg)
        } else {
            alert('❌ Gagal menyimpan: ' + (err.response?.data?.message || err.message))
        }
    } finally {
        isSubmitting.value = false
    }
}

const updatePeralatan = async () => {
    // Validasi peringatan data tidak valid saat ditekan tombol update
    if (Number(form.value.harga) < 0 || Number(form.value.stok) < 0) {
        alert('⚠️ Data tidak valid! Stok dan harga tidak boleh di bawah 0.')
        return
    }

    isSubmitting.value = true
    const formData = new FormData()
    formData.append('nama_peralatan', form.value.nama_peralatan)
    formData.append('kategori', form.value.kategori)
    formData.append('harga', form.value.harga || 0)
    formData.append('stok', form.value.stok || 0)
    formData.append('deskripsi', form.value.deskripsi || '')
    if (form.value.gambar) formData.append('gambar', form.value.gambar)

    try {
        await axios.post(`http://127.0.0.1:8000/api/peralatan/${selectedId.value}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        })
        alert('✅ Peralatan berhasil diupdate!')
        resetForm()
        mode.value = 'list'
        await getPeralatan()
    } catch (err) {
        console.error(err)
        alert('❌ Gagal mengupdate data')
    } finally {
        isSubmitting.value = false
    }
}

const hapusPeralatan = async (id) => {
    if (!confirm('Yakin ingin menghapus data ini?')) return
    try {
        await axios.delete(`http://127.0.0.1:8000/api/peralatan/${id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
        alert('✅ Peralatan berhasil dihapus')
        await getPeralatan()
    } catch (err) {
        console.error(err)
        alert('❌ ' + (err.response?.data?.message || err.message))
    }
}

const resetForm = () => {
    form.value = {
        nama_peralatan: '',
        kategori: '',
        harga: '',
        stok: '',
        deskripsi: '',
        gambar: null
    }
    isEdit.value = false
    selectedId.value = null
}

onMounted(getPeralatan)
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
                        <router-link to="/admin" class="nav-item nav-link">Home</router-link>
                    </div>
                </div>
            </div>
        </nav>

        <div class="container pt-5 mt-5 pb-5">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="text-primary mb-0">
                    {{ isEdit ? 'Edit Peralatan' : (mode === 'list' ? 'Manajemen Peralatan' : 'Tambah Peralatan Baru') }}
                </h2>
                <button v-if="mode === 'form'" @click="mode = 'list'; resetForm()" class="btn btn-secondary">
                    ← Kembali
                </button>
                <button v-else @click="mode = 'form'" class="btn btn-success btn-lg">
                    <i class="fa fa-plus me-2"></i> Tambah Peralatan
                </button>
            </div>

            <div v-if="mode === 'list'" class="card bg-dark border-secondary shadow-sm">
                <div class="card-body p-4">
                    <div v-if="loading" class="text-center py-5">
                        <div class="spinner-border text-primary"></div>
                        <p class="mt-3">Mengambil data...</p>
                    </div>
                    <div v-else-if="errorMsg" class="alert alert-danger">{{ errorMsg }}</div>
                    <table v-else class="table table-dark table-hover align-middle">
                        <thead>
                            <tr>
                                <th>Gambar</th>
                                <th>Nama</th>
                                <th>Kategori</th>
                                <th>Harga</th>
                                <th>Stok</th>
                                <th>Deskripsi</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in peralatanList" :key="item.id">
                                <td>
                                    <img v-if="item.gambar" :src="item.gambar" alt="Peralatan"
                                         style="width:80px; height:80px; object-fit:cover; border-radius:8px; border:2px solid #555;"
                                         @error="e => e.target.style.display='none'" />
                                    <span v-else class="text-muted">No Image</span>
                                </td>
                                <td>{{ item.nama_peralatan }}</td>
                                <td>{{ item.kategori }}</td>
                                <td>Rp {{ Number(item.harga || 0).toLocaleString('id-ID') }}</td>
                                <td>{{ item.stok }}</td>
                                <td class="text-truncate" style="max-width:200px;">{{ item.deskripsi }}</td>
                                <td>
                                    <button class="btn btn-warning btn-sm me-2" @click="editPeralatan(item)">Edit</button>
                                    <button class="btn btn-danger btn-sm" @click="hapusPeralatan(item.id)">Hapus</button>
                                </td>
                            </tr>
                            <tr v-if="peralatanList.length === 0">
                                <td colspan="7" class="text-center py-5 text-muted">Belum ada data peralatan</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div v-else class="row justify-content-center">
                <div class="col-lg-7">
                    <div class="card bg-dark border-secondary">
                        <div class="card-header bg-dark border-secondary">
                            <h4 class="text-primary mb-0">{{ isEdit ? 'Edit Peralatan' : 'Tambah Peralatan Baru' }}</h4>
                        </div>
                        <div class="card-body">
                            <form @submit.prevent="isEdit ? updatePeralatan() : tambahPeralatan()">
                                <div class="row g-3">
                                    <div class="col-md-6">
                                        <label class="form-label">Nama Peralatan</label>
                                        <input v-model="form.nama_peralatan" class="form-control bg-dark text-white border-secondary" required>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Kategori</label>
                                        <select v-model="form.kategori" class="form-select bg-dark text-white border-secondary" required>
                                            <option value="">Pilih Kategori</option>
                                            <option value="filter">Filter</option>
                                            <option value="pompa">Pompa</option>
                                            <option value="pakan">Pakan</option>
                                            <option value="obat">Obat</option>
                                            <option value="aksesoris">Aksesoris</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Harga</label>
                                        <input v-model="form.harga" type="number" class="form-control bg-dark text-white border-secondary">
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Stok</label>
                                        <input v-model="form.stok" type="number" class="form-control bg-dark text-white border-secondary" required>
                                    </div>
                                </div>
                                <div class="mb-3 mt-3">
                                    <label class="form-label">Deskripsi</label>
                                    <textarea v-model="form.deskripsi" rows="3" class="form-control bg-dark text-white border-secondary"></textarea>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label">Gambar Peralatan</label>
                                    <input type="file" @change="handleFile" accept="image/*"
                                           class="form-control bg-dark text-white border-secondary" />
                                </div>
                                <button type="submit" class="btn btn-success btn-lg w-100" :disabled="isSubmitting">
                                    {{ isSubmitting ? 'Menyimpan...' : (isEdit ? 'Update Peralatan' : 'Simpan Peralatan') }}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>