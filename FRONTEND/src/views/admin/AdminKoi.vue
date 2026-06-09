<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const mode = ref('list')           // 'list' atau 'form'
const kois = ref([])
const loading = ref(true)
const errorMsg = ref('')
const isEdit = ref(false)
const selectedId = ref(null)
const isSubmitting = ref(false)

// Form Data
const form = ref({
  nama_koi: '',
  jenis: '',
  ukuran: '',
  harga: '',
  stok: '',
  deskripsi: '',
  gambar: null
})

// Helper untuk menyisipkan Token Autentikasi ke Header Axios
const getAuthConfig = (contentType = 'application/json') => {
  const token = localStorage.getItem('token') // Mengambil token yang disimpan saat login
  return {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': contentType
    }
  }
}

// ==================== HANDLE FILE ====================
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

// ==================== EDIT KOI ====================
const editKoi = (koi) => {
  mode.value = 'form'
  isEdit.value = true
  selectedId.value = koi.id

  form.value = {
    nama_koi: koi.nama_koi,
    jenis: koi.jenis,
    ukuran: koi.ukuran,
    harga: koi.harga,
    stok: koi.stok,
    deskripsi: koi.deskripsi,
    gambar: null
  }
}

// ==================== AMBIL DATA KOI ====================
const getKoi = async () => {
  loading.value = true
  errorMsg.value = ''

  try {
    const res = await axios.get('http://127.0.0.1:8000/api/koi', getAuthConfig())
    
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
    if (err.response?.status === 401) {
      errorMsg.value = 'Sesi Anda telah berakhir. Silakan login kembali.'
    } else {
      errorMsg.value = 'Gagal mengambil data dari server'
    }
  } finally {
    loading.value = false
  }
}

// ==================== TAMBAH DATA KOI ====================
const tambahKoi = async () => {
  if (Number(form.value.harga) < 0 || Number(form.value.stok) < 0) {
    alert('⚠️ Data tidak valid! Stok dan harga tidak boleh di bawah 0.')
    return
  }

  isSubmitting.value = true

  const formData = new FormData()
  formData.append('nama_koi', form.value.nama_koi)
  formData.append('jenis', form.value.jenis)
  formData.append('ukuran', form.value.ukuran || 0)
  formData.append('harga', form.value.harga || 0)
  formData.append('stok', form.value.stok || 0)
  formData.append('deskripsi', form.value.deskripsi || '')

  if (form.value.gambar) {
    formData.append('gambar', form.value.gambar)
  }

  try {
    await axios.post('http://127.0.0.1:8000/api/koi', formData, getAuthConfig('multipart/form-data'))

    alert('✅ Data Koi berhasil ditambahkan!')
    resetForm()
    mode.value = 'list'
    await getKoi()
  } catch (err) {
    console.error(err)
    if (err.response?.status === 422) {
      const errors = err.response.data.errors
      let msg = 'Validasi gagal:\n'
      Object.keys(errors).forEach(key => {
        msg += `• ${key}: ${errors[key][0]}\n`
      })
      alert(msg)
    } else {
      alert('❌ Gagal menyimpan: ' + (err.response?.data?.message || err.message))
    }
  } finally {
    isSubmitting.value = false
  }
}

// ==================== UPDATE DATA KOI ====================
const updateKoi = async () => {
  if (Number(form.value.harga) < 0 || Number(form.value.stok) < 0) {
    alert('⚠️ Data tidak valid! Stok dan harga tidak boleh di bawah 0.')
    return
  }

  isSubmitting.value = true

  const formData = new FormData()
  formData.append('nama_koi', form.value.nama_koi)
  formData.append('jenis', form.value.jenis)
  formData.append('ukuran', form.value.ukuran || 0)
  formData.append('harga', form.value.harga || 0)
  formData.append('stok', form.value.stok || 0)
  formData.append('deskripsi', form.value.deskripsi || '')

  if (form.value.gambar) {
    formData.append('gambar', form.value.gambar)
  }

  try {
    // Menggunakan POST murni ke rute /api/koi/{id} tanpa spoofing method PUT
    await axios.post(`http://127.0.0.1:8000/api/koi/${selectedId.value}`, formData, getAuthConfig('multipart/form-data'))

    alert('✅ Data Koi berhasil diupdate!')
    resetForm()
    mode.value = 'list'
    await getKoi()
  } catch (err) {
    console.error(err)
    alert('❌ Gagal mengupdate data: ' + (err.response?.data?.message || err.message))
  } finally {
    isSubmitting.value = false
  }
}

// ==================== RESET FORM ====================
const resetForm = () => {
  form.value = {
    nama_koi: '',
    jenis: '',
    ukuran: '',
    harga: '',
    stok: '',
    deskripsi: '',
    gambar: null
  }
  isEdit.value = false
  selectedId.value = null
}

// ==================== HAPUS KOI ====================
const hapusKoi = async (id) => {
  if (!confirm('Yakin ingin menghapus data ini?')) return

  try {
    await axios.post(`http://127.0.0.1:8000/api/koi/${id}`, {
      _method: 'DELETE'
    }, getAuthConfig())

    alert('✅ Data berhasil dihapus')
    await getKoi()
  } catch (err) {
    console.error(err)
    alert('❌ ' + (err.response?.data?.message || err.message))
  }
}

onMounted(getKoi)
</script>

<template>
  <div class="min-vh-100 bg-dark text-white">
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top">
      <div class="container">
        <a href="#" class="navbar-brand d-flex align-items-center">
          <img src="/img/koiicon.png" alt="Koi Icon" width="45" height="45" class="me-2">
          <h4 class="text-primary m-0 fw-bold">MiraiKoi</h4>
        </a>
        <div class="collapse navbar-collapse" id="navbarCollapse">
          <div class="navbar-nav ms-auto py-0 pe-4">
            <router-link to="/admin" class="nav-item nav-link">Home</router-link>
          </div>
        </div>
      </div>
    </nav>

    <div class="container pt-5 mt-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="text-primary mb-0">
          {{ isEdit ? 'Edit Data Koi' : (mode === 'list' ? 'Manajemen Data Koi' : 'Tambah Data Koi Baru') }}
        </h2>

        <button v-if="mode === 'form'" @click="mode = 'list'; resetForm()" class="btn btn-secondary">
          ← Kembali ke Daftar
        </button>
        <button v-else @click="mode = 'form'" class="btn btn-success btn-lg">
          <i class="fa fa-plus me-2"></i> Tambah Koi
        </button>
      </div>

      <div v-if="mode === 'list'" class="card bg-dark border-secondary shadow-sm">
        <div class="card-body p-4">
          <div v-if="loading" class="text-center py-5">
            <div class="spinner-border text-primary"></div>
            <p class="mt-3">Mengambil data...</p>
          </div>

          <div v-if="errorMsg" class="alert alert-danger">{{ errorMsg }}</div>

          <table v-if="!loading && !errorMsg" class="table table-dark table-hover align-middle">
            <thead>
              <tr>
                <th>Gambar</th>
                <th>Nama Koi</th>
                <th>Jenis</th>
                <th>Ukuran</th>
                <th>Harga</th>
                <th>Stok</th>
                <th>Deskripsi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="koi in kois" :key="koi.id">
                <td>
                  <img v-if="koi.gambar" :src="koi.gambar" alt="Koi"
                       style="width:80px; height:80px; object-fit:cover; border-radius:8px; border:2px solid #555;"
                       @error="e => e.target.style.display = 'none'" />
                  <span v-else class="text-muted">No Image</span>
                </td>
                <td>{{ koi.nama_koi }}</td>
                <td>{{ koi.jenis }}</td>
                <td>{{ koi.ukuran }} cm</td>
                <td>Rp {{ Number(koi.harga || 0).toLocaleString() }}</td>
                <td>{{ koi.stok }}</td>
                <td class="text-truncate" style="max-width:200px;">{{ koi.deskripsi }}</td>
                <td>
                  <button class="btn btn-warning btn-sm me-2" @click="editKoi(koi)">Edit</button>
                  <button class="btn btn-danger btn-sm" @click="hapusKoi(koi.id)">Hapus</button>
                </td>
              </tr>
              <tr v-if="kois.length === 0">
                <td colspan="8" class="text-center py-5 text-muted">Belum ada data Koi</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else class="row justify-content-center">
        <div class="col-lg-7">
          <div class="card bg-dark border-secondary">
            <div class="card-header bg-dark border-secondary">
              <h4 class="text-primary mb-0">
                {{ isEdit ? 'Edit Data Koi' : 'Tambah Data Koi Baru' }}
              </h4>
            </div>
            <div class="card-body">
              <form @submit.prevent="isEdit ? updateKoi() : tambahKoi()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label">Nama Koi</label>
                    <input v-model="form.nama_koi" class="form-control bg-dark text-white border-secondary" required>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Jenis</label>
                    <input v-model="form.jenis" class="form-control bg-dark text-white border-secondary" required>
                  </div>
                  <div class="col-md-4">
                    <label class="form-label">Ukuran (cm)</label>
                    <input v-model="form.ukuran" type="number" class="form-control bg-dark text-white border-secondary">
                  </div>
                  <div class="col-md-4">
                    <label class="form-label">Harga</label>
                    <input v-model="form.harga" type="number" class="form-control bg-dark text-white border-secondary">
                  </div>
                  <div class="col-md-4">
                    <label class="form-label">Stok</label>
                    <input v-model="form.stok" type="number" class="form-control bg-dark text-white border-secondary" required>
                  </div>
                </div>

                <div class="mb-3 mt-3">
                  <label class="form-label">Deskripsi</label>
                  <textarea v-model="form.deskripsi" rows="3" class="form-control bg-dark text-white border-secondary"></textarea>
                </div>

                <div class="mb-4">
                  <label class="form-label">Gambar Koi</label>
                  <input type="file" @change="handleFile" accept="image/*" 
                         class="form-control bg-dark text-white border-secondary" />
                </div>

                <button type="submit" class="btn btn-success btn-lg w-100" :disabled="isSubmitting">
                  {{ isSubmitting ? 'Menyimpan...' : (isEdit ? 'Update Data Koi' : 'Simpan Data Koi') }}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
</style>