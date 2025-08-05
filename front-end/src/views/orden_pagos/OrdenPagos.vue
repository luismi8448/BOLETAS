<template>
  <v-container fluid>
    <!-- Navegación -->
    <Breadcrumbs :items="breadcrumbItems" />

    <!-- Diálogo de Autorizaciones -->
    <AuthorizationDialog 
      v-model="dialogEstado"
      :authorizations="authorizations"
    />

    <!-- Tabla principal -->
    <v-data-table
      :headers="headers"
      :items="orders"
      class="elevation-1"
      :search="search"
      :loading="loading"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>
            <v-text-field
              v-model="search"
              dense
              prepend-icon="mdi-magnify"
              label="Buscar"
              placeholder="Buscar"
              outlined
              clearable
            ></v-text-field>
          </v-toolbar-title>
          
          <v-divider class="mx-4" inset vertical></v-divider>
          
          <RefreshButton @click="initialize" />
          
          <v-spacer></v-spacer>
          
          <OrderDialog 
            v-model="dialog"
            :item="editedItem"
            :form-title="formTitle"
            @save="save"
            @close="close"
          />
          
          <DeleteDialog 
            v-model="dialogDelete"
            title="¿Está seguro de eliminar esta orden?"
            @confirm="deleteItemConfirm"
            @close="closeDelete"
          />
        </v-toolbar>
      </template>

      <!-- Slots personalizados para las celdas -->
      <template v-slot:item.autorizacion="{ item }">
        <AuthorizationStatus 
          :authorized="item.autorizacion"
          @click="showAuthorizations(item)"
        />
      </template>
      
      <template v-slot:item.actions="{ item }">
        <OrderActions 
          :item="item"
          @print="printOrder"
        />
      </template>
      
      <template v-slot:item.monto="{ item }">
        {{ formatCurrency(item.monto) }}
      </template>
    </v-data-table>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import axios from 'axios';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { download } from '@/utils/fileDownload';

// Componentes
import Breadcrumbs from '@/components/common/Breadcrumbs.vue';
import AuthorizationDialog from '@/components/common/AuthorizationDialog.vue';
import RefreshButton from '@/components/common/RefreshButton.vue';
import OrderDialog from '@/components/orders/OrderDialog.vue';
import DeleteDialog from '@/components/common/DeleteDialog.vue';
import AuthorizationStatus from '@/components/common/AuthorizationStatus.vue';
import OrderActions from '@/components/orders/OrderActions.vue';

export default {
  components: {
    Breadcrumbs,
    AuthorizationDialog,
    RefreshButton,
    OrderDialog,
    DeleteDialog,
    AuthorizationStatus,
    OrderActions
  },
  
  setup() {
    const store = useStore();
    
    // Estado reactivo
    const search = ref('');
    const loading = ref(false);
    const dialog = ref(false);
    const dialogDelete = ref(false);
    const dialogEstado = ref(false);
    const orders = ref([]);
    const editedIndex = ref(-1);
    
    // Datos de autorización
    const authorizations = ref([
      {
        nombre: "CARLOS ALBERTO RODRIGUEZ ICHAZU",
        cargo: "JEFE DEPARTAMENTO ADMINISTRATIVO FINANCIERO",
        aprobado: false
      },
      {
        nombre: "CNL. DESP. JUAN ROMAN PEÑA ROJAS",
        cargo: "DIRECTOR EJECUTIVO",
        aprobado: false
      }
    ]);
    
    // Item editado
    const editedItem = ref({
      nro: null,
      clase_gasto: "",
      beneficiario: "",
      ci_nit: "",
      concepto: "",
      monto: 0,
    });
    
    // Default item
    const defaultItem = ref({
      nro: null,
      clase_gasto: "",
      beneficiario: "",
      ci_nit: "",
      concepto: "",
      monto: 0,
    });
    
    // Headers de la tabla
    const headers = ref([
      { text: "NRO", align: "start", sortable: false, value: "nro", class: "primary--text" },
      { text: "CLASE DE GASTO", value: "clase_gasto", class: "primary--text" },
      { text: "BENEFICIARIO", value: "beneficiario", class: "primary--text" },
      { text: "CI/NIT", value: "ci_nit", class: "primary--text" },
      { text: "CONCEPTO", value: "concepto", class: "primary--text" },
      { text: "MONTO Bs", value: "monto", class: "primary--text" },
      { text: "AUTORIZACION", value: "autorizacion", class: "primary--text", align: "center" },
      { text: "ACCIONES", value: "actions", sortable: false, align: "center", class: "primary--text" },
    ]);
    
    // Breadcrumbs
    const breadcrumbItems = ref([
      { text: 'PRINCIPAL', to: '/Intranet', icon: 'mdi-home' },
      { text: 'ORDEN DE PAGO', disabled: true }
    ]);
    
    // Computed
    const formTitle = computed(() => {
      return editedIndex.value === -1 ? "Nueva Orden" : "Editar Orden";
    });
    
    // Métodos
    const initialize = async () => {
      try {
        loading.value = true;
        // Aquí iría la llamada a la API real
        // const response = await axios.get('/api/orders');
        // orders.value = response.data;
        
        // Datos de ejemplo
        orders.value = [
          {
            nro: 1,
            clase_gasto: "SERVICIO BASICO",
            beneficiario: "AXS-BOLIVIA",
            ci_nit: "1020389023",
            concepto: "PAGO DE SERVICIO DE INTERNET CORRESPONDIENTE AL MES DE ABRIL 2023 - AXS BOLIVIA FACTURA N° 424283",
            monto: 300,
            autorizacion: false
          }
        ];
      } catch (error) {
        console.error("Error al cargar órdenes:", error);
      } finally {
        loading.value = false;
      }
    };
    
    const showAuthorizations = (item) => {
      dialogEstado.value = true;
    };
    
    const editItem = (item) => {
      editedIndex.value = orders.value.indexOf(item);
      editedItem.value = Object.assign({}, item);
      dialog.value = true;
    };
    
    const deleteItem = (item) => {
      editedIndex.value = orders.value.indexOf(item);
      editedItem.value = Object.assign({}, item);
      dialogDelete.value = true;
    };
    
    const deleteItemConfirm = () => {
      orders.value.splice(editedIndex.value, 1);
      closeDelete();
    };
    
    const close = () => {
      dialog.value = false;
      editedItem.value = Object.assign({}, defaultItem.value);
      editedIndex.value = -1;
    };
    
    const closeDelete = () => {
      dialogDelete.value = false;
      editedItem.value = Object.assign({}, defaultItem.value);
      editedIndex.value = -1;
    };
    
    const save = () => {
      if (editedIndex.value > -1) {
        Object.assign(orders.value[editedIndex.value], editedItem.value);
      } else {
        // Generar nuevo número de orden
        const maxNro = Math.max(...orders.value.map(o => o.nro), 0);
        editedItem.value.nro = maxNro + 1;
        orders.value.push(editedItem.value);
      }
      close();
    };
    
    const formatCurrency = (value) => {
      return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency: 'BOB'
      }).format(value);
    };
    
    const printOrder = async (item) => {
      try {
        const url = "intranet/pdf/plantillas/orden-pago/plantilla.pdf";
        const existingPdfBytes = await fetch(url).then(res => res.arrayBuffer());
        const pdfDoc = await PDFDocument.load(existingPdfBytes);
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const [page] = pdfDoc.getPages();
        
        // Datos de la orden
        const orderData = {
          nro: item.nro.toString(),
          year: new Date().getFullYear().toString(),
          beneficiario: item.beneficiario,
          ci_nit: item.ci_nit,
          concepto: item.concepto,
          monto: item.monto.toString(),
          nota1: "Boleta de pago original y fotocopias de los garantes personales en caso de que el crédito no exceda UFV 60.000.",
          nota2: "Adjuntar a la carpeta de créditos las fotocopias validadas con firma del oficial de créditos en constancia de existencia del original."
        };
        
        // Posiciones y estilos para cada campo
        const fields = [
          { text: orderData.nro, x: 358, y: 722, size: 14 },
          { text: orderData.year, x: 390, y: 722, size: 14 },
          { text: orderData.beneficiario, x: 115, y: 649, size: 10 },
          { text: orderData.ci_nit, x: 485, y: 649, size: 10 },
          { text: orderData.concepto, x: 45, y: 585, size: 8 },
          { text: orderData.monto, x: 400, y: 585, size: 12 },
          { text: orderData.nota1, x: 85, y: 477, size: 8 },
          { text: orderData.nota2, x: 85, y: 467, size: 8 }
        ];
        
        // Dibujar todos los campos
        fields.forEach(field => {
          page.drawText(field.text, {
            x: field.x,
            y: field.y,
            size: field.size,
            font: helveticaFont
          });
        });
        
        const pdfBytes = await pdfDoc.save();
        download(pdfBytes, `Orden-de-pago-${item.nro}.pdf`, "application/pdf");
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
      search,
      loading,
      dialog,
      dialogDelete,
      dialogEstado,
      orders,
      authorizations,
      editedItem,
      headers,
      breadcrumbItems,
      
      // Computed
      formTitle,
      
      // Métodos
      initialize,
      showAuthorizations,
      editItem,
      deleteItem,
      deleteItemConfirm,
      close,
      closeDelete,
      save,
      formatCurrency,
      printOrder
    };
  }
};
</script>

<style scoped>
.container {
  padding: 0px 12px 0px 12px;
}
</style>