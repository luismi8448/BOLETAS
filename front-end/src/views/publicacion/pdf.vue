<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="6" class="text-center">
        <v-btn 
          color="primary" 
          @click="generatePdf"
          depressed
          large
        >
          <v-icon left>mdi-file-pdf-box</v-icon>
          Generar Documento PDF
        </v-btn>
        
        <v-alert
          v-if="generationStatus"
          :type="generationStatus.type"
          class="mt-4"
        >
          {{ generationStatus.message }}
        </v-alert>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { jsPDF } from "jspdf";
import { ref } from 'vue';

export default {
  name: "PdfGenerator",
  setup() {
    const generationStatus = ref(null);

    // Configuración del documento
    const docConfig = {
      orientation: 'portrait',
      unit: 'mm',
      format: [220, 280],
      title: 'Documento COVIPOL'
    };

    // Estilos del documento
    const docStyles = {
      header: {
        font: 'helvetica',
        style: 'bold',
        size: 16,
        color: '#2c3e50'
      },
      body: {
        font: 'helvetica',
        style: 'normal',
        size: 12,
        color: '#34495e'
      }
    };

    const generatePdf = () => {
      try {
        generationStatus.value = null;
        
        // Crear nuevo documento
        const doc = new jsPDF({
          orientation: docConfig.orientation,
          unit: docConfig.unit,
          format: docConfig.format
        });

        // Configurar metadatos
        doc.setProperties({
          title: docConfig.title,
          subject: 'Documento generado desde el sistema COVIPOL',
          author: 'Sistema Intranet COVIPOL',
          keywords: 'covipol, pdf, documento',
          creator: 'Intranet COVIPOL'
        });

        // Agregar contenido
        doc.setFont(docStyles.header.font, docStyles.header.style);
        doc.setFontSize(docStyles.header.size);
        doc.setTextColor(docStyles.header.color);
        doc.text("CONSEJO NACIONAL DE VIVIENDA POLICIAL", 105, 20, { align: 'center' });

        // Dibujar elementos
        doc.setDrawColor(0);
        doc.rect(20, 30, 180, 10); // Rectángulo más grande y mejor posicionado

        // Texto de ejemplo
        doc.setFont(docStyles.body.font, docStyles.body.style);
        doc.setFontSize(docStyles.body.size);
        doc.setTextColor(docStyles.body.color);
        doc.text("Este es un documento de ejemplo generado desde el sistema.", 20, 50);
        doc.text("Contiene información relevante para el usuario.", 20, 60);

        // Pie de página
        const date = new Date().toLocaleDateString();
        doc.setFontSize(10);
        doc.text(`Generado el: ${date}`, 105, 270, { align: 'center' });

        // Guardar el documento
        doc.save(`documento-covipol-${date.replace(/\//g, '-')}.pdf`);

        generationStatus.value = {
          type: 'success',
          message: 'Documento PDF generado correctamente'
        };

      } catch (error) {
        console.error('Error al generar PDF:', error);
        generationStatus.value = {
          type: 'error',
          message: 'Error al generar el documento PDF'
        };
      }
    };

    return {
      generatePdf,
      generationStatus
    };
  }
};
</script>

<style scoped>
.pdf-generator {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
</style>