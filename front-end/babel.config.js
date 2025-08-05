module.exports = (api) => {
  // Cachear la configuración para entornos de desarrollo
  api.cache.using(() => process.env.NODE_ENV)

  const presets = [
    [
      '@vue/cli-plugin-babel/preset',
      {
        useBuiltIns: 'usage', // Usar polyfills solo cuando sean necesarios
        corejs: 3, // Versión de core-js para polyfills
        debug: process.env.NODE_ENV === 'development' // Mostrar debug en desarrollo
      }
    ]
  ]

  const plugins = [
    // Optimización para Vue
    '@babel/plugin-transform-runtime',
    
    // Mejora de rendimiento para desarrollo
    process.env.NODE_ENV === 'development' && 'react-refresh/babel',
    
    // Transformaciones opcionales (descomentar si se necesitan)
    // 'lodash', // Para optimizar imports de lodash
    // 'date-fns', // Para optimizar imports de date-fns
    // ['import', { libraryName: 'ant-design-vue', libraryDirectory: 'es', style: true }] // Para Ant Design
  ].filter(Boolean)

  return {
    presets,
    plugins,
    
    // Configuración para pruebas
    env: {
      test: {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' }}]
        ]
      }
    }
  }
}