<template>
  <v-container fluid class="pa-4">
    <!-- Breadcrumbs -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Tarjeta principal -->
    <v-card outlined elevation="1" class="mb-4">
      <v-card-title class="primary--text">
        <v-icon large color="primary" class="mr-2">mdi-account-check</v-icon>
        GESTIÓN DE CUENTAS DE USUARIO
      </v-card-title>

      <!-- Tabla de usuarios -->
      <v-data-table
        :headers="headers"
        :items="usuarios"
        :search="search"
        :loading="loading"
        sort-by="fecha_creacion"
        :items-per-page="10"
        class="elevation-0"
        no-results-text="No se encontraron resultados"
        no-data-text="No hay usuarios registrados"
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

        <!-- Columna: Nombre de usuario -->
        <template v-slot:item.usuario="{ item }">
          <v-chip color="primary" text-color="white" small>
            <v-icon left small>mdi-account</v-icon>
            {{ item.usuario }}
          </v-chip>
        </template>

        <!-- Columna: Nombre completo -->
        <template v-slot:item.nom_completo="{ item }">
          {{ `${item.pr_nom} ${item.sg_nom} ${item.pr_ap} ${item.sg_ap}` }}
        </template>

        <!-- Columna: Documento de identidad -->
        <template v-slot:item.nro_ci="{ item }">
          {{ `${item.nro_ci} ${item.ext}` }}
        </template>

        <!-- Columna: Estado en línea -->
        <template v-slot:item.en_linea="{ item }">
          <v-chip :color="item.en_linea ? 'success' : 'grey'" small dark>
            {{ item.en_linea ? 'En línea' : 'Desconectado' }}
          </v-chip>
        </template>

        <!-- Columna: Estado de la cuenta -->
        <template v-slot:item.estado="{ item }">
          <v-chip :color="item.estado ? 'success' : 'error'" small dark>
            {{ item.estado ? 'Activo' : 'Inactivo' }}
          </v-chip>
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
                mdi-account-edit
              </v-icon>
            </template>
            <span>Editar estado</span>
          </v-tooltip>

          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                color="warning"
                class="mr-2"
                v-bind="attrs"
                v-on="on"
                @click="openResetPasswordDialog(item)"
              >
                mdi-key-variant
              </v-icon>
            </template>
            <span>Restablecer contraseña</span>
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
            <span>Eliminar usuario</span>
          </v-tooltip>
        </template>
      </v-data-table>
    </v-card>

    <!-- Diálogo para editar estado -->
    <v-dialog v-model="editDialog" max-width="500px" persistent>
      <v-card>
        <v-card-title class="headline primary white--text">
          Estado de la cuenta
        </v-card-title>
        
        <v-card-text class="pt-4">
          <v-list>
            <v-list-item>
              <v-list-item-content>
                <v-list-item-title class="font-weight-bold">Usuario</v-list-item-title>
                <v-list-item-subtitle>{{ editedItem.usuario }}</v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
            
            <v-list-item>
              <v-list-item-content>
                <v-list-item-title class="font-weight-bold">Nombre Completo</v-list-item-title>
                <v-list-item-subtitle>
                  {{ `${editedItem.pr_nom} ${editedItem.sg_nom} ${editedItem.pr_ap} ${editedItem.sg_ap}` }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
            
            <v-divider class="my-4"></v-divider>
            
            <v-list-item>
              <v-list-item-action>
                <v-switch
                  v-model="editedItem.estado"
                  color="primary"
                  :label="editedItem.estado ? 'Cuenta activa' : 'Cuenta inactiva'"
                ></v-switch>
              </v-list-item-action>
              <v-list-item-content>
                <v-list-item-subtitle>
                  {{ editedItem.estado 
                    ? 'El usuario tiene acceso al sistema' 
                    : 'El usuario no tiene acceso al sistema' }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="editDialog = false">Cancelar</v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            @click="updateUserStatus"
          >
            Guardar cambios
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Diálogo para restablecer contraseña -->
    <v-dialog v-model="resetPasswordDialog" max-width="500px" persistent>
      <v-card>
        <v-card-title class="headline warning white--text">
          Restablecer contraseña
        </v-card-title>
        
        <v-card-text class="pt-4">
          <v-list>
            <v-list-item>
              <v-list-item-content>
                <v-list-item-title class="font-weight-bold">Usuario</v-list-item-title>
                <v-list-item-subtitle>{{ editedItem.usuario }}</v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
            
            <v-list-item>
              <v-list-item-content>
                <v-list-item-title class="font-weight-bold">Nombre Completo</v-list-item-title>
                <v-list-item-subtitle>
                  {{ `${editedItem.pr_nom} ${editedItem.sg_nom} ${editedItem.pr_ap} ${editedItem.sg_ap}` }}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
          </v-list>
          
          <v-alert
            border="left"
            colored-border
            type="warning"
            elevation="1"
            class="mt-4"
          >
            <strong>Credenciales por defecto:</strong>
            <div class="mt-2">
              <div><strong>Usuario:</strong> {{ defaultUsername }}</div>
              <div><strong>Contraseña:</strong> {{ editedItem.nro_ci }} (Nro. de CI)</div>
            </div>
          </v-alert>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="resetPasswordDialog = false">Cancelar</v-btn>
          <v-btn
            color="warning"
            :loading="resettingPassword"
            @click="resetPassword"
          >
            Restablecer
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Diálogo de confirmación para eliminar -->
    <v-dialog v-model="deleteDialog" max-width="400px">
      <v-card>
        <v-card-title class="headline error white--text">
          Confirmar eliminación
        </v-card-title>
        
        <v-card-text class="pt-4">
          ¿Está seguro que desea eliminar la cuenta de usuario "{{ editedItem.usuario }}"?
          <br><br>
          <strong>Esta acción no se puede deshacer.</strong>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteUser">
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
  name: 'CuentasUsuariosView',
  
  data: () => ({
    search: '',
    loading: false,
    saving: false,
    resettingPassword: false,
    deleting: false,
    
    // Diálogos
    editDialog: false,
    resetPasswordDialog: false,
    deleteDialog: false,
    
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
        text: 'Cuentas de Usuario',
        disabled: true,
      },
    ],
    
    headers: [
      {
        text: 'Usuario',
        value: 'usuario',
        align: 'start',
        width: '150px',
        class: 'primary--text',
      },
      {
        text: 'Documento',
        value: 'nro_ci',
        width: '120px',
        class: 'primary--text',
      },
      {
        text: 'Nombre Completo',
        value: 'nom_completo',
        class: 'primary--text',
      },
      {
        text: 'Fecha Creación',
        value: 'fecha_creacion',
        width: '150px',
        class: 'primary--text',
      },
      {
        text: 'Estado Conexión',
        value: 'en_linea',
        align: 'center',
        width: '140px',
        class: 'primary--text',
      },
      {
        text: 'Estado Cuenta',
        value: 'estado',
        align: 'center',
        width: '140px',
        class: 'primary--text',
      },
      {
        text: 'Acciones',
        value: 'actions',
        sortable: false,
        align: 'center',
        width: '180px',
      },
    ],
    
    usuarios: [],
    
    editedItem: {
      id_cuenta: null,
      usuario: '',
      pr_nom: '',
      sg_nom: '',
      pr_ap: '',
      sg_ap: '',
      nro_ci: '',
      ext: '',
      fecha_creacion: '',
      en_linea: false,
      estado: false,
    },
    
    defaultItem: {
      id_cuenta: null,
      usuario: '',
      pr_nom: '',
      sg_nom: '',
      pr_ap: '',
      sg_ap: '',
      nro_ci: '',
      ext: '',
      fecha_creacion: '',
      en_linea: false,
      estado: false,
    },
  }),

  computed: {
    defaultUsername() {
      if (!this.editedItem.pr_nom || !this.editedItem.pr_ap) return '';
      return (
        this.editedItem.pr_nom.substring(0, 1).toLowerCase() + 
        this.editedItem.pr_ap.toLowerCase()
      );
    },
  },

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      try {
        this.loading = true;
        const response = await axios.get('/api/usuarios');
        this.usuarios = response.data;
      } catch (error) {
        showError('Error al cargar los usuarios', error);
      } finally {
        this.loading = false;
      }
    },

    openEditDialog(item) {
      this.editedItem = { ...item };
      this.editDialog = true;
    },

    openResetPasswordDialog(item) {
      this.editedItem = { ...item };
      this.resetPasswordDialog = true;
    },

    confirmDelete(item) {
      this.editedItem = { ...item };
      this.deleteDialog = true;
    },

    async updateUserStatus() {
      try {
        this.saving = true;
        await axios.put(`/api/usuarios/${this.editedItem.id_cuenta}/estado`, {
          estado: this.editedItem.estado
        });
        
        showSuccess('Estado de cuenta actualizado correctamente');
        await this.registrarBitacora(
          `ACTUALIZÓ ESTADO DE CUENTA: ${this.editedItem.usuario} a ${this.editedItem.estado ? 'ACTIVO' : 'INACTIVO'}`
        );
        
        this.initialize();
        this.editDialog = false;
      } catch (error) {
        showError('Error al actualizar el estado', error);
      } finally {
        this.saving = false;
      }
    },

    async resetPassword() {
      try {
        this.resettingPassword = true;
        const credentials = {
          usuario: this.defaultUsername,
          password: this.editedItem.nro_ci
        };
        
        await axios.put(`/api/usuarios/${this.editedItem.id_cuenta}/password`, credentials);
        
        showSuccess('Contraseña restablecida correctamente');
        await this.registrarBitacora(
          `RESTABLECIÓ CONTRASEÑA DE: ${this.editedItem.usuario}`
        );
        
        this.initialize();
        this.resetPasswordDialog = false;
      } catch (error) {
        showError('Error al restablecer la contraseña', error);
      } finally {
        this.resettingPassword = false;
      }
    },

    async deleteUser() {
      try {
        this.deleting = true;
        await axios.delete(`/api/usuarios/${this.editedItem.id_cuenta}`);
        
        showSuccess('Usuario eliminado correctamente');
        await this.registrarBitacora(
          `ELIMINÓ CUENTA DE USUARIO: ${this.editedItem.usuario}`
        );
        
        this.initialize();
        this.deleteDialog = false;
      } catch (error) {
        showError('Error al eliminar el usuario', error);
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
            modulo: 'Cuentas de Usuario',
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

.v-alert {
  border-left: 4px solid !important;
}
</style>