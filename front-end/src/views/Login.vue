<template>
  <v-app id="login-app">
    <!-- Snackbar de error -->
    <auth-error-snackbar 
      v-model="showAuthError" 
      :timeout="errorTimeout"
    />
    
    <!-- Video tutorial dialog -->
    <video-tutorial-dialog v-model="showVideoTutorial" />
    
    <v-main class="login-background">
      <v-container class="fill-height" fluid>
        <v-row align="center" justify="center">
          <v-col cols="12" sm="8" md="6" lg="4">
            <v-card class="login-card" elevation="5">
              <!-- Logo/Header -->
              <v-img 
                src="/img/logo_intranet.png" 
                contain 
                height="120"
                class="login-logo"
              ></v-img>
              
              <v-card-title class="justify-center login-title">
                Inicio de Sesión
              </v-card-title>
              
              <v-card-text>
                <v-form 
                  ref="loginForm" 
                  v-model="formValid" 
                  @submit.prevent="handleLogin"
                >
                  <!-- Username field -->
                  <v-text-field
                    v-model="credentials.username"
                    :rules="usernameRules"
                    label="Usuario"
                    outlined
                    dense
                    prepend-inner-icon="mdi-account"
                    required
                  ></v-text-field>
                  
                  <!-- Password field -->
                  <v-text-field
                    v-model="credentials.password"
                    :rules="passwordRules"
                    :type="showPassword ? 'text' : 'password'"
                    label="Contraseña"
                    outlined
                    dense
                    prepend-inner-icon="mdi-lock"
                    :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                    @click:append="showPassword = !showPassword"
                    required
                  ></v-text-field>
                  
                  <!-- Login button -->
                  <v-btn
                    :disabled="!formValid"
                    :loading="loading"
                    block
                    color="primary"
                    x-large
                    depressed
                    type="submit"
                  >
                    <v-icon left>mdi-login-variant</v-icon>
                    Ingresar
                  </v-btn>
                </v-form>
              </v-card-text>
              
              <!-- Help section -->
              <v-card-actions class="justify-center">
                <v-btn
                  @click="showVideoTutorial = true"
                  text
                  small
                  color="red"
                >
                  <v-icon left small>mdi-help-circle</v-icon>
                  Manual de usuario
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
import AuthErrorSnackbar from '@/components/auth/AuthErrorSnackbar'
import VideoTutorialDialog from '@/components/auth/VideoTutorialDialog'
import { mapActions } from 'vuex'

export default {
  name: 'LoginPage',
  components: {
    AuthErrorSnackbar,
    VideoTutorialDialog
  },
  data() {
    return {
      formValid: true,
      showPassword: false,
      loading: false,
      showAuthError: false,
      showVideoTutorial: false,
      errorTimeout: 10000,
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
      ]
    }
  },
  methods: {
    ...mapActions('auth', ['login']),
    
    async handleLogin() {
      if (this.$refs.loginForm.validate()) {
        this.loading = true
        try {
          await this.login(this.credentials)
          this.$router.push('/intranet')
        } catch (error) {
          this.showAuthError = true
        } finally {
          this.loading = false
        }
      }
    }
  }
}
</script>

<style scoped>
.login-background {
  background: url('/img/fondo_login_3.svg') no-repeat center center fixed;
  background-size: cover;
}

.login-card {
  border-radius: 12px;
  padding: 24px;
}

.login-logo {
  margin: 0 auto;
  max-width: 200px;
  padding: 16px;
}

.login-title {
  font-size: 1.5rem;
  font-weight: 500;
  padding-bottom: 16px;
}

@media (max-width: 600px) {
  .login-card {
    padding: 16px;
  }
}
</style>