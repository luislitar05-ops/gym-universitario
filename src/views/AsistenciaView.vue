<template>
  <header class="encabezado">
    <h1>Gimnasio ULEAM</h1>
    <div class="usuario-info">Universidad Laica Eloy Alfaro de Manabí</div>
  </header>

  <main class="contenido">
    <section class="titulo-seccion">
      <h2>Control de Asistencia</h2>
    </section>

    <!-- Formulario -->
    <div class="formulario-registro">
      <h3>Registrar Asistencia</h3>

      <!-- ✅ SOLO se cambió el submit para pasar por validación -->
      <form @submit.prevent="enviarFormulario" @reset="limpiarFormulario">
        <div class="form-fila">
          <div class="input-group">
            <label>Cédula del Usuario *</label>
            <input type="text" v-model.trim="form.cedula" maxlength="10" required />
            <!-- ✅ error -->
            <small v-if="errores.cedula" class="error-msg">{{ errores.cedula }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group">
            <label>Tipo de Registro *</label>
            <select v-model="form.tipo" required>
              <option value="">Seleccionar tipo</option>
              <option value="entrada">Entrada</option>
              <option value="salida">Salida</option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.tipo" class="error-msg">{{ errores.tipo }}</small>
          </div>

          <div class="input-group">
            <label>Fecha y Hora *</label>
            <input type="datetime-local" v-model="form.fechaHora" required />
            <!-- ✅ error -->
            <small v-if="errores.fechaHora" class="error-msg">{{ errores.fechaHora }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group observaciones">
            <label>Observaciones</label>
            <textarea v-model="form.observaciones"></textarea>
          </div>
        </div>

        <div class="botones-formulario">
          <button class="btn-registrar">
            {{ idEditando ? "Guardar Cambios" : "Registrar Asistencia" }}
          </button>
          <button type="reset" class="btn-cancelar">Limpiar Formulario</button>
        </div>
      </form>
    </div>

    <!-- Buscador -->
    <div class="buscador-tabla">
      <div class="input-group">
        <label>Buscar por cédula:</label>
        <input type="text" v-model.trim="filtros.cedula" />
      </div>

      <div class="input-group">
        <label>Fecha inicio:</label>
        <input type="date" v-model="filtros.inicio" />
      </div>

      <div class="input-group">
        <label>Fecha fin:</label>
        <input type="date" v-model="filtros.fin" />
      </div>

      <button class="btn-consultar">Consultar Historial</button>
    </div>

    <!-- Tabla -->
    <section class="tabla-container">
      <table class="tabla-asistencia">
        <thead>
          <tr>
            <th>ID</th>
            <th>Usuario</th>
            <th>Cédula</th>
            <th>Fecha</th>
            <th>Hora Entrada</th>
            <th>Hora Salida</th>
            <th>Duración</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="a in asistenciasFiltradas" :key="a.id">
            <td>{{ a.id }}</td>
            <td>{{ a.usuario }}</td>
            <td>{{ a.cedula }}</td>
            <td>{{ a.fecha }}</td>
            <td>{{ a.entrada }}</td>
            <td>{{ a.salida }}</td>
            <td>{{ a.duracion }}</td>
            <td>
              <a href="#" class="editar" @click.prevent="editarAsistencia(a)">Editar</a>
              |
              <a href="#" class="eliminar" @click.prevent="eliminarAsistencia(a.id)">Eliminar</a>
            </td>
          </tr>

          <tr v-if="asistenciasFiltradas.length === 0">
            <td colspan="8">No hay registros</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<script setup>
/* 🔗 CONEXIÓN AL CSS EXTERNO */
import "../assets/control_asistencia.css"

import { computed, onMounted, reactive, ref } from "vue"

const STORAGE_KEY = "asistencias"

const asistencias = ref([])
const idEditando = ref(null)

const form = reactive({
  cedula: "",
  tipo: "",
  fechaHora: "",
  observaciones: "",
})

const filtros = reactive({
  cedula: "",
  inicio: "",
  fin: "",
})

/* =========================
   ✅ VALIDACIONES (AGREGADO)
   ========================= */
const errores = reactive({
  cedula: "",
  tipo: "",
  fechaHora: "",
})

function limpiarErrores() {
  errores.cedula = ""
  errores.tipo = ""
  errores.fechaHora = ""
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

  // Tipo
  if (!form.tipo) {
    errores.tipo = "Selecciona el tipo de registro."
    ok = false
  }

  // Fecha y hora
  const fh = (form.fechaHora || "").trim()
  if (!fh) {
    errores.fechaHora = "La fecha y hora es obligatoria."
    ok = false
  } else {
    const dt = new Date(fh)
    if (Number.isNaN(dt.getTime())) {
      errores.fechaHora = "La fecha y hora no es válida."
      ok = false
    } else {
      // opcional: evitar registros en el futuro
      const ahora = new Date()
      if (dt > ahora) {
        errores.fechaHora = "La fecha y hora no puede ser futura."
        ok = false
      }
    }
  }

  return ok
}

function enviarFormulario() {
  if (!validarFormulario()) return
  guardarAsistencia()
}
/* =========================
   ✅ FIN VALIDACIONES
   ========================= */

function limpiarFormulario() {
  form.cedula = ""
  form.tipo = ""
  form.fechaHora = ""
  form.observaciones = ""
  idEditando.value = null

  // ✅ limpiar errores al reset
  limpiarErrores()
}

async function inicializarDatos() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const res = await fetch("/data/Control_asistencia.json")
    const data = await res.json()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }
}

function cargarAsistencias() {
  asistencias.value = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
}

function guardarAsistencia() {
  // ✅ Se valida ANTES (ya lo hace enviarFormulario), pero por seguridad lo mantenemos
  if (!validarFormulario()) return

  const [fecha, hora] = form.fechaHora.split("T")

  const registro = {
    id: idEditando.value || String(asistencias.value.length + 1).padStart(3, "0"),
    usuario: "Usuario",
    cedula: form.cedula,
    fecha,
    entrada: form.tipo === "entrada" ? hora : "--",
    salida: form.tipo === "salida" ? hora : "--",
    duracion: "--",
    observaciones: form.observaciones,
  }

  if (idEditando.value) {
    asistencias.value = asistencias.value.map((a) => (a.id === idEditando.value ? registro : a))
    idEditando.value = null
  } else {
    asistencias.value.push(registro)
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(asistencias.value))
  limpiarFormulario()
}

function eliminarAsistencia(id) {
  asistencias.value = asistencias.value.filter((a) => a.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(asistencias.value))
}

function editarAsistencia(a) {
  form.cedula = a.cedula
  form.tipo = a.entrada !== "--" ? "entrada" : "salida"
  form.fechaHora = `${a.fecha}T${a.entrada !== "--" ? a.entrada : a.salida}`
  idEditando.value = a.id

  // ✅ limpiar errores al editar
  limpiarErrores()
}

const asistenciasFiltradas = computed(() => {
  return asistencias.value.filter((a) => {
    const okCedula = !filtros.cedula || a.cedula.includes(filtros.cedula)
    const okInicio = !filtros.inicio || a.fecha >= filtros.inicio
    const okFin = !filtros.fin || a.fecha <= filtros.fin
    return okCedula && okInicio && okFin
  })
})

onMounted(async () => {
  await inicializarDatos()
  cargarAsistencias()
})
</script>

<!-- ✅ Si NO quieres tocar tu CSS externo, puedes dejar esto aquí.
     Si prefieres, mueve estas reglas a control_asistencia.css -->
<style scoped>
.error-msg {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #d11;
}
</style>
