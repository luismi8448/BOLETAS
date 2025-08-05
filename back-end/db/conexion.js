const pool = new Pool({
  // ... (configuración existente)
  // Añadir estas configuraciones adicionales:
  allowExitOnIdle: true, // Permite que el proceso termine cuando las conexiones están inactivas
  application_name: 'boletas-app', // Identificador para monitoreo
  query_timeout: 5000, // Timeout de consultas en ms
  idle_in_transaction_session_timeout: 10000 // Evita transacciones colgadas
});

// Verificación de conexión al iniciar
pool.query('SELECT NOW()')
  .then(() => console.log('✅ Conexión a PostgreSQL verificada'))
  .catch(err => {
    console.error('❌ Error al conectar a PostgreSQL:', err);
    process.exit(1); // Salir si no hay conexión
  });