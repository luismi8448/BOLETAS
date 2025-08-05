<template>
  <v-container fluid>
    <!-- Navegación -->
    <v-breadcrumbs>
      <v-breadcrumbs-item href="/Intranet" class="pb-50">
        <v-btn text rounded class="primary--text">
          <v-icon class="mr-1">mdi-home</v-icon>
          PRINCIPAL
        </v-btn>
        <strong class="primary--text mr-1"> | </strong>
      </v-breadcrumbs-item>
      <v-breadcrumbs-item> REPORTES </v-breadcrumbs-item>
    </v-breadcrumbs>

    <!-- Snackbar -->
    <Snackbar
      v-model="snackbarActualizar"
      text="Tabla actualizada."
      color="primary"
      position="right"
    />

    <!-- Diálogo para editar tiempo -->
    <TimeEditDialog
      v-model="dialogRegularizarSubTotal"
      title="Editar tiempo de salida"
      v-model:time="tiempoSalidaRetorno"
      @confirm="editTiempoSalidaRetornoItemConfirm"
    />

    <!-- Diálogo de reporte -->
    <ReportDialog
      v-model="dialogReporte"
      title="Reporte"
      :date-inicio.sync="dateInicio"
      :date-fin.sync="dateFin"
      :nombre-select="nombre_select"
      @search="reportesPersonal"
      @generate-report="generateReports"
    >
      <!-- Tabla de boletas oficiales -->
      <div class="orange--text text-headline">
        <v-icon color="orange">mdi-table</v-icon> OFICIAL
      </div>
      <BoletasTable
        :headers="headersBoletasOficiales"
        :items="reporteBoletasOficiales"
        class="ml-6"
      />

      <!-- Tabla de boletas particulares -->
      <div class="orange--text text-headline mt-4">
        <v-icon color="orange">mdi-table</v-icon> PARTICULAR
      </div>
      <BoletasTable
        :headers="headersBoletasParticulares"
        :items="reporteBoletasParticulares"
        class="ml-6"
      />

      <!-- Total tiempo -->
      <v-alert class="ml-6 mt-4" dense text type="success">
        TOTAL TIEMPO SALIDA:
        <strong> {{ totalTiempoSalidaRetorno }} </strong> (hh:mm:ss)
      </v-alert>
    </ReportDialog>

    <!-- Tabla principal de personal -->
    <v-data-table
      :headers="headers"
      :items="personal"
      class="elevation-1"
      :search="search"
      :loading="loading"
      loading-text="Cargando personal..."
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-text-field
            v-model="search"
            clearable
            prepend-icon="mdi-magnify"
            label="Buscar"
            single-line
            hide-details
            outlined
            dense
          />

          <v-divider class="mx-4" inset vertical />

          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                large
                color="orange"
                v-bind="attrs"
                v-on="on"
                @click="initialize"
                depressed
                dark
                :loading="loading"
              >
                <v-icon class="mr-2">mdi-autorenew</v-icon> Actualizar
              </v-btn>
            </template>
            <span>Actualizar tabla</span>
          </v-tooltip>

          <v-spacer />
        </v-toolbar>
      </template>

      <!-- Nombre del personal -->
      <template v-slot:item.nombre_completo="{ item }">
        <v-icon class="mr-2" color="orange">mdi-account-circle</v-icon>
        <strong>{{ item.nombre_completo }}</strong>
      </template>

      <!-- Cédula de identidad -->
      <template v-slot:item.nro_ci="{ item }">
        {{ item.nro_ci }} <strong>{{ item.ext }}</strong>
      </template>

      <!-- Acciones -->
      <template v-slot:item.actions="{ item }">
        <v-tooltip bottom>
          <template v-slot:activator="{ on, attrs }">
            <v-icon
              color="primary"
              @click="seleccionarPersonal(item)"
              v-bind="attrs"
              v-on="on"
            >
              mdi-table-search
            </v-icon>
          </template>
          <span>Ver reporte</span>
        </v-tooltip>
      </template>

      <template v-slot:no-data>
        <v-btn color="primary" @click="initialize"> Recargar </v-btn>
      </template>
    </v-data-table>
  </v-container>
</template>

<script>
import axios from "axios";
import { PDFDocument, StandardFonts } from "pdf-lib";
import moment from "moment";
import Snackbar from "@/components/Snackbar.vue";
import TimeEditDialog from "@/components/Dialogs/TimeEditDialog.vue";
import ReportDialog from "@/components/Dialogs/ReportDialog.vue";
import BoletasTable from "@/components/Tables/BoletasTable.vue";

export default {
  components: {
    Snackbar,
    TimeEditDialog,
    ReportDialog,
    BoletasTable
  },

  data: () => ({
    loading: false,
    generatingPDF: false,
    
    // Búsqueda
    search: "",
    snackbarActualizar: false,

    // Usuario seleccionado
    id_usu_select: null,
    nombre_select: null,
    nro_ci_select: null,
    ext_select: null,
    idBoletaAux: null,

    // Diálogos
    dialogReporte: false,
    dialogRegularizarSubTotal: false,

    // Fechas para reporte
    dateInicio: moment().format("YYYY-MM-01"),
    dateFin: moment().format("YYYY-MM-DD"),

    // Tiempo para editar
    tiempoSalidaRetorno: moment("00:00:00", "HH:mm:ss").format("HH:mm:ss"),

    // Tabla principal
    headers: [
      {
        text: "PERSONAL",
        align: "start",
        value: "nombre_completo",
        class: "primary--text",
      },
      {
        text: "CÉDULA DE IDENTIDAD",
        align: "start",
        sortable: false,
        value: "nro_ci",
        class: "primary--text",
      },
      {
        text: "ACCIONES",
        value: "actions",
        sortable: false,
        class: "red--text",
        align: "center",
      },
    ],

    // Tabla de boletas oficiales
    headersBoletasOficiales: [
      {
        text: "BOLETA",
        sortable: false,
        align: "start",
        value: "nro_boleta",
        class: "primary--text",
      },
      {
        text: "FECHA DE SALIDA",
        align: "start",
        sortable: false,
        value: "fecha_salida",
        class: "primary--text",
      },
      {
        text: "FECHA HORA DE SALIDA",
        align: "center",
        sortable: false,
        value: "fecha_hora_salida",
        class: "primary--text",
      },
      {
        text: "FECHA HORA DE RETORNO",
        align: "center",
        sortable: false,
        value: "fecha_hora_retorno",
        class: "primary--text",
      },
      {
        text: "DESTINO",
        align: "start",
        sortable: false,
        value: "destino_salida",
        class: "primary--text",
      },
    ],

    // Tabla de boletas particulares
    headersBoletasParticulares: [
      {
        text: "BOLETA",
        sortable: false,
        align: "start",
        value: "nro_boleta",
        class: "primary--text",
      },
      {
        text: "FECHA DE SALIDA",
        align: "start",
        sortable: false,
        value: "fecha_salida",
        class: "primary--text",
      },
      {
        text: "FECHA HORA DE SALIDA",
        align: "center",
        sortable: false,
        value: "fecha_hora_salida",
        class: "primary--text",
      },
      {
        text: "FECHA HORA DE RETORNO",
        align: "center",
        sortable: false,
        value: "fecha_hora_retorno",
        class: "primary--text",
      },
      {
        text: "DESTINO",
        align: "start",
        sortable: false,
        value: "destino_salida",
        class: "primary--text",
      },
      {
        text: "TIEMPO DE SALIDA",
        align: "center",
        sortable: false,
        value: "tiempo_salida_retorno",
        class: "primary--text",
      },
      {
        text: "ACCIONES",
        align: "center",
        sortable: false,
        value: "actions",
        class: "red--text",
      },
    ],

    personal: [],
    reporteBoletasOficiales: [],
    reporteBoletasParticulares: [],
    totalTiempoSalidaRetorno: null,
  }),

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      this.loading = true;
      try {
        const res = await axios.post("/ReporteBoletas");
        this.personal = res.data;
        this.snackbarActualizar = true;
      } catch (error) {
        console.error("Error al cargar personal:", error);
      } finally {
        this.loading = false;
      }
    },

    async seleccionarPersonal(item) {
      this.id_usu_select = item.id_usu;
      this.nombre_select = item.nombre_completo;
      this.nro_ci_select = item.nro_ci;
      this.ext_select = item.ext;

      await this.reportesPersonal();
      this.dialogReporte = true;
    },

    async reportesPersonal() {
      try {
        const res = await axios.post("/ReporteBoletasPorPersona", {
          id_usu: this.id_usu_select,
          fecha_inicio: this.dateInicio,
          fecha_fin: this.dateFin,
        });
        
        this.reporteBoletasOficiales = res.data.oficiales;
        this.reporteBoletasParticulares = res.data.particulares;
        this.totalTiempoSalidaRetorno = res.data.totalTiempoSalidaRetorno;
      } catch (error) {
        console.error("Error al cargar reportes:", error);
      }
    },

    editTiempoSalidaRetornoItem(item) {
      this.idBoletaAux = item.id_boleta;
      this.tiempoSalidaRetorno = item.tiempo_salida_retorno || "00:00:00";
      this.dialogRegularizarSubTotal = true;
    },

    async editTiempoSalidaRetornoItemConfirm() {
      try {
        await axios.post("/ModificarTiempoSalidaRetorno", {
          id_boleta: this.idBoletaAux,
          tiempo_salida_retorno: this.tiempoSalidaRetorno,
        });
        
        await this.reportesPersonal();
        this.dialogRegularizarSubTotal = false;
      } catch (error) {
        console.error("Error al modificar tiempo:", error);
      }
    },

    async generateReports() {
      await Promise.all([
        this.reporteOficial(),
        this.reporteParticular()
      ]);
    },

    async reporteOficial() {
      try {
        const pdfDoc = await PDFDocument.create();
        const [helvetica, helveticaBold] = await Promise.all([
          pdfDoc.embedFont(StandardFonts.Helvetica),
          pdfDoc.embedFont(StandardFonts.HelveticaBold)
        ]);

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
          helveticaBold,
          "BOLETAS SALIDA OFICIAL"
        );

        // Dibujar registros
        for (const registro of this.reporteBoletasOficiales) {
          if (yPosition < 30) {
            currentPageIndex++;
            pages[currentPageIndex] = pdfDoc.addPage([612.0, 792.0]);
            yPosition = 700;
          }

          this.drawBoletaRow(
            pages[currentPageIndex],
            registro,
            yPosition,
            helvetica,
            helveticaBold,
            false // no es particular
          );
          
          yPosition -= 20;
        }

        // Descargar PDF
        const pdfBytes = await pdfDoc.save();
        this.downloadPDF(pdfBytes, "Reporte_oficial.pdf");
      } catch (error) {
        console.error("Error al generar reporte oficial:", error);
      }
    },

    async reporteParticular() {
      try {
        const pdfDoc = await PDFDocument.create();
        const [helvetica, helveticaBold] = await Promise.all([
          pdfDoc.embedFont(StandardFonts.Helvetica),
          pdfDoc.embedFont(StandardFonts.HelveticaBold)
        ]);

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
          helveticaBold,
          "BOLETAS SALIDA PARTICULAR"
        );

        // Dibujar registros
        for (const registro of this.reporteBoletasParticulares) {
          if (yPosition < 30) {
            currentPageIndex++;
            pages[currentPageIndex] = pdfDoc.addPage([612.0, 792.0]);
            yPosition = 700;
          }

          this.drawBoletaRow(
            pages[currentPageIndex],
            registro,
            yPosition,
            helvetica,
            helveticaBold,
            true // es particular
          );
          
          yPosition -= 20;
        }

        // Dibujar total tiempo
        this.drawTotalTime(
          pages[currentPageIndex],
          yPosition,
          helvetica,
          helveticaBold
        );

        // Descargar PDF
        const pdfBytes = await pdfDoc.save();
        this.downloadPDF(pdfBytes, "Reporte_particular.pdf");
      } catch (error) {
        console.error("Error al generar reporte particular:", error);
      }
    },

    async loadImage(url, pdfDoc) {
      const response = await fetch(url);
      const imageBytes = await response.arrayBuffer();
      return url.endsWith(".jpg") || url.endsWith(".jpeg") 
        ? await pdfDoc.embedJpg(imageBytes) 
        : await pdfDoc.embedPng(imageBytes);
    },

    drawReportHeader(page, logo1, logo2, font, fontBold, title) {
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
      page.drawText("REPORTE", { 
        x: 270, 
        y: 745, 
        size: 16, 
        font: fontBold 
      });
      
      page.drawText(title, { 
        x: title.includes("PARTICULAR") ? 205 : 220,
        y: 730, 
        size: 14, 
        font: font 
      });

      // Rango de fechas
      page.drawText("Del", { 
        x: 230, 
        y: 715, 
        size: 10, 
        font: fontBold 
      });
      
      page.drawText(moment(this.dateInicio).format("DD-MM-YYYY"), { 
        x: 253, 
        y: 715, 
        size: 10, 
        font: font 
      });
      
      page.drawText("al", { 
        x: 315, 
        y: 715, 
        size: 10, 
        font: fontBold 
      });
      
      page.drawText(moment(this.dateFin).format("DD-MM-YYYY"), { 
        x: 330, 
        y: 715, 
        size: 10, 
        font: font 
      });

      // Nombre
      page.drawText("NOMBRE:", { 
        x: 30, 
        y: 690, 
        size: 10, 
        font: fontBold 
      });
      
      page.drawText(this.nombre_select, { 
        x: 80, 
        y: 690, 
        size: 10, 
        font: font 
      });

      // Encabezados de tabla
      const columns = [
        { text: "BOLETA", x: 30, width: 40 },
        { text: "FECHA\nSALIDA", x: 70, width: 60 },
        { text: "HORA\nSALIDA", x: 130, width: 60 },
        { text: "HORA\nRETORNO", x: 190, width: 70 },
        ...(title.includes("PARTICULAR") 
          ? [{ text: "TIEMPO DE\nSALIDA", x: 260, width: 70 }]
          : []),
        { 
          text: "DESTINO", 
          x: title.includes("PARTICULAR") ? 330 : 260, 
          width: title.includes("PARTICULAR") ? 250 : 320 
        }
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
            x: col.x + (col.text.includes("BOLETA") ? 5 : (col.width / 2) - (line.length * 2),
            y: 665 + (i * -7),
            size: 8,
            font: i === 0 ? fontBold : font
          });
        });
      });
    },

    drawBoletaRow(page, registro, y, font, fontBold, isParticular) {
      const cells = [
        { 
          x: 30, 
          width: 40, 
          text: registro.nro_boleta,
          size: 10
        },
        { 
          x: 70, 
          width: 60, 
          text: moment(registro.fecha_salida, "DD-MM-YYYY").format("DD-MM-YYYY"),
          size: 8
        },
        { 
          x: 130, 
          width: 60, 
          text: registro.fecha_hora_salida 
            ? moment(registro.fecha_hora_salida, "HH:mm:ss").format("HH:mm:ss")
            : "-- : -- : --",
          size: 8
        },
        { 
          x: 190, 
          width: 70, 
          text: registro.salida 
            ? registro.salida
            : registro.fecha_hora_retorno
              ? moment(registro.fecha_hora_retorno, "HH:mm:ss").format("HH:mm:ss")
              : "-- : -- : --",
          size: registro.salida ? 7 : 8
        },
        ...(isParticular 
          ? [{
              x: 260, 
              width: 70, 
              text: registro.tiempo_salida_retorno
                ? moment(registro.tiempo_salida_retorno, "HH:mm:ss").format("HH:mm:ss")
                : "-- : -- : --",
              size: 8,
              color: rgb(0, 0.5, 0) // Verde para el tiempo
            }]
          : []),
        { 
          x: isParticular ? 330 : 260, 
          width: isParticular ? 250 : 320, 
          text: registro.destino_salida,
          subtext: `MOTIVO: ${registro.justificacion}`,
          size: 7,
          subtextSize: 6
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
          size: cell.size,
          font: font,
          color: cell.color || rgb(0, 0, 0)
        });

        // Subtexto (si existe)
        if (cell.subtext) {
          page.drawText(cell.subtext, {
            x: cell.x + 5,
            y: y - 2,
            size: cell.subtextSize,
            font: fontBold
          });
        }
      });
    },

    drawTotalTime(page, y, font, fontBold) {
      page.drawText("TOTAL TIEMPO DE SALIDA:", {
        x: 30,
        y: y - 2,
        size: 8,
        font: fontBold,
      });
      
      if (this.totalTiempoSalidaRetorno) {
        page.drawText(
          `${this.totalTiempoSalidaRetorno} (HH:mm:ss)`,
          {
            x: 145,
            y: y - 2,
            size: 10,
            font: font,
          }
        );
      } else {
        page.drawText("(hh:mm:ss)", {
          x: 145,
          y: y - 2,
          size: 10,
          font: font,
        });
      }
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
</style>