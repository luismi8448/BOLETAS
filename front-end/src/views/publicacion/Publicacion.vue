<template>
  <v-container fluid>
    <!-- Navegación -->
    <Breadcrumbs :items="breadcrumbItems" />

    <!-- Visor de PDF -->
    <PdfViewerDialog 
      v-model="pdfDialog"
      :pdf-url="pdfUrl"
      @mark-as-read="markAsRead"
    />

    <!-- Tabla de publicaciones -->
    <v-data-table
      :headers="headers"
      :items="publications"
      :search="search"
      :loading="loading"
      :items-per-page="10"
      class="elevation-1"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-row align="center">
            <v-col cols="12" md="3">
              <v-text-field
                v-model="search"
                label="Buscar"
                placeholder="Buscar publicaciones..."
                outlined
                dense
                clearable
                prepend-icon="mdi-magnify"
              ></v-text-field>
            </v-col>

            <v-col cols="6" md="3">
              <DatePicker 
                v-model="fechaInicio"
                label="De fecha"
              />
            </v-col>

            <v-col cols="6" md="3">
              <DatePicker 
                v-model="fechaFinal"
                label="A fecha"
              />
            </v-col>

            <v-col cols="12" md="3">
              <v-btn
                color="primary"
                @click="fetchPublications"
                depressed
                block
              >
                <v-icon left>mdi-magnify</v-icon>
                Buscar
              </v-btn>
            </v-col>
          </v-row>
        </v-toolbar>
      </template>

      <!-- Estado de lectura -->
      <template v-slot:item.lectura="{ item }">
        <ReadingStatus :read="item.lectura" />
      </template>

      <!-- Acción para ver PDF -->
      <template v-slot:item.actions="{ item }">
        <v-btn 
          small
          @click="viewPublication(item)"
          color="primary"
          outlined
        >
          <v-icon left>mdi-file-pdf</v-icon>
          Ver
        </v-btn>
      </template>
    </v-data-table>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import axios from 'axios';
import moment from 'moment';

// Componentes
import Breadcrumbs from '@/components/common/Breadcrumbs.vue';
import PdfViewerDialog from '@/components/publications/PdfViewerDialog.vue';
import DatePicker from '@/components/common/DatePicker.vue';
import ReadingStatus from '@/components/publications/ReadingStatus.vue';

export default {
  name: 'PublicationsView',
  components: {
    Breadcrumbs,
    PdfViewerDialog,
    DatePicker,
    ReadingStatus
  },
  setup() {
    const store = useStore();
    
    // Estado
    const search = ref('');
    const loading = ref(false);
    const pdfDialog = ref(false);
    const pdfUrl = ref('');
    const currentPublicationId = ref(null);
    const fechaInicio = ref(moment().format("YYYY-MM-01"));
    const fechaFinal = ref(moment().format("YYYY-MM-DD"));
    const publications = ref([]);

    // Configuración
    const breadcrumbItems = ref([
      { text: 'PRINCIPAL', to: '/Intranet', icon: 'mdi-home' },
      { text: 'VER PUBLICACIONES', disabled: true }
    ]);

    const headers = ref([
      { 
        text: "FECHA DE PUBLICACIÓN", 
        value: "fecha_puplicacion",
        align: "center",
        width: "200px",
        class: "primary--text" 
      },
      { 
        text: "DOCUMENTO", 
        value: "tipo_doc",
        class: "primary--text" 
      },
      { 
        text: "DESCRIPCIÓN", 
        value: "descripcion",
        class: "primary--text" 
      },
      { 
        text: "ESTADO", 
        value: "lectura",
        align: "center",
        width: "150px",
        class: "primary--text" 
      },
      { 
        text: "ACCIONES", 
        value: "actions",
        align: "center",
        width: "150px",
        sortable: false,
        class: "primary--text" 
      },
    ]);

    // Métodos
    const fetchPublications = async () => {
      try {
        loading.value = true;
        const response = await axios.post("/ListarMisPublicaciones", {
          id_usu: store.state.user.id,
          fecha_inicio: fechaInicio.value,
          fecha_final: fechaFinal.value,
        });
        publications.value = response.data;
      } catch (error) {
        console.error("Error fetching publications:", error);
      } finally {
        loading.value = false;
      }
    };

    const viewPublication = (item) => {
      pdfUrl.value = `${axios.defaults.baseURL}/bk_files/pdf/publicaciones/${item.nombrePdf}`;
      currentPublicationId.value = item.id_publicacion_usu;
      pdfDialog.value = true;
    };

    const markAsRead = async () => {
      try {
        if (currentPublicationId.value) {
          await axios.post("/ModificarLectura", {
            id_pub_usu: currentPublicationId.value,
          });
          await fetchPublications();
        }
      } catch (error) {
        console.error("Error marking as read:", error);
      } finally {
        pdfDialog.value = false;
      }
    };

    // Inicialización
    onMounted(() => {
      fetchPublications();
    });

    return {
      // Estado
      search,
      loading,
      pdfDialog,
      pdfUrl,
      fechaInicio,
      fechaFinal,
      publications,
      breadcrumbItems,
      headers,
      
      // Métodos
      fetchPublications,
      viewPublication,
      markAsRead
    };
  }
};
</script>

<style scoped>
/* Estilos específicos del componente */
.v-data-table {
  margin-top: 20px;
}
</style>