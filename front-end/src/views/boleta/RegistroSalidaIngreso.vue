<template>
  <v-container fluid>
    <!-- Diálogo de Reporte -->
    <ReportDialog
      v-model="dialogReporte"
      title="Reporte"
      :date-del.sync="dateDel"
      :date-al.sync="dateAl"
      @confirm="reportePDF"
    />

    <!-- Snackbar unificado -->
    <Snackbar
      v-model="snackbarHoraAsignado"
      :text="textHoraAsignado"
      color="primary"
      position="top right"
    />

    <!-- Navegación -->
    <v-breadcrumbs>
      <v-breadcrumbs-item href="/Intranet" class="pb-50">
        <v-btn text rounded class="primary--text">
          <v-icon class="mr-1">mdi-home</v-icon>
          PRINCIPAL
        </v-btn>
        <strong class="primary--text mr-1"> | </strong>
      </v-breadcrumbs-item>
      <v-breadcrumbs-item>
        REGISTRO DE BOLETAS (salida y retorno)
      </v-breadcrumbs-item>
    </v-breadcrumbs>

    <!-- Data table -->
    <v-data-table
      :headers="headers"
      :items="registros"
      class="elevation-1"
      :search="search"
      :items-per-page="10"
      :loading="loading"
      loading-text="Cargando registros..."
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-row>
            <v-col cols="12" md="3">
              <v-text-field
                class="pt-6"
                v-model="search"
                dense
                label="Buscar por Nombre"
                placeholder="Buscar"
                outlined
                clearable
              />
            </v-col>
            
            <v-col cols="12" md="3">
              <DatePicker
                v-model="fechaInicio"
                label="De fecha"
                prepend-icon="mdi-calendar"
              />
            </v-col>
            
            <v-col cols="12" md="3">
              <DatePicker
                v-model="fechaFinal"
                label="A fecha"
                prepend-icon="mdi-calendar"
              />
            </v-col>
            
            <v-col cols="12" md="3" class="pt-8">
              <v-btn
                large
                color="orange"
                @click="initialize"
                depressed
                dark
                :loading="loading"
              >
                <v-icon>mdi-magnify</v-icon> Buscar
              </v-btn>
            </v-col>
          </v-row>

          <v-spacer></v-spacer>
          <v-btn class="mr-4" large @click="dialogReporte = true" :loading="generatingPDF">
            <v-icon class="mr-2">mdi-printer</v-icon> Reporte
          </v-btn>
        </v-toolbar>
      </template>

      <!-- Nombre Completo con Avatar -->
      <template v-slot:item.nombre_completo="{ item }">
        <PersonalCard
          :nombre="item.nombre_completo"
          :boleta="item.nro_boleta"
          :tipo-boleta="item.tipo_boleta"
          :foto="item.foto"
          :id-usu="item.id_usu"
        />
      </template>

      <!-- SALIDA -->
      <template v-slot:item.salida="{ item }">
        <strong v-if="item.salida === 'SIN RETORNO'">S/R</strong>
        <strong v-else-if="item.salida === 'SIN INGRESO'">S/I</strong>
      </template>

      <!-- Fecha de Salida -->
      <template v-slot:item.fecha_salida="{ item }">
        <v-chip color="gray" v-if="item.fecha_salida">
          <v-avatar left>
            <v-icon>mdi-calendar</v-icon>
          </v-avatar>
          {{ item.fecha_salida }}
        </v-chip>
      </template>

      <!-- Hora de Salida -->
      <template v-slot:item.fecha_hora_salida="{ item }">
        <template v-if="item.fecha_hora_salida">
          <v-chip color="gray">
            <v-avatar left>
              <v-icon>mdi-clock-time-four</v-icon>
            </v-avatar>
            {{ item.fecha_hora_salida }}
          </v-chip>
        </template>
        <v-btn
          v-else
          @click="asignarHoraSalida(item)"
          outlined
          color="primary"
          small
        >
          Asignar
        </v-btn>
      </template>

      <!-- Hora de Retorno -->
      <template v-slot:item.fecha_hora_retorno="{ item }">
        <template v-if="item.fecha_hora_retorno">
          <v-chip color="gray">
            <v-avatar left>
              <v-icon>mdi-clock-time-four</v-icon>
            </v-avatar>
            {{ item.fecha_hora_retorno }}
          </v-chip>
        </template>
        <template v-else-if="item.salida">
          <strong>{{ item.salida }}</strong>
        </template>
        <v-btn
          v-else-if="item.fecha_hora_salida && !item.salida"
          @click="asignarHoraRetorno(item)"
          outlined
          color="primary"
          small
        >
          Asignar
        </v-btn>
      </template>

      <template v-slot:no-data>
        <v-btn color="primary" @click="initialize"> Recargar </v-btn>
      </template>
    </v-data-table>
  </v-container>
</template>

<script>
import axios from "axios";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import moment from "moment";
import ReportDialog from "@/components/Dialogs/ReportDialog.vue";
import Snackbar from "@/components/Snackbar.vue";
import DatePicker from "@/components/Forms/DatePicker.vue";
import PersonalCard from "@/components/Cards/PersonalCard.vue";

export default {
  components: {
    ReportDialog,
    Snackbar,
    DatePicker,
    PersonalCard
  },

  data: () => ({
    loading: false,
    generatingPDF: false,
    
    // Fechas para filtrado
    fechaInicio: moment().subtract(3, "days").format("YYYY-MM-DD"),
    fechaFinal: moment().format("YYYY-MM-DD"),
    
    // Diálogos
    dialogReporte: false,
    
    // Rango de fechas para reporte
    dateDel: moment().format("YYYY-MM-DD"),
    dateAl: moment().format("YYYY-MM-DD"),
    
    // Snackbar
    snackbarHoraAsignado: false,
    textHoraAsignado: "Hora registrada correctamente.",
    
    // Búsqueda
    search: "",
    
    // Configuración de la tabla
    headers: [
      {
        text: "PERSONAL",
        value: "nombre_completo",
        class: "primary--text",
        sortable: false,
      },
      {
        text: "FECHA SALIDA",
        value: "fecha_salida",
        class: "primary--text",
        align: "center",
      },
      {
        text: "HORA SALIDA",
        value: "fecha_hora_salida",
        align: "center",
        class: "primary--text",
      },
      {
        text: "HORA RETORNO",
        value: "fecha_hora_retorno",
        class: "primary--text",
      },
    ],
    registros: [],
  }),

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      this.loading = true;
      try {
        const res = await axios.post("/ListarBoletasParaRegistro", {
          fecha_inicio: this.fechaInicio,
          fecha_final: this.fechaFinal,
        });
        this.registros = res.data;
      } catch (error) {
        console.error("Error al cargar boletas:", error);
      } finally {
        this.loading = false;
      }
    },

    async asignarHoraSalida(item) {
      try {
        await axios.post("/ActualizarHoraSalida", {
          id_boleta: item.id_boleta,
        });
        this.snackbarHoraAsignado = true;
        this.initialize();
      } catch (error) {
        console.error("Error al asignar hora de salida:", error);
      }
    },

    async asignarHoraRetorno(item) {
      try {
        await axios.post("/ActualizarHoraRetorno", {
          id_boleta: item.id_boleta,
        });
        
        await axios.post("/ActualizarTiempoSalidaRetorno", {
          id_boleta: item.id_boleta,
        });
        
        this.snackbarHoraAsignado = true;
        this.initialize();
      } catch (error) {
        console.error("Error al asignar hora de retorno:", error);
      }
    },

    async reportePDF() {
      this.generatingPDF = true;
      try {
        const pdfDoc = await PDFDocument.create();
        const [helvetica, helveticaBold] = await Promise.all([
          pdfDoc.embedFont(StandardFonts.Helvetica),
          pdfDoc.embedFont(StandardFonts.HelveticaBold)
        ]);

        // Cargar imágenes
        const [logoCovipol, logoPolicia] = await Promise.all([
          this.loadImage("intranet/img/reportes/logo-covipol.jpg", pdfDoc),
          this.loadImage("intranet/img/reportes/logo-policia.jpg", pdfDoc)
        ]);

        let currentPage = pdfDoc.addPage([612.0, 792.0]);
        let yPosition = 645;
        let currentPageIndex = 0;
        const pages = [currentPage];

        // Dibujar cabecera
        this.drawReportHeader(
          pages[currentPageIndex], 
          logoCovipol, 
          logoPolicia, 
          helvetica, 
          helveticaBold
        );

        // Dibujar registros
        for (const registro of this.registros) {
          if (yPosition < 30) {
            currentPageIndex++;
            pages[currentPageIndex] = pdfDoc.addPage([612.0, 792.0]);
            yPosition = 700;
          }

          this.drawReportRow(
            pages[currentPageIndex],
            registro,
            yPosition,
            helvetica,
            helveticaBold
          );
          
          yPosition -= 20;
        }

        // Descargar PDF
        const pdfBytes = await pdfDoc.save();
        this.downloadPDF(pdfBytes, "Informe_boletas.pdf");
      } catch (error) {
        console.error("Error al generar PDF:", error);
      } finally {
        this.generatingPDF = false;
      }
    },

    async loadImage(url, pdfDoc) {
      const response = await fetch(url);
      const imageBytes = await response.arrayBuffer();
      return url.endsWith(".jpg") || url.endsWith(".jpeg") 
        ? await pdfDoc.embedJpg(imageBytes) 
        : await pdfDoc.embedPng(imageBytes);
    },

    drawReportHeader(page, logo1, logo2, font, fontBold) {
      // Logos
      page.drawImage(logo1, { 
        x: 30, 
        y: 710, 
        width: logo1.width * 0.35, 
        height: logo1.height * 0.35 
      });
      
      page.drawImage(logo2, { 
        x: 540, 
        y: 710, 
        width: logo2.width * 0.35, 
        height: logo2.height * 0.35 
      });

      // Título
      page.drawText("INFORME", { 
        x: 270, 
        y: 745, 
        size: 16, 
        font: fontBold 
      });
      
      page.drawText("BOLETAS DE SALIDA Y RETORNO", { 
        x: 190, 
        y: 730, 
        size: 14, 
        font: font 
      });

      // Rango de fechas
      page.drawText("Del", { 
        x: 225, 
        y: 715, 
        size: 10, 
        font: fontBold 
      });
      
      page.drawText(moment(this.fechaInicio).format("DD-MM-YYYY"), { 
        x: 250, 
        y: 715, 
        size: 10, 
        font: font 
      });
      
      page.drawText("al", { 
        x: 310, 
        y: 715, 
        size: 10, 
        font: fontBold 
      });
      
      page.drawText(moment(this.fechaFinal).format("DD-MM-YYYY"), { 
        x: 325, 
        y: 715, 
        size: 10, 
        font: font 
      });

      // Encabezados de tabla
      const columns = [
        { text: "BOLETA", x: 30, width: 40 },
        { text: "NOMBRE COMPLETO", x: 70, width: 170 },
        { text: "FECHA\nSALIDA", x: 240, width: 50 },
        { text: "HORA\nSALIDA", x: 290, width: 40 },
        { text: "HORA\nRETORNO", x: 330, width: 50 },
        { text: "DESTINO", x: 380, width: 200 }
      ];

      columns.forEach(col => {
        page.drawRectangle({
          x: col.x,
          y: 660,
          width: col.width,
          height: 20,
          borderWidth: 0.75,
          color: rgb(0, 0, 0),
          opacity: 0.1
        });

        const lines = col.text.split("\n");
        lines.forEach((line, i) => {
          page.drawText(line, {
            x: col.x + 5,
            y: 665 + (i * -7),
            size: 8,
            font: i === 0 ? fontBold : font
          });
        });
      });
    },

    drawReportRow(page, registro, y, font, fontBold) {
      const cells = [
        { 
          x: 30, 
          width: 40, 
          text: registro.nro_boleta,
          subtext: registro.tipo_boleta,
          subtextSize: 5
        },
        { 
          x: 70, 
          width: 170, 
          text: registro.nombre_completo 
        },
        { 
          x: 240, 
          width: 50, 
          text: moment(registro.fecha_salida, "DD-MM-YYYY").format("DD-MM-YYYY")
        },
        { 
          x: 290, 
          width: 40, 
          text: registro.fecha_hora_salida 
            ? moment(registro.fecha_hora_salida, "HH:mm:ss").format("HH:mm:ss")
            : "-- : -- : --"
        },
        { 
          x: 330, 
          width: 50, 
          text: registro.salida 
            ? registro.salida
            : registro.fecha_hora_retorno
              ? moment(registro.fecha_hora_retorno, "HH:mm:ss").format("HH:mm:ss")
              : "-- : -- : --"
        },
        { 
          x: 380, 
          width: 200, 
          text: registro.destino_salida,
          subtext: `MOTIVO: ${registro.justificacion}`,
          subtextSize: 6,
          subtextBold: true
        }
      ];

      cells.forEach(cell => {
        // Dibujar celda
        page.drawRectangle({
          x: cell.x,
          y: y - 5,
          width: cell.width,
          height: 20,
          borderWidth: 0.75,
          color: rgb(1, 1, 1)
        });

        // Texto principal
        page.drawText(cell.text, {
          x: cell.x + 5,
          y: y + (cell.subtext ? 6 : 2),
          size: cell.subtext ? 7 : 8,
          font: font
        });

        // Subtexto (si existe)
        if (cell.subtext) {
          page.drawText(cell.subtext, {
            x: cell.x + (cell.subtext.startsWith("MOTIVO:") ? 5 : 3),
            y: y - 2,
            size: cell.subtextSize || 6,
            font: cell.subtextBold ? fontBold : font
          });
        }
      });
    },

    downloadPDF(pdfBytes, fileName) {
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();
    }
  }
};
</script>

<style scoped>
.container {
  padding: 0 12px;
}

.v-data-table {
  margin-top: 20px;
}

.v-btn {
  text-transform: none;
}
</style>