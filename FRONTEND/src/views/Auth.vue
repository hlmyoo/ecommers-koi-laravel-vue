<template>
  <div class="auth-wrapper">
    <div class="container" :class="{ 'right-panel-active': isSignUp }">

      <div class="form-container sign-up-container">
        <form @submit.prevent="register" class="koi-form">

          <h1>Create Account</h1>

          <input
            type="text"
            placeholder="Nama Lengkap"
            v-model="form.name"
            required
          />

          <input
            type="email"
            placeholder="Email"
            v-model="form.email"
            required
          />

          <input
            type="password"
            placeholder="Password"
            v-model="form.password"
            required
          />

          <input
            type="text"
            placeholder="No HP"
            v-model="form.no_hp"
            required
          />

          <input
            type="text"
            placeholder="Provinsi (contoh: Jawa Timur)"
            v-model="form.provinsi"
            required
          />

          <div class="search-wilayah-container">
            <label class="text-muted small d-block mb-1 text-start ps-2">Cari Kota/Kecamatan (Komerce):</label>
            <input
              type="text"
              placeholder="Ketikan min. 3 huruf (Contoh: lumajang)..."
              v-model="searchKeyword"
              @input="handleSearchInput"
              class="input-search"
            />
            
            <select 
              v-model="form.kota" 
              class="koi-select" 
              :disabled="loadingKota"
              required
            >
              <option value="" disabled selected>
                {{ loadingKota ? '🔄 Sedang mencari lokasi...' : listKotaKomerce.length === 0 ? '-- Hasil pencarian akan muncul di sini --' : '-- Pilih Hasil Pencarian yang Sesuai --' }}
              </option>
              <option 
                v-for="item in listKotaKomerce" 
                :key="item.id" 
                :value="item.id"
              >
                {{ item.label }}
              </option>
            </select>
          </div>

          <input
            type="text"
            placeholder="Kecamatan"
            v-model="form.kecamatan"
            required
          />

          <input
            type="text"
            placeholder="Kode Pos"
            v-model="form.kode_pos"
            required
          />

          <input
            type="text"
            placeholder="Alamat Detail (Jl, No, RT/RW)"
            v-model="form.alamat_detail"
            required
          />

          <button type="submit">Sign Up</button>

        </form>
      </div>

      <div class="form-container sign-in-container">
        <form @submit.prevent="login" class="koi-form">

          <h1>Sign In</h1>

          <input
            type="email"
            placeholder="Email"
            v-model="loginData.email"
            required
          />

          <input
            type="password"
            placeholder="Password"
            v-model="loginData.password"
            required
          />

          <button type="submit">Sign In</button>

        </form>
      </div>

      <div class="overlay-container">
        <div class="overlay">

          <div class="overlay-panel overlay-left">
            <h1>Welcome Back!</h1>
            <p>Login dulu bro, kolam koi sudah menanti</p>
            <button class="ghost" @click="isSignUp = false">Sign In</button>
          </div>

          <div class="overlay-panel overlay-right">
            <h1>Hello, Friend!</h1>
            <p>Register dulu yuk, biar bisa pilih koi impianmu</p>
            <button class="ghost" @click="isSignUp = true">Sign Up</button>
          </div>

        </div>
      </div>

    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      isSignUp: false,
      listKotaKomerce: [], 
      loadingKota: false,
      searchKeyword: '',
      searchTimeout: null, 

      form: {
        name: '',
        email: '',
        password: '',
        no_hp: '',
        provinsi: '',      
        kota: '',          // Menyimpan ID Integer unik dari Komerce hasil dropdown
        kecamatan: '',
        kode_pos: '',
        alamat_detail: '',
      },

      loginData: {
        email: '',
        password: ''
      }
    }
  },

  methods: {
    // Fungsi mendeteksi inputan teks user secara real-time
    handleSearchInput() {
      clearTimeout(this.searchTimeout);
      
      const keyword = this.searchKeyword.trim();
      if (keyword.length >= 3) {
        // Menunda request ke backend selama 400ms agar tidak membanjiri server saat user sedang mengetik cepat
        this.searchTimeout = setTimeout(() => {
          this.fetchDaftarKota(keyword);
        }, 400); 
      } else {
        this.listKotaKomerce = [];
      }
    },

    async fetchDaftarKota(keyword) {
      this.loadingKota = true
      try {
        const res = await axios.get(`http://127.0.0.1:8000/api/rajaongkir/cities?search=${encodeURIComponent(keyword)}`)
        
        // Memastikan kestabilan pembacaan objek response dari Laravel
        if (res.data && Array.isArray(res.data.data)) {
          this.listKotaKomerce = res.data.data
        } else if (Array.isArray(res.data)) {
          this.listKotaKomerce = res.data
        } else {
          this.listKotaKomerce = []
        }
      } catch (err) {
        console.error('Gagal memuat master data kota Komerce:', err)
        this.listKotaKomerce = []
      } finally {
        this.loadingKota = false
      }
    },

    async register() {
      try {
        await axios.post('http://127.0.0.1:8000/api/register', this.form)
        alert('✅ Register berhasil! Silakan login.')
        
        // Reset form inputan kembali bersih
        this.form = {
          name: '', email: '', password: '', no_hp: '',
          provinsi: '', kota: '', kecamatan: '', kode_pos: '', alamat_detail: ''
        }
        this.searchKeyword = ''
        this.listKotaKomerce = []
        this.isSignUp = false
      } catch (err) {
        console.error(err)
        if (err.response?.data?.errors) {
          const errors = Object.values(err.response.data.errors).flat()
          alert(errors.join('\n'))
        } else {
          alert(err.response?.data?.message || '❌ Register gagal')
        }
      }
    },

    async login() {
      try {
        const res = await axios.post('http://127.0.0.1:8000/api/login', this.loginData)
        localStorage.setItem('token', res.data.token)
        localStorage.setItem('user', JSON.stringify(res.data.data))

        const role = res.data.data.role
        alert('✅ Login berhasil!')

        if (role === 'admin' || role === 'administrator') {
          this.$router.push('/admin')
        } else {
          this.$router.push('/user')
        }
      } catch (err) {
        console.error(err)
        alert(err.response?.data?.message || '❌ Email atau password salah')
      }
    }
  }
}
</script>

<style scoped>
.auth-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background:
    linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.9)),
    url('/img/bgauth.jpg') center/cover no-repeat;
  padding: 30px 0;
}

.container {
  position: relative;
  width: 1000px;
  max-width: 95%;
  min-height: 650px;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  box-shadow: 0 25px 60px rgba(0,0,0,0.6);
}

.form-container {
  position: absolute;
  top: 0;
  height: 100%;
  width: 50%;
  transition: 0.6s;
  display: flex;
  justify-content: center;
  align-items: center;
}

.sign-in-container {
  left: 0;
  background: #fff;
  z-index: 2;
}

.sign-up-container {
  left: 0;
  background: #fff;
  opacity: 0;
  z-index: 1;
  overflow-y: auto;
}

.container.right-panel-active .sign-in-container {
  transform: translateX(100%);
}

.container.right-panel-active .sign-up-container {
  transform: translateX(100%);
  opacity: 1;
  z-index: 5;
}

.koi-form {
  width: 82%;
  display: flex;
  flex-direction: column;
  text-align: center;
  padding: 30px 0;
}

.koi-form h1 {
  margin-bottom: 20px;
  font-weight: bold;
}

.koi-form input, 
.koi-select,
.input-search {
  margin: 7px 0;
  padding: 13px 16px;
  border-radius: 30px;
  border: 1px solid #ccc;
  outline: none;
  background-color: white;
  transition: 0.3s;
  width: 100%;
  font-size: 14px;
  color: #333;
}

/* Kotak container visual khusus kolom pencarian area */
.search-wilayah-container {
  background: #fdfdfd;
  padding: 12px;
  border-radius: 18px;
  margin: 10px 0;
  border: 1px dashed #ffb300;
}

/* Reset dropdown agar styling kustom panah bawaan seragam */
.koi-select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml;utf8,<svg fill='black' height='24' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/><path d='M0 0h24v24H0z' fill='none'/></svg>");
  background-repeat: no-repeat;
  background-position: calc(100% - 15px) center;
  cursor: pointer;
  background-color: #fff;
}

.koi-form input:focus, 
.koi-select:focus,
.input-search:focus {
  border-color: #ffb300;
  box-shadow: 0 0 10px rgba(255,179,0,0.4);
}

button {
  margin-top: 20px;
  padding: 14px;
  border: none;
  border-radius: 30px;
  background: #ffb300;
  color: #111;
  font-weight: bold;
  cursor: pointer;
  transition: 0.3s;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 15px #ffb300, 0 0 30px #ffb300;
}

.overlay-container {
  position: absolute;
  top: 0;
  left: 50%;
  width: 50%;
  height: 100%;
  overflow: hidden;
  z-index: 100;
  transition: 0.6s;
}

.container.right-panel-active .overlay-container {
  transform: translateX(-100%);
}

.overlay {
  background: #111;
  color: white;
  position: relative;
  left: -100%;
  width: 200%;
  height: 100%;
  transition: 0.6s;
}

.container.right-panel-active .overlay {
  transform: translateX(50%);
}

.overlay-panel {
  position: absolute;
  width: 50%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 60px;
}

.overlay-left {
  transform: translateX(-10%);
}

.overlay-right {
  right: 0;
}

.overlay h1 {
  color: #ffb300;
  font-size: 38px;
  font-weight: 700;
}

.overlay p {
  margin: 20px 0;
  opacity: 0.85;
  line-height: 1.7;
}

button.ghost {
  background: transparent;
  border: 2px solid #fff;
  color: #fff;
  padding: 14px 45px;
  border-radius: 30px;
}

button.ghost:hover {
  box-shadow: 0 0 15px #ffb300, 0 0 35px #ffb300;
  transform: scale(1.05);
}

@media (max-width: 768px) {
  .container {
    min-height: 750px;
  }
  .overlay-panel {
    padding: 0 25px;
  }
  .overlay h1 {
    font-size: 28px;
  }
}
</style>