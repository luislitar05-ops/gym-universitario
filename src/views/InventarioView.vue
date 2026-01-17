<template>
  <header class="encabezado">
    <h1>Gimnasio ULEAM</h1>
    <div class="usuario-info">Universidad Laica Eloy Alfaro de Manabí</div>
  </header>

  <main class="contenido">
    <section class="titulo-seccion">
      <h2>Gestión de Inventario</h2>
    </section>

    <!-- FORMULARIO -->
    <div class="formulario-inventario">
      <h3>Agregar Nuevo Item al Inventario</h3>

      <!-- ✅ SOLO se cambió el submit para pasar por validación -->
      <form @submit.prevent="enviarFormulario" @reset="limpiarFormulario">
        <div class="seccion-formulario">
          <h4 class="titulo-seccion-formulario">Información Básica</h4>

          <div class="form-fila">
            <div class="input-group">
              <label>Nombre del Item *</label>
              <input type="text" v-model="form.nombre" required />
              <!-- ✅ error -->
              <small v-if="errores.nombre" class="error-msg">{{ errores.nombre }}</small>
            </div>

            <div class="input-group">
              <label>Categoría *</label>
              <select v-model="form.categoria" required>
                <option value="">Seleccionar</option>
                <option v-for="c in categorias" :key="c">{{ c }}</option>
              </select>
              <!-- ✅ error -->
              <small v-if="errores.categoria" class="error-msg">{{ errores.categoria }}</small>
            </div>
          </div>
        </div>

        <div class="seccion-formulario">
          <h4 class="titulo-seccion-formulario">Control de Stock</h4>

          <div class="form-fila">
            <div class="input-group">
              <label>Cantidad *</label>
              <input type="number" v-model.number="form.cantidad" required />
              <!-- ✅ error -->
              <small v-if="errores.cantidad" class="error-msg">{{ errores.cantidad }}</small>
            </div>

            <div class="input-group">
              <label>Stock Mínimo *</label>
              <input type="number" v-model.number="form.minimo" required />
              <!-- ✅ error -->
              <small v-if="errores.minimo" class="error-msg">{{ errores.minimo }}</small>
            </div>

            <div class="input-group">
              <label>Ubicación</label>
              <input type="text" v-model="form.ubicacion" />
              <!-- (opcional, sin error) -->
            </div>
          </div>
        </div>

        <div class="seccion-formulario">
          <h4 class="titulo-seccion-formulario">Estado</h4>

          <div class="form-fila">
            <div class="input-group">
              <label>Estado *</label>
              <select v-model="form.estado" required>
                <option value="">Seleccionar</option>
                <option v-for="e in estados" :key="e">{{ e }}</option>
              </select>
              <!-- ✅ error -->
              <small v-if="errores.estado" class="error-msg">{{ errores.estado }}</small>
            </div>

            <div class="input-group">
              <label>Próximo Mantenimiento</label>
              <input type="date" v-model="form.mantenimiento" />
              <!-- ✅ error (solo si viene llena y es inválida/pasada según regla) -->
              <small v-if="errores.mantenimiento" class="error-msg">{{ errores.mantenimiento }}</small>
            </div>
          </div>
        </div>

        <div class="botones-formulario">
          <button class="btn-guardar">
            {{ editandoId ? "Guardar Cambios" : "Guardar Item" }}
          </button>
          <button type="reset" class="btn-cancelar">Limpiar</button>
        </div>
      </form>
    </div>

    <!-- BUSCADOR -->
    <div class="buscador-tabla">
      <div class="input-group">
        <label>Buscar item:</label>
        <input type="text" v-model="filtroTexto" />
      </div>

      <div class="input-group">
        <label>Categoría:</label>
        <select v-model="filtroCategoria">
          <option value="">Todas</option>
          <option v-for="c in categorias" :key="c">{{ c }}</option>
        </select>
      </div>

      <div class="input-group">
        <label>Estado:</label>
        <select v-model="filtroEstado">
          <option value="">Todos</option>
          <option v-for="e in estados" :key="e">{{ e }}</option>
        </select>
      </div>

      <button class="btn-consultar">Consultar</button>
    </div>

    <!-- TABLA -->
    <table class="tabla-inventario">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nombre</th>
          <th>Categoría</th>
          <th>Cantidad</th>
          <th>Stock Mínimo</th>
          <th>Ubicación</th>
          <th>Estado</th>
          <th>Mantenimiento</th>
          <th>Acciones</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="i in inventarioFiltrado" :key="i.id">
          <td>{{ i.id }}</td>
          <td>{{ i.nombre }}</td>
          <td>{{ i.categoria }}</td>
          <td>{{ i.cantidad }}</td>
          <td>{{ i.minimo }}</td>
          <td>{{ i.ubicacion || "-" }}</td>
          <td><span class="badge" :class="i.estado">{{ i.estado }}</span></td>
          <td>{{ i.mantenimiento || "-" }}</td>
          <td>
            <a href="#" class="editar" @click.prevent="editar(i)">Editar</a> |
            <a href="#" class="eliminar" @click.prevent="eliminar(i.id)">Eliminar</a>
          </td>
        </tr>
      </tbody>
    </table>
  </main>
</template>

<script setup>
/* 🔗 IMPORT DEL CSS (EL TUYO) */
import "../assets/gestion_inventario.css"

import { ref, reactive, computed, onMounted } from "vue"

const inventario = ref([])
const categorias = ref([])
const estados = ref([])
const editandoId = ref(null)

const form = reactive({
  nombre: "",
  categoria: "",
  cantidad: 0,
  minimo: 0,
  ubicacion: "",
  estado: "",
  mantenimiento: "",
})

/* =========================
   ✅ VALIDACIONES (AGREGADO)
   ========================= */
const errores = reactive({
  nombre: "",
  categoria: "",
  cantidad: "",
  minimo: "",
  estado: "",
  mantenimiento: "",
})

function limpiarErrores() {
  errores.nombre = ""
  errores.categoria = ""
  errores.cantidad = ""
  errores.minimo = ""
  errores.estado = ""
  errores.mantenimiento = ""
}

function validarFormulario() {
  limpiarErrores()
  let ok = true

  // Nombre
  const nombre = (form.nombre || "").trim()
  if (!nombre) {
    errores.nombre = "El nombre del item es obligatorio."
    ok = false
  } else if (nombre.length < 2) {
    errores.nombre = "El nombre debe tener al menos 2 caracteres."
    ok = false
  } else if (nombre.length > 60) {
    errores.nombre = "El nombre no debe superar 60 caracteres."
    ok = false
  }

  // Categoría
  if (!form.categoria) {
    errores.categoria = "Selecciona una categoría."
    ok = false
  }

  // Cantidad
  const cant = Number(form.cantidad)
  if (form.cantidad === null || form.cantidad === "" || Number.isNaN(cant)) {
    errores.cantidad = "La cantidad es obligatoria."
    ok = false
  } else if (!Number.isInteger(cant)) {
    errores.cantidad = "La cantidad debe ser un número entero."
    ok = false
  } else if (cant < 0) {
    errores.cantidad = "La cantidad no puede ser negativa."
    ok = false
  }

  // Stock mínimo
  const min = Number(form.minimo)
  if (form.minimo === null || form.minimo === "" || Number.isNaN(min)) {
    errores.minimo = "El stock mínimo es obligatorio."
    ok = false
  } else if (!Number.isInteger(min)) {
    errores.minimo = "El stock mínimo debe ser un número entero."
    ok = false
  } else if (min < 0) {
    errores.minimo = "El stock mínimo no puede ser negativo."
    ok = false
  }

  // Regla útil: mínimo no debe ser mayor a cantidad
  if (!Number.isNaN(cant) && !Number.isNaN(min) && Number.isInteger(cant) && Number.isInteger(min)) {
    if (min > cant) {
      errores.minimo = "El stock mínimo no puede ser mayor que la cantidad."
      ok = false
    }
  }

  // Estado
  if (!form.estado) {
    errores.estado = "Selecciona un estado."
    ok = false
  }

  // Mantenimiento (opcional): si viene, que no sea pasado
  if (form.mantenimiento) {
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    const fechaMant = new Date(form.mantenimiento + "T00:00:00")
    if (Number.isNaN(fechaMant.getTime())) {
      errores.mantenimiento = "La fecha de mantenimiento no es válida."
      ok = false
    } else if (fechaMant < hoy) {
      errores.mantenimiento = "La fecha de mantenimiento no puede ser pasada."
      ok = false
    }
  }

  return ok
}

function enviarFormulario() {
  if (!validarFormulario()) return
  guardarInventario()
}
/* =========================
   ✅ FIN VALIDACIONES
   ========================= */

const filtroTexto = ref("")
const filtroCategoria = ref("")
const filtroEstado = ref("")

onMounted(async () => {
  if (!localStorage.getItem("inventario_gym")) {
    const res = await fetch("/data/Gestion_inventario.json")
    const data = await res.json()
    inventario.value = data.inventario
    categorias.value = data.categorias
    estados.value = data.estados
    localStorage.setItem("inventario_gym", JSON.stringify(inventario.value))
  } else {
    inventario.value = JSON.parse(localStorage.getItem("inventario_gym"))
    const res = await fetch("/data/Gestion_inventario.json")
    const data = await res.json()
    categorias.value = data.categorias
    estados.value = data.estados
  }
})

function guardarInventario() {
  // ✅ Se valida ANTES (ya lo hace enviarFormulario), pero por seguridad lo mantenemos
  if (!validarFormulario()) return

  if (editandoId.value) {
    const item = inventario.value.find((i) => i.id === editandoId.value)
    Object.assign(item, form)
    editandoId.value = null
  } else {
    inventario.value.push({
      id: Date.now().toString(),
      ...form,
    })
  }
  localStorage.setItem("inventario_gym", JSON.stringify(inventario.value))
  limpiarFormulario()
}

function editar(i) {
  Object.assign(form, i)
  editandoId.value = i.id

  // ✅ limpiar errores al editar
  limpiarErrores()
}

function eliminar(id) {
  if (!confirm("¿Eliminar item?")) return
  inventario.value = inventario.value.filter((i) => i.id !== id)
  localStorage.setItem("inventario_gym", JSON.stringify(inventario.value))
}

function limpiarFormulario() {
  Object.assign(form, {
    nombre: "",
    categoria: "",
    cantidad: 0,
    minimo: 0,
    ubicacion: "",
    estado: "",
    mantenimiento: "",
  })
  editandoId.value = null

  // ✅ limpiar errores al reset
  limpiarErrores()
}

const inventarioFiltrado = computed(() =>
  inventario.value.filter(
    (i) =>
      (!filtroTexto.value ||
        i.nombre.toLowerCase().includes((filtroTexto.value || "").toLowerCase())) &&
      (!filtroCategoria.value || i.categoria === filtroCategoria.value) &&
      (!filtroEstado.value || i.estado === filtroEstado.value)
  )
)
</script>

<!-- ✅ Si NO quieres tocar tu CSS externo, puedes dejar esto aquí.
     Si prefieres, mueve estas reglas a gestion_inventario.css -->
<style scoped>
.error-msg {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #d11;
}
</style>
