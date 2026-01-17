<template>
  <!-- VIDEO DE FONDO -->
  <video autoplay muted loop id="video-fondo">
    <source src="/fondo.mp4" type="video/mp4" />
    Tu navegador no soporta videos HTML5.
  </video>

  <!-- CONTENEDOR PRINCIPAL -->
  <div class="overlay">
    <div class="login-box">
      <!-- ENCABEZADO / MARCA -->
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">GU</div>
        <div class="brand-text">
          <h1>Gimnasio Universitario</h1>
          <p class="brand-subtitle">Acceso para estudiantes, docentes y personal</p>
        </div>
      </div>

      <h2>Inicio de Sesión</h2>

      <div class="content">
        <!-- FORM -->
        <div class="form-panel">
          <form @submit.prevent="validarLogin">
            <div class="input-group">
              <label>Cédula</label>
              <input
                type="text"
                v-model.trim="cedula"
                maxlength="10"
                placeholder="Ingrese su cédula"
              />
              <p class="field-hint">Debe contener exactamente 10 dígitos.</p>
            </div>

            <div class="input-group">
              <label>Contraseña</label>
              <input
                type="password"
                v-model.trim="password"
                placeholder="Ingrese su contraseña"
              />
              <p class="field-hint">
                Tip: evita claves fáciles (ej. 12345678) y no la compartas.
              </p>
            </div>

            <button class="btn">Iniciar Sesión</button>

            <div class="mini-note" role="note" aria-label="Aviso de seguridad">
              <span class="dot" aria-hidden="true"></span>
              Si estás en un equipo público, cierra sesión al terminar.
            </div>
          </form>
        </div>

        <!-- INFO -->
        <aside class="info-panel" aria-label="Información de acceso">
          <div class="info-card">
            <div class="info-title">
              <span class="info-icon" aria-hidden="true">🕒</span>
              Horario de atención
            </div>
            <div class="info-body">
              <p><strong>Lun–Vie:</strong> 07:00 – 21:00</p>
              <p><strong>Sáb:</strong> 08:00 – 14:00</p>
              <p class="muted">Domingo y feriados: cerrado</p>
            </div>
          </div>

          <div class="info-card">
            <div class="info-title">
              <span class="info-icon" aria-hidden="true">🛠️</span>
              Soporte
            </div>
            <div class="info-body">
              <p class="muted">Si no puedes ingresar:</p>
              <ul class="info-list">
                <li>Verifica tu cédula (10 dígitos).</li>
                <li>Revisa mayúsculas (Caps Lock).</li>
                <li>Intenta nuevamente en 1 minuto.</li>
              </ul>
              <p class="muted">Mesa de ayuda: Secretaría / Sistemas (campus).</p>
            </div>
          </div>

          <div class="info-card">
            <div class="info-title">
              <span class="info-icon" aria-hidden="true">🔐</span>
              Recomendación de clave
            </div>
            <div class="info-body">
              <ul class="info-list">
                <li>Mínimo 8 caracteres.</li>
                <li>Mezcla mayúsculas, minúsculas y números.</li>
                <li>Incluye 1 símbolo (ej. ! @ #).</li>
                <li>No uses tu cédula como contraseña.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <footer>
        Universidad Laica Eloy Alfaro de Manabí
      </footer>
    </div>
  </div>
</template>


<script setup>
// ✅ IMPORTACIÓN DEL CSS (RUTA RELATIVA)
import "../assets/login.css"

import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()

const cedula = ref("")
const password = ref("")
const usuarios = ref([])

// ===== CARGAR USUARIOS DESDE JSON =====
onMounted(async () => {
  try {
    const res = await fetch("/data/login.json")
    const data = await res.json()
    usuarios.value = data.usuarios
  } catch (error) {
    alert("Error al cargar usuarios")
  }
})

// ===== VALIDACIÓN Y LOGIN =====
function validarLogin() {
  if (!cedula.value || !password.value) {
    alert("Complete todos los campos")
    return
  }

  if (!/^\d{10}$/.test(cedula.value)) {
    alert("La cédula debe tener 10 dígitos")
    return
  }

  const usuario = usuarios.value.find(
    u => u.cedula === cedula.value && u.password === password.value
  )

  if (!usuario) {
    alert("Credenciales incorrectas")
    return
  }

  localStorage.setItem("usuarioActivo", JSON.stringify(usuario))

  if (usuario.tipo === "administrador") {
    router.push("/admin")
  } else {
    router.push("/cliente")
  }
}
</script>
