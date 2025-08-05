<template>
  <v-container fluid class="pa-4">
    <!-- Breadcrumbs mejorados -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Tabla de cargos -->
    <v-card flat>
      <v-card-title class="d-flex align-center">
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="Buscar cargo"
          single-line
          hide-details
          outlined
          dense
          clearable
          class="mr-4"
        ></v-text-field>
        
        <v-btn
          color="primary"
          depressed
          large
          @click="openDialog('create')"
          class="mr-2"
        >
          <v-icon left>mdi-plus</v-icon>
          Nuevo Cargo
        </v-btn>
        
        <v-btn
          color="secondary"
          depressed
          large
          @click="initialize"
        >
          <v-icon left>mdi-refresh</v-icon>
          Actualizar
        </v-btn>
      </v-card-title>

      <v-data-table
        :headers="headers"
        :items="cargos"
        :search="search"
        :loading="loading"
        :items-per-page="10"
        class="elevation-1"
        sort-by="nombre_cargo"
        no-results-text="No se encontraron resultados"
        no-data-text="No hay cargos registrados"
      >
        <!-- Columna de acciones -->
        <template v-slot:item.actions="{ item }">
          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                color="primary"
                class="mr-2"
                v-bind="attrs"
                v-on="on"
                @click="openDialog('edit', item)"
              >
                mdi-pencil
              </v-icon>
            </template>
            <span>Editar cargo</span>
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
            <span>Eliminar cargo</span>
          </v-tooltip>
        </template>

        <!-- Columna de nombre de cargo -->
        <template v-slot:item.nombre_cargo="{ item }">
          <v-chip color="orange" text-color="white" small>
            <v-icon left small>mdi-bag-checked</v-icon>
            {{ item.nombre_cargo }}
          </v-chip>
        </template>
      </v-data-table>
    </v-card>

    <!-- Diálogo para crear/editar -->
    <v-dialog v-model="dialog" max-width="500px" persistent>
      <v-card>
        <v-card-title class="headline primary white--text">
          {{ formTitle }}
        </v-card-title>
        
        <v-card-text class="pt-4">
          <v-form ref="form" v-model="valid">
            <v-text-field
              v-model="editedItem.nombre_cargo"
              label="Nombre del cargo"
              :rules="[rules.required]"
              outlined
              required
            ></v-text-field>
          </v-form>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="closeDialog">Cancelar</v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            :disabled="!valid"
            @click="save"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Diálogo de confirmación para eliminar -->
    <v-dialog v-model="dialogDelete" max-width="400px">
      <v-card>
        <v-card-title class="headline error white--text">
          Confirmar eliminación
        </v-card-title>
        
        <v-card-text class="pt-4">
          ¿Está seguro que desea eliminar el cargo "{{ editedItem.nombre_cargo }}"?
          Esta acción no se puede deshacer.
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="dialogDelete = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteItemConfirm">
            Eliminar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import axios from 'axios';
import { showError, showSuccess } from '@/utils/alerts';

export default {
  name: 'CargosView',
  
  data: () => ({
    search: '',
    loading: false,
    saving: false,
    deleting: false,
    valid: true,
    dialog: false,
    dialogDelete: false,
    mode: 'create', // 'create' o 'edit'
    
    breadcrumbs: [
      {
        text: 'Inicio',
        disabled: false,
        href: '/intranet',
      },
      {
        text: 'Administración',
        disabled: true,
      },
      {
        text: 'Cargos',
        disabled: true,
      },
    ],
    
    headers: [
      {
        text: 'ID',
        value: 'id_cargo',
        align: 'start',
        width: '100px',
        class: 'primary--text',
      },
      {
        text: 'Nombre del Cargo',
        value: 'nombre_cargo',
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
    
    cargos: [],
    
    editedItem: {
      id_cargo: null,
      nombre_cargo: '',
    },
    
    defaultItem: {
      id_cargo: null,
      nombre_cargo: '',
    },
    
    rules: {
      required: value => !!value || 'Campo obligatorio',
    },
  }),

  computed: {
    formTitle() {
      return this.mode === 'create' ? 'Nuevo Cargo' : 'Editar Cargo';
    },
  },

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      try {
        this.loading = true;
        const response = await axios.get('/api/cargos');
        this.cargos = response.data;
      } catch (error) {
        showError('Error al cargar los cargos', error);
      } finally {
        this.loading = false;
      }
    },

    openDialog(mode, item = null) {
      this.mode = mode;
      
      if (mode === 'edit' && item) {
        this.editedItem = { ...item };
      } else {
        this.editedItem = { ...this.defaultItem };
      }
      
      this.dialog = true;
    },

    confirmDelete(item) {
      this.editedItem = { ...item };
      this.dialogDelete = true;
    },

    closeDialog() {
      this.dialog = false;
      this.$nextTick(() => {
        this.editedItem = { ...this.defaultItem };
        this.$refs.form?.resetValidation();
      });
    },

    async save() {
      if (!this.$refs.form.validate()) return;
      
      try {
        this.saving = true;
        
        if (this.mode === 'edit') {
          await axios.put(`/api/cargos/${this.editedItem.id_cargo}`, this.editedItem);
          showSuccess('Cargo actualizado correctamente');
          
          // Registrar en bitácora
          await this.registrarBitacora(`MODIFICÓ EL CARGO: ${this.editedItem.nombre_cargo}`);
        } else {
          const response = await axios.post('/api/cargos', this.editedItem);
          this.editedItem.id_cargo = response.data.id;
          showSuccess('Cargo creado correctamente');
          
          // Registrar en bitácora
          await this.registrarBitacora(`CREÓ EL CARGO: ${this.editedItem.nombre_cargo}`);
        }
        
        this.initialize();
        this.closeDialog();
      } catch (error) {
        showError('Error al guardar el cargo', error);
      } finally {
        this.saving = false;
      }
    },

    async deleteItemConfirm() {
      try {
        this.deleting = true;
        await axios.delete(`/api/cargos/${this.editedItem.id_cargo}`);
        showSuccess('Cargo eliminado correctamente');
        
        // Registrar en bitácora
        await this.registrarBitacora(`ELIMINÓ EL CARGO: ${this.editedItem.nombre_cargo}`);
        
        this.initialize();
        this.dialogDelete = false;
      } catch (error) {
        showError('Error al eliminar el cargo', error);
      } finally {
        this.deleting = false;
      }
    },

    async registrarBitacora(accion) {
      try {
        const userId = localStorage.getItem('userId');
        if (userId) {
          await axios.post('/api/bitacora', {
            usuario_id: userId,
            accion,
            modulo: 'Cargos',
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
.v-data-table {
  border-radius: 8px;
  overflow: hidden;
}

.v-card {
  border-radius: 8px;
}
</style>