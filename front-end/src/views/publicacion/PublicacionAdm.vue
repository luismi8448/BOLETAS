<template>
  <v-container fluid>
    <!-- Visor de PDF -->
    <PdfViewerDialog 
      v-model="pdfDialog"
      :pdf-url="pdfUrl"
    />

    <!-- Navegación -->
    <Breadcrumbs :items="breadcrumbItems" />

    <!-- Notificaciones -->
    <NotificationSnackbar 
      v-model="snackbarAdicionar"
      message="La publicación se adicionó correctamente"
    />
    
    <NotificationSnackbar 
      v-model="snackbarEliminar"
      message="La publicación se eliminó correctamente"
    />

    <!-- Tabla de publicaciones -->
    <v-card elevation="1">
      <v-data-table
        :headers="headers"
        :items="publications"
        :search="search"
        :loading="loading"
        class="elevation-1"
      >
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title>
              <v-text-field
                v-model="search"
                append-icon="mdi-magnify"
                label="Buscar"
                single-line
                hide-details
                outlined
                dense
                clearable
              ></v-text-field>
            </v-toolbar-title>

            <RefreshButton @click="fetchPublications" />

            <v-spacer></v-spacer>

            <CreatePublicationButton @click="openCreateDialog" />
          </v-toolbar>
        </template>

        <!-- PDF -->
        <template v-slot:item.digital="{ item }">
          <PdfViewButton @click="viewPublication(item)" />
        </template>

        <!-- Acciones -->
        <template v-slot:item.actions="{ item }">
          <DeleteButton @click="deletePublication(item)" />
        </template>
      </v-data-table>
    </v-card>

    <!-- Diálogo para crear publicación -->
    <CreatePublicationDialog 
      v-model="createDialog"
      :publication="editedPublication"
      @save="savePublication"
      @close="closeDialog"
    />

    <!-- Diálogo de confirmación para eliminar -->
    <ConfirmationDialog 
      v-model="deleteDialog"
      title="¿Estás seguro de eliminar esta publicación?"
      @confirm="confirmDelete"
      @close="closeDeleteDialog"
    />
  </v-container>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useStore } from 'vuex';
import axios from 'axios';

// Componentes
import Breadcrumbs from '@/components/common/Breadcrumbs.vue';
import PdfViewerDialog from '@/components/publications/PdfViewerDialog.vue';
import NotificationSnackbar from '@/components/common/NotificationSnackbar.vue';
import RefreshButton from '@/components/common/RefreshButton.vue';
import CreatePublicationButton from '@/components/publications/CreatePublicationButton.vue';
import PdfViewButton from '@/components/publications/PdfViewButton.vue';
import DeleteButton from '@/components/common/DeleteButton.vue';
import CreatePublicationDialog from '@/components/publications/CreatePublicationDialog.vue';
import ConfirmationDialog from '@/components/common/ConfirmationDialog.vue';

export default {
  name: 'PublicationsAdmin',
  components: {
    Breadcrumbs,
    PdfViewerDialog,
    NotificationSnackbar,
    RefreshButton,
    CreatePublicationButton,
    PdfViewButton,
    DeleteButton,
    CreatePublicationDialog,
    ConfirmationDialog
  },
  setup() {
    const store = useStore();
    
    // Estado
    const search = ref('');
    const loading = ref(false);
    const publications = ref([]);
    const pdfDialog = ref(false);
    const pdfUrl = ref('');
    const createDialog = ref(false);
    const deleteDialog = ref(false);
    const snackbarAdicionar = ref(false);
    const snackbarEliminar = ref(false);
    const currentPublicationId = ref(null);
    
    // Datos editables
    const editedPublication = ref({
      tipo_doc: null,
      descripcion: null,
      destino: null,
      fecha_pub: new Date().toISOString().substr(0, 10),
      archivo: null
    });

    // Configuración
    const breadcrumbItems = ref([
      { text: 'PRINCIPAL', to: '/Intranet', icon: 'mdi-home' },
      { text: 'ADMINISTRACIÓN DE PUBLICACIONES', disabled: true }
    ]);

    const headers = ref([
      { 
        text: "FECHA DE PUBLICACIÓN", 
        value: "fecha_pub",
        class: "primary--text" 
      },
      { 
        text: "DOCUMENTO", 
        value: "tipo_doc", 
        class: "primary--text" 
      },
      { 
        text: "DESCRICIÓN", 
        value: "descripcion",
        width: 300,
        class: "primary--text" 
      },
      { 
        text: "DESTINO", 
        value: "destino", 
        class: "primary--text" 
      },
      { 
        text: "VER PUBLICACIÓN", 
        value: "digital", 
        class: "primary--text" 
      },
      { 
        text: "ACCIONES", 
        value: "actions", 
        sortable: false,
        class: "red--text",
        align: "center" 
      },
    ]);

    // Opciones para formularios
    const documentTypes = ref(["CIRCULAR", "COMUNICADO", "INSTRUCTIVO"]);
    const destinations = ref(["TODO EL PERSONAL"]);

    // Métodos
    const fetchPublications = async () => {
      try {
        loading.value = true;
        const response = await axios.post("/ListarPublicaciones");
        publications.value = response.data;
      } catch (error) {
        console.error("Error fetching publications:", error);
      } finally {
        loading.value = false;
      }
    };

    const viewPublication = (item) => {
      pdfUrl.value = `${axios.defaults.baseURL}/bk_files/pdf/publicaciones/${item.nombrePdf}`;
      pdfDialog.value = true;
    };

    const openCreateDialog = () => {
      editedPublication.value = {
        tipo_doc: null,
        descripcion: null,
        destino: null,
        fecha_pub: new Date().toISOString().substr(0, 10),
        archivo: null
      };
      createDialog.value = true;
    };

    const savePublication = async (publicationData) => {
      try {
        loading.value = true;
        
        // 1. Adicionar la publicación
        const response = await axios.post("/AdicionarPublicaciones", {
          ...publicationData,
          id_usu_pub: store.state.user.id
        });

        // 2. Obtener el ID de la nueva publicación
        const lastIdResponse = await axios.post("/UltimoIdPublicacion");
        const lastId = lastIdResponse.data[0].ult_id_pub;

        // 3. Subir el archivo PDF
        if (publicationData.archivo) {
          const formData = new FormData();
          formData.append(
            "publi",
            publicationData.archivo,
            `${lastId}_${publicationData.tipo_doc}`
          );
          await axios.post("/pdfPublicacion", formData);
        }

        // Actualizar lista y mostrar notificación
        await fetchPublications();
        snackbarAdicionar.value = true;
        createDialog.value = false;
      } catch (error) {
        console.error("Error saving publication:", error);
      } finally {
        loading.value = false;
      }
    };

    const deletePublication = (item) => {
      currentPublicationId.value = item.id_publicacion;
      deleteDialog.value = true;
    };

    const confirmDelete = async () => {
      try {
        loading.value = true;
        await axios.post("/EliminarPublicacion", {
          id_publicacion: currentPublicationId.value
        });
        await fetchPublications();
        snackbarEliminar.value = true;
      } catch (error) {
        console.error("Error deleting publication:", error);
      } finally {
        deleteDialog.value = false;
        loading.value = false;
      }
    };

    const closeDialog = () => {
      createDialog.value = false;
    };

    const closeDeleteDialog = () => {
      deleteDialog.value = false;
    };

    // Inicialización
    onMounted(() => {
      fetchPublications();
    });

    return {
      // Estado
      search,
      loading,
      publications,
      pdfDialog,
      pdfUrl,
      createDialog,
      deleteDialog,
      snackbarAdicionar,
      snackbarEliminar,
      editedPublication,
      breadcrumbItems,
      headers,
      documentTypes,
      destinations,
      
      // Métodos
      fetchPublications,
      viewPublication,
      openCreateDialog,
      savePublication,
      deletePublication,
      confirmDelete,
      closeDialog,
      closeDeleteDialog
    };
  }
};
</script>

<style scoped>
/* Estilos específicos del componente */
.v-card {
  margin-top: 20px;
}
</style>