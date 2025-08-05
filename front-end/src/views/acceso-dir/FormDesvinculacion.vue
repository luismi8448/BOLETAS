<template>
  <v-container fluid class="pa-0">
    <!-- Notificación -->
    <v-snackbar
      v-model="snackbar"
      :timeout="timeout"
      color="primary"
      right
      elevation="0"
    >
      <v-icon left color="white">mdi-check-circle</v-icon>
      Se ha generado su <strong>formulario de desvinculación</strong>
      <template v-slot:action="{ attrs }">
        <v-btn icon v-bind="attrs" @click="snackbar = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </template>
    </v-snackbar>

    <!-- Navegación -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
      <template v-slot:append>
        <v-btn 
          large 
          color="primary" 
          :disabled="!valid" 
          @click="validate"
          :loading="generatingPdf"
        >
          <v-icon left>mdi-printer</v-icon>
          GENERAR FORMULARIO
        </v-btn>
      </template>
    </v-breadcrumbs>

    <!-- Contenido principal -->
    <v-card outlined class="mt-4">
      <v-card-text>
        <v-form ref="form" v-model="valid" lazy-validation>
          <v-row>
            <!-- Columna izquierda - Datos del usuario -->
            <v-col cols="12" md="4">
              <v-card outlined>
                <v-list two-line>
                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title class="text-h6">
                        {{ userData.nombre_completo || 'No disponible' }}
                      </v-list-item-title>
                      <v-list-item-subtitle class="primary--text">
                        Nombre completo
                      </v-list-item-subtitle>
                    </v-list-item-content>
                    <v-list-item-icon>
                      <v-icon color="primary">mdi-account</v-icon>
                    </v-list-item-icon>
                  </v-list-item>

                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>
                        {{ userData.nro_ci || '' }} {{ userData.ext || '' }}
                      </v-list-item-title>
                      <v-list-item-subtitle class="primary--text">
                        C.I.
                      </v-list-item-subtitle>
                    </v-list-item-content>
                    <v-list-item-icon>
                      <v-icon color="primary">mdi-card-account-details</v-icon>
                    </v-list-item-icon>
                  </v-list-item>

                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>
                        {{ userData.ultimo_cargo || 'No disponible' }}
                      </v-list-item-title>
                      <v-list-item-subtitle class="primary--text">
                        Último cargo desempeñado
                      </v-list-item-subtitle>
                    </v-list-item-content>
                    <v-list-item-icon>
                      <v-icon color="primary">mdi-briefcase</v-icon>
                    </v-list-item-icon>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-col>

            <!-- Columna central - Datos laborales -->
            <v-col cols="12" md="4">
              <v-card outlined>
                <v-list two-line>
                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>
                        {{ userData.departamento || 'No disponible' }}
                      </v-list-item-title>
                      <v-list-item-subtitle class="primary--text">
                        Departamento | Área
                      </v-list-item-subtitle>
                    </v-list-item-content>
                    <v-list-item-icon>
                      <v-icon color="primary">mdi-office-building</v-icon>
                    </v-list-item-icon>
                  </v-list-item>

                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>
                        {{ userData.nombre_inmediato_sup || 'No disponible' }}
                      </v-list-item-title>
                      <v-list-item-subtitle class="primary--text">
                        Inmediato superior
                      </v-list-item-subtitle>
                    </v-list-item-content>
                    <v-list-item-icon>
                      <v-icon color="primary">mdi-account-supervisor</v-icon>
                    </v-list-item-icon>
                  </v-list-item>

                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>
                        {{ userData.cargo_inmediato_sup || 'No disponible' }}
                      </v-list-item-title>
                      <v-list-item-subtitle class="primary--text">
                        Cargo del superior
                      </v-list-item-subtitle>
                    </v-list-item-content>
                    <v-list-item-icon>
                      <v-icon color="primary">mdi-badge-account</v-icon>
                    </v-list-item-icon>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-col>

            <!-- Columna derecha - Formulario -->
            <v-col cols="12" md="4">
              <v-card outlined>
                <v-card-text>
                  <!-- Nro. Contrato/Ítem -->
                  <v-text-field
                    v-model="formData.nroContratoItem"
                    label="Nro. Contrato/Ítem"
                    dense
                    outlined
                    :rules="nroContratoRules"
                    required
                    clearable
                  ></v-text-field>

                  <!-- Motivo de desvinculación -->
                  <v-textarea
                    v-model="formData.motivoDesvinculacion"
                    label="Motivo de Desvinculación"
                    dense
                    outlined
                    rows="2"
                    :rules="motivoDesvRules"
                    required
                    counter="60"
                  ></v-textarea>

                  <!-- Fecha de ingreso -->
                  <v-menu
                    v-model="dateMenu"
                    :close-on-content-click="false"
                    transition="scale-transition"
                    offset-y
                    min-width="auto"
                  >
                    <template v-slot:activator="{ on, attrs }">
                      <v-text-field
                        v-model="formData.ingresoDate"
                        label="Fecha de ingreso"
                        prepend-icon="mdi-calendar"
                        readonly
                        dense
                        outlined
                        v-bind="attrs"
                        v-on="on"
                      ></v-text-field>
                    </template>
                    <v-date-picker
                      v-model="formData.ingresoDate"
                      @input="dateMenu = false"
                      :max="new Date().toISOString().substr(0, 10)"
                      locale="es"
                    ></v-date-picker>
                  </v-menu>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
    </v-card>

    <!-- Nota importante -->
    <v-alert border="left" colored-border type="info" elevation="2" class="mt-4">
      <template v-slot:prepend>
        <v-icon>mdi-alert-circle</v-icon>
      </template>
      <strong>IMPORTANTE:</strong> Revise cuidadosamente sus datos antes de generar el formulario. 
      En caso de observaciones, comuníquese con el área de Sistemas.
    </v-alert>
  </v-container>
</template>

<script>
import axios from "axios";
import { PDFDocument, StandardFonts } from "pdf-lib";

export default {
  name: 'FormDesvinculacion',
  data: () => ({
    // Estado del componente
    valid: true,
    snackbar: false,
    generatingPdf: false,
    dateMenu: false,
    timeout: 5000,

    // Datos del usuario
    userData: {},

    // Datos del formulario
    formData: {
      nroContratoItem: '',
      motivoDesvinculacion: '',
      ingresoDate: new Date().toISOString().substr(0, 10)
    },

    // Reglas de validación
    nroContratoRules: [
      v => !!v || 'El campo es requerido',
      v => (v && v.length <= 15) || 'Máximo 15 caracteres'
    ],
    motivoDesvRules: [
      v => !!v || 'El campo es requerido',
      v => (v && v.length <= 60) || 'Máximo 60 caracteres'
    ],

    // Breadcrumbs
    breadcrumbs: [
      {
        text: 'Principal',
        disabled: false,
        href: '/Intranet',
      },
      {
        text: 'Formulario de Desvinculación y No Adeudo',
        disabled: true,
      }
    ]
  }),

  computed: {
    formattedDate() {
      if (!this.formData.ingresoDate) return '';
      const [year, month, day] = this.formData.ingresoDate.split('-');
      return `${day}-${month}-${year}`;
    },
    currentDate() {
      const today = new Date();
      const day = String(today.getDate()).padStart(2, '0');
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const year = today.getFullYear();
      return `${day}-${month}-${year}`;
    }
  },

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      try {
        const response = await axios.post("/DatosUsuario", {
          id_usu: sessionStorage.getItem("id_usu"),
        });
        this.userData = response.data[0] || {};
      } catch (error) {
        console.error("Error al cargar datos del usuario:", error);
        this.$toast.error("Error al cargar los datos del usuario");
      }
    },

    validate() {
      if (this.$refs.form.validate()) {
        this.generatePdf();
      }
    },

    async generatePdf() {
      this.generatingPdf = true;
      try {
        const url = "intranet/pdf/form-de-desvinculacion/form_de_desvinculacion.pdf";
        const existingPdfBytes = await fetch(url).then(res => res.arrayBuffer());
        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

        const pages = pdfDoc.getPages();
        const fields = [
          // Página 1
          { page: 0, text: this.userData.nombre_completo || '', x: 133, y: 767 },
          { page: 0, text: `${this.userData.nro_ci || ''} ${this.userData.ext || ''}`, x: 365, y: 767 },
          { page: 0, text: this.formData.nroContratoItem, x: 515, y: 767 },
          { page: 0, text: this.userData.departamento || '', x: 133, y: 753 },
          { page: 0, text: this.userData.ultimo_cargo || '', x: 175, y: 738 },
          { page: 0, text: this.userData.nombre_inmediato_sup || '', x: 175, y: 724 },
          { page: 0, text: this.userData.cargo_inmediato_sup || '', x: 175, y: 708 },
          { page: 0, text: this.formData.motivoDesvinculacion.toUpperCase(), x: 175, y: 694 },
          { page: 0, text: this.formattedDate, x: 135, y: 679, size: 10 },
          { page: 0, text: this.currentDate, x: 448, y: 679, size: 10 },
          { page: 0, text: "PAG. 01", x: 540, y: 25 },
          
          // Página 2 (mismos datos que página 1)
          { page: 1, text: this.userData.nombre_completo || '', x: 133, y: 767 },
          { page: 1, text: `${this.userData.nro_ci || ''} ${this.userData.ext || ''}`, x: 365, y: 767 },
          { page: 1, text: this.formData.nroContratoItem, x: 515, y: 767 },
          { page: 1, text: this.userData.departamento || '', x: 133, y: 753 },
          { page: 1, text: this.userData.ultimo_cargo || '', x: 175, y: 738 },
          { page: 1, text: this.userData.nombre_inmediato_sup || '', x: 175, y: 724 },
          { page: 1, text: this.userData.cargo_inmediato_sup || '', x: 175, y: 708 },
          { page: 1, text: this.formData.motivoDesvinculacion.toUpperCase(), x: 175, y: 694 },
          { page: 1, text: this.formattedDate, x: 135, y: 679, size: 10 },
          { page: 1, text: this.currentDate, x: 448, y: 679, size: 10 },
          { page: 1, text: "PAG. 02", x: 540, y: 25 }
        ];

        fields.forEach(({page, text, x, y, size = 8}) => {
          pages[page].drawText(text, { x, y, size, font: helveticaFont });
        });

        const pdfBytes = await pdfDoc.save();
        this.downloadPdf(pdfBytes, "Formulario_Desvinculacion.pdf");
        this.snackbar = true;
      } catch (error) {
        console.error("Error al generar PDF:", error);
        this.$toast.error("Error al generar el formulario");
      } finally {
        this.generatingPdf = false;
      }
    },

    downloadPdf(pdfBytes, fileName) {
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
/* Estilos específicos para este componente */
.v-card {
  transition: all 0.3s ease;
}

.v-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1) !important;
}

.v-list-item__title {
  word-break: break-word;
}

/* Ajustes responsivos */
@media (max-width: 960px) {
  .v-col {
    margin-bottom: 16px;
  }
}
</style>