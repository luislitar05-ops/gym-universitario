<template>
  <header class="encabezado">
    <h1>Gimnasio ULEAM</h1>
    <div class="usuario-info">Universidad Laica Eloy Alfaro de Manabí</div>
  </header>

  <main class="contenido">
    <section class="titulo-seccion">
      <h2>Gestión de Usuarios</h2>
    </section>

    <!-- Formulario -->
    <div class="formulario-agregar">
      <h3>Agregar Nuevo Usuario</h3>

      <!-- ✅ SOLO se cambió el submit para pasar por validación -->
      <form id="formUsuario" @submit.prevent="enviarFormulario" @reset="limpiarFormulario">
        <div class="form-fila">
          <div class="input-group">
            <label>Tipo de Usuario *</label>
            <select v-model="form.tipo" required>
              <option value="">Seleccionar</option>
              <option value="Cliente">Cliente</option>
              <option value="Entrenador">Entrenador</option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.tipo" class="error-msg">{{ errores.tipo }}</small>
          </div>

          <div class="input-group">
            <label>Nombres *</label>
            <input type="text" v-model.trim="form.nombres" required />
            <!-- ✅ error -->
            <small v-if="errores.nombres" class="error-msg">{{ errores.nombres }}</small>
          </div>

          <div class="input-group">
            <label>Apellidos *</label>
            <input type="text" v-model.trim="form.apellidos" required />
            <!-- ✅ error -->
            <small v-if="errores.apellidos" class="error-msg">{{ errores.apellidos }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group">
            <label>Cédula *</label>
            <input type="text" v-model.trim="form.cedula" required />
            <!-- ✅ error -->
            <small v-if="errores.cedula" class="error-msg">{{ errores.cedula }}</small>
          </div>

          <div class="input-group">
            <label>Teléfono *</label>
            <input type="text" v-model.trim="form.telefono" required />
            <!-- ✅ error -->
            <small v-if="errores.telefono" class="error-msg">{{ errores.telefono }}</small>
          </div>

          <div class="input-group">
            <label>Correo *</label>
            <input type="email" v-model.trim="form.correo" required />
            <!-- ✅ error -->
            <small v-if="errores.correo" class="error-msg">{{ errores.correo }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group">
            <label>Membresía</label>
            <select v-model="form.membresia">
              <option value="-">Sin membresía</option>
              <option value="Básica">Básica</option>
              <option value="Premium">Premium</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
        </div>

        <div class="botones-formulario">
          <button type="submit" class="btn-guardar">
            {{ idEditando ? "Guardar Cambios" : "Guardar Usuario" }}
          </button>
          <button type="reset" class="btn-cancelar">Limpiar</button>
        </div>
      </form>
    </div>

    <!-- Buscador -->
    <div class="buscador-tabla">
      <input
        type="text"
        v-model.trim="busqueda"
        id="buscar-tabla"
        placeholder="Buscar por nombre o cédula"
      />
      <button class="btn-consultar" @click="aplicarFiltro">Consultar</button>
    </div>

    <!-- Tabla -->
    <section class="tabla-container">
      <table class="tabla-usuarios">
        <thead>
          <tr>
            <th>ID</th>
            <th>Tipo</th>
            <th>Nombres</th>
            <th>Apellidos</th>
            <th>Cédula</th>
            <th>Teléfono</th>
            <th>Correo</th>
            <th>Membresía</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody id="tabla-usuarios">
          <tr v-for="user in usuariosFiltrados" :key="user.id">
            <td>{{ user.id }}</td>
            <td>
              <span class="badge" :class="user.tipo.toLowerCase()">{{ user.tipo }}</span>
            </td>
            <td>{{ user.nombres }}</td>
            <td>{{ user.apellidos }}</td>
            <td>{{ user.cedula }}</td>
            <td>{{ user.telefono }}</td>
            <td>{{ user.correo }}</td>
            <td>{{ user.membresia }}</td>
            <td>
              <a href="#" class="editar" @click.prevent="editarUsuario(user.id)">Editar</a>
              |
              <a href="#" class="eliminar" @click.prevent="eliminarUsuario(user.id)">Eliminar</a>
            </td>
          </tr>

          <tr v-if="usuariosFiltrados.length === 0">
            <td colspan="9">No hay usuarios para mostrar.</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<script setup>
/* ✅ CONEXIÓN CON EL CSS EXTERNO */
import "../assets/administrar_usuarios.css"

import { computed, onMounted, reactive, ref } from "vue"

const STORAGE_KEY = "usuarios"

// estado
const usuarios = ref([])
const idEditando = ref(null)
const busqueda = ref("")
const filtroAplicado = ref(false)

// formulario
const form = reactive({
  tipo: "",
  nombres: "",
  apellidos: "",
  cedula: "",
  telefono: "",
  correo: "",
  membresia: "-",
})

/* =========================
   ✅ VALIDACIONES (AGREGADO)
   ========================= */
const errores = reactive({
  tipo: "",
  nombres: "",
  apellidos: "",
  cedula: "",
  telefono: "",
  correo: "",
})

function limpiarErrores() {
  errores.tipo = ""
  errores.nombres = ""
  errores.apellidos = ""
  errores.cedula = ""
  errores.telefono = ""
  errores.correo = ""
}

function soloLetrasEspacios(valor) {
  return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]+$/.test(valor)
}

function esCedulaEcuatorianaValida(cedula) {
  if (!/^\d{10}$/.test(cedula)) return false

  const provincia = parseInt(cedula.slice(0, 2), 10)
  const tercerDigito = parseInt(cedula[2], 10)
  if (provincia < 1 || provincia > 24) return false
  if (tercerDigito > 5) return false

  const digitos = cedula.split("").map((d) => parseInt(d, 10))
  const verificador = digitos[9]

  let suma = 0
  for (let i = 0; i < 9; i++) {
    let val = digitos[i]
    if (i % 2 === 0) {
      val *= 2
      if (val > 9) val -= 9
    }
    suma += val
  }

  const decena = Math.ceil(suma / 10) * 10
  const digitoCalculado = (decena - suma) % 10

  return digitoCalculado === verificador
}

function validarFormulario() {
  limpiarErrores()
  let ok = true

  // Tipo
  if (!form.tipo) {
    errores.tipo = "Selecciona un tipo de usuario."
    ok = false
  }

  // Nombres
  if (!form.nombres) {
    errores.nombres = "Los nombres son obligatorios."
    ok = false
  } else if (form.nombres.length < 2) {
    errores.nombres = "Los nombres deben tener al menos 2 caracteres."
    ok = false
  } else if (!soloLetrasEspacios(form.nombres)) {
    errores.nombres = "Los nombres solo deben contener letras y espacios."
    ok = false
  }

  // Apellidos
  if (!form.apellidos) {
    errores.apellidos = "Los apellidos son obligatorios."
    ok = false
  } else if (form.apellidos.length < 2) {
    errores.apellidos = "Los apellidos deben tener al menos 2 caracteres."
    ok = false
  } else if (!soloLetrasEspacios(form.apellidos)) {
    errores.apellidos = "Los apellidos solo deben contener letras y espacios."
    ok = false
  }

  // Cédula
  const ced = (form.cedula || "").replace(/\s+/g, "")
  if (!ced) {
    errores.cedula = "La cédula es obligatoria."
    ok = false
  } else if (!/^\d{10}$/.test(ced)) {
    errores.cedula = "La cédula debe tener 10 dígitos numéricos."
    ok = false
  } else if (!esCedulaEcuatorianaValida(ced)) {
    errores.cedula = "La cédula no es válida."
    ok = false
  }

  // Teléfono
  const tel = (form.telefono || "").replace(/\s+/g, "")
  if (!tel) {
    errores.telefono = "El teléfono es obligatorio."
    ok = false
  } else if (!/^\d{10}$/.test(tel)) {
    errores.telefono = "El teléfono debe tener 10 dígitos numéricos."
    ok = false
  } else if (!/^09\d{8}$/.test(tel)) {
    errores.telefono = "Ingresa un celular válido (ej: 09XXXXXXXX)."
    ok = false
  }

  // Correo
  const correo = (form.correo || "").trim()
  if (!correo) {
    errores.correo = "El correo es obligatorio."
    ok = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
    errores.correo = "Ingresa un correo válido."
    ok = false
  }

  return ok
}

function enviarFormulario() {
  if (!validarFormulario()) return
  guardarUsuario()
}
/* =========================
   ✅ FIN VALIDACIONES
   ========================= */

function limpiarFormulario() {
  form.tipo = ""
  form.nombres = ""
  form.apellidos = ""
  form.cedula = ""
  form.telefono = ""
  form.correo = ""
  form.membresia = "-"
  idEditando.value = null

  // ✅ limpiar errores al reset
  limpiarErrores()
}

// 1) Inicializar datos (solo la primera vez)
async function inicializarDatos() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const res = await fetch("/data/Administrar_usuario.json")
    const data = await res.json()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }
}

// 2) Cargar usuarios desde localStorage
function cargarUsuarios() {
  usuarios.value = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
}

// Util: guardar en localStorage
function persistirUsuarios() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarios.value))
}

// 3) Guardar / Modificar
function guardarUsuario() {
  // generar ID
  const nuevoId = idEditando.value || String(usuarios.value.length + 1).padStart(2, "0")

  const usuario = {
    id: nuevoId,
    tipo: form.tipo,
    nombres: form.nombres,
    apellidos: form.apellidos,
    cedula: form.cedula,
    telefono: form.telefono,
    correo: form.correo,
    membresia: form.membresia,
  }

  if (idEditando.value) {
    usuarios.value = usuarios.value.map((u) => (u.id === idEditando.value ? usuario : u))
    idEditando.value = null
  } else {
    usuarios.value.push(usuario)
  }

  persistirUsuarios()
  limpiarFormulario()
}

// 4) Eliminar
function eliminarUsuario(id) {
  usuarios.value = usuarios.value.filter((u) => u.id !== id)
  persistirUsuarios()
}

// 5) Editar (carga datos en el formulario)
function editarUsuario(id) {
  const user = usuarios.value.find((u) => u.id === id)
  if (!user) return

  form.tipo = user.tipo
  form.nombres = user.nombres
  form.apellidos = user.apellidos
  form.cedula = user.cedula
  form.telefono = user.telefono
  form.correo = user.correo
  form.membresia = user.membresia

  idEditando.value = id

  // ✅ opcional útil: limpiar errores al entrar a editar
  limpiarErrores()
}

// 6) Buscador (en Vue lo hacemos con filtro reactivo)
function aplicarFiltro() {
  // marca que el botón "Consultar" fue usado (opcional)
  filtroAplicado.value = true
}

// tabla filtrada
const usuariosFiltrados = computed(() => {
  const q = (busqueda.value || "").toLowerCase()
  if (!q) return usuarios.value

  return usuarios.value.filter((u) => {
    const texto = `${u.nombres} ${u.apellidos} ${u.cedula}`.toLowerCase()
    return texto.includes(q)
  })
})

onMounted(async () => {
  await inicializarDatos()
  cargarUsuarios()
})
</script>

<!-- ✅ Si NO quieres tocar tu CSS externo, puedes dejar esto aquí.
     Si prefieres, mueve estas reglas a administrar_usuarios.css -->
<style scoped>
.error-msg {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #d11;
}
</style>
