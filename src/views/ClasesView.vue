<template>
  <header class="encabezado">
    <h1>Gimnasio ULEAM</h1>
    <div class="usuario-info">Universidad Laica Eloy Alfaro de Manabí</div>
  </header>

  <main class="contenido">
    <section class="titulo-seccion">
      <h2>Gestión de Clases y Entrenamientos</h2>
    </section>

    <!-- FORMULARIO -->
    <div class="formulario-clase">
      <h3>Crear Nueva Clase</h3>

      <!-- ✅ SOLO se cambió el submit para pasar por validación -->
      <form @submit.prevent="enviarFormulario" @reset="limpiarFormulario">
        <!-- INFO BÁSICA -->
        <div class="seccion-formulario">
          <h4 class="titulo-seccion-formulario">Información Básica</h4>

          <div class="form-fila">
            <div class="input-group">
              <label>Nombre de la Clase *</label>
              <input type="text" v-model.trim="form.nombre" required />
              <!-- ✅ error -->
              <small v-if="errores.nombre" class="error-msg">{{ errores.nombre }}</small>
            </div>

            <div class="input-group">
              <label>Tipo de Clase *</label>
              <select v-model="form.tipo" required>
                <option value="">Seleccionar tipo</option>
                <option value="Spinning">Spinning</option>
                <option value="Yoga">Yoga</option>
                <option value="Cross Training">Cross Training</option>
                <option value="Zumba">Zumba</option>
                <option value="Pilates">Pilates</option>
              </select>
              <!-- ✅ error -->
              <small v-if="errores.tipo" class="error-msg">{{ errores.tipo }}</small>
            </div>
          </div>

          <div class="form-fila">
            <div class="input-group descripcion">
              <label>Descripción</label>
              <textarea v-model="form.descripcion" rows="3"></textarea>
              <!-- (opcional, sin error) -->
            </div>
          </div>
        </div>

        <!-- HORARIO -->
        <div class="seccion-formulario">
          <h4 class="titulo-seccion-formulario">Horario y Ubicación</h4>

          <div class="form-fila">
            <div class="input-group">
              <label>Instructor *</label>
              <select v-model="form.instructor" required>
                <option value="">Seleccionar instructor</option>
                <option value="María Gómez">María Gómez</option>
                <option value="Carlos Ruiz">Carlos Ruiz</option>
                <option value="Luis Torres">Luis Torres</option>
                <option value="Ana Mendoza">Ana Mendoza</option>
              </select>
              <!-- ✅ error -->
              <small v-if="errores.instructor" class="error-msg">{{ errores.instructor }}</small>
            </div>

            <div class="input-group">
              <label>Ubicación *</label>
              <select v-model="form.ubicacion" required>
                <option value="">Seleccionar</option>
                <option value="Sala de Spinning">Sala de Spinning</option>
                <option value="Sala de Yoga">Sala de Yoga</option>
                <option value="Sala Multiusos">Sala Multiusos</option>
              </select>
              <!-- ✅ error -->
              <small v-if="errores.ubicacion" class="error-msg">{{ errores.ubicacion }}</small>
            </div>
          </div>

          <div class="form-fila">
            <div class="input-group">
              <label>Fecha *</label>
              <input type="date" v-model="form.fecha" required />
              <!-- ✅ error -->
              <small v-if="errores.fecha" class="error-msg">{{ errores.fecha }}</small>
            </div>

            <div class="input-group">
              <label>Hora Inicio *</label>
              <input type="time" v-model="form.horaInicio" required />
              <!-- ✅ error -->
              <small v-if="errores.horaInicio" class="error-msg">{{ errores.horaInicio }}</small>
            </div>

            <div class="input-group">
              <label>Hora Fin *</label>
              <input type="time" v-model="form.horaFin" required />
              <!-- ✅ error -->
              <small v-if="errores.horaFin" class="error-msg">{{ errores.horaFin }}</small>
            </div>
          </div>
        </div>

        <!-- CAPACIDAD -->
        <div class="seccion-formulario">
          <h4 class="titulo-seccion-formulario">Capacidad</h4>

          <div class="form-fila">
            <div class="input-group">
              <label>Capacidad *</label>
              <input type="number" v-model.number="form.capacidadMax" min="1" max="50" required />
              <!-- ✅ error -->
              <small v-if="errores.capacidadMax" class="error-msg">{{ errores.capacidadMax }}</small>
            </div>

            <div class="input-group">
              <label>Estado *</label>
              <select v-model="form.estado" required>
                <option value="activa">Activa</option>
                <option value="inactiva">Inactiva</option>
                <option value="completa">Completa</option>
              </select>
              <!-- ✅ error -->
              <small v-if="errores.estado" class="error-msg">{{ errores.estado }}</small>
            </div>
          </div>
        </div>

        <div class="botones-formulario">
          <button type="submit" class="btn-guardar">
            {{ idEditando ? "Guardar Cambios" : "Guardar Clase" }}
          </button>
          <button type="reset" class="btn-cancelar">Limpiar</button>
        </div>
      </form>
    </div>

    <!-- BUSCADOR -->
    <div class="buscador-tabla">
      <div class="input-group">
        <label>Buscar clase:</label>
        <input type="text" v-model.trim="busqueda" placeholder="Spinning, Yoga" />
      </div>
      <button type="button" class="btn-consultar">Consultar</button>
    </div>

    <!-- TABLA -->
    <section class="tabla-container">
      <table class="tabla-clases">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Instructor</th>
            <th>Fecha y Hora</th>
            <th>Ubicación</th>
            <th>Capacidad</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody id="tabla-clases-body">
          <tr v-for="c in clasesFiltradas" :key="c.id">
            <td>{{ c.id }}</td>
            <td>{{ c.nombre }}</td>
            <td>{{ c.tipo }}</td>
            <td>{{ c.instructor }}</td>
            <td>{{ c.fecha }} - {{ c.hora }}</td>
            <td>{{ c.ubicacion }}</td>
            <td>{{ c.capacidad }}</td>
            <td><span class="badge" :class="c.estado">{{ c.estado }}</span></td>
            <td>
              <a href="#" class="editar" @click.prevent="editarClase(c)">Editar</a>
              |
              <a href="#" class="eliminar" @click.prevent="eliminarClase(c.id)">Eliminar</a>
            </td>
          </tr>

          <tr v-if="clasesFiltradas.length === 0">
            <td colspan="9">No hay clases para mostrar.</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<script setup>
/* ✅ CONEXIÓN CON EL CSS EXTERNO */
import "../assets/gestionar_clases.css"

import { computed, onMounted, reactive, ref } from "vue"

const STORAGE_KEY = "clases"

const clases = ref([])
const idEditando = ref(null)
const busqueda = ref("")

const form = reactive({
  nombre: "",
  tipo: "",
  descripcion: "",
  instructor: "",
  ubicacion: "",
  fecha: "",
  horaInicio: "",
  horaFin: "",
  capacidadMax: 15,
  estado: "activa",
})

/* =========================
   ✅ VALIDACIONES (AGREGADO)
   ========================= */
const errores = reactive({
  nombre: "",
  tipo: "",
  instructor: "",
  ubicacion: "",
  fecha: "",
  horaInicio: "",
  horaFin: "",
  capacidadMax: "",
  estado: "",
})

function limpiarErrores() {
  errores.nombre = ""
  errores.tipo = ""
  errores.instructor = ""
  errores.ubicacion = ""
  errores.fecha = ""
  errores.horaInicio = ""
  errores.horaFin = ""
  errores.capacidadMax = ""
  errores.estado = ""
}

function validarFormulario() {
  limpiarErrores()
  let ok = true

  // Nombre
  const nombre = (form.nombre || "").trim()
  if (!nombre) {
    errores.nombre = "El nombre de la clase es obligatorio."
    ok = false
  } else if (nombre.length < 2) {
    errores.nombre = "El nombre debe tener al menos 2 caracteres."
    ok = false
  } else if (nombre.length > 60) {
    errores.nombre = "El nombre no debe superar 60 caracteres."
    ok = false
  }

  // Tipo
  if (!form.tipo) {
    errores.tipo = "Selecciona un tipo de clase."
    ok = false
  }

  // Instructor
  if (!form.instructor) {
    errores.instructor = "Selecciona un instructor."
    ok = false
  }

  // Ubicación
  if (!form.ubicacion) {
    errores.ubicacion = "Selecciona una ubicación."
    ok = false
  }

  // Fecha
  if (!form.fecha) {
    errores.fecha = "La fecha es obligatoria."
    ok = false
  } else {
    // opcional: evitar fechas pasadas (si quieres permitirlas, borra este bloque)
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    const fechaClase = new Date(form.fecha + "T00:00:00")
    if (Number.isNaN(fechaClase.getTime())) {
      errores.fecha = "La fecha no es válida."
      ok = false
    } else if (fechaClase < hoy) {
      errores.fecha = "La fecha no puede ser pasada."
      ok = false
    }
  }

  // Horas
  if (!form.horaInicio) {
    errores.horaInicio = "La hora de inicio es obligatoria."
    ok = false
  }
  if (!form.horaFin) {
    errores.horaFin = "La hora fin es obligatoria."
    ok = false
  }

  if (form.horaInicio && form.horaFin) {
    if (form.horaInicio >= form.horaFin) {
      errores.horaFin = "La hora fin debe ser mayor a la hora inicio."
      ok = false
    }
  }

  // Capacidad
  const cap = Number(form.capacidadMax)
  if (form.capacidadMax === null || form.capacidadMax === "" || Number.isNaN(cap)) {
    errores.capacidadMax = "La capacidad es obligatoria."
    ok = false
  } else if (!Number.isInteger(cap)) {
    errores.capacidadMax = "La capacidad debe ser un número entero."
    ok = false
  } else if (cap < 1) {
    errores.capacidadMax = "La capacidad mínima es 1."
    ok = false
  } else if (cap > 50) {
    errores.capacidadMax = "La capacidad máxima es 50."
    ok = false
  }

  // Estado
  if (!form.estado) {
    errores.estado = "Selecciona un estado."
    ok = false
  }

  return ok
}

function enviarFormulario() {
  if (!validarFormulario()) return
  guardarClase()
}
/* =========================
   ✅ FIN VALIDACIONES
   ========================= */

function limpiarFormulario() {
  form.nombre = ""
  form.tipo = ""
  form.descripcion = ""
  form.instructor = ""
  form.ubicacion = ""
  form.fecha = ""
  form.horaInicio = ""
  form.horaFin = ""
  form.capacidadMax = 15
  form.estado = "activa"
  idEditando.value = null

  // ✅ limpiar errores al reset
  limpiarErrores()
}

async function inicializarClases() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const res = await fetch("/data/Gestion_clase.json")
    const data = await res.json()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data.clases))
  }
}

function cargarClases() {
  clases.value = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
}

function persistir() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clases.value))
}

function generarId() {
  return String(clases.value.length + 1).padStart(3, "0")
}

function guardarClase() {
  // ✅ Se valida ANTES (ya lo hace enviarFormulario), pero por seguridad lo mantenemos
  if (!validarFormulario()) return

  const hora = `${form.horaInicio}-${form.horaFin}`

  const clase = {
    id: idEditando.value || generarId(),
    nombre: form.nombre,
    tipo: form.tipo,
    instructor: form.instructor,
    fecha: form.fecha || "",
    hora,
    ubicacion: form.ubicacion,
    capacidad: `0/${form.capacidadMax}`,
    estado: form.estado,
    descripcion: form.descripcion,
  }

  if (idEditando.value) {
    clases.value = clases.value.map((c) => (c.id === idEditando.value ? clase : c))
    idEditando.value = null
  } else {
    clases.value.push(clase)
  }

  persistir()
  limpiarFormulario()
}

function eliminarClase(id) {
  clases.value = clases.value.filter((c) => c.id !== id)
  persistir()
}

function editarClase(c) {
  const [inicio, fin] = (c.hora || "").split("-")

  form.nombre = c.nombre
  form.tipo = c.tipo
  form.instructor = c.instructor
  form.ubicacion = c.ubicacion
  form.fecha = c.fecha || ""
  form.horaInicio = inicio || ""
  form.horaFin = fin || ""
  form.estado = c.estado || "activa"
  form.descripcion = c.descripcion || ""

  const capTotal = String(c.capacidad || "").split("/")[1]
  form.capacidadMax = capTotal ? Number(capTotal) : 15

  idEditando.value = c.id

  // ✅ limpiar errores al editar
  limpiarErrores()
}

const clasesFiltradas = computed(() => {
  const q = (busqueda.value || "").toLowerCase()
  if (!q) return clases.value

  return clases.value.filter((c) => {
    return (
      (c.nombre || "").toLowerCase().includes(q) ||
      (c.tipo || "").toLowerCase().includes(q) ||
      (c.instructor || "").toLowerCase().includes(q)
    )
  })
})

onMounted(async () => {
  await inicializarClases()
  cargarClases()
})
</script>

<!-- ✅ Si NO quieres tocar tu CSS externo, puedes dejar esto aquí.
     Si prefieres, mueve estas reglas a gestionar_clases.css -->
<style scoped>
.error-msg {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #d11;
}
</style>
