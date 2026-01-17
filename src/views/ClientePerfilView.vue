<script setup>
import "../assets/cliente_perfil.css"
import { onMounted, reactive, ref } from "vue"

const STORAGE_KEY = "perfilCliente"

/* ================= ESTADO ================= */
const perfil = reactive({
  informacionPersonal: {},
  informacionContacto: {},
  membresia: {},
  informacionSalud: {},
})

/* ================= INIT ================= */
async function inicializarDatos() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const res = await fetch("/data/PerfilCliente.json")
    const data = await res.json()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }
  cargarPerfil()
}

function cargarPerfil() {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
  Object.assign(perfil, data)
}

/* ================= ACCIONES ================= */
function guardarCambios() {
  const s = perfil.informacionSalud

  if (s.altura < 100 || s.altura > 250) {
    alert("La altura debe estar entre 100 y 250 cm")
    return
  }
  if (s.peso < 30 || s.peso > 200) {
    alert("El peso debe estar entre 30 y 200 kg")
    return
  }
  if (!s.tipoSangre) {
    alert("Seleccione el tipo de sangre")
    return
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(perfil))
  alert("Cambios guardados correctamente")
}

function solicitarPassword() {
  if (confirm("¿Desea solicitar un cambio de contraseña?")) {
    alert("Solicitud enviada al administrador")
  }
}

function solicitarActualizacion() {
  const msg = prompt("Describa los cambios que desea solicitar:")
  if (msg && msg.trim()) {
    alert("Solicitud enviada: " + msg)
  }
}

onMounted(inicializarDatos)
</script>

<template>
  <section class="contenido">
    <div class="contenedor-perfil">
      <!-- ================= PERFIL ================= -->
      <section class="seccion-perfil">
        <div class="seccion-header">
          <h2>Información Personal</h2>
        </div>

        <div class="perfil-superior">
          <div class="foto-perfil">
            <div class="avatar">
              <span>
                {{ perfil.informacionPersonal.nombres?.[0] }}
                {{ perfil.informacionPersonal.apellidos?.[0] }}
              </span>
            </div>
          </div>

          <div class="info-basica">
            <div class="campo-info">
              <label>Estado de Cuenta</label>
              <span class="badge activo">{{ perfil.informacionPersonal.estadoCuenta }}</span>
            </div>
            <div class="campo-info">
              <label>Miembro desde</label>
              <span>{{ perfil.informacionPersonal.miembroDesde }}</span>
            </div>
            <div class="campo-info">
              <label>Última visita</label>
              <span>{{ perfil.informacionPersonal.ultimaVisita }}</span>
            </div>
          </div>
        </div>

        <!-- DATOS -->
        <div class="informacion-personal">
          <div class="form-fila">
            <div class="campo-solo-lectura">
              <label>Nombres</label>
              <div class="valor-campo">{{ perfil.informacionPersonal.nombres }}</div>
            </div>
            <div class="campo-solo-lectura">
              <label>Apellidos</label>
              <div class="valor-campo">{{ perfil.informacionPersonal.apellidos }}</div>
            </div>
          </div>

          <div class="form-fila">
            <div class="campo-solo-lectura">
              <label>Cédula</label>
              <div class="valor-campo">{{ perfil.informacionPersonal.cedula }}</div>
            </div>
            <div class="campo-solo-lectura">
              <label>Fecha Nacimiento</label>
              <div class="valor-campo">{{ perfil.informacionPersonal.fechaNacimiento }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= SALUD ================= -->
      <section class="seccion-perfil">
        <div class="seccion-header">
          <h2>Información de Salud</h2>
        </div>

        <div class="formulario-perfil">
          <div class="form-fila">
            <div class="input-group">
              <label>Altura (cm)</label>
              <input type="number" v-model.number="perfil.informacionSalud.altura" />
            </div>
            <div class="input-group">
              <label>Peso (kg)</label>
              <input type="number" step="0.1" v-model.number="perfil.informacionSalud.peso" />
            </div>
            <div class="input-group">
              <label>Tipo de Sangre</label>
              <select v-model="perfil.informacionSalud.tipoSangre">
                <option value="">Seleccionar</option>
                <option>A+</option><option>A-</option>
                <option>B+</option><option>B-</option>
                <option>AB+</option><option>AB-</option>
                <option>O+</option><option>O-</option>
              </select>
            </div>
          </div>

          <div class="form-fila">
            <div class="input-group observaciones">
              <label>Condiciones Médicas</label>
              <textarea v-model="perfil.informacionSalud.condicionesMedicas"></textarea>
            </div>
          </div>

          <div class="form-fila">
            <div class="input-group observaciones">
              <label>Objetivos</label>
              <textarea v-model="perfil.informacionSalud.objetivos"></textarea>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= BOTONES ================= -->
      <div class="botones-accion">
        <button class="btn-guardar" @click="guardarCambios">Guardar Cambios</button>
        <button class="btn-solicitar" @click="solicitarPassword">
          Solicitar Cambio de Contraseña
        </button>
        <button class="btn-solicitar-datos" @click="solicitarActualizacion">
          Solicitar Actualización de Datos
        </button>
      </div>
    </div>
  </section>
</template>
