<script setup>
import "../assets/agendar_clase.css"
import { computed, onMounted, reactive, ref } from "vue"

const STORAGE_RESERVAS = "reservas"

const clasesJSON = ref([])
const reservas = ref(JSON.parse(localStorage.getItem(STORAGE_RESERVAS)) || [])

/** filtros UI (como en tu HTML) */
const filtros = reactive({
  fecha: "",
  tipo: "",
  instructor: "",
})

/** filtros aplicados SOLO cuando se presiona "Buscar Clases" (igual tu JS) */
const filtrosAplicados = reactive({
  fecha: "",
  tipo: "",
  instructor: "",
})

/** semana actual (para calendario semanal) */
const weekStart = ref(null) // Date (lunes)

/* ================== FECHAS / SEMANA ================== */
function toDate(yyyy_mm_dd) {
  // string -> Date en local (evita desfases)
  const [y, m, d] = (yyyy_mm_dd || "").split("-").map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

function formatWeekLabel(startDate) {
  if (!startDate) return ""
  const end = new Date(startDate)
  end.setDate(end.getDate() + 6)

  const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
  const d1 = startDate.getDate()
  const d2 = end.getDate()
  const mes = meses[end.getMonth()]
  const year = end.getFullYear()
  return `${d1} - ${d2} ${mes} ${year}`
}

function startOfWeekMonday(date) {
  const d = new Date(date)
  const day = d.getDay() // 0 dom, 1 lun...
  const diff = (day === 0 ? -6 : 1 - day)
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function nextWeek() {
  const d = new Date(weekStart.value)
  d.setDate(d.getDate() + 7)
  weekStart.value = d
}

function prevWeek() {
  const d = new Date(weekStart.value)
  d.setDate(d.getDate() - 7)
  weekStart.value = d
}

/* ================== DATA INIT ================== */
onMounted(async () => {
  const res = await fetch("/data/Agendar_clase.json")
  const data = await res.json()
  clasesJSON.value = Array.isArray(data?.clases) ? data.clases : []

  // semana inicial: la del primer registro (o hoy)
  const first = clasesJSON.value[0]?.fecha ? toDate(clasesJSON.value[0].fecha) : new Date()
  weekStart.value = startOfWeekMonday(first || new Date())
})

/* ================== OPCIONES (desde JSON para que coincida) ================== */
const opcionesTipo = computed(() => {
  const set = new Set(clasesJSON.value.map((c) => c.tipo).filter(Boolean))
  return Array.from(set).sort()
})

const opcionesInstructor = computed(() => {
  const set = new Set(clasesJSON.value.map((c) => c.instructor).filter(Boolean))
  return Array.from(set).sort()
})

/* ================== FILTRAR (botón buscar) ================== */
function aplicarFiltros() {
  filtrosAplicados.fecha = filtros.fecha
  filtrosAplicados.tipo = filtros.tipo
  filtrosAplicados.instructor = filtros.instructor

  // si el usuario elige una fecha, nos movemos a esa semana (mejora UX)
  if (filtrosAplicados.fecha) {
    const d = toDate(filtrosAplicados.fecha)
    if (d) weekStart.value = startOfWeekMonday(d)
  }
}

function limpiarFiltros() {
  filtros.fecha = ""
  filtros.tipo = ""
  filtros.instructor = ""

  filtrosAplicados.fecha = ""
  filtrosAplicados.tipo = ""
  filtrosAplicados.instructor = ""
}

/* ================== CALENDARIO SEMANAL ================== */
const daysOfWeek = computed(() => {
  if (!weekStart.value) return []
  const names = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
  return names.map((name, i) => {
    const d = new Date(weekStart.value)
    d.setDate(d.getDate() + i)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, "0")
    const dd = String(d.getDate()).padStart(2, "0")
    return { name, date: d, iso: `${yyyy}-${mm}-${dd}`, dayNum: d.getDate() }
  })
})

const weekLabel = computed(() => formatWeekLabel(weekStart.value))

const clasesFiltradas = computed(() => {
  // 1) por semana visible
  const weekIsos = new Set(daysOfWeek.value.map((d) => d.iso))

  // 2) por filtros aplicados (solo cuando presionas buscar)
  return clasesJSON.value.filter((c) => {
    const okWeek = weekIsos.has(c.fecha)
    const okFecha = !filtrosAplicados.fecha || c.fecha === filtrosAplicados.fecha
    const okTipo = !filtrosAplicados.tipo || c.tipo === filtrosAplicados.tipo
    const okInst = !filtrosAplicados.instructor || c.instructor === filtrosAplicados.instructor
    return okWeek && okFecha && okTipo && okInst
  })
})

const horasUnicas = computed(() => {
  const set = new Set(clasesFiltradas.value.map((c) => c.hora).filter(Boolean))
  return Array.from(set).sort()
})

function getClase(isoDate, hora) {
  return clasesFiltradas.value.find((c) => c.fecha === isoDate && c.hora === hora) || null
}

/* ================== RESERVAS ================== */
function persistirReservas() {
  localStorage.setItem(STORAGE_RESERVAS, JSON.stringify(reservas.value))
}

function reservarClase(clase) {
  if (!clase) return
  if (clase.ocupados >= clase.total) return

  // regla UX (info del panel): máximo 3 reservas activas
  if (reservas.value.length >= 3) {
    alert("Máximo 3 reservas activas simultáneamente.")
    return
  }

  clase.ocupados++

  reservas.value.push({
    id: Date.now(),
    tipo: clase.tipo,
    instructor: clase.instructor,
    fecha: clase.fecha,
    hora: clase.hora,
    estado: "Confirmada",
  })

  persistirReservas()
  alert(`Clase reservada: ${clase.tipo}`)
}

function cancelarReserva(index) {
  const r = reservas.value[index]
  if (!r) return

  const clase = clasesJSON.value.find(
    (c) =>
      c.tipo === r.tipo &&
      c.instructor === r.instructor &&
      c.fecha === r.fecha &&
      c.hora === r.hora
  )
  if (clase && clase.ocupados > 0) clase.ocupados--

  reservas.value.splice(index, 1)
  persistirReservas()
  alert(`Reserva cancelada: ${r.tipo}`)
}
</script>

<template>
  <main class="contenido">
    <!-- FILTROS Y BÚSQUEDA (misma idea que tu HTML) -->
    <section class="filtros-agenda">
      <div class="filtros-superiores">
        <div class="input-group">
          <label for="fecha-busqueda">Seleccionar Fecha</label>
          <input id="fecha-busqueda" type="date" v-model="filtros.fecha" />
        </div>

        <div class="input-group">
          <label for="tipo-clase">Tipo de Clase</label>
          <select id="tipo-clase" v-model="filtros.tipo">
            <option value="">Todas las clases</option>
            <option v-for="t in opcionesTipo" :key="t" :value="t">{{ t }}</option>
          </select>
        </div>

        <div class="input-group">
          <label for="instructor">Instructor</label>
          <select id="instructor" v-model="filtros.instructor">
            <option value="">Todos los instructores</option>
            <option v-for="i in opcionesInstructor" :key="i" :value="i">{{ i }}</option>
          </select>
        </div>

        <button type="button" class="btn-buscar" @click="aplicarFiltros">Buscar Clases</button>
        <button type="button" class="btn-semana" @click="limpiarFiltros" style="height:42px;">
          Limpiar
        </button>
      </div>
    </section>

    <div class="contenedor-principal">
      <!-- CALENDARIO SEMANAL (mejorado: 8 columnas horario + 7 días) -->
      <section class="seccion-calendario">
        <div class="seccion-header">
          <h2>Calendario Semanal</h2>

          <div class="navegacion-semana">
            <button class="btn-semana" type="button" @click="prevWeek">← Anterior</button>
            <span class="semana-actual">{{ weekLabel }}</span>
            <button class="btn-semana" type="button" @click="nextWeek">Siguiente →</button>
          </div>
        </div>

        <div class="calendario-semanal">
          <!-- header -->
          <div class="dias-semana">
            <div class="columna-horario">Horario</div>

            <div v-for="d in daysOfWeek" :key="d.iso" class="dia">
              {{ d.name }}<br />
              <span class="fecha-dia">{{ d.dayNum }}</span>
            </div>
          </div>

          <!-- body -->
          <div class="horarios-clases">
            <div v-for="hora in horasUnicas" :key="hora" class="franja-horaria">
              <div class="hora-label">{{ hora }}</div>

              <div
                v-for="d in daysOfWeek"
                :key="d.iso + '-' + hora"
                class="celda-dia"
                :class="{
                  'multiples-clases': false
                }"
              >
                <template v-if="getClase(d.iso, hora)">
                  <div class="clase-en-celda">
                    <div class="tipo-clase">{{ getClase(d.iso, hora).tipo }}</div>
                    <div class="instructor">{{ getClase(d.iso, hora).instructor }}</div>
                    <div class="cupos">
                      {{ getClase(d.iso, hora).ocupados }}/{{ getClase(d.iso, hora).total }} cupos
                    </div>

                    <button
                      class="btn-reservar"
                      type="button"
                      :disabled="getClase(d.iso, hora).ocupados >= getClase(d.iso, hora).total"
                      @click="reservarClase(getClase(d.iso, hora))"
                    >
                      {{ getClase(d.iso, hora).ocupados >= getClase(d.iso, hora).total ? "Lleno" : "Reservar" }}
                    </button>
                  </div>
                </template>
              </div>
            </div>

            <p v-if="horasUnicas.length === 0" style="text-align:center; padding:20px;">
              No se encontraron clases con los filtros seleccionados.
            </p>
          </div>
        </div>
      </section>

      <!-- PANEL LATERAL -->
      <aside class="panel-lateral">
        <!-- Mis Reservas -->
        <section class="seccion-reservas">
          <div class="seccion-header">
            <h3>Mis Reservas</h3>
          </div>

          <div class="lista-reservas" id="lista-reservas">
            <div v-for="(r, i) in reservas" :key="r.id" class="reserva-item">
              <div class="reserva-info">
                <h4>{{ r.tipo }}</h4>
                <p>{{ r.fecha }} | {{ r.hora }}</p>
                <p>Instructor: {{ r.instructor }}</p>
              </div>

              <div class="reserva-acciones">
                <span class="estado-reserva confirmada">{{ r.estado }}</span>
                <button class="btn-cancelar" type="button" @click="cancelarReserva(i)">
                  Cancelar
                </button>
              </div>
            </div>

            <p v-if="reservas.length === 0" style="opacity:.8;">
              No tienes reservas activas.
            </p>
          </div>
        </section>

        <!-- Información Importante (igual al HTML) -->
        <section class="seccion-informacion">
          <div class="seccion-header">
            <h3>Información Importante</h3>
          </div>

          <div class="lista-informacion">
            <div class="info-item">
              <div class="info-icono">⏰</div>
              <p>Las reservas deben hacerse con al menos 1 hora de anticipación.</p>
            </div>
            <div class="info-item">
              <div class="info-icono">❌</div>
              <p>Cancelaciones con menos de 2 horas de anticipación contarán como asistencia.</p>
            </div>
            <div class="info-item">
              <div class="info-icono">👥</div>
              <p>Máximo 3 reservas activas simultáneamente.</p>
            </div>
          </div>
        </section>
      </aside>
    </div>
  </main>
</template>
