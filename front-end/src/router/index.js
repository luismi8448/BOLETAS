import Vue from 'vue';
import VueRouter from 'vue-router';

Vue.use(VueRouter);

// Layouts
const MainLayout = () => import('@/layouts/MainLayout.vue');

// Views
const Login = () => import('@/views/Login.vue');
const Error404 = () => import('@/views/Error404.vue');
const Intranet = () => import('@/views/Intranet.vue');
const Index = () => import('@/views/Index.vue');

// Route Modules
const biometricoRoutes = require.context(
  '@/views/biometrico',
  true,
  /\.vue$/
).keys().map(path => ({
  path: path.replace('./', '/').replace('.vue', ''),
  component: () => import(`@/views/biometrico${path.replace('.', '')}`)
}));

const publicacionRoutes = [
  {
    path: '/publicacion',
    name: 'publicacion',
    component: () => import('@/views/publicacion/Publicacion.vue')
  },
  // ... otras rutas de publicación
];

const usuarioRoutes = [
  {
    path: '/usuarios',
    name: 'usuarios',
    component: () => import('@/views/usuarios/usuarios.vue'),
    meta: { requiresAdmin: true }
  },
  // ... otras rutas de usuario
];

const accesoDirRoutes = [
  {
    path: '/Calendario',
    name: 'calendario',
    component: () => import('@/views/acceso-dir/Calendario.vue')
  },
  // ... otras rutas de acceso directo
];

const boletaRoutes = [
  {
    path: '/SalidaOficial',
    name: 'salidaOficial',
    component: () => import('@/views/boleta/SalidaOficial.vue')
  },
  // ... otras rutas de boleta
];

// Configuración de rutas
const routes = [
  {
    path: '/',
    name: 'Login',
    component: Login,
    meta: { public: true }
  },
  {
    path: '/Intranet',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'intranet',
        component: Intranet,
        children: [
          { path: '', component: Index },
          ...biometricoRoutes,
          ...publicacionRoutes,
          ...usuarioRoutes,
          ...accesoDirRoutes,
          ...boletaRoutes,
          // Otras rutas agrupadas
          {
            path: '/Orden_de_pagos',
            name: 'Orden_de_pagos',
            component: () => import('@/views/orden_pagos/OrdenPagos.vue')
          }
        ]
      }
    ]
  },
  {
    path: '/:catchAll(.*)*',
    component: Error404,
    meta: { public: true }
  }
];

// Configuración del router
const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { x: 0, y: 0 };
  }
});

// Guardia de navegación global
router.beforeEach((to, from, next) => {
  const isAuthenticated = /* lógica de autenticación */;
  const requiresAuth = !to.meta?.public;
  const requiresAdmin = to.meta?.requiresAdmin;

  if (requiresAuth && !isAuthenticated) {
    next('/');
  } else if (requiresAdmin && !/* usuario es admin */) {
    next('/Intranet');
  } else {
    next();
  }
});

export default router;