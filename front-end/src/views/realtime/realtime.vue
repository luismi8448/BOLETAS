<template>
  <v-container class="chat-container">
    <v-card class="mx-auto" max-width="600" elevation="4">
      <v-card-title class="primary white--text">
        <v-icon left>mdi-forum</v-icon>
        Chat en Tiempo Real
      </v-card-title>

      <!-- Pantalla de inicio de sesión -->
      <v-card-text v-if="!joined" class="login-section">
        <v-text-field
          v-model="currentUser"
          label="Nombre de usuario"
          outlined
          clearable
          :rules="usernameRules"
          prepend-icon="mdi-account"
          @keyup.enter="join"
        ></v-text-field>
        
        <v-btn 
          color="primary" 
          @click="join"
          :disabled="!currentUser"
          block
          large
        >
          <v-icon left>mdi-login</v-icon>
          Unirse al Chat
        </v-btn>
      </v-card-text>

      <!-- Área de chat -->
      <div v-else>
        <v-card-text class="messages-container">
          <div 
            v-for="message in messages" 
            :key="message.id"
            :class="['message-bubble', message.user === currentUser ? 'sent' : 'received']"
          >
            <div class="message-user">{{ message.user }}</div>
            <div class="message-text">{{ message.texto }}</div>
            <div class="message-time">{{ formatTime(message.timestamp) }}</div>
          </div>
        </v-card-text>

        <v-divider></v-divider>

        <v-card-actions class="message-input">
          <v-textarea
            v-model="texto"
            label="Escribe tu mensaje..."
            outlined
            auto-grow
            rows="1"
            hide-details
            @keyup.enter="sendMessage"
            append-icon="mdi-send"
            @click:append="sendMessage"
          ></v-textarea>
        </v-card-actions>
      </div>
    </v-card>
  </v-container>
</template>

<script>
import { io } from "socket.io-client";
import { ref, onBeforeUnmount } from 'vue';

export default {
  name: 'RealtimeChat',
  setup() {
    // Estado reactivo
    const joined = ref(false);
    const currentUser = ref("");
    const texto = ref("");
    const messages = ref([]);
    const socketInstance = ref(null);

    // Validaciones
    const usernameRules = [
      v => !!v || 'El nombre de usuario es requerido',
      v => (v && v.length >= 3) || 'Mínimo 3 caracteres'
    ];

    // Métodos
    const join = () => {
      if (!currentUser.value) return;
      
      joined.value = true;
      connectSocket();
    };

    const connectSocket = () => {
      // Configuración de la conexión Socket.IO
      socketInstance.value = io("http://192.168.152.128:5000", {
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        auth: {
          username: currentUser.value
        }
      });

      // Escuchar mensajes entrantes
      socketInstance.value.on("message:received", (data) => {
        messages.value = [...messages.value, data];
        scrollToBottom();
      });

      // Manejar eventos de conexión/error
      socketInstance.value.on("connect_error", (err) => {
        console.error("Connection error:", err.message);
      });
    };

    const sendMessage = () => {
      if (!texto.value.trim()) return;
      
      const message = {
        id: Date.now(),
        texto: texto.value,
        user: currentUser.value,
        timestamp: new Date()
      };

      addMessage(message);
      socketInstance.value.emit('message', message);
      texto.value = "";
    };

    const addMessage = (message) => {
      messages.value = [...messages.value, message];
      scrollToBottom();
    };

    const formatTime = (date) => {
      if (!date) return '';
      return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const scrollToBottom = () => {
      // Implementar scroll automático al final del chat
      setTimeout(() => {
        const container = document.querySelector('.messages-container');
        if (container) {
          container.scrollTop = container.scrollHeight;
        }
      }, 50);
    };

    // Limpieza al desmontar el componente
    onBeforeUnmount(() => {
      if (socketInstance.value) {
        socketInstance.value.disconnect();
      }
    });

    return {
      // Estado
      joined,
      currentUser,
      texto,
      messages,
      
      // Reglas
      usernameRules,
      
      // Métodos
      join,
      sendMessage,
      formatTime
    };
  }
};
</script>

<style scoped>
.chat-container {
  max-width: 800px;
  margin: 0 auto;
}

.login-section {
  padding: 24px;
}

.messages-container {
  height: 400px;
  overflow-y: auto;
  padding: 16px;
  background-color: #f5f5f5;
}

.message-bubble {
  max-width: 70%;
  margin-bottom: 12px;
  padding: 8px 12px;
  border-radius: 18px;
  position: relative;
}

.message-bubble.sent {
  background-color: #1976d2;
  color: white;
  margin-left: auto;
  border-bottom-right-radius: 4px;
}

.message-bubble.received {
  background-color: #e0e0e0;
  margin-right: auto;
  border-bottom-left-radius: 4px;
}

.message-user {
  font-weight: bold;
  font-size: 0.8rem;
  margin-bottom: 4px;
}

.message-text {
  word-wrap: break-word;
}

.message-time {
  font-size: 0.7rem;
  text-align: right;
  margin-top: 4px;
  opacity: 0.8;
}

.message-input {
  padding: 8px 16px;
}
</style>