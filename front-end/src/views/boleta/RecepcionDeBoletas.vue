<template>
  <v-container fluid>
    <!-- Snackbars unificados -->
    <v-snackbar
      v-for="(snack, index) in snacks"
      :key="index"
      v-model="snack.model"
      :timeout="timeout"
      :color="snack.color"
      :absolute="snack.absolute"
      :bottom="snack.bottom"
      :right="snack.right"
      :tile="snack.tile"
      :elevation="snack.elevation"
    >
      {{ snack.text }}
      <template v-slot:action="{ attrs }">
        <v-btn icon text v-bind="attrs" @click="snack.model = false">
          <v-icon color="white">mdi-check</v-icon>
        </v-btn>
      </template>
    </v-snackbar>

    <!-- Diálogo de Regularización -->
    <RegularizacionDialog
      v-model="dialogRegularizacion"
      :fecha-hora-salida.sync="fecha_hora_salida_item"
      :fecha-hora-retorno.sync="fecha_hora_retorno_item"
      :salida-item="salida_item"
      @confirm="regularizacionItemConfirm"
    />

    <!-- Diálogo de Eliminación -->
    <ConfirmDialog
      v-model="dialogDelete"
      title="¿Está seguro de eliminar la boleta?"
      :message="`${nro_boleta_item}, ${tipo_boleta_item}`"
      @confirm="deleteItemConfirm"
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
        RECEPCIÓN DE BOLETAS OFICIALES
      </v-breadcrumbs-item>
    </v-breadcrumbs>

    <!-- Data Table -->
    <v-data-table
      :headers="headers"
      :items="registros"
      class="elevation-1"
      :search="search"
      :loading="loading"
      loading-text="Cargando... Por favor espere"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-row>
            <v-col cols="12" md="3">
              <v-text-field
                class="pt-6"
                v-model="search"
                dense
                prepend-icon="mdi-magnify"
                label="Buscar"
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
              
              <v-btn
                large
                class="ml-2"
                elevation="1"
                @click="generarRepBolOficialPDF"
                depressed
                :loading="generatingPDF"
              >
                <v-icon class="mr-2">mdi-printer</v-icon> Reporte
              </v-btn>
            </v-col>
          </v-row>
        </v-toolbar>
      </template>

      <!-- Slots personalizados para las columnas -->
      <template v-slot:item.boleta="{ item }">
        <strong>{{ item.nro_boleta }}</strong>
        <div class="red--text">{{ item.tipo_boleta }}</div>
      </template>

      <template v-slot:item.nombre_completo="{ item }">
        <v-icon color="orange" class="mr-1">mdi-account-circle</v-icon>
        <strong>{{ item.nombre_completo }}</strong>
      </template>

      <template v-slot:item.salida="{ item }">
        <strong v-if="item.salida === 'SIN RETORNO'">S/R</strong>
        <strong v-else-if="item.salida === 'SIN INGRESO'">S/I</strong>
      </template>

      <template v-slot:item.fecha_hora_salida="{ item }">
        {{ item.fecha_hora_salida || '-- : -- : --' }}
      </template>

      <template v-slot:item.fecha_hora_retorno="{ item }">
        {{ item.salida || item.fecha_hora_retorno || '-- : -- : --' }}
      </template>

      <template v-slot:item.recepcion="{ item }">
        <div v-if="item.tipo_boleta === 'OFICIAL'">
          <v-btn
            v-if="item.btn_recepcion"
            small
            depressed
            color="primary"
            @click="recepcionarFechaHora(item)"
          >
            Recepcionar
          </v-btn>
          <v-btn v-else small disabled>Recepcionado</v-btn>
        </div>
      </template>

      <template v-slot:item.actions="{ item }">
        <v-tooltip bottom>
          <template v-slot:activator="{ on, attrs }">
            <v-icon
              v-if="item.btn_eliminar"
              color="red"
              class="mr-6"
              v-bind="attrs"
              v-on="on"
              @click="deleteItem(item)"
            >
              mdi-trash-can
            </v-icon>
            <v-icon v-else disabled class="mr-6" v-bind="attrs" v-on="on">
              mdi-trash-can-outline
            </v-icon>
          </template>
          <span>Eliminar</span>
        </v-tooltip>

        <v-tooltip bottom>
          <template v-slot:activator="{ on, attrs }">
            <v-icon
              v-if="item.btn_regularizar"
              color="primary"
              v-bind="attrs"
              v-on="on"
              @click="regularizacionItem(item)"
            >
              mdi-clipboard-text-clock
            </v-icon>
            <v-icon v-else disabled v-bind="attrs" v-on="on">
              mdi-clipboard-text-clock-outline
            </v-icon>
          </template>
          <span>Regularizar</span>
        </v-tooltip>
      </template>

      <template v-slot:no-data>
        <v-btn color="primary" @click="initialize"> Recargar </v-btn>
      </template>
    </v-data-table>
  </v-container>
</template>

<script>
import axios from 'axios';
import moment from 'moment';
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import ConfirmDialog from '@/components/Dialogs/ConfirmDialog.vue';
import RegularizacionDialog from '@/components/Dialogs/RegularizacionDialog.vue';
import DatePicker from '@/components/Forms/DatePicker.vue';

export default {
  components: {
    ConfirmDialog,
    RegularizacionDialog,
    DatePicker
  },

  data: () => ({
    loading: false,
    generatingPDF: false,
    
    // Fechas para filtrado
    fechaInicio: moment().format('YYYY-MM-01'),
    fechaFinal: moment().format('YYYY-MM-DD'),
    
    // Snackbars unificados
    snacks: {
      boletaEliminado: {
        model: false,
        text: 'Boleta eliminada correctamente.',
        color: 'primary',
        right: true,
        elevation: 0
      },
      busqueda: {
        model: false,
        text: 'Búsqueda realizada correctamente.',
        color: 'primary',
        right: true,
        elevation: 0
      },
      regularizado: {
        model: false,
        text: 'Regularizado correctamente.',
        color: 'primary',
        absolute: true,
        bottom: true,
        right: true,
        tile: true
      },
      recepcion: {
        model: false,
        text: 'Fecha y hora registrado correctamente.',
        color: 'primary',
        absolute: true,
        bottom: true,
        right: true,
        tile: true
      }
    },
    
    // Para búsqueda
    search: '',
    
    // Diálogos
    dialogRegularizacion: false,
    dialogDelete: false,
    
    // Datos para regularización
    id_boleta_item: null,
    tipo_boleta_item: null,
    nro_boleta_item: null,
    fecha_hora_salida_item: null,
    fecha_hora_retorno_item: null,
    salida_item: null,
    
    // Configuración de la tabla
    headers: [
      {
        text: 'BOLETA',
        value: 'boleta',
        class: 'primary--text',
        align: 'center',
        sortable: false
      },
      {
        text: 'PERSONAL',
        value: 'nombre_completo',
        class: 'primary--text',
        width: 350,
        sortable: false
      },
      {
        text: 'FECHA SALIDA',
        align: 'center',
        value: 'fecha_salida',
        class: 'primary--text',
        sortable: false
      },
      {
        text: 'HORA SALIDA',
        value: 'fecha_hora_salida',
        align: 'center',
        class: 'primary--text',
        sortable: false
      },
      {
        text: 'HORA RETORNO',
        value: 'fecha_hora_retorno',
        align: 'center',
        class: 'primary--text',
        sortable: false
      },
      {
        text: 'RECEPCIÓN',
        value: 'recepcion',
        align: 'center',
        class: 'primary--text',
        sortable: false
      },
      {
        text: 'ACCIONES',
        value: 'actions',
        align: 'center',
        sortable: false,
        class: 'red--text'
      }
    ],
    registros: [],
    timeout: 4000
  }),

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      this.loading = true;
      try {
        const res = await axios.post('/ListarBoletasParaRecepcion', {
          fechaInicio: this.fechaInicio,
          fechaFinal: this.fechaFinal
        });
        
        this.registros = res.data;
        this.snacks.busqueda.model = true;
      } catch (error) {
        console.error('Error al cargar boletas:', error);
      } finally {
        this.loading = false;
      }
    },

    async deleteItem(item) {
      this.id_boleta_item = item.id_boleta;
      this.nro_boleta_item = item.nro_boleta;
      this.tipo_boleta_item = item.tipo_boleta;
      this.dialogDelete = true;
    },

    async deleteItemConfirm() {
      try {
        await axios.post('/EliminarBoleta', { id_boleta: this.id_boleta_item });
        this.initialize();
        this.snacks.boletaEliminado.model = true;
      } catch (error) {
        console.error('Error al eliminar boleta:', error);
      } finally {
        this.dialogDelete = false;
      }
    },

    regularizacionItem(item) {
      this.id_boleta_item = item.id_boleta;
      this.fecha_hora_salida_item = item.fecha_hora_salida;
      this.fecha_hora_retorno_item = item.fecha_hora_retorno;
      this.salida_item = item.salida;
      this.dialogRegularizacion = true;
    },

    async regularizacionItemConfirm() {
      try {
        await axios.post('/RegularizarBoleta', {
          id_boleta: this.id_boleta_item,
          fecha_hora_salida: this.fecha_hora_salida_item,
          fecha_hora_retorno: this.fecha_hora_retorno_item,
          salida: this.salida_item
        });
        
        this.snacks.regularizado.model = true;
        this.initialize();
      } catch (error) {
        console.error('Error al regularizar boleta:', error);
      } finally {
        this.dialogRegularizacion = false;
      }
    },

    async recepcionarFechaHora(item) {
      try {
        await axios.post('/recepcionarHoraFechaBoleta', {
          id_boleta: item.id_boleta
        });
        
        this.snacks.recepcion.model = true;
        this.initialize();
      } catch (error) {
        console.error('Error al recepcionar boleta:', error);
      }
    },

    async generarRepBolOficialPDF() {
      this.generatingPDF = true;
      
      try {
        const pdfDoc = await PDFDocument.create();
        const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        // Cargar imágenes
        const [jpgImage, jpgImage2] = await Promise.all([
          this.loadImage('intranet/img/reportes/logo-covipol.jpg', pdfDoc),
          this.loadImage('intranet/img/reportes/logo-policia.jpg', pdfDoc)
        ]);

        let currentPage = pdfDoc.addPage([792.0, 612.0]);
        let yPosition = 460;
        let currentPageIndex = 0;
        const pages = [currentPage];

        // Cabecera
        this.drawHeader(pages[currentPageIndex], jpgImage, jpgImage2, helvetica, helveticaBold);

        // Contenido
        for (const [index, registro] of this.registros.entries()) {
          if (yPosition < 30) {
            currentPageIndex++;
            pages[currentPageIndex] = pdfDoc.addPage([792.0, 612.0]);
            yPosition = 540;
          }

          this.drawRegistro(pages[currentPageIndex], registro, yPosition, helvetica, helveticaBold);
          yPosition -= 20;
        }

        // Descargar PDF
        const pdfBytes = await pdfDoc.save();
        this.downloadPDF(pdfBytes, 'Reporte_recepcion_boletas.pdf');
      } catch (error) {
        console.error('Error al generar PDF:', error);
      } finally {
        this.generatingPDF = false;
      }
    },

    async loadImage(url, pdfDoc) {
      const response = await fetch(url);
      const imageBytes = await response.arrayBuffer();
      
      if (url.endsWith('.jpg') || url.endsWith('.jpeg')) {
        return await pdfDoc.embedJpg(imageBytes);
      } else {
        return await pdfDoc.embedPng(imageBytes);
      }
    },

    drawHeader(page, img1, img2, font, fontBold) {
      // Dibujar logos
      page.drawImage(img1, { x: 30, y: 530, width: img1.width * 0.35, height: img1.height * 0.35 });
      page.drawImage(img2, { x: 725, y: 530, width: img2.width * 0.35, height: img2.height * 0.35 });

      // Título
      page.drawText('REPORTE', { x: 368, y: 570, size: 16, font: fontBold });
      page.drawText('RECEPCIÓN DE BOLETAS', { x: 330, y: 555, size: 12, font: font });
      page.drawText('OFICIALES Y PARTICULARES', { x: 335, y: 544, size: 10, font: font });

      // Fechas
      page.drawText('Del', { x: 30, y: 510, size: 10, font: fontBold });
      page.drawText(moment(this.fechaInicio).format('DD-MM-YYYY'), { x: 50, y: 510, size: 10, font: font });
      page.drawText('al', { x: 110, y: 510, size: 10, font: fontBold });
      page.drawText(moment(this.fechaFinal).format('DD-MM-YYYY'), { x: 125, y: 510, size: 10, font: font });

      // Encabezados de tabla
      const headers = [
        { text: 'BOLETA', x: 30, width: 40 },
        { text: 'NOMBRE COMPLETO', x: 70, width: 200 },
        { text: 'FECHA\nSALIDA', x: 270, width: 50 },
        { text: 'HORA\nSALIDA', x: 320, width: 65 },
        { text: 'HORA\nRETORNO', x: 385, width: 65 },
        { text: 'DESTINO', x: 450, width: 250 },
        { text: 'FECHA HORA\nRECEPCIÓN', x: 700, width: 65 }
      ];

      headers.forEach(header => {
        page.drawRectangle({
          x: header.x,
          y: 480,
          width: header.width,
          height: 20,
          borderWidth: 0.75,
          color: rgb(0, 0, 0),
          opacity: 0.1
        });

        const lines = header.text.split('\n');
        lines.forEach((line, i) => {
          page.drawText(line, {
            x: header.x + 5,
            y: 485 + (i * -7),
            size: 8,
            font: i === 0 ? fontBold : font
          });
        });
      });
    },

    drawRegistro(page, registro, y, font, fontBold) {
      // Dibujar celdas
      const cells = [
        { x: 30, width: 40, text: registro.nro_boleta, type: registro.tipo_boleta },
        { x: 70, width: 200, text: registro.nombre_completo },
        { x: 270, width: 50, text: registro.fecha_salida },
        { x: 320, width: 65, text: registro.fecha_hora_salida || '-- : -- : --' },
        { 
          x: 385, 
          width: 65, 
          text: registro.salida || registro.fecha_hora_retorno || '-- : -- : --' 
        },
        { 
          x: 450, 
          width: 250, 
          text: registro.destino_salida,
          subtext: `JUSTIFICACIÓN: ${registro.justificacion}`
        },
        { 
          x: 700, 
          width: 65,
          text: registro.recepcion 
            ? moment(registro.fecha_hora_recepcion).format('DD-MM-YYYY')
            : '-- : -- : --',
          subtext: registro.recepcion
            ? `HORA: ${moment(registro.fecha_hora_recepcion).format('HH:mm:ss')}`
            : null
        }
      ];

      cells.forEach(cell => {
        page.drawRectangle({
          x: cell.x,
          y: y,
          width: cell.width,
          height: 20,
          borderWidth: 0.75,
          color: rgb(1, 1, 1)
        });

        // Texto principal
        page.drawText(cell.text, {
          x: cell.x + 5,
          y: y + (cell.subtext ? 10 : 7),
          size: 8,
          font: font
        });

        // Tipo de boleta (solo para primera celda)
        if (cell.type) {
          page.drawText(cell.type, {
            x: cell.x + (cell.type === 'OFICIAL' ? 5 : 3),
            y: y + 3,
            size: cell.type === 'OFICIAL' ? 6 : 5,
            font: font
          });
        }

        // Subtexto (si existe)
        if (cell.subtext) {
          page.drawText(cell.subtext, {
            x: cell.x + 5,
            y: y + 3,
            size: 6,
            font: cell.subtext.startsWith('JUSTIFICACIÓN') ? fontBold : font
          });
        }
      });
    },

    downloadPDF(pdfBytes, fileName) {
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;
      link.click();
    }
  }
};
</script>

<style scoped>
.container {
  padding: 0px 12px;
}

.v-data-table {
  margin-top: 20px;
}

.v-btn {
  text-transform: none;
}
</style>