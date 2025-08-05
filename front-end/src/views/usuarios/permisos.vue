<template>
  <v-container fluid class="pa-4">
    <!-- Breadcrumbs -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Tabla de permisos -->
    <v-card outlined elevation="1">
      <v-data-table
        :headers="headers"
        :items="permisos"
        :loading="loading"
        :search="search"
        sort-by="nom_completo"
        class="elevation-0"
        :items-per-page="10"
        no-results-text="No se encontraron resultados"
        no-data-text="No hay permisos configurados"
      >
        <template v-slot:top>
          <v-toolbar flat>
            <v-text-field
              v-model="search"
              append-icon="mdi-magnify"
              label="Buscar usuario"
              single-line
              hide-details
              outlined
              dense
              clearable
              class="mr-4"
            ></v-text-field>
            <v-spacer></v-spacer>
            <v-btn
              color="primary"
              depressed
              @click="initialize"
            >
              <v-icon left>mdi-refresh</v-icon>
              Actualizar
            </v-btn>
          </v-toolbar>
        </template>

        <!-- Columnas dinámicas para permisos -->
        <template v-slot:[`item.${permiso.value}`]="{ item }" v-for="permiso in permisosList" :key="permiso.value">
          <v-chip :color="item[permiso.value] ? 'success' : 'grey'" small dark>
            <v-icon left small>{{ item[permiso.value] ? 'mdi-check' : 'mdi-close' }}</v-icon>
            {{ item[permiso.value] ? 'Sí' : 'No' }}
          </v-chip>
        </template>

        <!-- Columna de acciones -->
        <template v-slot:item.actions="{ item }">
          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                color="primary"
                v-bind="attrs"
                v-on="on"
                @click="editItem(item)"
              >
                mdi-pencil
              </v-icon>
            </template>
            <span>Editar permisos</span>
          </v-tooltip>
        </template>
      </v-data-table>
    </v-card>

    <!-- Diálogo para editar permisos -->
    <v-dialog v-model="editDialog" max-width="800px" persistent>
      <v-card>
        <v-card-title class="headline primary white--text">
          Editar permisos: <span class="ml-2">{{ editedItem.nom_completo }}</span>
        </v-card-title>
        
        <v-card-text class="pt-4">
          <v-container fluid>
            <v-row>
              <v-col cols="12" sm="6" md="4" v-for="grupo in gruposPermisos" :key="grupo.nombre">
                <v-card outlined>
                  <v-card-title class="secondary--text">
                    <v-icon left>{{ grupo.icono }}</v-icon>
                    {{ grupo.nombre }}
                  </v-card-title>
                  
                  <v-card-text>
                    <v-checkbox
                      v-for="permiso in grupo.permisos"
                      :key="permiso.value"
                      v-model="editedItem[permiso.value]"
                      :label="permiso.text"
                      color="primary"
                      hide-details
                      class="mt-1"
                    ></v-checkbox>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="editDialog = false">Cancelar</v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            @click="savePermissions"
          >
            Guardar cambios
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
  name: 'PermisosView',
  
  data: () => ({
    search: '',
    loading: false,
    saving: false,
    editDialog: false,
    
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
        text: 'Permisos',
        disabled: true,
      },
    ],
    
    headers: [
      {
        text: 'Nombre Completo',
        value: 'nom_completo',
        align: 'start',
        class: 'primary--text',
      },
      // Los permisos se agregarán dinámicamente
      {
        text: 'Acciones',
        value: 'actions',
        sortable: false,
        align: 'center',
        width: '100px',
        class: 'primary--text',
      },
    ],
    
    permisos: [],
    
    editedItem: {
      id_permisos: null,
      nom_completo: '',
      // Los permisos se agregarán dinámicamente
    },
    
    defaultItem: {
      id_permisos: null,
      nom_completo: '',
      // Los permisos se agregarán dinámicamente
    },
    
    // Definición de permisos disponibles
    permisosList: [
      { value: 'comunicados', text: 'Comunicados', grupo: 'Comunicados' },
      { value: 'comunicados_adm', text: 'Admin. Comunicados', grupo: 'Comunicados' },
      { value: 'biometrico', text: 'Biométrico', grupo: 'Biométrico' },
      { value: 'biometrico_adm', text: 'Consultas y Reportes', grupo: 'Biométrico' },
      { value: 'boletas', text: 'Boletas', grupo: 'Boletas' },
      { value: 'boletas_habilitar', text: 'Habilitar Boletas', grupo: 'Boletas' },
      { value: 'boletas_autorizar', text: 'Autorizar Boletas', grupo: 'Boletas' },
      { value: 'usuarios_adm', text: 'Admin. Usuarios', grupo: 'Usuarios' },
      { value: 'usuarios_permisos', text: 'Permisos', grupo: 'Usuarios' },
    ],
    
    gruposPermisos: [
      {
        nombre: 'Comunicados',
        icono: 'mdi-bullhorn',
        permisos: [
          { value: 'comunicados', text: 'Comunicados' },
          { value: 'comunicados_adm', text: 'Admin. Comunicados' },
        ],
      },
      {
        nombre: 'Biométrico',
        icono: 'mdi-fingerprint',
        permisos: [
          { value: 'biometrico', text: 'Biométrico' },
          { value: 'biometrico_adm', text: 'Consultas y Reportes' },
        ],
      },
      {
        nombre: 'Boletas',
        icono: 'mdi-file-document',
        permisos: [
          { value: 'boletas', text: 'Boletas' },
          { value: 'boletas_habilitar', text: 'Habilitar Boletas' },
          { value: 'boletas_autorizar', text: 'Autorizar Boletas' },
        ],
      },
      {
        nombre: 'Usuarios',
        icono: 'mdi-account-group',
        permisos: [
          { value: 'usuarios_adm', text: 'Admin. Usuarios' },
          { value: 'usuarios_permisos', text: 'Permisos' },
        ],
      },
    ],
  }),

  created() {
    this.initialize();
    this.setupHeaders();
  },

  methods: {
    setupHeaders() {
      // Agregar columnas de permisos a los headers
      this.permisosList.forEach(permiso => {
        this.headers.splice(this.headers.length - 1, 0, {
          text: permiso.text,
          value: permiso.value,
          align: 'center',
          width: '180px',
          class: 'primary--text',
        });
      });
    },

    async initialize() {
      try {
        this.loading = true;
        const response = await axios.get('/api/permisos');
        this.permisos = response.data;
        
        // Inicializar estructura de editedItem con todos los permisos
        if (this.permisos.length > 0) {
          const firstItem = this.permisos[0];
          this.editedItem = { ...this.defaultItem };
          this.permisosList.forEach(permiso => {
            this.editedItem[permiso.value] = firstItem[permiso.value] || false;
            this.defaultItem[permiso.value] = false;
          });
        }
      } catch (error) {
        showError('Error al cargar los permisos', error);
      } finally {
        this.loading = false;
      }
    },

    editItem(item) {
      this.editedItem = { ...item };
      this.editDialog = true;
    },

    async savePermissions() {
      try {
        this.saving = true;
        const permisosActualizados = {};
        
        // Solo enviar los campos de permisos
        this.permisosList.forEach(permiso => {
          permisosActualizados[permiso.value] = this.editedItem[permiso.value];
        });
        
        await axios.put(`/api/permisos/${this.editedItem.id_permisos}`, permisosActualizados);
        
        showSuccess('Permisos actualizados correctamente');
        await this.registrarBitacora(
          `ACTUALIZÓ PERMISOS DE: ${this.editedItem.nom_completo}`
        );
        
        this.initialize();
        this.editDialog = false;
      } catch (error) {
        showError('Error al actualizar los permisos', error);
      } finally {
        this.saving = false;
      }
    },

    async registrarBitacora(accion) {
      try {
        const userId = localStorage.getItem('userId');
        if (userId) {
          await axios.post('/api/bitacora', {
            usuario_id: userId,
            accion,
            modulo: 'Permisos',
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

.v-chip {
  cursor: default;
}
</style>