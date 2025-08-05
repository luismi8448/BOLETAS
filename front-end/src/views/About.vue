<template>
  <main class="about-page">
    <section class="about-section">
      <h1 class="about-title">Acerca del Sistema de Boletas</h1>
      
      <article class="about-content">
        <p>
          Este sistema está diseñado para la gestión eficiente de boletas y documentos oficiales
          en entornos institucionales.
        </p>
        
        <h2 class="features-title">Características principales:</h2>
        <ul class="features-list">
          <li>Registro de boletas oficiales</li>
          <li>Seguimiento de documentos</li>
          <li>Generación de reportes</li>
          <li>Integración con base de datos PostgreSQL</li>
        </ul>
      </article>
    </section>
  </main>
</template>

<script>
export default {
  name: 'AboutPage',
  metaInfo() {
    return {
      title: 'Acerca del Sistema',
      meta: [
        { name: 'description', content: 'Información sobre el sistema de gestión de boletas' }
      ]
    }
  }
}
</script>

<style scoped>
.about-page {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.about-section {
  background: #fff;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.about-title {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  font-size: 2rem;
}

.features-title {
  color: #2c3e50;
  margin: 1.5rem 0 1rem;
  font-size: 1.5rem;
}

.features-list {
  padding-left: 1.5rem;
  line-height: 1.6;
}

.features-list li {
  margin-bottom: 0.5rem;
}
</style>