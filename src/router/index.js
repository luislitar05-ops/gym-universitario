import { createRouter, createWebHistory } from "vue-router"

import LoginView from "../views/LoginView.vue"

// ===== ADMIN =====
import AdminDashboardView from "../views/AdminDashboardView.vue"
import UsuariosView from "../views/UsuariosView.vue"
import AsistenciaView from "../views/AsistenciaView.vue"
import ClasesView from "../views/ClasesView.vue"
import InventarioView from "../views/InventarioView.vue"
import MembresiasView from "../views/MembresiasView.vue"
import PagosView from "../views/PagosView.vue"
import NotificacionesView from "../views/NotificacionesView.vue"

// ===== CLIENTE =====
import ClienteDashboardView from "../views/ClienteDashboardView.vue"
import AgendarClasesView from "../views/AgendarClasesView.vue"
import ClienteMembresiaView from "../views/ClienteMembresiaView.vue"
import ClientePerfilView from "../views/ClientePerfilView.vue"

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", redirect: "/login" },
    { path: "/login", component: LoginView },

    /* ================= ADMIN ================= */
    { path: "/admin", component: AdminDashboardView },
    { path: "/admin/usuarios", component: UsuariosView },
    { path: "/admin/asistencia", component: AsistenciaView },
    { path: "/admin/inventario", component: InventarioView },
    { path: "/admin/clases", component: ClasesView },
    { path: "/admin/membresias", component: MembresiasView },
    { path: "/admin/pagos", component: PagosView },
    { path: "/admin/notificaciones", component: NotificacionesView },

    /* ================= CLIENTE ================= */
    { path: "/cliente", component: ClienteDashboardView },
    { path: "/cliente/agendar", component: AgendarClasesView },
    { path: "/cliente/membresia", component: ClienteMembresiaView },
    { path: "/cliente/perfil", component: ClientePerfilView },
  ],
})
