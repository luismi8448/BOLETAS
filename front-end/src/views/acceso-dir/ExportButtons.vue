<template>
  <div>
    <v-tooltip bottom>
      <template v-slot:activator="{ on }">
        <v-btn
          class="ma-2"
          outlined
          color="primary"
          v-on="on"
          @click="exportToPDF"
        >
          <v-icon left>mdi-file-pdf-box</v-icon>
          PDF
        </v-btn>
      </template>
      <span>Exportar a PDF</span>
    </v-tooltip>

    <v-tooltip bottom>
      <template v-slot:activator="{ on }">
        <v-btn
          class="ma-2"
          outlined
          color="success"
          v-on="on"
          @click="exportToExcel"
        >
          <v-icon left>mdi-file-excel-box</v-icon>
          Excel
        </v-btn>
      </template>
      <span>Exportar a Excel</span>
    </v-tooltip>
  </div>
</template>

<script>
import { exportToExcel, exportToPDF } from '@/utils/exportHelpers';

export default {
  name: 'ExportButtons',
  props: {
    data: {
      type: Array,
      required: true
    },
    headers: {
      type: Array,
      required: true
    },
    filename: {
      type: String,
      default: 'export'
    }
  },
  methods: {
    exportToExcel() {
      exportToExcel(this.data, this.headers, this.filename);
    },
    exportToPDF() {
      exportToPDF(this.data, this.headers, this.filename);
    }
  }
};
</script>