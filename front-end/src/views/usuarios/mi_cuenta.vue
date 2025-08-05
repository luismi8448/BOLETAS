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
      v-model="snackbar.success"
      :timeout="3000"
      color="success"
      right
    >
      {{ snackbar.message }}
      <template v-slot:action="{ attrs }">
        <v-btn icon text v-bind="attrs" @click="snackbar.success = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </template>
    </v-snackbar>

    <v-snackbar
      v-model="snackbar.error"
      :timeout="3000"
      color="error"
      right
    >
      {{ snackbar.message }}
      <template v-slot:action="{ attrs }">
        <v-btn icon text v-bind="attrs" @click="snackbar.error = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </template>
    </v-snackbar>

    <!-- Tarjeta principal -->
    <v-card outlined class="pa-4">
      <v-row>
        <!-- Columna izquierda - Foto de perfil -->
        <v-col cols="12" md="4">
          <v-card outlined>
            <v-img
              :src="fotoUrl"
              aspect-ratio="1"
              class="grey lighten-2"
            >
              <template v-slot:placeholder>
                <v-row class="fill-height ma-0" align="center" justify="center">
                  <v-icon large color="grey">mdi-account</v-icon>
                </v-row>
              </template>
            </v-img>

            <v-card-actions class="pa-4">
              <v-file-input
                v-model="archivo"
                :rules="fileRules"
                accept="image/jpeg,image/png"
                placeholder="Seleccionar imagen"
                prepend-icon="mdi-camera"
                label="Foto de perfil"
                outlined
                dense
                hide-details
                class="mr-2"
              ></v-file-input>
              
              <v-btn
                color="primary"
                :loading="uploadingPhoto"
                :disabled="!archivo"
                @click="uploadPhoto"
              >
                <v-icon left>mdi-upload</v-icon>
                Subir
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>

        <!-- Columna central - Datos personales -->
        <v-col cols="12" md="4">
          <v-card outlined>
            <v-card-title class="primary--text">
              <v-icon left color="primary">mdi-account-details</v-icon>
              DATOS PERSONALES
            </v-card-title>
            
            <v-list>
              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-account</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title class="font-weight-bold">{{ nombreCompleto }}</v-list-item-title>
                  <v-list-item-subtitle>Nombre completo</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-card-account-details</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title class="font-weight-bold">{{ documentoIdentidad }}</v-list-item-title>
                  <v-list-item-subtitle>Documento de identidad</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-cake</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title class="font-weight-bold">{{ fechaNacimiento }}</v-list-item-title>
                  <v-list-item-subtitle>Fecha de nacimiento</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-email</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-text-field
                    v-model="correoPersonal"
                    label="Correo personal"
                    outlined
                    dense
                    hide-details
                  ></v-text-field>
                </v-list-item-content>
                <v-list-item-action>
                  <v-btn
                    icon
                    color="primary"
                    @click="updatePersonalEmail"
                  >
                    <v-icon>mdi-content-save</v-icon>
                  </v-btn>
                </v-list-item-action>
              </v-list-item>

              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-cellphone</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-text-field
                    v-model="numeroCelular"
                    label="Número de celular"
                    outlined
                    dense
                    hide-details
                  ></v-text-field>
                </v-list-item-content>
                <v-list-item-action>
                  <v-btn
                    icon
                    color="primary"
                    @click="updateCellphoneNumber"
                  >
                    <v-icon>mdi-content-save</v-icon>
                  </v-btn>
                </v-list-item-action>
              </v-list-item>
            </v-list>
          </v-card>
        </v-col>

        <!-- Columna derecha - Datos laborales y contraseña -->
        <v-col cols="12" md="4">
          <v-card outlined class="mb-4">
            <v-card-title class="primary--text">
              <v-icon left color="primary">mdi-briefcase-account</v-icon>
              DATOS LABORALES
            </v-card-title>
            
            <v-list>
              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-account-tie</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title class="font-weight-bold">{{ tipoPersonal }}</v-list-item-title>
                  <v-list-item-subtitle>Tipo de personal</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-briefcase</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title class="font-weight-bold">{{ cargoActual }}</v-list-item-title>
                  <v-list-item-subtitle>Cargo actual</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-email</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title class="font-weight-bold">{{ correoInstitucional }}</v-list-item-title>
                  <v-list-item-subtitle>Correo institucional</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-icon>
                  <v-icon color="primary">mdi-phone</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-text-field
                    v-model="telefonoInterno"
                    label="Teléfono interno"
                    outlined
                    dense
                    hide-details
                  ></v-text-field>
                </v-list-item-content>
                <v-list-item-action>
                  <v-btn
                    icon
                    color="primary"
                    @click="updateInternalPhone"
                  >
                    <v-icon>mdi-content-save</v-icon>
                  </v-btn>
                </v-list-item-action>
              </v-list-item>
            </v-list>
          </v-card>

          <v-card outlined>
            <v-card-title class="primary--text">
              <v-icon left color="primary">mdi-key</v-icon>
              CAMBIAR CONTRASEÑA
            </v-card-title>
            
            <v-card-text>
              <v-form ref="passwordForm" v-model="validPassword" lazy-validation>
                <v-text-field
                  v-model="nuevaContrasena"
                  :rules="passwordRules"
                  label="Nueva contraseña"
                  type="password"
                  outlined
                  dense
                  required
                ></v-text-field>
                
                <v-text-field
                  v-model="confirmarContrasena"
                  :rules="confirmPasswordRules"
                  label="Confirmar contraseña"
                  type="password"
                  outlined
                  dense
                  required
                ></v-text-field>
                
                <v-btn
                  color="primary"
                  :loading="changingPassword"
                  :disabled="!validPassword"
                  block
                  @click="changePassword"
                >
                  <v-icon left>mdi-lock-reset</v-icon>
                  Cambiar contraseña
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script>
import axios from 'axios';
import { showError, showSuccess } from '@/utils/alerts';

export default {
  name: 'MiCuentaView',
  
  data: () => ({
    breadcrumbs: [
      {
        text: 'Inicio',
        disabled: false,
        href: '/intranet',
      },
      {
        text: 'Mi Cuenta',
        disabled: true,
      },
    ],
    
    // Notificaciones
    snackbar: {
      success: false,
      error: false,
      message: '',
    },
    
    // Datos del usuario
    usuario: {
      id: null,
      nombreCompleto: '',
      correoPersonal: '',
      numeroCelular: '',
      telefonoInterno: '',
      documentoIdentidad: '',
      fechaNacimiento: '',
      tipoPersonal: '',
      cargoActual: '',
      correoInstitucional: '',
      tieneFoto: false,
    },
    
    // Foto de perfil
    archivo: null,
    uploadingPhoto: false,
    
    // Contraseña
    nuevaContrasena: '',
    confirmarContrasena: '',
    validPassword: false,
    changingPassword: false,
    
    // Reglas de validación
    fileRules: [
      value => !value || value.size < 2000000 || 'La imagen debe ser menor a 2MB',
      value => !value || ['image/jpeg', 'image/png'].includes(value.type) || 'Solo se permiten imágenes JPEG o PNG',
    ],
    
    passwordRules: [
      v => !!v || 'La contraseña es requerida',
      v => (v && v.length >= 8) || 'La contraseña debe tener al menos 8 caracteres',
    ],
    
    confirmPasswordRules: [
      v => !!v || 'Confirme la contraseña',
      v => v === this.nuevaContrasena || 'Las contraseñas no coinciden',
    ],
  }),

  computed: {
    fotoUrl() {
      return this.usuario.tieneFoto 
        ? `${axios.defaults.baseURL}/bk_files/img/fotos_perfil/${this.usuario.id}.jpg`
        : `${axios.defaults.baseURL}/bk_files/img/fotos_perfil/0.jpg`;
    },
  },

  created() {
    this.initialize();
  },

  methods: {
    async initialize() {
      try {
        const userId = localStorage.getItem('userId');
        if (!userId) {
          this.$router.push('/login');
          return;
        }

        const response = await axios.get(`/api/usuarios/${userId}/perfil`);
        this.usuario = {
          id: userId,
          nombreCompleto: response.data.nom_completo,
          correoPersonal: response.data.correo_per,
          numeroCelular: response.data.nro_cel,
          telefonoInterno: response.data.fono_interno,
          documentoIdentidad: `${response.data.nro_ci} ${response.data.ext}`,
          fechaNacimiento: response.data.fecha_nac,
          tipoPersonal: response.data.tipo_personal,
          cargoActual: response.data.cargo_actual,
          correoInstitucional: response.data.correo_inst,
          tieneFoto: response.data.foto,
        };

        await this.registrarBitacora('INGRESÓ A VER EL PERFIL DE SU CUENTA');
      } catch (error) {
        showError('Error al cargar los datos del perfil', error);
      }
    },

    async uploadPhoto() {
      try {
        this.uploadingPhoto = true;
        const formData = new FormData();
        formData.append('foto', this.archivo);
        
        await axios.post(`/api/usuarios/${this.usuario.id}/foto`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        // Actualizar estado de la foto
        await axios.put(`/api/usuarios/${this.usuario.id}/foto-estado`, {
          tieneFoto: true
        });
        
        this.usuario.tieneFoto = true;
        this.archivo = null;
        
        showSuccess('Foto de perfil actualizada correctamente');
        await this.registrarBitacora('MODIFICÓ SU FOTO DE PERFIL');
      } catch (error) {
        showError('Error al subir la foto de perfil', error);
      } finally {
        this.uploadingPhoto = false;
      }
    },

    async updatePersonalEmail() {
      try {
        await axios.put(`/api/usuarios/${this.usuario.id}/correo-personal`, {
          correo: this.usuario.correoPersonal
        });
        
        showSuccess('Correo personal actualizado correctamente');
        await this.registrarBitacora('MODIFICÓ SU CORREO PERSONAL');
      } catch (error) {
        showError('Error al actualizar el correo personal', error);
      }
    },

    async updateCellphoneNumber() {
      try {
        await axios.put(`/api/usuarios/${this.usuario.id}/celular`, {
          celular: this.usuario.numeroCelular
        });
        
        showSuccess('Número de celular actualizado correctamente');
        await this.registrarBitacora('MODIFICÓ SU NÚMERO DE CELULAR');
      } catch (error) {
        showError('Error al actualizar el número de celular', error);
      }
    },

    async updateInternalPhone() {
      try {
        await axios.put(`/api/usuarios/${this.usuario.id}/telefono-interno`, {
          telefono: this.usuario.telefonoInterno
        });
        
        showSuccess('Teléfono interno actualizado correctamente');
        await this.registrarBitacora('MODIFICÓ SU TELÉFONO INTERNO');
      } catch (error) {
        showError('Error al actualizar el teléfono interno', error);
      }
    },

    async changePassword() {
      if (!this.$refs.passwordForm.validate()) return;
      
      try {
        this.changingPassword = true;
        await axios.put(`/api/usuarios/${this.usuario.id}/contrasena`, {
          nuevaContrasena: this.nuevaContrasena
        });
        
        this.$refs.passwordForm.reset();
        showSuccess('Contraseña cambiada correctamente');
        await this.registrarBitacora('MODIFICÓ SU CONTRASEÑA');
      } catch (error) {
        showError('Error al cambiar la contraseña', error);
      } finally {
        this.changingPassword = false;
      }
    },

    async registrarBitacora(accion) {
      try {
        await axios.post('/api/bitacora', {
          usuario_id: this.usuario.id,
          accion,
          modulo: 'Mi Cuenta',
        });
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

.v-list-item__icon {
  margin-right: 16px;
}

.v-text-field {
  margin-top: 8px;
}
</style>