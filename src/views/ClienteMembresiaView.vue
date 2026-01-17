<script setup>
import "../assets/cliente_membresia.css"
import { computed, onMounted, reactive, ref } from "vue"

/* ===== LOCAL STORAGE KEYS ===== */
const LS_ESTADO = "membresia_estado"
const LS_PLANES = "membresia_planes"
const LS_PAGOS = "membresia_pagos"

/* ===== STATE ===== */
const estado = ref(null)
const planes = ref([])
const pagos = ref([])

const form = reactive({
  numeroTarjeta: "",
})

/* ===== FILTROS HISTORIAL ===== */
const filtrosPagos = reactive({
  q: "",
  estado: "",
  metodo: "",
})

/* ===== INIT ===== */
async function inicializarDatos() {
  if (!localStorage.getItem(LS_ESTADO)) {
    const res = await fetch("/data/Cliente_Membresia.json")
    const data = await res.json()

    localStorage.setItem(LS_ESTADO, JSON.stringify(data.estado))
    localStorage.setItem(LS_PLANES, JSON.stringify(data.planes))
    localStorage.setItem(LS_PAGOS, JSON.stringify(data.pagos))
  }

  cargar()
}

function cargar() {
  estado.value = JSON.parse(localStorage.getItem(LS_ESTADO))
  planes.value = JSON.parse(localStorage.getItem(LS_PLANES)) || []
  pagos.value = JSON.parse(localStorage.getItem(LS_PAGOS)) || []
}

function persistirEstadoYPlanes() {
  localStorage.setItem(LS_ESTADO, JSON.stringify(estado.value))
  localStorage.setItem(LS_PLANES, JSON.stringify(planes.value))
}

function persistirPagos() {
  localStorage.setItem(LS_PAGOS, JSON.stringify(pagos.value))
}

/* ===== COMPUTEDS ===== */
const planActual = computed(() => planes.value.find((p) => p.actual) || null)
const beneficiosActuales = computed(() => planActual.value?.beneficios || [])

const diasRestantes = computed(() => Number(estado.value?.diasRestantes ?? 0))

const diasTotales = computed(() => {
  const raw = String(planActual.value?.periodo || estado.value?.periodo || "").toLowerCase()
  if (raw.includes("año") || raw.includes("12")) return 365
  if (raw.includes("3") || raw.includes("trimes")) return 90
  if (raw.includes("6") || raw.includes("semes")) return 180
  return 30
})

const progreso = computed(() => {
  const total = diasTotales.value || 30
  const restantes = Math.max(0, diasRestantes.value)
  const pct = Math.min(100, Math.max(0, Math.round((restantes / total) * 100)))
  return pct
})

const alertaVencimiento = computed(() => {
  if (!estado.value) return ""
  if (estado.value.activa === false) return "Membresía inactiva. Renueva para seguir entrenando."
  if (diasRestantes.value <= 3) return "¡Tu membresía vence muy pronto! Te recomendamos renovar hoy."
  if (diasRestantes.value <= 7) return "Tu membresía está por vencer. Puedes renovarla ahora."
  return ""
})

const totalPagar = computed(() => estado.value?.precio || "")

const tarjetaSoloDigitos = computed(() => form.numeroTarjeta.replace(/\s+/g, ""))
const tarjetaValida = computed(() => /^\d{16}$/.test(tarjetaSoloDigitos.value))

/* ===== HISTORIAL FILTRADO ===== */
const estadosDisponibles = computed(() => {
  const set = new Set(pagos.value.map((p) => p.estado).filter(Boolean))
  return Array.from(set)
})

const metodosDisponibles = computed(() => {
  const set = new Set(pagos.value.map((p) => p.metodo).filter(Boolean))
  return Array.from(set)
})

const pagosFiltrados = computed(() => {
  const q = (filtrosPagos.q || "").toLowerCase().trim()
  return pagos.value.filter((p) => {
    const texto = `${p.fecha} ${p.concepto} ${p.monto} ${p.estado} ${p.metodo}`.toLowerCase()
    const okQ = !q || texto.includes(q)
    const okEstado = !filtrosPagos.estado || p.estado === filtrosPagos.estado
    const okMetodo = !filtrosPagos.metodo || p.metodo === filtrosPagos.metodo
    return okQ && okEstado && okMetodo
  })
})

function limpiarFiltrosPagos() {
  filtrosPagos.q = ""
  filtrosPagos.estado = ""
  filtrosPagos.metodo = ""
}

/* ===== PLANES ===== */
function etiquetaPeriodo(plan) {
  const raw = `${plan?.periodo || ""} ${plan?.nombre || ""}`.toLowerCase()
  if (raw.includes("año") || raw.includes("anual") || raw.includes("12")) return "Anual"
  if (raw.includes("3") || raw.includes("trimes")) return "Trimestral"
  if (raw.includes("6") || raw.includes("semes")) return "Semestral"
  return "Mensual"
}

function seleccionarPlan(plan) {
  if (plan.actual) return

  planes.value = planes.value.map((p) => ({
    ...p,
    actual: p.nombre === plan.nombre,
  }))

  estado.value = {
    ...estado.value,
    nombre: plan.nombre,
    precio: plan.precio,
    periodo: plan.periodo,
  }

  persistirEstadoYPlanes()
  alert(`Has seleccionado el plan: ${plan.nombre}`)
}

/* ===== PAGO ===== */
function pagar() {
  if (!tarjetaValida.value) {
    alert("Número de tarjeta inválido. Debe contener 16 dígitos.")
    return
  }

  pagos.value.push({
    fecha: new Date().toLocaleDateString(),
    concepto: estado.value.nombre,
    monto: estado.value.precio,
    estado: "Completado",
    metodo: "Tarjeta",
  })

  persistirPagos()
  form.numeroTarjeta = ""
  alert("Pago realizado exitosamente. ¡Gracias!")
}

function formatearTarjeta(e) {
  let value = e.target.value.replace(/\D/g, "")
  form.numeroTarjeta = value.match(/.{1,4}/g)?.join(" ") || value
}

onMounted(inicializarDatos)
</script>

<template>
  <section class="contenido">
    <section class="titulo-seccion">
      <h2>Mi Membresía</h2>
    </section>

    <div class="grid-membresia">
      <!-- COLUMNA IZQUIERDA -->
      <div class="col-izq">
        <!-- ESTADO -->
        <div id="estado-membresia" class="estado-membresia" v-if="estado">
          <div class="tarjeta-membresia">
            <div class="header-tarjeta">
              <h3>{{ estado.nombre }}</h3>
              <span class="badge-estado" :class="estado.activa ? 'activa' : 'inactiva'">
                {{ estado.activa ? "Activa" : "Inactiva" }}
              </span>
            </div>

            <div class="detalles-membresia">
              <div class="info-membresia">
                <div class="campo">
                  <span class="etiqueta">Fecha de Inicio:</span>
                  <span class="valor">{{ estado.inicio }}</span>
                </div>

                <div class="campo">
                  <span class="etiqueta">Fecha de Vencimiento:</span>
                  <span class="valor">{{ estado.vencimiento }}</span>
                </div>

                <div class="campo">
                  <span class="etiqueta">Días Restantes:</span>
                  <span class="valor destacado">{{ estado.diasRestantes }} días</span>
                </div>

                <div class="campo">
                  <span class="etiqueta">Precio:</span>
                  <span class="valor">{{ estado.precio }}</span>
                </div>
              </div>

              <!-- PROGRESO -->
              <div class="progreso-wrap">
                <div class="progreso-top">
                  <span>Progreso</span>
                  <span class="pct">{{ progreso }}%</span>
                </div>
                <div class="progreso-bar">
                  <div class="progreso-fill" :style="{ width: progreso + '%' }"></div>
                </div>
                <small class="progreso-hint">Basado en ~{{ diasTotales }} días.</small>
              </div>

              <div v-if="alertaVencimiento" class="alerta">
                ⚠️ {{ alertaVencimiento }}
              </div>
            </div>
          </div>
        </div>

        <!-- BENEFICIOS -->
        <section id="beneficios-membresia" class="beneficios-membresia">
          <h3>Beneficios de tu Membresía</h3>

          <div class="lista-beneficios">
            <div v-for="(b, i) in beneficiosActuales" :key="i" class="beneficio">
              <span class="icono-beneficio">✅</span>
              <span class="texto-beneficio">{{ b }}</span>
            </div>

            <p v-if="beneficiosActuales.length === 0" class="empty">
              No hay beneficios para mostrar.
            </p>
          </div>
        </section>

        <!-- HISTORIAL -->
        <section class="historial-pagos">
          <div class="historial-head">
            <h3>Historial de Pagos</h3>
            <span class="count-pill">Mostrando: {{ pagosFiltrados.length }}</span>
          </div>

          <div class="filtros-historial">
            <div class="input-mini">
              <label>Buscar</label>
              <input v-model.trim="filtrosPagos.q" placeholder="Fecha, plan, monto, método..." />
            </div>

            <div class="input-mini">
              <label>Estado</label>
              <select v-model="filtrosPagos.estado">
                <option value="">Todos</option>
                <option v-for="e in estadosDisponibles" :key="e" :value="e">{{ e }}</option>
              </select>
            </div>

            <div class="input-mini">
              <label>Método</label>
              <select v-model="filtrosPagos.metodo">
                <option value="">Todos</option>
                <option v-for="m in metodosDisponibles" :key="m" :value="m">{{ m }}</option>
              </select>
            </div>

            <button type="button" class="btn-soft" @click="limpiarFiltrosPagos">
              Limpiar
            </button>
          </div>

          <div class="tabla-container">
            <table id="tabla-pagos" class="tabla-pagos">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Concepto</th>
                  <th>Monto</th>
                  <th>Estado</th>
                  <th>Método</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="(p, i) in pagosFiltrados" :key="i">
                  <td>{{ p.fecha }}</td>
                  <td>{{ p.concepto }}</td>
                  <td>{{ p.monto }}</td>
                  <td>
                    <span class="estado-pago" :class="(p.estado || '').toLowerCase()">
                      {{ p.estado }}
                    </span>
                  </td>
                  <td>{{ p.metodo }}</td>
                </tr>

                <tr v-if="pagosFiltrados.length === 0">
                  <td colspan="5" class="empty-row">No hay resultados con esos filtros.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <!-- COLUMNA DERECHA -->
      <div class="col-der">
        <!-- PLANES -->
        <section class="opciones-renovacion">
          <h3>Opciones de Renovación</h3>

          <div id="planes-membresia" class="planes-membresia">
            <div
              v-for="p in planes"
              :key="p.nombre"
              class="plan"
              :class="{ destacado: p.destacado }"
            >
              <div class="header-plan">
                <div class="plan-title">
                  <h4>{{ p.nombre }}</h4>
                  <span class="chip" :class="etiquetaPeriodo(p).toLowerCase()">
                    {{ etiquetaPeriodo(p) }}
                  </span>
                </div>

                <div class="precio-plan">
                  {{ p.precio }}
                  <span class="periodo">{{ p.periodo }}</span>
                </div>
              </div>

              <ul class="beneficios-plan">
                <li v-for="(b, i) in p.beneficios" :key="i">{{ b }}</li>
              </ul>

              <button
                class="btn-seleccionar"
                :class="{ activo: p.actual }"
                @click="seleccionarPlan(p)"
              >
                {{ p.actual ? "Plan Actual" : "Seleccionar" }}
              </button>
            </div>
          </div>
        </section>

        <!-- PAGO -->
        <section class="seccion-pago">
          <h3>Renovar Membresía</h3>

          <div class="formulario-pago">
            <div id="resumen-compra" class="resumen-compra">
              <h4>Resumen de Compra</h4>

              <div class="item-compra">
                <span>{{ estado?.nombre }}</span>
                <span>{{ estado?.precio }}</span>
              </div>

              <div class="item-compra total">
                <span>Total</span>
                <span>{{ totalPagar }}</span>
              </div>
            </div>

            <div class="datos-tarjeta">
              <div class="input-group">
                <label for="numero-tarjeta">Número de Tarjeta *</label>
                <input
                  id="numero-tarjeta"
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  v-model="form.numeroTarjeta"
                  @input="formatearTarjeta"
                />
                <small class="hint" :class="{ ok: tarjetaValida, bad: !tarjetaValida && form.numeroTarjeta }">
                  {{ tarjetaValida ? "Tarjeta válida ✅" : "Debe tener 16 dígitos" }}
                </small>
              </div>
            </div>

            <div class="info-pago">
              <p><strong>Otras formas de pago:</strong></p>
              <p>Transferencia bancaria o efectivo en recepción.</p>
            </div>

            <button class="btn-pagar" :disabled="!tarjetaValida" @click.prevent="pagar">
              Pagar {{ estado?.precio || "" }}
            </button>
          </div>
        </section>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid-membresia {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 1.5rem;
  align-items: start;
}

@media (max-width: 1024px) {
  .grid-membresia {
    grid-template-columns: 1fr;
  }
}

.col-der {
  position: sticky;
  top: 12px;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

@media (max-width: 1024px) {
  .col-der {
    position: static;
  }
}

.alerta {
  margin-top: 0.8rem;
  padding: 0.8rem 1rem;
  border-radius: 12px;
  background: rgba(231, 76, 60, 0.12);
  border: 1px solid rgba(231, 76, 60, 0.25);
}

.hint {
  display: inline-block;
  margin-top: 0.35rem;
  opacity: 0.9;
}
.hint.ok {
  opacity: 1;
}
.hint.bad {
  opacity: 1;
}

.empty {
  opacity: 0.8;
  padding: 0.5rem 0;
}

.empty-row {
  text-align: center;
  padding: 1rem;
  opacity: 0.85;
}

.btn-pagar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* PROGRESO */
.progreso-wrap {
  margin-top: 0.9rem;
}
.progreso-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  opacity: 0.95;
  margin-bottom: 0.35rem;
}
.pct {
  font-weight: 700;
}
.progreso-bar {
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.progreso-fill {
  height: 100%;
  border-radius: 999px;
  background: rgba(52, 152, 219, 0.9);
}
.progreso-hint {
  display: block;
  margin-top: 0.35rem;
  opacity: 0.8;
}

/* filtros historial */
.filtros-historial {
  margin: 0.75rem 0 1rem;
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr auto;
  gap: 0.75rem;
  align-items: end;
}
@media (max-width: 900px) {
  .filtros-historial {
    grid-template-columns: 1fr;
  }
}
.input-mini label {
  display: block;
  margin-bottom: 0.25rem;
  opacity: 0.9;
}
.btn-soft {
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 12px;
  padding: 0.7rem 1rem;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.06);
  color: inherit;
}
.btn-soft:hover {
  background: rgba(255, 255, 255, 0.10);
}

/* chips periodo */
.plan-title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
}
.chip {
  font-size: 0.78rem;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
}
.chip.mensual {
  background: rgba(46, 204, 113, 0.12);
  border-color: rgba(46, 204, 113, 0.25);
}
.chip.trimestral {
  background: rgba(52, 152, 219, 0.12);
  border-color: rgba(52, 152, 219, 0.25);
}
.chip.semestral {
  background: rgba(241, 196, 15, 0.12);
  border-color: rgba(241, 196, 15, 0.25);
}
.chip.anual {
  background: rgba(231, 76, 60, 0.12);
  border-color: rgba(231, 76, 60, 0.25);
}
</style>
