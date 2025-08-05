const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Configuración centralizada de Multer
const storageConfig = {
  fotosPerfil: multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/bk_files/img/fotos_perfil'),
    filename: (req, file, cb) => cb(null, `${file.originalname}.jpg`)
  }),
  publicaciones: multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/bk_files/pdf/publicaciones'),
    filename: (req, file, cb) => cb(null, `${file.originalname}.pdf`)
  })
};

const upload = {
  fotoPerfil: multer({ storage: storageConfig.fotosPerfil }),
  pdfPublicacion: multer({ storage: storageConfig.publicaciones }),
  anyFile: multer()
};

// Importación optimizada de controladores
const controllers = {
  autenticacion: require('../controllers/Autenticacion'),
  usuarios: require('../controllers/Usuarios'),
  publicaciones: require('../controllers/Publicaciones'),
  // ... otros controladores
};

// Función para agrupar rutas relacionadas
const createRouteGroup = (basePath, routes) => {
  const groupRouter = express.Router({ mergeParams: true });
  routes.forEach(({ method, path, handler, middleware = [] }) => {
    groupRouter[method](path, ...middleware, handler);
  });
  router.use(basePath, groupRouter);
  return groupRouter;
};

// Grupo de rutas para autenticación
createRouteGroup('/auth', [
  { method: 'post', path: '/login', handler: controllers.autenticacion.login }
]);

// Grupo de rutas para usuarios
createRouteGroup('/users', [
  { method: 'get', path: '/', handler: controllers.usuarios.listarUsuarios },
  { method: 'post', path: '/', handler: controllers.usuarios.adicionarUsuarios },
  { method: 'put', path: '/:id', handler: controllers.usuarios.editarUsuarios },
  { method: 'delete', path: '/:id', handler: controllers.usuarios.eliminarUsuarios },
  // ... otras rutas de usuarios
]);

// Grupo de rutas para boletas
createRouteGroup('/boletas', [
  { method: 'post', path: '/', handler: controllers.boletas.adicionarBoleta },
  { method: 'post', path: '/particular', handler: controllers.boletas.adicionarBoletaParticular },
  // ... otras rutas de boletas
]);

// Rutas para uploads
router.post('/upload/foto-perfil', upload.fotoPerfil.single('fp'), (req, res) => {
  res.json({ success: true, file: req.file });
});

router.post('/upload/publicacion', upload.pdfPublicacion.single('publi'), (req, res) => {
  res.json({ success: true, file: req.file });
});

router.post('/upload/any', upload.anyFile.array("files"), (req, res) => {
  res.json({ success: true, files: req.files });
});

// Manejo de errores centralizado
router.use((err, req, res, next) => {
  console.error('Error en ruta:', err);
  res.status(500).json({ success: false, message: 'Error interno del servidor' });
});

module.exports = router;