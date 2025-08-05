module.exports = {
  // Solo transpilar vuetify para reducir tiempo de build
  transpileDependencies: ['vuetify'],
  
  // Configuraciones de producción
  productionSourceMap: false, // Deshabilitar source maps en producción
  filenameHashing: true, // Hash en nombres de archivos para cache busting
  
  // Configuración del dev server
  devServer: {
    port: 8080,
    proxy: {
      '/api': {
        target: 'http://localhost:3000', // Asumiendo que el backend corre en 3000
        changeOrigin: true,
        pathRewrite: {
          '^/api': ''
        }
      }
    }
  },
  
  // Configuración de Webpack
  configureWebpack: {
    optimization: {
      splitChunks: {
        chunks: 'all',
        minSize: 10000,
        maxSize: 250000,
      }
    }
  },
  
  // Configuración para PWA (si es aplicable)
  pwa: {
    name: 'Sistema de Boletas',
    themeColor: '#1976D2', // Color de Vuetify primary
    msTileColor: '#000000',
    appleMobileWebAppCapable: 'yes',
    appleMobileWebAppStatusBarStyle: 'black',
  }
}