<template>
  <header class="encabezado">
    <h1>Gimnasio ULEAM</h1>
    <div class="usuario-info">Universidad Laica Eloy Alfaro de Manabí</div>
  </header>

  <main class="contenido">
    <section class="titulo-seccion">
      <h2>Gestión de Pagos</h2>
    </section>

    <!-- Formulario -->
    <div class="formulario-agregar">
      <h3>Registrar Nuevo Pago</h3>

      <!-- ✅ SOLO se cambió el submit para pasar por validación -->
      <form id="formPagos" @submit.prevent="enviarFormulario" @reset="limpiarFormulario">
        <div class="form-fila">
          <div class="input-group">
            <label for="cedula">Cédula Cliente *</label>
            <input
              type="text"
              id="cedula"
              v-model.trim="form.cedula"
              required
              placeholder="Ingrese cédula (10 dígitos)"
              maxlength="10"
            />
            <!-- ✅ error -->
            <small v-if="errores.cedula" class="error-msg">{{ errores.cedula }}</small>
          </div>

          <div class="input-group">
            <label for="cliente">Nombre Cliente *</label>
            <input
              type="text"
              id="cliente"
              v-model.trim="form.cliente"
              required
              placeholder="Ingrese nombre completo"
            />
            <!-- ✅ error -->
            <small v-if="errores.cliente" class="error-msg">{{ errores.cliente }}</small>
          </div>

          <div class="input-group">
            <label for="membresia">Membresía *</label>
            <select id="membresia" v-model="form.membresia" required>
              <option value="">Seleccionar membresía</option>
              <option value="Básica">Básica - 1 Mes</option>
              <option value="Premium">Premium - 3 Meses</option>
              <option value="VIP">VIP - 1 Año</option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.membresia" class="error-msg">{{ errores.membresia }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group">
            <label for="monto">Monto ($) *</label>
            <input
              type="number"
              id="monto"
              v-model.number="form.monto"
              required
              min="0"
              step="0.01"
              placeholder="0.00"
            />
            <!-- ✅ error -->
            <small v-if="errores.monto" class="error-msg">{{ errores.monto }}</small>
          </div>

          <div class="input-group">
            <label for="fecha-pago">Fecha de Pago *</label>
            <input type="date" id="fecha-pago" v-model="form.fecha" required />
            <!-- ✅ error -->
            <small v-if="errores.fecha" class="error-msg">{{ errores.fecha }}</small>
          </div>

          <div class="input-group">
            <label for="metodo-pago">Método de Pago *</label>
            <select id="metodo-pago" v-model="form.metodo" required>
              <option value="">Seleccionar método</option>
              <option value="Efectivo">Efectivo</option>
              <option value="Tarjeta">Tarjeta</option>
              <option value="Transferencia">Transferencia</option>
            </select>
            <!-- ✅ error -->
            <small v-if="errores.metodo" class="error-msg">{{ errores.metodo }}</small>
          </div>
        </div>

        <div class="form-fila">
          <div class="input-group observaciones">
            <label for="observaciones">Observaciones</label>
            <textarea
              id="observaciones"
              v-model.trim="form.observaciones"
              rows="3"
              placeholder="Notas adicionales sobre el pago"
            ></textarea>
            <!-- Observaciones es opcional: no error -->
          </div>
        </div>

        <div class="botones-formulario">
          <button type="submit" class="btn-guardar">
            {{ idEditando ? "Guardar Cambios" : "Registrar Pago" }}
          </button>
          <button type="reset" class="btn-cancelar">Limpiar Formulario</button>
        </div>
      </form>
    </div>

    <!-- Buscador -->
    <div class="buscador-tabla">
      <div class="input-group">
        <label for="buscar-tabla">Buscar pago por cédula o nombre:</label>
        <input
          type="text"
          id="buscar-tabla"
          v-model.trim="busqueda"
          placeholder="Ejemplo: 1314256789 o Juan Pérez"
        />
      </div>
      <button class="btn-consultar" @click="aplicarFiltro">Consultar</button>
    </div>

    <!-- Tabla -->
    <section class="tabla-container">
      <table class="tabla-pagos">
        <thead>
          <tr>
            <th>ID</th>
            <th>Cédula</th>
            <th>Cliente</th>
            <th>Membresía</th>
            <th>Monto</th>
            <th>Fecha Pago</th>
            <th>Método</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody id="cuerpo-tabla">
          <tr v-for="(pago, index) in pagosFiltrados" :key="index">
            <td>{{ index + 1 }}</td>
            <td>{{ pago.cedula }}</td>
            <td>{{ pago.cliente }}</td>
            <td>{{ pago.membresia }}</td>
            <td>${{ Number(pago.monto).toFixed(2) }}</td>
            <td>{{ pago.fecha }}</td>
            <td>
              <span class="badge" :class="(pago.metodo || '').toLowerCase()">
                {{ pago.metodo }}
              </span>
            </td>
            <td>
              <a href="#" class="editar" @click.prevent="editarPago(index)">Editar</a>
              |
              <a href="#" class="eliminar" @click.prevent="eliminarPago(index)">Eliminar</a>
            </td>
          </tr>

          <tr v-if="pagosFiltrados.length === 0">
            <td colspan="8">No hay pagos para mostrar.</td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<script setup>
/* ✅ CONEXIÓN CON EL CSS EXTERNO (MISMO ESTILO QUE TU EJEMPLO) */
import "../assets/pagos.css"

import { computed, onMounted, reactive, ref } from "vue"

const STORAGE_KEY = "pagos"

// estado
const pagos = ref([])
const idEditando = ref(null)
const busqueda = ref("")
const filtroAplicado = ref(false)

// formulario
const form = reactive({
  cedula: "",
  cliente: "",
  membresia: "",
  monto: null,
  fecha: "",
  metodo: "",
  observaciones: "",
})

/* =========================
   ✅ VALIDACIONES (AGREGADO)
   ========================= */
const errores = reactive({
  cedula: "",
  cliente: "",
  membresia: "",
  monto: "",
  fecha: "",
  metodo: "",
})

function limpiarErrores() {
  errores.cedula = ""
  errores.cliente = ""
  errores.membresia = ""
  errores.monto = ""
  errores.fecha = ""
  errores.metodo = ""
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

  // Cliente
  if (!form.cliente) {
    errores.cliente = "El nombre del cliente es obligatorio."
    ok = false
  } else if (form.cliente.length < 3) {
    errores.cliente = "El nombre debe tener al menos 3 caracteres."
    ok = false
  } else if (!soloLetrasEspacios(form.cliente)) {
    errores.cliente = "El nombre solo debe contener letras y espacios."
    ok = false
  }

  // Membresía
  if (!form.membresia) {
    errores.membresia = "Selecciona una membresía."
    ok = false
  }

  // Monto
  const montoNum = Number(form.monto)
  if (form.monto === null || form.monto === "" || Number.isNaN(montoNum)) {
    errores.monto = "El monto es obligatorio."
    ok = false
  } else if (montoNum <= 0) {
    errores.monto = "El monto debe ser mayor a $0.00."
    ok = false
  }

  // Fecha
  if (!form.fecha) {
    errores.fecha = "La fecha de pago es obligatoria."
    ok = false
  } else {
    // opcional: evitar fechas futuras
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    const fechaPago = new Date(form.fecha + "T00:00:00")
    if (fechaPago > hoy) {
      errores.fecha = "La fecha de pago no puede ser futura."
      ok = false
    }
  }

  // Método
  if (!form.metodo) {
    errores.metodo = "Selecciona un método de pago."
    ok = false
  }

  return ok
}

function enviarFormulario() {
  if (!validarFormulario()) return
  guardarPago()
}
/* =========================
   ✅ FIN VALIDACIONES
   ========================= */

function limpiarFormulario() {
  form.cedula = ""
  form.cliente = ""
  form.membresia = ""
  form.monto = null
  form.fecha = ""
  form.metodo = ""
  form.observaciones = ""
  idEditando.value = null

  // ✅ limpiar errores al reset
  limpiarErrores()
}

// 1) Inicializar datos (solo la primera vez)
async function inicializarDatos() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    // ✅ igual que tu ejemplo: se carga desde /data/...
    const res = await fetch("/data/Pagos.json")
    const data = await res.json()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }
}

// 2) Cargar pagos desde localStorage
function cargarPagos() {
  pagos.value = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
}

// Util: guardar en localStorage
function persistirPagos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pagos.value))
}

// 3) Guardar / Modificar (MISMA LÓGICA, solo se ejecuta si la validación pasa)
function guardarPago() {
  const pago = {
    cedula: form.cedula,
    cliente: form.cliente,
    membresia: form.membresia,
    monto: Number(form.monto),
    fecha: form.fecha,
    metodo: form.metodo,
    observaciones: form.observaciones,
  }

  if (idEditando.value !== null) {
    pagos.value[idEditando.value] = pago
    idEditando.value = null
  } else {
    pagos.value.push(pago)
  }

  persistirPagos()
  limpiarFormulario()
  alert("Pago registrado correctamente")
}

// 4) Eliminar
function eliminarPago(index) {
  if (!confirm("¿Desea eliminar este pago?")) return
  pagos.value.splice(index, 1)
  persistirPagos()
}

// 5) Editar (carga datos en el formulario)
function editarPago(index) {
  const p = pagos.value[index]
  if (!p) return

  form.cedula = p.cedula
  form.cliente = p.cliente
  form.membresia = p.membresia
  form.monto = p.monto
  form.fecha = p.fecha
  form.metodo = p.metodo
  form.observaciones = p.observaciones

  idEditando.value = index

  // ✅ útil: limpiar errores al entrar a editar
  limpiarErrores()
}

// 6) Buscador (como tu ejemplo)
function aplicarFiltro() {
  filtroAplicado.value = true
}

// tabla filtrada
const pagosFiltrados = computed(() => {
  const q = (busqueda.value || "").toLowerCase()
  if (!q) return pagos.value

  return pagos.value.filter((p) => {
    const texto = `${p.cedula} ${p.cliente}`.toLowerCase()
    return texto.includes(q)
  })
})

onMounted(async () => {
  await inicializarDatos()
  cargarPagos()
})
</script>

<!-- ✅ Si NO quieres tocar tu CSS externo, puedes dejar esto aquí.
     Si prefieres, mueve estas reglas a pagos.css -->
<style scoped>
.error-msg {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #d11;
}
</style>
