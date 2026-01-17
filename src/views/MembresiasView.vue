<template>
  <header class="encabezado">
    <h1>Gimnasio ULEAM</h1>
    <div class="usuario-info">Universidad Laica Eloy Alfaro de Manabí</div>
  </header>

  <main class="contenido">
    <section class="titulo-seccion">
      <h2>Gestión de Membresías</h2>
    </section>

    <div class="formulario-agregar">
      <h3>Agregar Nueva Membresía</h3>

      <!-- ✅ SOLO se cambió el submit para pasar por validación -->
      <form @submit.prevent="enviarFormulario">
        <div class="form-fila">
          <div class="input-group">
            <label>Nombre *</label>
            <input type="text" id="nombre" v-model.trim="form.nombre" />
            <!-- ✅ error -->
            <small v-if="errores.nombre" class="error-msg">{{ errores.nombre }}</small>
          </div>

          <div class="input-group">
            <label>Duración *</label>
            <select id="tipo" v-model="form.duracion">
              <option value="">Seleccione</option>
              <option v-for="d in duraciones" :key="d" :value="d">
                {{ d }}
              </option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.duracion" class="error-msg">{{ errores.duracion }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group">
            <label>Precio *</label>
            <input type="number" id="precio" v-model.number="form.precio" />
            <!-- ✅ error -->
            <small v-if="errores.precio" class="error-msg">{{ errores.precio }}</small>
          </div>

          <div class="input-group">
            <label>Estado *</label>
            <select id="estado" v-model="form.estado">
              <option value="">Seleccione</option>
              <option v-for="e in estados" :key="e" :value="e">
                {{ e }}
              </option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.estado" class="error-msg">{{ errores.estado }}</small>
          </div>
        </div>

        <div class="botones-formulario">
          <button class="btn-guardar">
            {{ editandoId ? "Guardar Cambios" : "Guardar Membresía" }}
          </button>

          <button type="reset" class="btn-cancelar" @click="limpiarFormulario">
            Limpiar Formulario
          </button>
        </div>
      </form>
    </div>

    <div class="buscador-tabla">
      <input
        type="text"
        id="buscar-tabla"
        placeholder="Buscar membresía"
        v-model.trim="buscarTexto"
      />
      <button type="button" class="btn-consultar" @click="consultarMembresia">
        Consultar
      </button>
    </div>

    <section class="tabla-container">
      <table class="tabla-membresias">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Duración</th>
            <th>Precio</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody id="tabla-body">
          <tr v-for="m in listaMostrada" :key="m.id">
            <td>{{ m.id }}</td>
            <td>{{ m.nombre }}</td>
            <td>{{ m.duracion }}</td>
            <td>${{ Number(m.precio).toFixed(2) }}</td>
            <td>
              <span class="badge" :class="m.estado">{{ m.estado }}</span>
            </td>
            <td>
              <a href="#" @click.prevent="editarMembresia(m.id)">Editar</a> |
              <a href="#" @click.prevent="eliminarMembresia(m.id)">Eliminar</a>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<script setup>
// ✅ Conexión con CSS (archivo separado)
import "../assets/Gestion_membresia.css"

import { ref, reactive, computed, onMounted } from "vue"

const membresias = ref([])
const duraciones = ref([])
const estados = ref([])
const editandoId = ref(null)

const buscarTexto = ref("")

const form = reactive({
  nombre: "",
  duracion: "",
  precio: null,
  estado: "",
})

/* =========================
   ✅ VALIDACIONES (AGREGADO)
   ========================= */
const errores = reactive({
  nombre: "",
  duracion: "",
  precio: "",
  estado: "",
})

function limpiarErrores() {
  errores.nombre = ""
  errores.duracion = ""
  errores.precio = ""
  errores.estado = ""
}

function validarFormulario() {
  limpiarErrores()
  let ok = true

  // Nombre
  const nombre = (form.nombre || "").trim()
  if (!nombre) {
    errores.nombre = "El nombre es obligatorio."
    ok = false
  } else if (nombre.length < 3) {
    errores.nombre = "El nombre debe tener al menos 3 caracteres."
    ok = false
  } else if (nombre.length > 50) {
    errores.nombre = "El nombre no debe superar 50 caracteres."
    ok = false
  }

  // Duración
  if (!form.duracion) {
    errores.duracion = "Selecciona una duración."
    ok = false
  }

  // Precio
  const precioNum = Number(form.precio)
  if (form.precio === null || form.precio === "" || Number.isNaN(precioNum)) {
    errores.precio = "El precio es obligatorio."
    ok = false
  } else if (precioNum <= 0) {
    errores.precio = "El precio debe ser mayor a 0."
    ok = false
  } else if (precioNum > 9999.99) {
    errores.precio = "El precio no debe superar 9999.99."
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
  guardarMembresia()
}
/* =========================
   ✅ FIN VALIDACIONES
   ========================= */

onMounted(async () => {
  const res = await fetch("/data/Gestion_membresia.json")
  const data = await res.json()

  duraciones.value = data.duraciones
  estados.value = data.estados

  const local = localStorage.getItem("membresias")
  if (local) {
    membresias.value = JSON.parse(local)
  } else {
    membresias.value = data.membresias
    localStorage.setItem("membresias", JSON.stringify(membresias.value))
  }
})

const listaMostrada = computed(() => {
  const texto = buscarTexto.value.toLowerCase().trim()
  if (!texto) return membresias.value
  return membresias.value.filter((m) => m.nombre.toLowerCase().includes(texto))
})

function guardarMembresia() {
  // ✅ Se valida ANTES (ya lo hace enviarFormulario), pero por seguridad lo mantenemos
  if (!validarFormulario()) return

  const nombre = form.nombre.trim()
  const duracion = form.duracion
  const precio = form.precio
  const estado = form.estado

  if (editandoId.value) {
    const index = membresias.value.findIndex((m) => m.id === editandoId.value)
    membresias.value[index] = {
      id: editandoId.value,
      nombre,
      duracion,
      precio: parseFloat(precio),
      estado,
    }
    editandoId.value = null
  } else {
    membresias.value.push({
      id: Date.now().toString(),
      nombre,
      duracion,
      precio: parseFloat(precio),
      estado,
    })
  }

  localStorage.setItem("membresias", JSON.stringify(membresias.value))
  limpiarFormulario()
  alert("Membresía guardada correctamente")
}

function editarMembresia(id) {
  const m = membresias.value.find((x) => x.id === id)
  if (!m) return

  form.nombre = m.nombre
  form.duracion = m.duracion
  form.precio = m.precio
  form.estado = m.estado

  editandoId.value = id

  // ✅ limpiar errores al editar
  limpiarErrores()
}

function eliminarMembresia(id) {
  if (!confirm("¿Desea eliminar esta membresía?")) return
  membresias.value = membresias.value.filter((m) => m.id !== id)
  localStorage.setItem("membresias", JSON.stringify(membresias.value))
}

function consultarMembresia() {
  // En Vue no hace falta “recargar tabla”, el computed ya filtra
  // pero lo dejamos por compatibilidad con tu botón
}

function limpiarFormulario() {
  form.nombre = ""
  form.duracion = ""
  form.precio = null
  form.estado = ""
  editandoId.value = null

  // ✅ limpiar errores al reset
  limpiarErrores()
}
</script>

<!-- ✅ Si NO quieres tocar tu CSS externo, puedes dejar esto aquí.
     Si prefieres, mueve estas reglas a Gestion_membresia.css -->
<style scoped>
.error-msg {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #d11;
}
</style>
