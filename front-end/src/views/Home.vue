<template>
  <div>
    <!-- Vista para usuarios no autenticados -->
    <v-app v-if="!isAuthenticated" id="unauthenticated-app">
      <v-main class="login-background">
        <!-- Snackbar para mensajes de error -->
        <app-snackbar
          v-model="snackbar"
          :message="errorMessage"
          :timeout="8000"
          color="error"
        />

        <v-container class="fill-height">
          <v-row align="center" justify="center">
            <!-- Columna de bienvenida -->
            <v-col cols="12" sm="8" md="6">
              <v-card class="welcome-card" elevation="10">
                <v-card-text>
                  <h1 class="text-h3 font-weight-bold mb-4 primary--text">
                    BIENVENIDO
                  </h1>
                  <h2 class="text-h5 mb-4">
                    Sistema Interno de COVIPOL
                  </h2>
                  
                  <v-divider class="my-4"></v-divider>
                  
                  <div class="features-list">
                    <v-list dense>
                      <v-list-item v-for="(feature, i) in features" :key="i">
                        <v-list-item-icon>
                          <v-icon color="primary">{{ feature.icon }}</v-icon>
                        </v-list-item-icon>
                        <v-list-item-content>
                          {{ feature.text }}
                        </v-list-item-content>
                      </v-list-item>
                    </v-list>
                  </div>
                  
                  <div class="mt-6">
                    <v-btn
                      color="primary"
                      class="mr-3"
                      large
                      @click="showPagesDialog"
                    >
                      <v-icon left>mdi-web</v-icon>
                      Páginas de interés
                    </v-btn>
                    <v-btn
                      color="secondary"
                      outlined
                      large
                      to="/about"
                    >
                      <v-icon left>mdi-information</v-icon>
                      Acerca del sistema
                    </v-btn>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>

            <!-- Columna del formulario de login -->
            <v-col cols="12" sm="8" md="4">
              <v-card class="login-card" elevation="10">
                <v-card-title class="justify-center">
                  <v-icon large color="primary" class="mr-2">mdi-login</v-icon>
                  Inicio de Sesión
                </v-card-title>
                
                <v-card-text>
                  <v-form ref="loginForm" v-model="valid" lazy-validation>
                    <v-text-field
                      v-model="credentials.username"
                      :rules="usernameRules"
                      label="Usuario"
                      prepend-icon="mdi-account"
                      outlined
                      dense
                      required
                    ></v-text-field>

                    <v-text-field
                      v-model="credentials.password"
                      :rules="passwordRules"
                      :type="showPassword ? 'text' : 'password'"
                      label="Contraseña"
                      prepend-icon="mdi-lock"
                      :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                      @click:append="showPassword = !showPassword"
                      outlined
                      dense
                      required
                      @keyup.enter="login"
                    ></v-text-field>
                  </v-form>
                </v-card-text>
                
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="primary"
                    :loading="loading"
                    :disabled="!valid || loading"
                    @click="login"
                  >
                    Iniciar Sesión
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </v-main>
    </v-app>

    <!-- Vista para usuarios autenticados -->
    <v-app v-else id="authenticated-app">
      <v-main>
        <v-container>
          <h1 class="text-h4 mb-6">Bienvenido, {{ user.name }}</h1>
          
          <v-row>
            <v-col
              v-for="(module, index) in modules"
              :key="index"
              cols="12"
              sm="6"
              md="4"
              lg="3"
            >
              <app-module-card
                :title="module.title"
                :description="module.description"
                :image="module.image"
                :actions="module.actions"
              />
            </v-col>
          </v-row>
        </v-container>
      </v-main>
    </v-app>

    <!-- Diálogo de páginas de interés -->
    <pages-dialog v-model="pagesDialog" :pages="interestPages" />
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import AppSnackbar from '@/components/common/AppSnackbar'
import AppModuleCard from '@/components/common/AppModuleCard'
import PagesDialog from '@/components/PagesDialog'

export default {
  name: 'HomePage',
  components: {
    AppSnackbar,
    AppModuleCard,
    PagesDialog
  },
  data() {
    return {
      valid: true,
      showPassword: false,
      loading: false,
      snackbar: false,
      errorMessage: '',
      pagesDialog: false,
      credentials: {
        username: '',
        password: ''
      },
      usernameRules: [
        v => !!v || 'Usuario es requerido',
        v => (v && v.length >= 3) || 'Usuario debe tener al menos 3 caracteres'
      ],
      passwordRules: [
        v => !!v || 'Contraseña es requerida',
        v => (v && v.length >= 6) || 'Contraseña debe tener al menos 6 caracteres'
      ],
      features: [
        { icon: 'mdi-fingerprint', text: 'Control de marcado Biométrico' },
        { icon: 'mdi-window-maximize', text: 'Comunicados institucionales' },
        { icon: 'mdi-id-card', text: 'Boletas de Salida' },
        { icon: 'mdi-file-document', text: 'Documentos importantes' },
        { icon: 'mdi-phone', text: 'Teléfonos internos' }
      ],
      modules: [
        {
          title: 'BIOMÉTRICO',
          description: 'Control de Biométrico | Consultas | Reportes',
          image: '/img/img02/biometrico.svg',
          actions: [
            { text: 'Mis marcaciones', to: '/Biometrico', color: 'primary' }
          ]
        },
        {
          title: 'COMUNICADOS',
          description: 'Mis Comunicados | Consultas | Reportes',
          image: '/img/img02/comunicados.svg',
          actions: [
            { text: 'Mis Comunicados', color: 'primary' },
            { text: 'Adm. Comunicados', color: 'success' }
          ]
        },
        {
          title: 'BOLETAS',
          description: 'Mis Boletas | Consultas | Reportes',
          image: '/img/img02/boletas.svg',
          actions: [
            { text: 'Mis Boletas', color: 'primary' },
            { text: 'Habilitar', color: 'success' },
            { text: 'Autorizar', color: 'success' }
          ]
        }
      ],
      interestPages: [
        {
          title: 'POLICIA BOLIVIANA',
          description: 'Página oficial - Al servicio de la población',
          image: '/img/img-links/policia_boliviana.png',
          url: '#'
        },
        {
          title: 'MINISTERIO DE GOBIERNO',
          description: 'Página oficial - Reconstruyendo la patria',
          image: '/img/img-links/ministerio_de_gobierno.png',
          url: '#'
        },
        // ... otros ministerios
      ]
    }
  },
  computed: {
    ...mapState('auth', ['isAuthenticated', 'user'])
  },
  methods: {
    ...mapActions('auth', ['loginUser']),
    
    async login() {
      if (this.$refs.loginForm.validate()) {
        this.loading = true
        try {
          await this.loginUser(this.credentials)
        } catch (error) {
          this.errorMessage = 'Usuario o contraseña incorrectos. Consulte con el administrador.'
          this.snackbar = true
        } finally {
          this.loading = false
        }
      }
    },
    
    showPagesDialog() {
      this.pagesDialog = true
    }
  }
}
</script>

<style scoped>
.login-background {
  background: url('/img/fondo_login.svg') no-repeat center center fixed;
  background-size: cover;
}

.welcome-card, .login-card {
  border-radius: 12px;
  backdrop-filter: blur(5px);
  background-color: rgba(255, 255, 255, 0.9);
}

.welcome-card {
  padding: 2rem;
}

.features-list {
  margin: 1rem 0;
}
</style>