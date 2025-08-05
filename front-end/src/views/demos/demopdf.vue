<template>
  <v-container>
    <v-row>
      <v-col cols="12" md="8">
        <v-file-input
          v-model="files"
          show-size
          counter
          chips
          multiple
          label="Seleccione archivos PDF"
          :rules="fileRules"
          accept=".pdf"
          prepend-icon="mdi-file-pdf-box"
          @change="validateFiles"
        ></v-file-input>
      </v-col>
      
      <v-col cols="12" md="4" class="d-flex align-center">
        <v-btn 
          color="primary" 
          :disabled="!filesValid || uploading"
          :loading="uploading"
          @click="uploadFiles"
          block
        >
          <v-icon left>mdi-upload</v-icon>
          Subir Archivos
        </v-btn>
      </v-col>
    </v-row>

    <!-- Resultados de la subida -->
    <v-alert
      v-if="uploadResult"
      :type="uploadResult.type"
      class="mt-4"
    >
      {{ uploadResult.message }}
      <div v-if="uploadResult.details">
        <small>{{ uploadResult.details }}</small>
      </div>
    </v-alert>

    <!-- Lista de archivos seleccionados -->
    <v-list v-if="files && files.length > 0" class="mt-4">
      <v-subheader>Archivos seleccionados</v-subheader>
      <v-list-item
        v-for="(file, index) in files"
        :key="index"
      >
        <v-list-item-icon>
          <v-icon color="red">mdi-file-pdf-box</v-icon>
        </v-list-item-icon>
        <v-list-item-content>
          <v-list-item-title>{{ file.name }}</v-list-item-title>
          <v-list-item-subtitle>
            {{ formatFileSize(file.size) }}
          </v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
    </v-list>
  </v-container>
</template>

<script>
import axios from "axios";

export default {
  name: 'PDFUploadDemo',
  data() {
    return {
      files: null,
      filesValid: false,
      uploading: false,
      uploadResult: null,
      fileRules: [
        files => !files || files.every(f => f.type === 'application/pdf') || 'Solo se permiten archivos PDF',
        files => !files || files.every(f => f.size <= 10 * 1024 * 1024) || 'Cada archivo debe ser menor a 10MB'
      ]
    };
  },
  methods: {
    validateFiles(files) {
      this.filesValid = files && files.length > 0 && 
        files.every(f => f.type === 'application/pdf' && f.size <= 10 * 1024 * 1024);
      
      if (!this.filesValid) {
        this.uploadResult = null;
      }
    },
    
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
    },
    
    async uploadFiles() {
      if (!this.filesValid || this.uploading) return;
      
      this.uploading = true;
      this.uploadResult = null;
      
      try {
        const formData = new FormData();
        
        // Agregar cada archivo al FormData
        this.files.forEach(file => {
          formData.append('pdfFiles', file);
        });
        
        // Agregar metadatos adicionales si es necesario
        formData.append('userId', this.$store.state.user.id);
        formData.append('uploadDate', new Date().toISOString());
        
        const response = await axios.post('/api/upload-pdfs', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: progressEvent => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log(`Progreso: ${percentCompleted}%`);
          }
        });
        
        this.uploadResult = {
          type: 'success',
          message: 'Archivos subidos correctamente',
          details: `${this.files.length} archivos procesados`
        };
        
        // Resetear después de una subida exitosa
        this.files = null;
        this.filesValid = false;
        
      } catch (error) {
        console.error('Error al subir archivos:', error);
        
        this.uploadResult = {
          type: 'error',
          message: 'Error al subir archivos',
          details: error.response?.data?.message || error.message
        };
        
      } finally {
        this.uploading = false;
      }
    }
  }
};
</script>

<style scoped>
.v-list {
  border: 1px solid #eee;
  border-radius: 4px;
}
</style>