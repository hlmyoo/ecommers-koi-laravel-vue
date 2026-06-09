import { createRouter, createWebHistory } from 'vue-router'

// Import halaman-halaman kamu

import AdminHome from '../views/admin/AdminHome.vue'
import UserHome from '../views/pelanggan/UserHome.vue'
import AdminKoi from '../views/admin/AdminKoi.vue'
import MyOrder from '../views/pelanggan/MyOrder.vue'
import AdminVerification from '../views/admin/AdminVerification.vue'
import AdminPeralatan from '../views/admin/AdminPeralatan.vue'
import UserPeralatan from '../views/pelanggan/UserPeralatan.vue'
import MyOrderPeralatan from '../views/pelanggan/MyOrderPeralatan.vue'
import AdminVerifikasiPeralatan from '../views/admin/AdminVerifikasiPeralatan.vue'
import AdminLaporan from '../views/admin/AdminLaporan.vue'
import KatalogKoi from '../views/pelanggan/KatalogKoi.vue'
import Auth from '../views/Auth.vue'
import Guest from '../views/Guest.vue'



const routes = [
  {
    path: '/',
    name: 'Guest',
    component: Guest
  },
  {
    path: '/auth',
    name: 'Auth',
    component: Auth
  },
  {
    path: '/',
    name: 'Guest',
    component: Guest
  },
  {
    path: '/admin',
    name: 'AdminHome',
    component: AdminHome
  },
  {
    path: '/user',
    name: 'UserHome',
    component: UserHome
  },
  {
    path: '/koi',
    name: 'Koi',
    component: AdminKoi
  },
  {
    path: '/my-orders',
    name: 'MyOrder',
    component: MyOrder
  },
  {
    path: '/verification',
    name: 'AdminVerification',
    component: AdminVerification
  },
  {
    path: '/user-peralatan',
    name: 'UserPeralatan',
    component: UserPeralatan
  },
  {
    path: '/my-orders-peralatan',
    name: 'MyOrderPeralatan',
    component: MyOrderPeralatan
  },
  {
    path: '/peralatan',
    name: 'AdminPeralatan',
    component: AdminPeralatan
  },
  {
    path: '/admin-verifikasi-peralatan',
    name: 'AdminVerifikasiPeralatan',
    component: AdminVerifikasiPeralatan
  },
  {
    path: '/admin-laporan',
    name: 'AdminLaporan',
    component: AdminLaporan
  },
  {
    path: '/katalog-koi',
    name: 'KatalogKoi',
    component: KatalogKoi
  }
  
  
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router