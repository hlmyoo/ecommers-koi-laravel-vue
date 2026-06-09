<template>
  <div class="navbar-hero-wrapper">

    <!-- ==================== NAVBAR ==================== -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-4 px-lg-5 py-3 py-lg-0">
      <div class="container-fluid">
        <router-link to="/" class="navbar-brand p-0">
          <h1 class="text-primary m-0 d-flex align-items-center">
            <img src="/img/koiicon.png" alt="MiraiKoi" style="height: 40px" class="me-2">
            MiraiKoi
          </h1>
        </router-link>

        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
          <span class="fa fa-bars"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarCollapse">
          <div class="navbar-nav ms-auto py-0 pe-4">

            <router-link to="/" class="nav-item nav-link" active-class="active">Home</router-link>
            <a href="#about" class="nav-item nav-link">About</a>
            <a href="#menu" class="nav-item nav-link" v-if="userRole !== 'admin'">Menu</a>

            <!-- DROPDOWN DATA -->
            <div class="nav-item dropdown" v-if="isLoggedIn">
              <a 
                href="#" 
                class="nav-link dropdown-toggle"
                @click.prevent="toggleDropdown"
                :aria-expanded="isDropdownOpen"
              >
                DATA
              </a>
              <ul 
                class="dropdown-menu dropdown-menu-end" 
                :class="{ 'show': isDropdownOpen }"
              >
              <!--user-->
                <template v-if="userRole === 'user'">
                  <li><router-link to="/user-peralatan" class="dropdown-item" @click="isDropdownOpen = false">Peralatan koi</router-link></li>
                  <li><router-link to="/my-orders" class="dropdown-item" @click="isDropdownOpen = false">Pesanan Koi</router-link></li>
                  <li><router-link to="/my-orders-peralatan" class="dropdown-item" @click="isDropdownOpen = false">Pesanan Peralatan</router-link></li>
                </template>
                <!--admin-->
                <template v-if="userRole === 'admin'">
                  <li><router-link to="/koi" class="dropdown-item" @click="isDropdownOpen = false">Kelola Koi</router-link></li>
                  <li><router-link to="/peralatan" class="dropdown-item" @click="isDropdownOpen = false">Kelola Peralatan</router-link></li>
                  <li><router-link to="/verification" class="dropdown-item" @click="isDropdownOpen = false">Pesanan Koi</router-link></li>
                  <li><router-link to="/admin-verifikasi-peralatan" class="dropdown-item" @click="isDropdownOpen = false">Pesanan Peralatan</router-link></li>
                  <li><router-link to="/admin-laporan" class="dropdown-item" @click="isDropdownOpen = false">Laporan Penjualan</router-link></li>
                </template>
              </ul>
            </div>

          </div>

          <!-- Button Login / Logout -->
          <template v-if="isLoggedIn">
            <button @click="logout" class="btn btn-yellow ms-3">Logout</button>
          </template>
          <template v-else>
            <router-link to="/auth" class="btn btn-yellow ms-3">Login</router-link>
          </template>

        </div>
      </div>
    </nav>

    <!-- ==================== HERO ==================== -->
    <div class="container-xxl py-5 bg-dark hero-header mb-5">
      <div class="container my-5 py-5">
        <div class="row align-items-center g-5">
          <div class="col-lg-6 text-center text-lg-start">
            <h1 class="display-3 text-white">Tranquil Depths<br>Beauty Awakens</h1>
            <p class="text-white mb-4 pb-2">
              Kami menyediakan berbagai jenis ikan koi berkualitas tinggi...
            </p>
            <a href="#menu" class="btn btn-primary py-sm-3 px-sm-5">Buy Koi</a>
          </div>
          <div class="col-lg-6 text-center text-lg-end">
            <img class="img-fluid" src="/img/koi2.png" alt="">
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
export default {
  data() {
    return {
      user: null,
      isDropdownOpen: false
    }
  },

  computed: {
    isLoggedIn() {
      return !!localStorage.getItem('token')
    },
    userRole() {
      if (!this.isLoggedIn) return ''
      const userData = JSON.parse(localStorage.getItem('user') || '{}')
      return userData.role || ''
    }
  },

  methods: {
    toggleDropdown() {
      this.isDropdownOpen = !this.isDropdownOpen
    },

    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      this.user = null
      this.isDropdownOpen = false
      this.$router.push('/auth')
    }
  },

  mounted() {
    if (!localStorage.getItem('token')) {
      localStorage.removeItem('user')
      this.user = null
    } else {
      const userData = localStorage.getItem('user')
      if (userData) {
        try {
          this.user = JSON.parse(userData)
        } catch (e) {
          localStorage.clear()
          this.user = null
        }
      }
    }
  }
}
</script>

<style scoped>
/* FIX WHITE SPACE */
.navbar-hero-wrapper {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

.container-xxl {
  max-width: 100% !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
}

/* Button Kuning (Login & Logout) */
.btn-yellow {
  background-color: #ffc107;
  color: #1a1a1a;
  font-weight: 600;
  border: none;
  padding: 8px 24px;
  border-radius: 8px;
  transition: all 0.3s ease;
  min-width: 100px;
  text-align: center;
}

.btn-yellow:hover {
  background-color: #ffaa00;
  color: black;
  transform: translateY(-2px);
}

/* Dropdown Style */
.dropdown-menu {
  background-color: #2a2a2a;
  border: none;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  margin-top: 10px;
  padding: 8px 0;
  min-width: 200px;
}

.dropdown-item {
  color: #e0e0e0;
  padding: 12px 20px;
  font-size: 0.95rem;
}

.dropdown-item:hover {
  background-color: #3a3a3a;
  color: white;
  padding-left: 25px;
}
</style>