<script setup>
import "../assets/dashboard.css"

import { computed } from "vue"
import { useRoute, useRouter } from "vue-router"

const router = useRouter()
const route = useRoute()

const esHomeAdmin = computed(() => route.path === "/admin")

const userName = computed(() => {
  try {
    const u = JSON.parse(localStorage.getItem("usuarioActivo"))
    return u?.nombre || "Administrador"
  } catch {
    return "Administrador"
  }
})

const userStatus = computed(() => {
  try {
    const u = JSON.parse(localStorage.getItem("usuarioActivo"))
    return u?.rol || "Super Usuario"
  } catch {
    return "Super Usuario"
  }
})

const primerNombre = computed(() => (userName.value || "Administrador").split(" ")[0])

function logout() {
  localStorage.removeItem("usuarioActivo")
  router.push("/login")
}

function go(path) {
  router.push(path)
}
</script>

<template>
  <div class="dashboard-container">
    <!-- HEADER -->
    <header class="dashboard-header">
      <div class="header-content">
        <div class="logo">
          <h1>Gimnasio ULEAM</h1>
          <p>Universidad Laica Eloy Alfaro de Manabí</p>
        </div>

        <div class="user-info">
          <!-- ❌ sin círculo de cuenta -->
          <div class="user-details">
            <span class="user-name">{{ userName }}</span>
            <span class="user-status">{{ userStatus }}</span>
          </div>

          <a href="#" class="logout-btn" title="Cerrar sesión" @click.prevent="logout">
            <span class="material-icons">logout</span>
          </a>
        </div>
      </div>
    </header>

    <!-- MAIN -->
    <main class="dashboard-main" :class="{ 'is-inner': !esHomeAdmin }">
      <div class="content-layout">
        <!-- HOME (/admin) -->
        <template v-if="esHomeAdmin">
          <div class="welcome-section">
            <div class="welcome-content">
              <h2>
                Bienvenido de vuelta,
                <span class="highlight">{{ primerNombre }}</span>
              </h2>

              <p class="welcome-text">
                Desde aquí puedes gestionar los módulos del gimnasio.
                Administra usuarios, membresías, inventario, clases, pagos y notificaciones.
              </p>

              <div class="quick-stats">
                <div class="stat-item">
                  <span class="stat-number">1,248</span>
                  <span class="stat-label">Usuarios Activos</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">342</span>
                  <span class="stat-label">Asistencias Hoy</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">$12,458</span>
                  <span class="stat-label">Ingresos Mes</span>
                </div>
              </div>
            </div>
          </div>

          <div class="options-section">
            <h3 class="options-title">Accesos Directos</h3>

            <div class="options-grid">
              <a href="#" class="option-card" @click.prevent="go('/admin/usuarios')">
                <h4>Gestión de Usuarios</h4>
              </a>

              <a href="#" class="option-card" @click.prevent="go('/admin/asistencia')">
                <h4>Control de Asistencia</h4>
              </a>

              <a href="#" class="option-card" @click.prevent="go('/admin/inventario')">
                <h4>Gestión de Inventario</h4>
              </a>

              <a href="#" class="option-card" @click.prevent="go('/admin/membresias')">
                <h4>Gestión de Membresías</h4>
              </a>

              <a href="#" class="option-card" @click.prevent="go('/admin/clases')">
                <h4>Gestión de Clases</h4>
              </a>

              <a href="#" class="option-card" @click.prevent="go('/admin/pagos')">
                <h4>Gestión de Pagos</h4>
              </a>

              <!-- ✅ NUEVA INTERFAZ AGREGADA -->
              <a href="#" class="option-card" @click.prevent="go('/admin/notificaciones')">
                <h4>Notificaciones y Comunicados</h4>
              </a>
            </div>
          </div>
        </template>

        <!-- VISTAS INTERNAS (/admin/...) -->
        <template v-else>
          <div class="dashboard-page">
            <router-view />
          </div>
        </template>
      </div>
    </main>
  </div>
</template>
