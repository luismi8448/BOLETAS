<template>
  <v-container fluid class="pa-4">
    <!-- Breadcrumbs -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Tabla de visitas -->
    <v-card outlined elevation="1">
      <v-data-table
        :headers="headers"
        :items="visitas"
        :loading="loading"
        :search="search"
        sort-by="fecha_hora_ingreso"
        class="elevation-0"
        :items-per-page="10"
        no-results-text="No se encontraron resultados"
        no-data-text="No hay visitas registradas"
      >
        <template v-slot:top>
          <v-toolbar flat>
            <v-text-field
              v-model="search"
              append-icon="mdi-magnify"
              label="Buscar por nombre"
              single-line
              hide-details
              outlined
              dense
              clearable
              class="mr-4"
            ></v-text-field>
            
            <v-menu
              v-model="menuFechaInicio"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-model="fechaInicio"
                  label="Desde"
                  prepend-icon="mdi-calendar"
                  readonly
                  outlined
                  dense
                  hide-details
                  v-bind="attrs"
                  v-on="on"
                  class="mr-4"
                  style="max-width: 150px;"
                ></v-text-field>
              </template>
              <v-date-picker
                v-model="fechaInicio"
                @input="menuFechaInicio = false"
                :max="fechaFinal"
              ></v-date-picker>
            </v-menu>
            
            <v-menu
              v-model="menuFechaFinal"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                  v-model="fechaFinal"
                  label="Hasta"
                  prepend-icon="mdi-calendar"
                  readonly
                  outlined
                  dense
                  hide-details
                  v-bind="attrs"
                  v-on="on"
                  class="mr-4"
                  style="max-width: 150px;"
                ></v-text-field>
              </template>
              <v-date-picker
                v-model="fechaFinal"
                @input="menuFechaFinal = false"
                :min="fechaInicio"
              ></v-date-picker>
            </v-menu>
            
            <v-btn
              color="primary"
              depressed
              @click="initialize"
            >
              <v-icon left>mdi-magnify</v-icon>
              Buscar
            </v-btn>
            
            <v-spacer></v-spacer>
            
            <v-btn
              color="primary"
              depressed
              class="mr-2"
              @click="openCreateDialog"
            >
              <v-icon left>mdi-plus</v-icon>
              Nuevo Visitante
            </v-btn>
            
            <v-btn
              color="secondary"
              depressed
              @click="generateReport"
            >
              <v-icon left>mdi-printer</v-icon>
              Reporte
            </v-btn>
          </v-toolbar>
        </template>

        <!-- Columna: Visitante -->
        <template v-slot:item.nombre_completo="{ item }">
          <div class="d-flex align-center">
            <v-icon color="orange" class="mr-2">mdi-account-circle</v-icon>
            <div>
              <strong>{{ item.nombre_completo }}</strong>
              <div class="caption">
                <strong class="orange--text">CI:</strong> {{ item.nro_ci }} {{ item.ext }}
              </div>
            </div>
          </div>
        </template>

        <!-- Columna: Contacto -->
        <template v-slot:item.contacto="{ item }">
          <div>
            {{ item.correo_per }}
            <div class="caption orange--text">
              CEL: {{ item.nro_cel }}
            </div>
          </div>
        </template>

        <!-- Columna: Destino -->
        <template v-slot:item.destino="{ item }">
          <div>
            {{ item.oficina_destino }}
            <div class="caption">
              <strong class="orange--text">MOTIVO:</strong> {{ item.motivo }}
            </div>
          </div>
        </template>

        <!-- Columna: Ingreso -->
        <template v-slot:item.ingreso="{ item }">
          <div class="text-center">
            <div>{{ formatDate(item.fecha_ingreso) }}</div>
            <div class="caption">{{ item.hora_ingreso }}</div>
          </div>
        </template>

        <!-- Columna: Salida -->
        <template v-slot:item.salida="{ item }">
          <div v-if="item.fecha_salida" class="text-center">
            <div>{{ formatDate(item.fecha_salida) }}</div>
            <div class="caption">{{ item.hora_salida }}</div>
          </div>
          <v-btn
            v-else
            small
            outlined
            color="primary"
            @click="registerExit(item)"
          >
            Registrar
          </v-btn>
        </template>

        <!-- Columna: Acciones -->
        <template v-slot:item.actions="{ item }">
          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                color="primary"
                class="mr-2"
                v-bind="attrs"
                v-on="on"
                @click="openEditDialog(item)"
              >
                mdi-pencil
              </v-icon>
            </template>
            <span>Editar visita</span>
          </v-tooltip>

          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                color="error"
                v-bind="attrs"
                v-on="on"
                @click="confirmDelete(item)"
              >
                mdi-delete
              </v-icon>
            </template>
            <span>Eliminar visita</span>
          </v-tooltip>
        </template>
      </v-data-table>
    </v-card>

    <!-- Diálogo para crear/editar visita -->
    <v-dialog v-model="editDialog" max-width="800px" persistent>
      <v-card>
        <v-card-title class="headline primary white--text">
          {{ editDialogTitle }}
        </v-card-title>
        
        <v-card-text class="pt-4">
          <v-form ref="visitForm" v-model="valid" lazy-validation>
            <v-row>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="editedItem.nombre_completo"
                  label="Nombre Completo"
                  outlined
                  dense
                  :rules="nameRules"
                  required
                  prepend-icon="mdi-account"
                ></v-text-field>
              </v-col>

              <v-col cols="12" md="3">
                <v-text-field
                  v-model="editedItem.nro_ci"
                  label="Número de Carnet"
                  outlined
                  dense
                  :rules="ciRules"
                  required
                ></v-text-field>
              </v-col>

              <v-col cols="12" md="3">
                <v-select
                  v-model="editedItem.ext"
                  :items="extensionesCI"
                  label="Extensión"
                  outlined
                  dense
                  :rules="[v => !!v || 'Selección requerida']"
                  required
                ></v-select>
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                  v-model="editedItem.correo_per"
                  label="Correo de Contacto"
                  outlined
                  dense
                  prepend-icon="mdi-email"
                  :rules="emailRules"
                ></v-text-field>
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                  v-model="editedItem.nro_cel"
                  label="Número de Celular"
                  outlined
                  dense
                  prepend-icon="mdi-cellphone"
                  :rules="phoneRules"
                ></v-text-field>
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                  v-model="editedItem.entidad_origen"
                  label="Entidad de Origen"
                  outlined
                  dense
                  :rules="nameRules"
                  required
                ></v-text-field>
              </v-col>

              <v-col cols="12" md="6">
                <v-autocomplete
                  v-model="editedItem.oficina_destino"
                  :items="oficinas"
                  label="Oficina Destino"
                  outlined
                  dense
                  :rules="[v => !!v || 'Selección requerida']"
                  required
                ></v-autocomplete>
              </v-col>

              <v-col cols="12">
                <v-text-field
                  v-model="editedItem.motivo"
                  label="Motivo de la Visita"
                  outlined
                  dense
                  :rules="nameRules"
                  required
                ></v-text-field>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="closeEditDialog">Cancelar</v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            :disabled="!valid"
            @click="saveVisit"
          >
            <v-icon left>mdi-content-save</v-icon>
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Diálogo de confirmación para eliminar -->
    <v-dialog v-model="deleteDialog" max-width="500px">
      <v-card>
        <v-card-title class="headline error white--text">
          Confirmar eliminación
        </v-card-title>
        
        <v-card-text class="pt-4">
          ¿Está seguro que desea eliminar la visita de "{{ editedItem.nombre_completo }}"?
          <br><br>
          <strong>Esta acción no se puede deshacer.</strong>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteVisit">
            Eliminar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import axios from 'axios';
import moment from 'moment';
import { showError, showSuccess } from '@/utils/alerts';
import { generateVisitReport } from '@/utils/reports';

export default {
  name: 'RegistroVisitasView',
  
  data: () => ({
    // Configuración de UI
    breadcrumbs: [
      {
        text: 'Inicio',
        disabled: false,
        href: '/intranet',
      },
      {
        text: 'Registro de Visitas',
        disabled: true,
      },
    ],
    
    // Estados
    loading: false,
    saving: false,
    deleting: false,
    valid: true,
    
    // Filtros
    search: '',
    fechaInicio: moment().subtract(3, 'days').format('YYYY-MM-DD'),
    fechaFinal: moment().format('YYYY-MM-DD'),
    menuFechaInicio: false,
    menuFechaFinal: false,
    
    // Diálogos
    editDialog: false,
    deleteDialog: false,
    isEditing: false,
    
    // Datos
    visitas: [],
    oficinas: [
      "DIRECCIÓN EJECUTIVA",
      "DEPARTAMENTO ADMINISTRATIVO FINANCIERO",
      "UNIDAD DE AUDITORÍA INTERNA",
      "UNIDAD DE ASESORÍA LEGAL",
      "DEPARTAMENTO TÉCNICO",
      "DEPARTAMENTO SOCIAL",
      "DIVISIÓN DE PRÉSTAMOS",
      "DIVISIÓN DE CONTABILIDAD",
      "RECURSOS HUMANOS",
      "SISTEMAS",
      "ARCHIVOS",
      "SEGURIDAD",
    ],
    extensionesCI: ["CH", "LP", "CB", "OR", "PT", "TJ", "SC", "BE", "PD"],
    
    // Formulario
    editedItem: {
      id_visita: null,
      nombre_completo: '',
      nro_ci: '',
      ext: 'CB',
      correo_per: '',
      nro_cel: '',
      entidad_origen: '',
      oficina_destino: '',
      motivo: '',
      fecha_ingreso: '',
      hora_ingreso: '',
      fecha_salida: '',
      hora_salida: '',
    },
    
    defaultItem: {
      id_visita: null,
      nombre_completo: '',
      nro_ci: '',
      ext: 'CB',
      correo_per: '',
      nro_cel: '',
      entidad_origen: '',
      oficina_destino: '',
      motivo: '',
      fecha_ingreso: '',
      hora_ingreso: '',
      fecha_salida: '',
      hora_salida: '',
    },
    
    // Reglas de validación
    nameRules: [
      v => !!v || 'Este campo es requerido',
      v => (v && v.length <= 64) || 'Máximo 64 caracteres',
    ],
    ciRules: [
      v => !!v || 'Número de CI requerido',
      v => (v && v.length <= 10) || 'Máximo 10 caracteres',
    ],
    phoneRules: [
      v => !v || (v && v.length <= 10) || 'Máximo 10 dígitos',
    ],
    emailRules: [
      v => !v || /.+@.+\..+/.test(v) || 'Correo inválido',
    ],
    
    // Headers de la tabla
    headers: [
      {
        text: 'Visitante',
        value: 'nombre_completo',
        align: 'start',
        width: '250px',
        class: 'primary--text',
      },
      {
        text: 'Contacto',
        value: 'contacto',
        class: 'primary--text',
      },
      {
        text: 'Entidad Origen',
        value: 'entidad_origen',
        class: 'primary--text',
      },
      {
        text: 'Destino',
        value: 'destino',
        class: 'primary--text',
      },
      {
        text: 'Ingreso',
        value: 'ingreso',
        align: 'center',
        width: '150px',
        class: 'primary--text',
      },
      {
        text: 'Salida',
        value: 'salida',
        align: 'center',
        width: '150px',
        class: 'primary--text',
      },
      {
        text: 'Acciones',
        value: 'actions',
        sortable: false,
        align: 'center',
        width: '120px',
      },
    ],
  }),

  computed: {
    editDialogTitle() {
      return this.isEditing ? 'Editar Visita' : 'Nueva Visita';
    },
  },

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      try {
        this.loading = true;
        const response = await axios.get('/api/visitas', {
          params: {
            fecha_inicio: this.fechaInicio,
            fecha_final: this.fechaFinal,
          }
        });
        this.visitas = response.data;
      } catch (error) {
        showError('Error al cargar las visitas', error);
      } finally {
        this.loading = false;
      }
    },
    
    formatDate(date) {
      return date ? moment(date).format('DD-MM-YYYY') : '';
    },
    
    openCreateDialog() {
      this.isEditing = false;
      this.editedItem = { ...this.defaultItem };
      this.editDialog = true;
    },
    
    openEditDialog(item) {
      this.isEditing = true;
      this.editedItem = { ...item };
      this.editDialog = true;
    },
    
    confirmDelete(item) {
      this.editedItem = { ...item };
      this.deleteDialog = true;
    },
    
    closeEditDialog() {
      this.editDialog = false;
      this.$nextTick(() => {
        this.editedItem = { ...this.defaultItem };
        this.$refs.visitForm?.resetValidation();
      });
    },
    
    async saveVisit() {
      if (!this.$refs.visitForm.validate()) return;
      
      try {
        this.saving = true;
        
        if (this.isEditing) {
          await axios.put(`/api/visitas/${this.editedItem.id_visita}`, this.editedItem);
          showSuccess('Visita actualizada correctamente');
          await this.registrarBitacora(`ACTUALIZÓ VISITA: ${this.editedItem.nombre_completo}`);
        } else {
          const response = await axios.post('/api/visitas', this.editedItem);
          this.editedItem.id_visita = response.data.id;
          showSuccess('Visita registrada correctamente');
          await this.registrarBitacora(`REGISTRÓ VISITA: ${this.editedItem.nombre_completo}`);
        }
        
        this.initialize();
        this.closeEditDialog();
      } catch (error) {
        showError('Error al guardar la visita', error);
      } finally {
        this.saving = false;
      }
    },
    
    async registerExit(item) {
      try {
        const response = await axios.put(`/api/visitas/${item.id_visita}/salida`);
        showSuccess('Salida registrada correctamente');
        await this.registrarBitacora(`REGISTRÓ SALIDA DE: ${item.nombre_completo}`);
        this.initialize();
      } catch (error) {
        showError('Error al registrar la salida', error);
      }
    },
    
    async deleteVisit() {
      try {
        this.deleting = true;
        await axios.delete(`/api/visitas/${this.editedItem.id_visita}`);
        showSuccess('Visita eliminada correctamente');
        await this.registrarBitacora(`ELIMINÓ VISITA: ${this.editedItem.nombre_completo}`);
        this.initialize();
        this.deleteDialog = false;
      } catch (error) {
        showError('Error al eliminar la visita', error);
      } finally {
        this.deleting = false;
      }
    },
    
    async generateReport() {
      try {
        await generateVisitReport(this.visitas, this.fechaInicio, this.fechaFinal);
        await this.registrarBitacora('GENERÓ REPORTE DE VISITAS');
      } catch (error) {
        showError('Error al generar el reporte', error);
      }
    },
    
    async registrarBitacora(accion) {
      try {
        const userId = localStorage.getItem('userId');
        if (userId) {
          await axios.post('/api/bitacora', {
            usuario_id: userId,
            accion,
            modulo: 'Visitas',
          });
        }
      } catch (error) {
        console.error('Error al registrar en bitácora:', error);
      }
    },
  },
};
</script>

<style scoped>
.v-card {
  border-radius: 8px;
}

.v-data-table {
  border-radius: 8px;
  overflow: hidden;
}
</style>