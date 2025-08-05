<template>
  <v-container fluid class="pa-4">
    <!-- Breadcrumbs -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Notificaciones -->
    <v-snackbar
      v-model="snackbar.show"
      :timeout="3000"
      :color="snackbar.color"
      right
    >
      {{ snackbar.message }}
      <template v-slot:action="{ attrs }">
        <v-btn icon text v-bind="attrs" @click="snackbar.show = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </template>
    </v-snackbar>

    <!-- Diálogo para restablecer credenciales -->
    <v-dialog v-model="resetCredentialsDialog" max-width="500px">
      <v-card>
        <v-card-title class="headline warning white--text">
          <v-icon left>mdi-key</v-icon>
          Restablecer credenciales
        </v-card-title>
        
        <v-card-text class="pt-4">
          <v-alert type="warning" outlined prominent>
            <strong>Credenciales por defecto:</strong>
            <div class="mt-2">
              <div><strong>Usuario:</strong> {{ defaultUsername }}</div>
              <div><strong>Contraseña:</strong> {{ editedItem.nro_ci }} (Nro. de CI)</div>
            </div>
          </v-alert>
          <p class="mt-4">¿Está seguro que desea restablecer las credenciales de este usuario?</p>
        </v-card-text>
        
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" text @click="resetCredentialsDialog = false">Cancelar</v-btn>
          <v-btn
            color="warning"
            :loading="resettingCredentials"
            @click="resetCredentials"
          >
            <v-icon left>mdi-key-change</v-icon>
            Restablecer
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
          ¿Está seguro que desea eliminar al usuario "{{ editedItem.nombre_completo }}"?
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

    <!-- Tabla de usuarios -->
    <v-card outlined elevation="1">
      <v-data-table
        :headers="headers"
        :items="usuarios"
        :loading="loading"
        :search="search"
        sort-by="nombre_completo"
        class="elevation-0"
        :items-per-page="10"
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
            
            <v-btn
              color="primary"
              depressed
              class="ml-2"
              @click="openCreateDialog"
            >
              <v-icon left>mdi-plus</v-icon>
              Nuevo Usuario
            </v-btn>
          </v-toolbar>
        </template>

        <!-- Columna: Usuario con foto -->
        <template v-slot:item.nombre_completo="{ item }">
          <v-list-item two-line class="px-0">
            <v-list-item-avatar>
              <v-img :src="getUserPhoto(item)"></v-img>
            </v-list-item-avatar>
            
            <v-list-item-content>
              <v-list-item-title class="font-weight-bold">
                {{ item.nombre_completo }}
              </v-list-item-title>
              <v-list-item-subtitle class="orange--text">
                {{ item.nombre_cargo }}
              </v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
        </template>

        <!-- Columna: Estado -->
        <template v-slot:item.estado="{ item }">
          <v-chip :color="item.estado ? 'success' : 'error'" small dark>
            {{ item.estado ? 'Habilitado' : 'Deshabilitado' }}
          </v-chip>
        </template>

        <!-- Columna: Documento de identidad -->
        <template v-slot:item.documento="{ item }">
          {{ item.nro_ci }} {{ item.ext }}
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
            <span>Editar usuario</span>
          </v-tooltip>

          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                color="warning"
                class="mr-2"
                v-bind="attrs"
                v-on="on"
                @click="openResetCredentialsDialog(item)"
              >
                mdi-key
              </v-icon>
            </template>
            <span>Restablecer credenciales</span>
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

    <!-- Diálogo para crear/editar usuario -->
    <v-dialog v-model="editDialog" max-width="900px" persistent>
      <v-card>
        <v-card-title class="headline primary white--text">
          {{ editDialogTitle }}
        </v-card-title>
        
        <v-card-text class="pt-4">
          <v-form ref="userForm" v-model="valid" lazy-validation>
            <v-row>
              <!-- Columna izquierda - Datos personales -->
              <v-col cols="12" md="6">
                <v-card outlined>
                  <v-card-title class="secondary--text">
                    <v-icon left>mdi-account-details</v-icon>
                    Datos Personales
                  </v-card-title>
                  
                  <v-card-text>
                    <v-row>
                      <!-- Foto de perfil -->
                      <v-col cols="12">
                        <v-card outlined>
                          <v-list-item>
                            <v-list-item-avatar size="80">
                              <v-img :src="getUserPhoto(editedItem)"></v-img>
                            </v-list-item-avatar>
                            
                            <v-list-item-content>
                              <v-file-input
                                v-model="photoFile"
                                prepend-icon="mdi-camera"
                                label="Foto de perfil"
                                accept="image/jpeg,image/png"
                                outlined
                                dense
                                :rules="photoRules"
                                show-size
                                truncate-length="15"
                              ></v-file-input>
                            </v-list-item-content>
                          </v-list-item>
                        </v-card>
                      </v-col>

                      <!-- Documento de identidad -->
                      <v-col cols="8" sm="7">
                        <v-text-field
                          v-model="editedItem.nro_ci"
                          label="Número de CI"
                          outlined
                          dense
                          :rules="ciRules"
                          required
                          type="number"
                        ></v-text-field>
                      </v-col>
                      
                      <v-col cols="4" sm="5">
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

                      <!-- Nombres -->
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="editedItem.nombre"
                          label="Nombre(s)"
                          outlined
                          dense
                          :rules="nameRules"
                          required
                        ></v-text-field>
                      </v-col>
                      
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="editedItem.pr_ap"
                          label="Primer Apellido"
                          outlined
                          dense
                          :rules="lastNameRules"
                          required
                        ></v-text-field>
                      </v-col>
                      
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="editedItem.sg_ap"
                          label="Segundo Apellido"
                          outlined
                          dense
                        ></v-text-field>
                      </v-col>

                      <!-- Fecha de nacimiento -->
                      <v-col cols="12" sm="6">
                        <v-menu
                          v-model="datePickerMenu"
                          :close-on-content-click="false"
                          transition="scale-transition"
                          offset-y
                          min-width="auto"
                        >
                          <template v-slot:activator="{ on, attrs }">
                            <v-text-field
                              v-model="editedItem.fecha_nacimiento"
                              label="Fecha de Nacimiento"
                              prepend-icon="mdi-calendar"
                              readonly
                              outlined
                              dense
                              v-bind="attrs"
                              v-on="on"
                              :rules="[v => !!v || 'Campo requerido']"
                              required
                            ></v-text-field>
                          </template>
                          <v-date-picker
                            v-model="editedItem.fecha_nacimiento"
                            @input="datePickerMenu = false"
                            :max="new Date().toISOString().substr(0, 10)"
                          ></v-date-picker>
                        </v-menu>
                      </v-col>

                      <!-- Contacto -->
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="editedItem.nro_cel"
                          label="Número de Celular"
                          outlined
                          dense
                          type="number"
                          :rules="phoneRules"
                        ></v-text-field>
                      </v-col>
                      
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="editedItem.correo_per"
                          label="Correo Personal"
                          outlined
                          dense
                          :rules="emailRules"
                        ></v-text-field>
                      </v-col>

                      <!-- Sexo -->
                      <v-col cols="12">
                        <v-radio-group
                          v-model="editedItem.sexo"
                          row
                          :rules="[v => !!v || 'Selección requerida']"
                          required
                        >
                          <v-radio label="Masculino" value="MASCULINO"></v-radio>
                          <v-radio label="Femenino" value="FEMENINO"></v-radio>
                        </v-radio-group>
                      </v-col>
                    </v-row>
                  </v-card-text>
                </v-card>
              </v-col>

              <!-- Columna derecha - Datos laborales -->
              <v-col cols="12" md="6">
                <v-card outlined>
                  <v-card-title class="secondary--text">
                    <v-icon left>mdi-briefcase-account</v-icon>
                    Datos Laborales
                  </v-card-title>
                  
                  <v-card-text>
                    <v-row>
                      <!-- Tipo de personal -->
                      <v-col cols="12">
                        <v-autocomplete
                          v-model="editedItem.nombre_tipo_personal"
                          :items="tiposPersonal"
                          item-text="nombre_tipo_personal"
                          label="Tipo de Personal"
                          outlined
                          dense
                          :rules="[v => !!v || 'Selección requerida']"
                          required
                        ></v-autocomplete>
                      </v-col>

                      <!-- Cargo -->
                      <v-col cols="12">
                        <v-autocomplete
                          v-model="editedItem.nombre_cargo"
                          :items="cargos"
                          item-text="nombre_cargo"
                          label="Cargo"
                          outlined
                          dense
                          :rules="[v => !!v || 'Selección requerida']"
                          required
                        ></v-autocomplete>
                      </v-col>

                      <!-- Nivel de cargo -->
                      <v-col cols="12">
                        <v-autocomplete
                          v-model="editedItem.nombre_nivel_cargo"
                          :items="nivelesCargo"
                          item-text="nombre_nivel_cargo"
                          label="Nivel de Cargo"
                          outlined
                          dense
                          :rules="[v => !!v || 'Selección requerida']"
                          required
                        ></v-autocomplete>
                      </v-col>

                      <!-- Oficina -->
                      <v-col cols="12">
                        <v-autocomplete
                          v-model="editedItem.nombre_oficina"
                          :items="oficinas"
                          item-text="nombre_oficina"
                          label="Oficina"
                          outlined
                          dense
                          :rules="[v => !!v || 'Selección requerida']"
                          required
                        ></v-autocomplete>
                      </v-col>

                      <!-- Inmediato superior -->
                      <v-col cols="12">
                        <v-autocomplete
                          v-model="editedItem.nombre_inm_sup"
                          :items="inmediatosSuperiores"
                          item-text="nombre_inm_sup"
                          label="Inmediato Superior"
                          outlined
                          dense
                        ></v-autocomplete>
                      </v-col>

                      <!-- Contacto institucional -->
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="editedItem.correo_inst"
                          label="Correo Institucional"
                          outlined
                          dense
                          :rules="emailRules"
                          required
                        ></v-text-field>
                      </v-col>
                      
                      <v-col cols="12" sm="6">
                        <v-text-field
                          v-model="editedItem.fono_interno"
                          label="Teléfono Interno"
                          outlined
                          dense
                          type="number"
                        ></v-text-field>
                      </v-col>

                      <!-- Estado de la cuenta -->
                      <v-col cols="12">
                        <v-switch
                          v-model="editedItem.estado"
                          label="Cuenta habilitada"
                          color="success"
                          inset
                        ></v-switch>
                      </v-col>
                    </v-row>
                  </v-card-text>
                </v-card>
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
            @click="saveUser"
          >
            <v-icon left>mdi-content-save</v-icon>
            Guardar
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
  name: 'UsuariosView',
  
  data: () => ({
    // Configuración de UI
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
        text: 'Usuarios',
        disabled: true,
      },
    ],
    
    // Estados
    loading: false,
    saving: false,
    deleting: false,
    resettingCredentials: false,
    valid: true,
    datePickerMenu: false,
    
    // Diálogos
    editDialog: false,
    deleteDialog: false,
    resetCredentialsDialog: false,
    isEditing: false,
    
    // Datos
    search: '',
    usuarios: [],
    tiposPersonal: [],
    cargos: [],
    nivelesCargo: [],
    oficinas: [],
    inmediatosSuperiores: [],
    extensionesCI: ['CH', 'LP', 'CB', 'OR', 'PT', 'TJ', 'SC', 'BE', 'PD'],
    
    // Formulario
    editedItem: {
      id_usu: null,
      nombre: '',
      pr_ap: '',
      sg_ap: '',
      nro_ci: '',
      ext: 'CB',
      fecha_nacimiento: new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .substr(0, 10),
      sexo: 'MASCULINO',
      correo_per: '',
      nro_cel: '',
      nombre_tipo_personal: '',
      nombre_cargo: '',
      nombre_oficina: '',
      nombre_nivel_cargo: '',
      nombre_inm_sup: '',
      correo_inst: '',
      fono_interno: '',
      estado: true,
      foto: false,
    },
    
    defaultItem: {
      id_usu: null,
      nombre: '',
      pr_ap: '',
      sg_ap: '',
      nro_ci: '',
      ext: 'CB',
      fecha_nacimiento: new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .substr(0, 10),
      sexo: 'MASCULINO',
      correo_per: '',
      nro_cel: '',
      nombre_tipo_personal: '',
      nombre_cargo: '',
      nombre_oficina: '',
      nombre_nivel_cargo: '',
      nombre_inm_sup: '',
      correo_inst: '',
      fono_interno: '',
      estado: true,
      foto: false,
    },
    
    photoFile: null,
    
    // Notificaciones
    snackbar: {
      show: false,
      color: 'primary',
      message: '',
    },
    
    // Reglas de validación
    photoRules: [
      value => !value || value.size < 2000000 || 'La imagen debe ser menor a 2MB',
      value => !value || ['image/jpeg', 'image/png'].includes(value.type) || 'Solo se permiten imágenes JPEG o PNG',
    ],
    ciRules: [
      v => !!v || 'Número de CI requerido',
      v => (v && v.length <= 10) || 'Máximo 10 caracteres',
    ],
    nameRules: [
      v => !!v || 'Nombre requerido',
      v => (v && v.length <= 50) || 'Máximo 50 caracteres',
    ],
    lastNameRules: [
      v => !!v || 'Apellido requerido',
      v => (v && v.length <= 30) || 'Máximo 30 caracteres',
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
        text: 'Usuario',
        value: 'nombre_completo',
        align: 'start',
        width: '300px',
        class: 'primary--text',
      },
      {
        text: 'Oficina',
        value: 'nombre_oficina',
        class: 'primary--text',
      },
      {
        text: 'Documento',
        value: 'documento',
        align: 'center',
        width: '150px',
        class: 'primary--text',
      },
      {
        text: 'Tipo Personal',
        value: 'nombre_tipo_personal',
        class: 'primary--text',
      },
      {
        text: 'Estado',
        value: 'estado',
        align: 'center',
        width: '150px',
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
  }),

  computed: {
    editDialogTitle() {
      return this.isEditing ? 'Editar Usuario' : 'Nuevo Usuario';
    },
    
    defaultUsername() {
      if (!this.editedItem.pr_ap) return '';
      return this.editedItem.pr_ap.toLowerCase();
    },
  },

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      try {
        this.loading = true;
        
        // Cargar datos en paralelo
        const [
          usuariosRes,
          tiposPersonalRes,
          cargosRes,
          nivelesCargoRes,
          oficinasRes,
          inmedSupRes,
        ] = await Promise.all([
          axios.get('/api/usuarios'),
          axios.get('/api/tipos-personal'),
          axios.get('/api/cargos'),
          axios.get('/api/niveles-cargo'),
          axios.get('/api/oficinas'),
          axios.get('/api/usuarios/inmediatos-superiores'),
        ]);
        
        this.usuarios = usuariosRes.data;
        this.tiposPersonal = tiposPersonalRes.data;
        this.cargos = cargosRes.data;
        this.nivelesCargo = nivelesCargoRes.data;
        this.oficinas = oficinasRes.data;
        this.inmediatosSuperiores = inmedSupRes.data;
        
        // Calcular nombre_completo para cada usuario
        this.usuarios = this.usuarios.map(user => ({
          ...user,
          nombre_completo: `${user.nombre} ${user.pr_ap} ${user.sg_ap || ''}`.trim(),
        }));
      } catch (error) {
        showError('Error al cargar los datos', error);
      } finally {
        this.loading = false;
      }
    },
    
    getUserPhoto(user) {
      return user?.foto 
        ? `${axios.defaults.baseURL}/bk_files/img/fotos_perfil/${user.id_usu}.jpg`
        : `${axios.defaults.baseURL}/bk_files/img/fotos_perfil/0.jpg`;
    },
    
    openCreateDialog() {
      this.isEditing = false;
      this.editedItem = { ...this.defaultItem };
      this.photoFile = null;
      this.editDialog = true;
    },
    
    openEditDialog(item) {
      this.isEditing = true;
      this.editedItem = { ...item };
      this.photoFile = null;
      this.editDialog = true;
    },
    
    openResetCredentialsDialog(item) {
      this.editedItem = { ...item };
      this.resetCredentialsDialog = true;
    },
    
    confirmDelete(item) {
      this.editedItem = { ...item };
      this.deleteDialog = true;
    },
    
    closeEditDialog() {
      this.editDialog = false;
      this.$nextTick(() => {
        this.editedItem = { ...this.defaultItem };
        this.$refs.userForm?.resetValidation();
      });
    },
    
    async saveUser() {
      if (!this.$refs.userForm.validate()) return;
      
      try {
        this.saving = true;
        
        // Preparar datos para enviar
        const userData = { ...this.editedItem };
        
        // Obtener IDs de las relaciones
        userData.id_tipo_personal = this.tiposPersonal.find(
          t => t.nombre_tipo_personal === userData.nombre_tipo_personal
        )?.id_tipo_personal;
        
        userData.id_cargo = this.cargos.find(
          c => c.nombre_cargo === userData.nombre_cargo
        )?.id_cargo;
        
        userData.id_nivel_cargo = this.nivelesCargo.find(
          n => n.nombre_nivel_cargo === userData.nombre_nivel_cargo
        )?.id_nivel_cargo;
        
        userData.id_oficina = this.oficinas.find(
          o => o.nombre_oficina === userData.nombre_oficina
        )?.id_oficina;
        
        userData.id_inmediato_sup = this.inmediatosSuperiores.find(
          i => i.nombre_inm_sup === userData.nombre_inm_sup
        )?.id_usu;
        
        // Subir foto si existe
        if (this.photoFile) {
          const formData = new FormData();
          formData.append('foto', this.photoFile);
          
          await axios.post(`/api/usuarios/${userData.id_usu || 'new'}/foto`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
          
          userData.foto = true;
        }
        
        // Guardar usuario
        if (this.isEditing) {
          await axios.put(`/api/usuarios/${userData.id_usu}`, userData);
          showSuccess('Usuario actualizado correctamente');
          await this.registrarBitacora(`ACTUALIZÓ USUARIO: ${userData.nombre_completo}`);
        } else {
          const response = await axios.post('/api/usuarios', userData);
          userData.id_usu = response.data.id;
          showSuccess('Usuario creado correctamente');
          await this.registrarBitacora(`CREÓ USUARIO: ${userData.nombre_completo}`);
        }
        
        this.initialize();
        this.closeEditDialog();
      } catch (error) {
        showError('Error al guardar el usuario', error);
      } finally {
        this.saving = false;
      }
    },
    
    async resetCredentials() {
      try {
        this.resettingCredentials = true;
        
        await axios.put(`/api/usuarios/${this.editedItem.id_usu}/credenciales`, {
          usuario: this.defaultUsername,
          password: this.editedItem.nro_ci
        });
        
        showSuccess('Credenciales restablecidas correctamente');
        await this.registrarBitacora(
          `RESTABLECIÓ CREDENCIALES DE: ${this.editedItem.nombre_completo}`
        );
        
        this.resetCredentialsDialog = false;
      } catch (error) {
        showError('Error al restablecer credenciales', error);
      } finally {
        this.resettingCredentials = false;
      }
    },
    
    async deleteUser() {
      try {
        this.deleting = true;
        
        await axios.delete(`/api/usuarios/${this.editedItem.id_usu}`);
        
        showSuccess('Usuario eliminado correctamente');
        await this.registrarBitacora(
          `ELIMINÓ USUARIO: ${this.editedItem.nombre_completo}`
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
            modulo: 'Usuarios',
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

.v-list-item__avatar {
  margin-right: 16px;
}
</style>