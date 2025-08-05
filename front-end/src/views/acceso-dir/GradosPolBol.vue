<template>
  <v-container fluid class="pa-0">
    <!-- Navegación mejorada -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Contenido principal -->
    <div class="grados-container">
      <!-- Sección de Generales -->
      <section class="grado-section">
        <h2 class="section-title">METÁLICOS | Estrella Dorada</h2>
        <v-row>
          <v-col 
            v-for="grado in gradosDorados" 
            :key="grado.id"
            cols="12" md="4" lg="3"
          >
            <GradoCard :grado="grado" />
          </v-col>
        </v-row>
      </section>

      <!-- Sección de Oficiales -->
      <section class="grado-section">
        <h2 class="section-title">METÁLICOS | Estrella Plateada</h2>
        <v-row>
          <v-col 
            v-for="grado in gradosPlateados" 
            :key="grado.id"
            cols="12" md="4" lg="3"
          >
            <GradoCard :grado="grado" />
          </v-col>
        </v-row>
      </section>

      <!-- Sección de Suboficiales -->
      <section class="grado-section">
        <h2 class="section-title">METÁLICOS | Jineta Plateada</h2>
        <v-row>
          <v-col 
            v-for="grado in gradosJinetas" 
            :key="grado.id"
            cols="12" md="4" lg="3"
          >
            <GradoCard :grado="grado" />
          </v-col>
        </v-row>
      </section>
    </div>
  </v-container>
</template>

<script>
import GradoCard from '@/components/GradoCard.vue';

export default {
  name: 'GradosPolBol',
  components: {
    GradoCard
  },
  data: () => ({
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Distintivos de Grado de la Policía Boliviana',
        disabled: true,
      }
    ],
    gradosDorados: [
      {
        id: 1,
        nombre: 'GENERAL SUPERIOR COMANDANTE',
        imagen: '/imagenes/grados/GeneralSuperiorComandante.png',
        descripcion: 'Cuatro estrellas con cruces andinas sobre base verde y galón dorado en la presilla.'
      },
      {
        id: 2,
        nombre: 'GENERAL SUPERIOR',
        imagen: '/imagenes/grados/GeneralSuperior.png',
        descripcion: 'Tres estrellas con cruces andinas sobre base verde y galón dorado en la presilla.'
      },
      {
        id: 3,
        nombre: 'GENERAL MAYOR',
        imagen: '/imagenes/grados/GeneralMayor.png',
        descripcion: 'Dos estrellas con cruces andinas sobre base verde y galón dorado en la presilla.'
      },
      {
        id: 4,
        nombre: 'GENERAL PRIMERO',
        imagen: '/imagenes/grados/GeneralPrimero.png',
        descripcion: 'Una estrella con cruz andina sobre base verde y galón dorado en la presilla.'
      }
    ],
    gradosPlateados: [
      {
        id: 5,
        nombre: 'CORONEL',
        imagen: '/imagenes/grados/Coronel.png',
        descripcion: 'Tres estrellas sobre galón verde en la presilla.'
      },
      {
        id: 6,
        nombre: 'TENIENTE CORONEL',
        imagen: '/imagenes/grados/TenienteCoronel.png',
        descripcion: 'Dos estrellas sobre galón verde en la presilla.'
      },
      {
        id: 7,
        nombre: 'MAYOR',
        imagen: '/imagenes/grados/Mayor.png',
        descripcion: 'Una estrella sobre galón verde en la presilla.'
      },
      {
        id: 8,
        nombre: 'CAPITAN',
        imagen: '/imagenes/grados/Capitan.png',
        descripcion: 'Tres estrellas en la presilla.'
      },
      {
        id: 9,
        nombre: 'TENIENTE',
        imagen: '/imagenes/grados/Teniente.png',
        descripcion: 'Dos estrellas en la presilla.'
      },
      {
        id: 10,
        nombre: 'SUBTENIENTE',
        imagen: '/imagenes/grados/Subteniente.png',
        descripcion: 'Una estrella en la presilla.'
      }
    ],
    gradosJinetas: [
      {
        id: 11,
        nombre: 'SUBOFICIAL DE ESTADO MAYOR',
        imagen: '/imagenes/grados/SuboficialDeEstadoMayor.png',
        descripcion: 'Tres jinetas dorado y una estrella con cruz andina dorado sobre paño verde.'
      },
      {
        id: 12,
        nombre: 'SUBOFICIAL SUPERIOR',
        imagen: '/imagenes/grados/SuboficialSuperior.png',
        descripcion: 'Tres jinetas y una estrella de seis puntas sobre paño verde.'
      },
      {
        id: 13,
        nombre: 'SUBOFICIAL MAYOR',
        imagen: '/imagenes/grados/SuboficialMayor.png',
        descripcion: 'Tres jinetas y dos carabinas cruzadas, sobre franja verde de forma ovoidal.'
      },
      {
        id: 14,
        nombre: 'SUBOFICIAL PRIMERO',
        imagen: '/imagenes/grados/SuboficialPrimero.png',
        descripcion: 'Dos jinetas y dos carabinas cruzadas, sobre franja verde de forma ovoidal.'
      },
      {
        id: 15,
        nombre: 'SUBOFICIAL SEGUNDO',
        imagen: '/imagenes/grados/SuboficialSegundo.png',
        descripcion: 'Una jineta y dos carabinas cruzadas, sobre franja verde de forma ovoidal.'
      },
      {
        id: 16,
        nombre: 'SARGENTO MAYOR',
        imagen: '/imagenes/grados/SargentoMayor.png',
        descripcion: 'Tres jinetas y una estrella de seis puntas en la presilla.'
      },
      {
        id: 17,
        nombre: 'SARGENTO PRIMERO',
        imagen: '/imagenes/grados/SargentoPrimero.png',
        descripcion: 'Tres jinetas y dos carabinas cruzadas en la presilla.'
      },
      {
        id: 18,
        nombre: 'SARGENTO SEGUNDO',
        imagen: '/imagenes/grados/SargentoSegundo.png',
        descripcion: 'Dos jinetas y dos carabinas cruzadas en la presilla.'
      },
      {
        id: 19,
        nombre: 'SARGENTO',
        imagen: '/imagenes/grados/Sargento.png',
        descripcion: 'Una jineta y dos carabinas cruzadas en la presilla.'
      }
    ]
  })
};
</script>

<style scoped>
.grados-container {
  max-width: 1200px;
  margin: 0 auto;
}

.grado-section {
  margin-bottom: 40px;
}

.section-title {
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 2px solid #1976D2;
}

/* Ajustes responsivos */
@media (max-width: 960px) {
  .section-title {
    font-size: 1.2rem;
  }
  
  .grados-container {
    padding: 0 8px;
  }
}
</style>