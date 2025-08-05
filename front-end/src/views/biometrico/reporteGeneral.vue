<template>
  <v-container fluid class="pa-0">
    <!-- Navegación -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Diálogo de Detalle -->
    <v-dialog v-model="dialog" max-width="800px">
      <v-card>
        <v-card-title class="primary white--text">
          <v-icon left color="white">mdi-table-eye</v-icon>
          Detalle de Marcaciones
        </v-card-title>

        <v-card-text class="pt-4">
          <v-data-table
            :headers="headersDetalle"
            :items="registrosDetalle"
            :items-per-page="10"
            class="elevation-1"
          ></v-data-table>

          <v-alert border="left" color="info" class="mt-4">
            <div class="d-flex flex-wrap justify-space-between">
              <div>
                <strong>Nombre:</strong> 
                <span class="info--text">{{ nombreDetalle }}</span>
              </div>
              <div>
                <strong>Período:</strong> 
                <span class="info--text">
                  {{ formatDate(dateFechaInicio) }} - {{ formatDate(dateFechaFinal) }}
                </span>
              </div>
              <div>
                <strong>Tardanza total:</strong> 
                <span class="info--text">{{ totalRetrasoDetalle }} (hh:mm:ss)</span>
              </div>
            </div>
          </v-alert>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" @click="dialog = false"> Cerrar </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Contenido principal -->
    <v-card class="mt-4">
      <v-card-title class="d-flex flex-column flex-md-row align-start align-md-center">
        <div class="d-flex flex-wrap flex-md-nowrap" style="width: 100%">
          <!-- Fecha inicio -->
          <v-menu
            v-model="menuFechaInicio"
            :close-on-content-click="false"
            transition="scale-transition"
            offset-y
            min-width="auto"
          >
            <template v-slot:activator="{ on, attrs }">
              <v-text-field
                v-model="dateFechaInicio"
                label="Fecha inicio"
                prepend-icon="mdi-calendar-arrow-left"
                outlined
                dense
                clearable
                v-bind="attrs"
                v-on="on"
                class="mr-2"
              ></v-text-field>
            </template>
            <v-date-picker
              v-model="dateFechaInicio"
              @input="menuFechaInicio = false"
              :max="dateFechaFinal"
              locale="es"
            ></v-date-picker>
          </v-menu>

          <!-- Fecha final -->
          <v-menu
            v-model="menuFechaFinal"
            :close-on-content-click="false"
            transition="scale-transition"
            offset-y
            min-width="auto"
          >
            <template v-slot:activator="{ on, attrs }">
              <v-text-field
                v-model="dateFechaFinal"
                label="Fecha final"
                prepend-icon="mdi-calendar-arrow-right"
                outlined
                dense
                clearable
                v-bind="attrs"
                v-on="on"
                class="mr-2"
                :min="dateFechaInicio"
              ></v-text-field>
            </template>
            <v-date-picker
              v-model="dateFechaFinal"
              @input="menuFechaFinal = false"
              :min="dateFechaInicio"
              :max="new Date().toISOString().substr(0, 10)"
              locale="es"
            ></v-date-picker>
          </v-menu>

          <!-- Botones -->
          <div class="d-flex">
            <v-btn 
              color="primary" 
              @click="buscar" 
              :loading="loading"
              class="mr-2"
            >
              <v-icon left>mdi-magnify</v-icon>
              Buscar
            </v-btn>
            
            <v-btn 
              color="secondary" 
              @click="generarReportePDF" 
              :loading="generatingPDF"
            >
              <v-icon left>mdi-printer</v-icon>
              Exportar
            </v-btn>
          </div>
        </div>
      </v-card-title>

      <v-data-table
        :headers="headers"
        :items="registros"
        :loading="loading"
        loading-text="Cargando reporte..."
        class="elevation-1"
      >
        <template v-slot:item.actions="{ item }">
          <v-tooltip top>
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                icon
                color="primary"
                v-bind="attrs"
                v-on="on"
                @click="mostrarRetrasosDetalle(item)"
              >
                <v-icon>mdi-eye</v-icon>
              </v-btn>
            </template>
            <span>Ver detalles</span>
          </v-tooltip>
        </template>

        <template v-slot:no-data>
          <v-alert type="info" class="ma-4">
            No hay datos para mostrar. Realice una búsqueda.
          </v-alert>
        </template>
      </v-data-table>

      <v-alert
        v-if="totalRetraso > 0"
        border="left"
        colored-border
        type="error"
        elevation="2"
        class="ma-4"
      >
        <div class="d-flex justify-space-between align-center">
          <div>
            <strong>TOTAL DE RETRASOS:</strong>
            <span class="ml-2 text-h6">{{ totalRetraso }} minutos</span>
          </div>
          <v-icon>mdi-alert-circle</v-icon>
        </div>
      </v-alert>
    </v-card>
  </v-container>
</template>

<script>
import axios from "axios";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export default {
  name: 'ReporteGeneral',
  data: () => ({
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Reporte General',
        disabled: true,
      }
    ],
    menuFechaInicio: false,
    dateFechaInicio: new Date().toISOString().substr(0, 10),
    menuFechaFinal: false,
    dateFechaFinal: new Date().toISOString().substr(0, 10),
    dialog: false,
    loading: false,
    generatingPDF: false,
    headers: [
      {
        text: "NOMBRE",
        value: "nom_completo",
        class: "primary white--text",
        width: "50%"
      },
      {
        text: "NRO. CARNET",
        value: "nro_ci",
        class: "primary white--text",
        align: "center",
        width: "20%"
      },
      {
        text: "TARDANZA (hh:mm:ss)",
        value: "tardanza",
        class: "primary white--text",
        align: "center",
        width: "20%"
      },
      {
        text: "ACCIONES",
        value: "actions",
        class: "primary white--text",
        align: "center",
        width: "10%",
        sortable: false
      }
    ],
    headersDetalle: [
      {
        text: "FECHA",
        value: "fecha",
        class: "primary white--text"
      },
      {
        text: "HORARIO",
        value: "horario",
        class: "primary white--text"
      },
      {
        text: "HORA ENTRADA",
        value: "hora_ent",
        class: "primary white--text"
      },
      {
        text: "MARCACIÓN ENTRADA",
        value: "marc_ent",
        class: "primary white--text"
      },
      {
        text: "TARDANZA (hh:mm:ss)",
        value: "tardanza",
        class: "primary white--text",
        align: "center"
      }
    ],
    registros: [],
    registrosDetalle: [],
    nombreDetalle: "",
    totalRetraso: 0,
    totalRetrasoDetalle: "00:00:00"
  }),

  methods: {
    formatDate(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES');
    },

    async buscar() {
      this.loading = true;
      try {
        const response = await axios.post("/BuscarBiometricoGeneral", {
          fechaInicio: this.dateFechaInicio,
          fechaFinal: this.dateFechaFinal,
        });
        this.registros = response.data;
        this.calcularTotalRetrasos();
      } catch (error) {
        console.error("Error al cargar reporte:", error);
        this.$toast.error("Error al cargar el reporte");
      } finally {
        this.loading = false;
      }
    },

    calcularTotalRetrasos() {
      this.totalRetraso = this.registros.reduce((total, item) => {
        if (item.tardanza) {
          const [hours, minutes, seconds] = item.tardanza.split(':').map(Number);
          return total + (hours * 60) + minutes;
        }
        return total;
      }, 0);
    },

    async mostrarRetrasosDetalle(item) {
      this.loading = true;
      try {
        const response = await axios.post("/BuscarBiometricoGeneralDetalle", {
          nroCI: item.nro_ci,
          fechaInicio: this.dateFechaInicio,
          fechaFinal: this.dateFechaFinal,
        });
        this.registrosDetalle = response.data;
        this.nombreDetalle = item.nom_completo;
        this.totalRetrasoDetalle = item.tardanza || "00:00:00";
        this.dialog = true;
      } catch (error) {
        console.error("Error al cargar detalles:", error);
        this.$toast.error("Error al cargar los detalles");
      } finally {
        this.loading = false;
      }
    },

    async generarReportePDF() {
      this.generatingPDF = true;
      try {
        // Crear un nuevo documento PDF
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([612, 792]); // Tamaño carta

        // Configurar fuentes
        const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        // Encabezado del reporte
        page.drawText('REPORTE GENERAL DE MARCACIONES', {
          x: 50,
          y: 750,
          size: 16,
          font: helveticaBold
        });

        // Fechas del reporte
        page.drawText(
          `Período: ${this.formatDate(this.dateFechaInicio)} - ${this.formatDate(this.dateFechaFinal)}`, 
          {
            x: 50,
            y: 730,
            size: 12,
            font: helvetica
          }
        );

        // Fecha de generación
        page.drawText(
          `Generado el: ${new Date().toLocaleDateString('es-ES')}`, 
          {
            x: 450,
            y: 730,
            size: 10,
            font: helvetica
          }
        );

        // Encabezados de la tabla
        const headers = ['Nombre', 'Documento', 'Tardanza'];
        const colWidths = [300, 150, 150];
        const colPositions = [50, 360, 510];

        // Dibujar encabezados
        headers.forEach((header, i) => {
          page.drawText(header, {
            x: colPositions[i],
            y: 700,
            size: 12,
            font: helveticaBold
          });
        });

        // Dibujar línea debajo de los encabezados
        page.drawLine({
          start: { x: 50, y: 695 },
          end: { x: 660, y: 695 },
          thickness: 1,
          color: rgb(0, 0, 0)
        });

        // Dibujar registros
        let yPos = 680;
        this.registros.forEach((item, index) => {
          if (yPos < 50) { // Si no cabe en la página, crear una nueva
            page = pdfDoc.addPage([612, 792]);
            yPos = 750;
            
            // Dibujar encabezados en la nueva página
            headers.forEach((header, i) => {
              page.drawText(header, {
                x: colPositions[i],
                y: yPos + 20,
                size: 12,
                font: helveticaBold
              });
            });
            
            yPos -= 20;
          }

          // Nombre
          page.drawText(item.nom_completo, {
            x: colPositions[0],
            y: yPos,
            size: 10,
            font: helvetica
          });

          // Documento
          page.drawText(item.nro_ci, {
            x: colPositions[1],
            y: yPos,
            size: 10,
            font: helvetica,
            align: 'center'
          });

          // Tardanza
          page.drawText(item.tardanza || '00:00:00', {
            x: colPositions[2],
            y: yPos,
            size: 10,
            font: helvetica,
            align: 'center'
          });

          yPos -= 15;
        });

        // Total de retrasos
        page.drawText(`Total minutos retrasados: ${this.totalRetraso}`, {
          x: 400,
          y: 50,
          size: 12,
          font: helveticaBold
        });

        // Guardar y descargar el PDF
        const pdfBytes = await pdfDoc.save();
        this.downloadPDF(pdfBytes, 'Reporte_Marcaciones.pdf');
        
        this.$toast.success('Reporte generado correctamente');
      } catch (error) {
        console.error("Error al generar PDF:", error);
        this.$toast.error("Error al generar el reporte PDF");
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
  
  .v-btn {
    width: 100%;
    margin-bottom: 12px;
  }
}
</style>