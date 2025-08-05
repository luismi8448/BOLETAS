<template>
  <v-container fluid class="pa-0">
    <!-- Navegación mejorada -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Contenido principal -->
    <v-card outlined class="mt-4">
      <v-card-title class="d-flex align-center">
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="Buscar personal"
          single-line
          hide-details
          outlined
          dense
          clearable
          class="mr-4"
        ></v-text-field>
        
        <v-tooltip top>
          <template v-slot:activator="{ on, attrs }">
            <v-btn 
              v-bind="attrs"
              v-on="on"
              fab 
              small 
              color="primary" 
              @click="refreshData"
              :loading="loading"
            >
              <v-icon>mdi-refresh</v-icon>
            </v-btn>
          </template>
          <span>Actualizar lista</span>
        </v-tooltip>

        <v-spacer></v-spacer>

        <v-btn
          color="primary"
          outlined
          @click="exportToPDF"
          :loading="generatingPDF"
        >
          <v-icon left>mdi-file-pdf-box</v-icon>
          Exportar a PDF
        </v-btn>
      </v-card-title>

      <v-data-table
        :headers="headers"
        :items="registros"
        :search="search"
        :items-per-page="10"
        :loading="loading"
        loading-text="Cargando datos..."
        class="elevation-1"
      >
        <!-- Columna de Personal -->
        <template v-slot:item.nombre_completo="{ item }">
          <v-list-item three-line class="pl-0">
            <v-list-item-avatar size="80">
              <v-avatar size="80">
                <v-img
                  :src="getProfileImage(item)"
                  :alt="'Foto de ' + item.nombre_completo"
                ></v-img>
              </v-avatar>
            </v-list-item-avatar>

            <v-list-item-content>
              <v-list-item-title class="text-h6 mb-1">
                {{ item.nombre_completo }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-overline">
                <strong class="primary--text">CARGO:</strong> {{ item.cargo }}
              </v-list-item-subtitle>
              <v-list-item-subtitle v-if="item.cumpleanio" class="mt-1">
                <v-chip small color="red" text-color="white">
                  <v-icon left>mdi-cake-variant</v-icon>
                  {{ item.sexo === 'FEMENINO' ? 'CUMPLEAÑERA' : 'CUMPLEAÑERO' }} DEL MES
                </v-chip>
              </v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
        </template>

        <!-- Columna de Teléfono -->
        <template v-slot:item.fono_interno="{ item }">
          <div class="d-flex align-center justify-center">
            <v-icon color="primary" class="mr-2">mdi-phone</v-icon>
            <strong>{{ item.fono_interno || 'No asignado' }}</strong>
          </div>
        </template>

        <!-- Mensaje cuando no hay datos -->
        <template v-slot:no-data>
          <v-alert type="info" class="ma-4">
            No se encontraron registros de teléfonos internos
          </v-alert>
        </template>

        <!-- Mensaje cuando no hay resultados de búsqueda -->
        <template v-slot:no-results>
          <v-alert type="warning" class="ma-4">
            No se encontraron resultados para "{{ search }}"
          </v-alert>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script>
import axios from "axios";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export default {
  name: 'TelefonosInternos',
  data: () => ({
    baseUrl: axios.defaults.baseURL,
    search: "",
    loading: false,
    generatingPDF: false,
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Teléfonos Internos del Personal',
        disabled: true,
      }
    ],
    headers: [
      {
        text: "PERSONAL",
        value: "nombre_completo",
        class: "primary white--text",
        cellClass: "py-3"
      },
      {
        text: "DEPARTAMENTO / ÁREA",
        value: "oficina",
        class: "primary white--text",
        width: "25%"
      },
      {
        text: "TELÉFONO INTERNO",
        value: "fono_interno",
        align: "center",
        class: "primary white--text",
        width: "200px"
      }
    ],
    registros: []
  }),

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      this.loading = true;
      try {
        const response = await axios.post("/ListarTelefonos");
        this.registros = response.data;
      } catch (error) {
        console.error("Error al cargar teléfonos internos:", error);
        this.$toast.error("Error al cargar los teléfonos internos");
      } finally {
        this.loading = false;
      }
    },

    refreshData() {
      this.initialize();
    },

    getProfileImage(item) {
      return item.foto 
        ? `${this.baseUrl}/bk_files/img/fotos_perfil/${item.id_usu}.jpg`
        : `${this.baseUrl}/bk_files/img/fotos_perfil/0.jpg`;
    },

    async exportToPDF() {
      this.generatingPDF = true;
      try {
        const pdfDoc = await PDFDocument.create();
        const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        // Configuración de página
        const page = pdfDoc.addPage([612, 792]); // Tamaño carta
        
        // Encabezado
        page.drawText('DIRECTORIO TELEFÓNICO INSTITUCIONAL', {
          x: 50,
          y: 750,
          size: 16,
          font: helveticaBold
        });

        page.drawText(`Fecha: ${new Date().toLocaleDateString()}`, {
          x: 50,
          y: 730,
          size: 10,
          font: helvetica
        });

        // Tabla
        const startY = 700;
        const rowHeight = 20;
        const headers = ['Nombre', 'Departamento', 'Teléfono'];
        const colWidths = [300, 200, 100];
        const colPositions = [50, 360, 560];

        // Dibujar encabezados de tabla
        headers.forEach((header, i) => {
          page.drawText(header, {
            x: colPositions[i],
            y: startY,
            size: 12,
            font: helveticaBold
          });
        });

        // Dibujar línea debajo de los encabezados
        page.drawLine({
          start: { x: 50, y: startY - 5 },
          end: { x: 562, y: startY - 5 },
          thickness: 1,
          color: rgb(0, 0, 0)
        });

        // Dibujar registros
        this.registros.forEach((item, index) => {
          const yPos = startY - (index + 1) * rowHeight;
          
          if (yPos < 50) { // Si no cabe en la página, crear una nueva
            page = pdfDoc.addPage([612, 792]);
            yPos = startY - rowHeight;
          }

          // Nombre
          page.drawText(item.nombre_completo, {
            x: colPositions[0],
            y: yPos,
            size: 10,
            font: helvetica
          });

          // Departamento
          page.drawText(item.oficina, {
            x: colPositions[1],
            y: yPos,
            size: 10,
            font: helvetica
          });

          // Teléfono
          page.drawText(item.fono_interno || '-', {
            x: colPositions[2],
            y: yPos,
            size: 10,
            font: helvetica
          });
        });

        // Pie de página
        const lastPage = pdfDoc.getPages()[pdfDoc.getPageCount() - 1];
        lastPage.drawText('INTRANET | COVIPOL', {
          x: 50,
          y: 30,
          size: 8,
          font: helvetica
        });

        lastPage.drawText(`Pág. ${pdfDoc.getPageCount()}`, {
          x: 550,
          y: 30,
          size: 8,
          font: helvetica
        });

        // Descargar PDF
        const pdfBytes = await pdfDoc.save();
        this.downloadPDF(pdfBytes, 'directorio_telefonico.pdf');
        
        this.$toast.success('PDF generado correctamente');
      } catch (error) {
        console.error("Error al generar PDF:", error);
        this.$toast.error("Error al generar el PDF");
      } finally {
        this.generatingPDF = false;
      }
    },

    downloadPDF(pdfBytes, fileName) {
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
};
</script>

<style scoped>
/* Estilos específicos para el componente */
.v-data-table >>> .v-data-table-header {
  background-color: var(--v-primary-base);
}

.v-data-table >>> .v-data-table-header th span {
  color: white !important;
}

/* Ajustes para móviles */
@media (max-width: 960px) {
  .v-card__title {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .v-text-field {
    width: 100%;
    margin-bottom: 12px;
  }
}
</style>