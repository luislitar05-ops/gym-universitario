<script setup>
import "../assets/notificacion_comunicados.css"
import { computed, onMounted, reactive, ref } from "vue"

const STORAGE_KEY = "notificaciones"

// estado
const notificaciones = ref([])
const editandoId = ref(null)

// formulario
const form = reactive({
  titulo: "",
  tipo: "",
  mensaje: "",
  destinatarios: "",
  prioridad: "normal",
  envioInmediato: true,
  fechaEnvio: ""
})

// filtros
const busqueda = ref("")
const filtroTipo = ref("")
const filtroFecha = ref("")

/* =========================
   ✅ VALIDACIONES (AGREGADO)
   ========================= */
const errores = reactive({
  titulo: "",
  tipo: "",
  mensaje: "",
  destinatarios: "",
  fechaEnvio: ""
})

function limpiarErrores() {
  errores.titulo = ""
  errores.tipo = ""
  errores.mensaje = ""
  errores.destinatarios = ""
  errores.fechaEnvio = ""
}

function validarFormulario() {
  limpiarErrores()
  let ok = true

  // Título
  const titulo = (form.titulo || "").trim()
  if (!titulo) {
    errores.titulo = "El título es obligatorio."
    ok = false
  } else if (titulo.length < 3) {
    errores.titulo = "El título debe tener al menos 3 caracteres."
    ok = false
  } else if (titulo.length > 80) {
    errores.titulo = "El título no debe superar 80 caracteres."
    ok = false
  }

  // Tipo
  if (!form.tipo) {
    errores.tipo = "Selecciona un tipo."
    ok = false
  }

  // Mensaje
  const mensaje = (form.mensaje || "").trim()
  if (!mensaje) {
    errores.mensaje = "El mensaje es obligatorio."
    ok = false
  } else if (mensaje.length < 5) {
    errores.mensaje = "El mensaje debe tener al menos 5 caracteres."
    ok = false
  } else if (mensaje.length > 500) {
    errores.mensaje = "El mensaje no debe superar 500 caracteres."
    ok = false
  }

  // Destinatarios
  if (!form.destinatarios) {
    errores.destinatarios = "Selecciona los destinatarios."
    ok = false
  }

  // Programación (si NO es inmediato)
  if (!form.envioInmediato) {
    const fecha = (form.fechaEnvio || "").trim()
    if (!fecha) {
      errores.fechaEnvio = "Selecciona fecha y hora de envío."
      ok = false
    } else {
      // datetime-local -> "YYYY-MM-DDTHH:mm"
      const programada = new Date(fecha)
      const ahora = new Date()

      // valida fecha válida
      if (Number.isNaN(programada.getTime())) {
        errores.fechaEnvio = "La fecha y hora de envío no es válida."
        ok = false
      } else if (programada < ahora) {
        errores.fechaEnvio = "La fecha y hora programada no puede ser pasada."
        ok = false
      }
    }
  }

  return ok
}

function enviarFormulario() {
  if (!validarFormulario()) return
  guardarNotificacion()
}
/* =========================
   ✅ FIN VALIDACIONES
   ========================= */

/* ================= INIT ================= */
async function inicializarDatos() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const res = await fetch("/data/Notificacion_comunicados.json")
    const data = await res.json()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }
}

function cargar() {
  notificaciones.value = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
}

function persistir() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notificaciones.value))
}

/* ================= UTILS ================= */
function limpiarFormulario() {
  form.titulo = ""
  form.tipo = ""
  form.mensaje = ""
  form.destinatarios = ""
  form.prioridad = "normal"
  form.envioInmediato = true
  form.fechaEnvio = ""
  editandoId.value = null

  // ✅ limpiar errores al reset
  limpiarErrores()
}

function capitalize(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

/* ================= GUARDAR ================= */
function guardarNotificacion() {
  // ✅ Se valida ANTES (ya lo hace enviarFormulario), pero por seguridad lo mantenemos
  if (!validarFormulario()) return

  const fechaEnvio = form.envioInmediato ? new Date().toLocaleString() : form.fechaEnvio

  if (editandoId.value) {
    const index = notificaciones.value.findIndex((n) => n.id === editandoId.value)
    notificaciones.value[index] = {
      ...notificaciones.value[index],
      ...form,
      fechaEnvio,
      estado: "Enviado",
    }
  } else {
    notificaciones.value.push({
      id: Date.now().toString(),
      ...form,
      fechaEnvio,
      estado: "Enviado",
    })
  }

  persistir()
  limpiarFormulario()
  alert("Notificación guardada correctamente")
}

/* ================= EDITAR ================= */
function editarNotificacion(id) {
  const n = notificaciones.value.find((n) => n.id === id)
  if (!n) return

  form.titulo = n.titulo
  form.tipo = n.tipo
  form.mensaje = n.mensaje
  form.destinatarios = n.destinatarios
  form.prioridad = n.prioridad

  // Si tiene una fecha programada (datetime-local), asumimos NO inmediato
  // Si venía con formato localeString, igual permitimos editar como programado
  form.envioInmediato = false
  form.fechaEnvio = n.fechaEnvio

  editandoId.value = id

  // ✅ limpiar errores al editar
  limpiarErrores()
}

/* ================= ELIMINAR ================= */
function eliminarNotificacion(id) {
  if (!confirm("¿Desea eliminar esta notificación?")) return
  notificaciones.value = notificaciones.value.filter((n) => n.id !== id)
  persistir()
}

/* ================= FILTROS ================= */
const notificacionesFiltradas = computed(() =>
  notificaciones.value.filter(
    (n) =>
      (!busqueda.value || n.titulo.toLowerCase().includes(busqueda.value.toLowerCase())) &&
      (!filtroTipo.value || n.tipo === filtroTipo.value) &&
      (!filtroFecha.value || n.fechaEnvio.startsWith(filtroFecha.value))
  )
)

onMounted(async () => {
  await inicializarDatos()
  cargar()
})
</script>

<template>
  <section class="contenido">
    <section class="titulo-seccion">
      <h2>Notificaciones y Comunicados</h2>
    </section>

    <!-- FORMULARIO -->
    <div class="formulario-notificacion">
      <h3>Crear Nueva Notificación</h3>

      <!-- ✅ SOLO se cambió submit para pasar por validación -->
      <form @submit.prevent="enviarFormulario" @reset="limpiarFormulario">
        <div class="form-fila">
          <div class="input-group">
            <label>Título *</label>
            <input v-model="form.titulo" />
            <!-- ✅ error -->
            <small v-if="errores.titulo" class="error-msg">{{ errores.titulo }}</small>
          </div>

          <div class="input-group">
            <label>Tipo *</label>
            <select v-model="form.tipo">
              <option value="">Seleccionar</option>
              <option value="recordatorio">Recordatorio</option>
              <option value="anuncio">Anuncio</option>
              <option value="mantenimiento">Mantenimiento</option>
              <option value="promocion">Promoción</option>
              <option value="importante">Importante</option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.tipo" class="error-msg">{{ errores.tipo }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group mensaje">
            <label>Mensaje *</label>
            <textarea v-model="form.mensaje" rows="4" maxlength="500"></textarea>
            <span class="hint">{{ form.mensaje.length }}/500 caracteres</span>
            <!-- ✅ error -->
            <small v-if="errores.mensaje" class="error-msg">{{ errores.mensaje }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group">
            <label>Destinatarios *</label>
            <select v-model="form.destinatarios">
              <option value="">Seleccionar</option>
              <option value="Clientes">Clientes</option>
              <option value="Entrenadores">Entrenadores</option>
              <option value="Todos">Todos</option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.destinatarios" class="error-msg">{{ errores.destinatarios }}</small>
          </div>

          <div class="input-group">
            <label>Prioridad</label>
            <select v-model="form.prioridad">
              <option value="normal">Normal</option>
              <option value="alta">Alta</option>
              <option value="urgente">Urgente</option>
            </select>
          </div>
        </div>

        <!-- PROGRAMACIÓN -->
        <div class="form-fila">
          <div class="input-group">
            <label>
              <input type="checkbox" v-model="form.envioInmediato" />
              Envío inmediato
            </label>
          </div>

          <div class="input-group programacion" v-if="!form.envioInmediato">
            <label>Programar envío</label>
            <input type="datetime-local" v-model="form.fechaEnvio" />
            <!-- ✅ error -->
            <small v-if="errores.fechaEnvio" class="error-msg">{{ errores.fechaEnvio }}</small>
          </div>
        </div>

        <div class="botones-formulario">
          <button type="submit" class="btn-enviar">
            {{ editandoId ? "Guardar Cambios" : "Enviar Notificación" }}
          </button>
          <button type="reset" class="btn-cancelar">Limpiar</button>
        </div>
      </form>
    </div>

    <!-- BUSCADOR -->
    <div class="buscador-tabla">
      <div class="input-group">
        <label>Buscar por título</label>
        <input v-model="busqueda" placeholder="Ej: Recordatorio" />
      </div>

      <div class="input-group">
        <label>Filtrar por tipo</label>
        <select v-model="filtroTipo">
          <option value="">Todos</option>
          <option value="recordatorio">Recordatorio</option>
          <option value="anuncio">Anuncio</option>
          <option value="mantenimiento">Mantenimiento</option>
          <option value="promocion">Promoción</option>
          <option value="importante">Importante</option>
        </select>
      </div>

      <div class="input-group">
        <label>Filtrar por fecha</label>
        <input type="date" v-model="filtroFecha" />
      </div>
    </div>

    <!-- TABLA -->
    <section class="tabla-container">
      <table class="tabla-notificaciones">
        <thead>
          <tr>
            <th>ID</th>
            <th>Título</th>
            <th>Tipo</th>
            <th>Destinatarios</th>
            <th>Fecha Envío</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="n in notificacionesFiltradas" :key="n.id">
            <td>{{ n.id }}</td>
            <td>{{ n.titulo }}</td>
            <td>
              <span class="badge" :class="n.tipo">{{ capitalize(n.tipo) }}</span>
            </td>
            <td>{{ n.destinatarios }}</td>
            <td>{{ n.fechaEnvio }}</td>
            <td>
              <span class="estado enviado">{{ n.estado }}</span>
            </td>
            <td>
              <a href="#" class="editar" @click.prevent="editarNotificacion(n.id)">Editar</a>
              |
              <a href="#" class="eliminar" @click.prevent="eliminarNotificacion(n.id)">Eliminar</a>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </section>
</template>

<!-- ✅ Si NO quieres tocar tu CSS externo, puedes dejar esto aquí.
     Si prefieres, mueve estas reglas a notificacion_comunicados.css -->
<style scoped>
.error-msg {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #d11;
}
</style>
