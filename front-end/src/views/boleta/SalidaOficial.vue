<template>
  <v-container fluid>
    <!-- Notificaciones -->
    <NotificationSnackbar 
      v-model="snackbarBoletaGenerado"
      message="Boleta generado correctamente"
    />
    
    <NotificationSnackbar 
      v-model="snackbarBoletaEliminado"
      message="Boleta eliminado correctamente"
    />
    
    <NotificationSnackbar 
      v-model="snackbarBusquedaRealizada"
      message="Búsqueda realizada correctamente"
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
      :items="boletas"
      class="elevation-1"
      :search="search"
      :items-per-page="15"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <SearchFilters 
            :fechaInicio.sync="fechaInicio"
            :fechaFinal.sync="fechaFinal"
            @search="handleSearch"
          />
          
          <v-spacer></v-spacer>
          
          <BoletaDialog 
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
      
      <template v-slot:item.fecha_sal="{ item }">
        <DateChip :date="item.fecha_sal" icon="mdi-calendar" />
      </template>
      
      <template v-slot:item.hora_salida="{ item }">
        <TimeChip :time="item.hora_salida" />
      </template>
      
      <template v-slot:item.hora_retorno="{ item }">
        <ReturnTime :item="item" />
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
          @print="imprimirBoleta"
          @delete="deleteItem"
        />
      </template>
    </v-data-table>

    <v-alert border="top" colored-border type="info" elevation="2">
      NO OLVIDE DEVOLVER ESTA BOLETA EN RRHH ANTES DE LAS 48 Hs.
    </v-alert>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import axios from 'axios';
import moment from 'moment';
import { useDateUtils } from '@/composables/dateUtils';
import { usePDFGenerator } from '@/composables/pdfGenerator';

// Componentes
import NotificationSnackbar from '@/components/common/NotificationSnackbar.vue';
import AuthorizationDialog from '@/components/boletas/AuthorizationDialog.vue';
import Breadcrumbs from '@/components/common/Breadcrumbs.vue';
import SearchFilters from '@/components/boletas/SearchFilters.vue';
import BoletaDialog from '@/components/boletas/BoletaDialog.vue';
import DeleteDialog from '@/components/common/DeleteDialog.vue';
import BoletaNumber from '@/components/boletas/cells/BoletaNumber.vue';
import DateChip from '@/components/boletas/cells/DateChip.vue';
import TimeChip from '@/components/boletas/cells/TimeChip.vue';
import ReturnTime from '@/components/boletas/cells/ReturnTime.vue';
import DestinationInfo from '@/components/boletas/cells/DestinationInfo.vue';
import AuthorizationStatus from '@/components/boletas/cells/AuthorizationStatus.vue';
import BoletaActions from '@/components/boletas/cells/BoletaActions.vue';

export default {
  components: {
    NotificationSnackbar,
    AuthorizationDialog,
    Breadcrumbs,
    SearchFilters,
    BoletaDialog,
    DeleteDialog,
    BoletaNumber,
    DateChip,
    TimeChip,
    ReturnTime,
    DestinationInfo,
    AuthorizationStatus,
    BoletaActions
  },
  
  setup() {
    const store = useStore();
    const { formatDate, currentMonthStart, currentDate } = useDateUtils();
    const { generateOfficialBoletaPDF } = usePDFGenerator();
    
    // Estado reactivo
    const fechaInicio = ref(currentMonthStart());
    const fechaFinal = ref(currentDate());
    const search = ref('');
    const dialog = ref(false);
    const dialogDelete = ref(false);
    const dialogEstado = ref(false);
    const snackbarBoletaGenerado = ref(false);
    const snackbarBoletaEliminado = ref(false);
    const snackbarBusquedaRealizada = ref(false);
    const id_boleta = ref(null);
    const boletas = ref([]);
    const registrosDP = ref([]);
    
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
      tipo_boleta: "OFICIAL",
      fecha_salida: currentDate(),
      salida: null,
      destino_salida: null,
      justificacion: null,
    });
    
    // Headers de la tabla
    const headers = ref([
      { text: "NRO", value: "nro_boleta", class: "primary--text", sortable: false, align: "center" },
      { text: "FECHA DE SALIDA", value: "fecha_salida", class: "primary--text", sortable: false },
      { text: "HORA DE SALIDA", value: "fecha_hora_salida", class: "primary--text", sortable: false },
      { text: "HORA DE RETORNO", value: "fecha_hora_retorno", class: "primary--text", sortable: false },
      { text: "DESTINO", value: "destino_salida", class: "primary--text", sortable: false },
      { text: "AUTORIZACIÓN", value: "autorizacion_salida", align: "center", class: "primary--text", sortable: false },
      { text: "ACCIONES", value: "actions", class: "red--text", align: "center" },
    ]);
    
    // Breadcrumbs
    const breadcrumbItems = ref([
      { text: 'PRINCIPAL', to: '/Intranet', icon: 'mdi-home' },
      { text: 'SALIDA OFICIAL', disabled: true }
    ]);
    
    // Métodos
    const initialize = async () => {
      try {
        // Datos personales para la boleta
        const resDP = await axios.post("/DatosPerParaBoleta", {
          id_usu: store.state.user.id
        });
        registrosDP.value = resDP.data;
        
        // Listar boletas
        const res = await axios.post("/ListarMisBoletasOficiales", {
          id_usu: store.state.user.id,
          fecha_inicio: fechaInicio.value,
          fecha_final: fechaFinal.value
        });
        boletas.value = res.data;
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
        await axios.post("/AdicionarBoleta", editedItem.value);
        
        // Registrar en bitácora
        await axios.post("/AdicionarBitacora", {
          id_usu: store.state.user.id,
          accion_realizada: "GENERÓ UNA BOLETA DE SALIDA OFICIAL"
        });
        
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
    
    const imprimirBoleta = async (item) => {
      try {
        await generateOfficialBoletaPDF(item, registrosDP.value[0]);
      } catch (error) {
        console.error("Error al generar PDF:", error);
      }
    };
    
    // Inicialización
    onMounted(() => {
      initialize();
    });
    
    return {
      // Estado
      fechaInicio,
      fechaFinal,
      search,
      dialog,
      dialogDelete,
      dialogEstado,
      snackbarBoletaGenerado,
      snackbarBoletaEliminado,
      snackbarBusquedaRealizada,
      boletas,
      authorizations,
      editedItem,
      headers,
      breadcrumbItems,
      
      // Métodos
      initialize,
      estadoItem,
      deleteItem,
      deleteItemConfirm,
      save,
      handleSearch,
      imprimirBoleta
    };
  }
};
</script>

<style scoped>
.container {
  padding: 0px 12px 0px 12px;
}
</style>