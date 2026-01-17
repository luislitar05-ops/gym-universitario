<script setup>
import "../assets/cliente_dashboard.css"

import { computed } from "vue"
import { useRoute, useRouter } from "vue-router"

const router = useRouter()
const route = useRoute()

const esHomeCliente = computed(() => route.path === "/cliente")

const userName = computed(() => {
  try {
    const u = JSON.parse(localStorage.getItem("usuarioActivo"))
    return u?.nombre || "Cliente"
  } catch {
    return "Cliente"
  }
})

const userStatus = computed(() => {
  try {
    const u = JSON.parse(localStorage.getItem("usuarioActivo"))
    return u?.rol || "Cliente"
  } catch {
    return "Cliente"
  }
})

const primerNombre = computed(() => (userName.value || "Cliente").split(" ")[0])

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
          <!-- ❌ círculo de cuenta eliminado -->
          <div class="user-details">
            <span class="user-name">{{ userName }}</span>
            <span class="user-status">{{ userStatus }}</span>
          </div>

          <a href="#" class="logout-btn" @click.prevent="logout" title="Cerrar sesión">
            <span class="material-icons">logout</span>
          </a>
        </div>
      </div>
    </header>

    <!-- MAIN -->
    <main class="dashboard-main" :class="{ 'is-inner': !esHomeCliente }">
      <div class="content-layout">
        <!-- HOME -->
        <template v-if="esHomeCliente">
          <div class="welcome-section">
            <div class="welcome-content">
              <h2>
                Bienvenido de vuelta,
                <span class="highlight">{{ primerNombre }}</span>
              </h2>

              <p class="welcome-text">
                Estamos aquí para ayudarte a alcanzar tus metas fitness.
                Gestiona tus reservas, consulta tu membresía y actualiza tu perfil.
              </p>

              <div class="quick-stats">
                <div class="stat-item">
                  <span class="stat-number">12</span>
                  <span class="stat-label">Clases este mes</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">95%</span>
                  <span class="stat-label">Asistencia</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">3</span>
                  <span class="stat-label">Próximas clases</span>
                </div>
              </div>
            </div>
          </div>

          <div class="options-section">
            <h3 class="options-title">Accesos Directos</h3>

            <div class="options-grid">
              <a href="#" class="option-card" @click.prevent="go('/cliente/perfil')">
                <h4>Mi Perfil</h4>
              </a>

              <a href="#" class="option-card" @click.prevent="go('/cliente/agendar')">
                <h4>Agendar Clases</h4>
              </a>

              <a href="#" class="option-card" @click.prevent="go('/cliente/membresia')">
                <h4>Mi Membresía</h4>
              </a>
            </div>
          </div>
        </template>

        <!-- VISTAS INTERNAS -->
        <template v-else>
          <div class="dashboard-page">
            <router-view />
          </div>
        </template>
      </div>
    </main>
  </div>
</template>
