<template>
  <v-form v-model="valid">
    <v-container fluid>
      <v-row>
        <v-col cols="12" md="3">
          <!-- Buscador -->
          <v-text-field
            v-model="search"
            append-icon="mdi-magnify"
            label="Buscar documento"
            single-line
            hide-details
            outlined
            dense
            color="primary"
            clearable
            @click:clear="clearSearch"
          ></v-text-field>

          <!-- Indicador de carga -->
          <v-progress-linear
            v-if="loading"
            indeterminate
            color="primary"
            class="mt-2"
          ></v-progress-linear>

          <!-- Lista de documentos -->
          <v-data-table
            :headers="headers"
            :items="filteredDocuments"
            class="elevation-1 mt-4"
            hide-default-header
            hide-default-footer
            :height="tableHeight"
            :search="search"
            :loading="loading"
            loading-text="Cargando documentos..."
          >
            <!-- Documentos digitales -->
            <template v-slot:item.nombre_doc="{ item }">
              <v-btn 
                text 
                @click="openDocument(item)" 
                color="primary"
                class="text-left"
                block
              >
                <v-icon left :color="getFileColor(item.ext_doc)">mdi-file</v-icon> 
                <span class="text-truncate">
                  {{ item.nombre_doc }}<strong>.{{ item.ext_doc }}</strong>
                </span>
              </v-btn>
            </template>

            <!-- Acciones -->
            <template v-slot:item.actions="{ item }">
              <v-tooltip top>
                <template v-slot:activator="{ on, attrs }">
                  <v-icon 
                    v-bind="attrs"
                    v-on="on"
                    @click="deleteDocument(item)"
                  >
                    mdi-trash-can
                  </v-icon>
                </template>
                <span>Eliminar documento</span>
              </v-tooltip>
            </template>

            <!-- Mensaje cuando no hay documentos -->
            <template v-slot:no-data>
              <v-alert type="info" class="ma-2">
                No se encontraron documentos
              </v-alert>
            </template>
          </v-data-table>
        </v-col>

        <v-col cols="12" md="9">
          <!-- Visor de documentos -->
          <v-card flat v-if="currentDocument">
            <v-card-title class="d-flex justify-space-between">
              <span>{{ currentDocument.nombre_doc }}</span>
              <v-btn 
                icon
                @click="downloadDocument(currentDocument)"
              >
                <v-icon>mdi-download</v-icon>
              </v-btn>
            </v-card-title>
            <embed
              v-if="isPdf(currentDocument.ext_doc)"
              :src="documentUrl"
              type="application/pdf"
              width="100%"
              height="800px"
            />
            <v-img
              v-else-if="isImage(currentDocument.ext_doc)"
              :src="documentUrl"
              contain
              max-height="800px"
            ></v-img>
            <v-alert
              v-else
              type="warning"
              class="ma-4"
            >
              Vista previa no disponible para este tipo de archivo
            </v-alert>
          </v-card>
          
          <!-- Mensaje cuando no hay documento seleccionado -->
          <v-card flat v-else>
            <v-card-text class="text-center grey--text py-16">
              <v-icon large color="grey">mdi-file-document-outline</v-icon>
              <div class="mt-2">Seleccione un documento para visualizar</div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Diálogo de confirmación para eliminar -->
      <v-dialog v-model="deleteDialog" max-width="400">
        <v-card>
          <v-card-title class="headline">Confirmar eliminación</v-card-title>
          <v-card-text>
            ¿Está seguro que desea eliminar el documento "{{ documentToDelete?.nombre_doc }}.{{ documentToDelete?.ext_doc }}"?
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="grey" text @click="deleteDialog = false">Cancelar</v-btn>
            <v-btn color="error" text @click="confirmDelete">Eliminar</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-container>
  </v-form>
</template>

<script>
import axios from "axios";

export default {
  name: "DocsImportantes",
  data: () => ({
    baseUrl: axios.defaults.baseURL,
    search: "",
    registrosDoc: [],
    currentDocument: null,
    documentToDelete: null,
    deleteDialog: false,
    loading: false,
    valid: false,
    headers: [
      { text: "Documento", value: "nombre_doc", width: "85%" },
      { text: "Acción", value: "actions", width: "15%", sortable: false }
    ],
    fileTypeColors: {
      pdf: "red",
      doc: "blue",
      docx: "blue",
      xls: "green",
      xlsx: "green",
      jpg: "orange",
      jpeg: "orange",
      png: "orange",
      gif: "orange",
      txt: "grey"
    }
  }),

  computed: {
    filteredDocuments() {
      return this.registrosDoc.filter(doc => 
        doc.nombre_doc && doc.ext_doc
      );
    },
    documentUrl() {
      if (!this.currentDocument) return "";
      return `${this.baseUrl}/bk_files/pdf/documentos/${this.currentDocument.nombre_doc}.${this.currentDocument.ext_doc}`;
    },
    tableHeight() {
      return window.innerHeight - 200;
    }
  },

  methods: {
    async initialize() {
      this.loading = true;
      try {
        const userId = sessionStorage.getItem("id_usu");
        if (!userId) {
          console.error("ID de usuario no encontrado en sessionStorage");
          return;
        }
        
        const { data } = await axios.post("/ListarDocumentos", { id_usu: userId });
        this.registrosDoc = data;
      } catch (error) {
        console.error("Error al cargar documentos:", error);
        this.$toast.error("Error al cargar los documentos");
      } finally {
        this.loading = false;
      }
    },

    openDocument(item) {
      if (item?.nombre_doc && item?.ext_doc) {
        this.currentDocument = item;
      }
    },

    clearSearch() {
      this.search = "";
    },

    getFileColor(extension) {
      return this.fileTypeColors[extension.toLowerCase()] || "grey";
    },

    isPdf(extension) {
      return extension?.toLowerCase() === "pdf";
    },

    isImage(extension) {
      const imageExtensions = ["jpg", "jpeg", "png", "gif"];
      return imageExtensions.includes(extension?.toLowerCase());
    },

    deleteDocument(item) {
      this.documentToDelete = item;
      this.deleteDialog = true;
    },

    async confirmDelete() {
      try {
        await axios.post("/EliminarDocumento", {
          id_doc: this.documentToDelete.id_doc
        });
        
        this.$toast.success("Documento eliminado correctamente");
        this.initialize(); // Recargar la lista
      } catch (error) {
        console.error("Error al eliminar documento:", error);
        this.$toast.error("Error al eliminar el documento");
      } finally {
        this.deleteDialog = false;
        this.documentToDelete = null;
      }
    },

    downloadDocument(doc) {
      const link = document.createElement("a");
      link.href = this.documentUrl;
      link.download = `${doc.nombre_doc}.${doc.ext_doc}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  },

  created() {
    this.initialize();
    window.addEventListener("resize", this.handleResize);
  },

  beforeDestroy() {
    window.removeEventListener("resize", this.handleResize);
  }
};
</script>

<style scoped>
.text-truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  max-width: 200px;
  vertical-align: middle;
}
</style>