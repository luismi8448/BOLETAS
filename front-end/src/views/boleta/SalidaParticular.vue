<template>
  <v-container fluid>
    <!-- Notificaciones -->
    <NotificationSnackbar 
      v-model="snackbarBoletaGenerado"
      message="Boleta generado correctamente"
    />
    
    <NotificationSnackbar 
      v-model="snackbarBusquedaRealizada"
      message="Búsqueda realizada correctamente"
    />
    
    <NotificationSnackbar 
      v-model="snackbarBoletaEliminado"
      message="Boleta eliminado correctamente"
    />

    <!-- Diálogo de Autorizaciones -->
    <AuthorizationDialog 
      v-model="dialogEstado"
      :authorizations="authorizations"
    />

    <!-- Navegación -->
    <Breadcrumbs :items="breadcrumbItems" />

    <!-- Tabla principal -->
    <v-data-table
      :headers="headers"
      :items="misBoletas"
      class="elevation-1"
      :items-per-page="5"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <SearchFilters 
            :fechaInicio.sync="fechaInicio"
            :fechaFinal.sync="fechaFinal"
            @search="handleSearch"
          />
          
          <v-spacer></v-spacer>
          
          <BoletaParticularDialog 
            v-model="dialog"
            :item="editedItem"
            @save="save"
          />
          
          <DeleteDialog 
            v-model="dialogDelete"
            @confirm="deleteItemConfirm"
          />
        </v-toolbar>
      </template>

      <!-- Slots personalizados para las celdas -->
      <template v-slot:item.nro_boleta="{ item }">
        <BoletaNumber :item="item" />
      </template>
      
      <template v-slot:item.fecha_hora_salida="{ item }">
        <TimeDisplay :time="item.fecha_hora_salida" />
      </template>
      
      <template v-slot:item.fecha_hora_retorno="{ item }">
        <ReturnTimeParticular :item="item" />
      </template>
      
      <template v-slot:item.tardanza="{ item }">
        <TimeDisplay :time="item.tardanza" />
      </template>
      
      <template v-slot:item.destino_salida="{ item }">
        <DestinationInfo :item="item" />
      </template>
      
      <template v-slot:item.autorizacion_salida="{ item }">
        <AuthorizationStatus :item="item" @click="estadoItem(item)" />
      </template>
      
      <template v-slot:item.actions="{ item }">
        <BoletaActions 
          :item="item"
          @delete="deleteItem"
        />
      </template>
    </v-data-table>

    <!-- Resumen de tiempos -->
    <v-row>
      <v-col cols="3">
        <TimeSummary 
          :total="total"
          :saldo="saldo"
          :excedido="excedido"
        />
      </v-col>

      <v-col cols="9">
        <ImportantNoteAlert />
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import axios from 'axios';
import moment from 'moment';
import { useDateUtils } from '@/composables/dateUtils';

// Componentes
import NotificationSnackbar from '@/components/common/NotificationSnackbar.vue';
import AuthorizationDialog from '@/components/boletas/AuthorizationDialog.vue';
import Breadcrumbs from '@/components/common/Breadcrumbs.vue';
import SearchFilters from '@/components/boletas/SearchFilters.vue';
import BoletaParticularDialog from '@/components/boletas/BoletaParticularDialog.vue';
import DeleteDialog from '@/components/common/DeleteDialog.vue';
import BoletaNumber from '@/components/boletas/cells/BoletaNumber.vue';
import TimeDisplay from '@/components/boletas/cells/TimeDisplay.vue';
import ReturnTimeParticular from '@/components/boletas/cells/ReturnTimeParticular.vue';
import DestinationInfo from '@/components/boletas/cells/DestinationInfo.vue';
import AuthorizationStatus from '@/components/boletas/cells/AuthorizationStatus.vue';
import BoletaActions from '@/components/boletas/cells/BoletaActions.vue';
import TimeSummary from '@/components/boletas/TimeSummary.vue';
import ImportantNoteAlert from '@/components/boletas/ImportantNoteAlert.vue';

export default {
  components: {
    NotificationSnackbar,
    AuthorizationDialog,
    Breadcrumbs,
    SearchFilters,
    BoletaParticularDialog,
    DeleteDialog,
    BoletaNumber,
    TimeDisplay,
    ReturnTimeParticular,
    DestinationInfo,
    AuthorizationStatus,
    BoletaActions,
    TimeSummary,
    ImportantNoteAlert
  },
  
  setup() {
    const store = useStore();
    const { formatDate, currentMonthStart, currentDate } = useDateUtils();
    
    // Estado reactivo
    const fechaInicio = ref(currentMonthStart());
    const fechaFinal = ref(currentDate());
    const dialog = ref(false);
    const dialogDelete = ref(false);
    const dialogEstado = ref(false);
    const snackbarBoletaGenerado = ref(false);
    const snackbarBoletaEliminado = ref(false);
    const snackbarBusquedaRealizada = ref(false);
    const id_boleta = ref(null);
    const misBoletas = ref([]);
    const datosHistorial = ref([]);
    const mes_actual = ref(null);
    const total = ref(null);
    const saldo = ref(null);
    const excedido = ref(null);
    
    // Datos de autorización
    const authorizations = ref({
      sup1: { nombre: null, cargo: null, aprobado: null },
      sup2: { nombre: null, cargo: null, aprobado: null },
      sup3: { nombre: null, cargo: null, aprobado: null },
      sup4: { nombre: null, cargo: null, aprobado: null }
    });
    
    // Item editado
    const editedItem = ref({
      id_usu: null,
      fecha_salida: currentDate(),
      salida: null,
      destino_salida: null,
      justificacion: null,
    });
    
    // Headers de la tabla
    const headers = ref([
      { text: "NRO", width: 100, value: "nro_boleta", class: "primary--text", sortable: false, align: "center" },
      { text: "FECHA DE SALIDA", align: "center", value: "fecha_salida", class: "primary--text", sortable: false },
      { text: "HORA DE SALIDA", value: "fecha_hora_salida", class: "primary--text", align: "center", sortable: false },
      { text: "HORA DE RETORNO", value: "fecha_hora_retorno", class: "primary--text", align: "center", sortable: false },
      { text: "TARDANZA", value: "tardanza", class: "primary--text", align: "center", sortable: false },
      { text: "DESTINO", value: "destino_salida", class: "primary--text", sortable: false },
      { text: "AUTORIZACIÓN", value: "autorizacion_salida", align: "center", class: "primary--text", sortable: false },
      { text: "ACCIONES", value: "actions", class: "red--text", align: "center", sortable: false },
    ]);
    
    // Breadcrumbs
    const breadcrumbItems = ref([
      { text: 'PRINCIPAL', to: '/Intranet', icon: 'mdi-home' },
      { text: 'SALIDA PARTICULAR', disabled: true }
    ]);
    
    // Métodos
    const initialize = async () => {
      try {
        // Listar boletas
        const res = await axios.post("/ListarMisBoletasParticulares", {
          id_usu: store.state.user.id,
          fecha_inicio: fechaInicio.value,
          fecha_final: fechaFinal.value
        });
        misBoletas.value = res.data.lista;
        
        // Obtener historial
        const res2 = await axios.post("/HistorialBoletasParticular", {
          id_usu: store.state.user.id
        });
        datosHistorial.value = res2.data;
        mes_actual.value = datosHistorial.value[0].mes_actual;
        total.value = datosHistorial.value[0].total;
        saldo.value = datosHistorial.value[0].saldo;
        excedido.value = datosHistorial.value[0].excedido;
      } catch (error) {
        console.error("Error al inicializar:", error);
      }
    };
    
    const estadoItem = (item) => {
      dialogEstado.value = true;
      authorizations.value = {
        sup1: {
          nombre: item.nombre_in_sup1,
          cargo: item.nombre_cargo1,
          aprobado: item.aprob_inm_sup1
        },
        sup2: {
          nombre: item.nombre_in_sup2,
          cargo: item.nombre_cargo2,
          aprobado: item.aprob_inm_sup2
        },
        sup3: {
          nombre: item.nombre_in_sup3,
          cargo: item.nombre_cargo3,
          aprobado: item.aprob_inm_sup3
        },
        sup4: {
          nombre: item.nombre_in_sup4,
          cargo: item.nombre_cargo4,
          aprobado: item.aprob_inm_sup4
        }
      };
    };
    
    const deleteItem = (item) => {
      id_boleta.value = item.id_boleta;
      dialogDelete.value = true;
    };
    
    const deleteItemConfirm = async () => {
      try {
        await axios.post("/EliminarBoleta", {
          id_boleta: id_boleta.value
        });
        await initialize();
        snackbarBoletaEliminado.value = true;
      } catch (error) {
        console.error("Error al eliminar boleta:", error);
      } finally {
        dialogDelete.value = false;
      }
    };
    
    const save = async () => {
      try {
        editedItem.value.id_usu = store.state.user.id;
        await axios.post("/AdicionarBoletaParticular", editedItem.value);
        
        await initialize();
        snackbarBoletaGenerado.value = true;
      } catch (error) {
        console.error("Error al guardar boleta:", error);
      }
    };
    
    const handleSearch = () => {
      initialize();
      snackbarBusquedaRealizada.value = true;
    };
    
    // Inicialización
    onMounted(() => {
      initialize();
    });
    
    return {
      // Estado
      fechaInicio,
      fechaFinal,
      dialog,
      dialogDelete,
      dialogEstado,
      snackbarBoletaGenerado,
      snackbarBoletaEliminado,
      snackbarBusquedaRealizada,
      misBoletas,
      authorizations,
      editedItem,
      headers,
      breadcrumbItems,
      total,
      saldo,
      excedido,
      
      // Métodos
      initialize,
      estadoItem,
      deleteItem,
      deleteItemConfirm,
      save,
      handleSearch
    };
  }
};
</script>

<style scoped>
.container {
  padding: 0px 12px 0px 12px;
}
</style>