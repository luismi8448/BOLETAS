<template>
  <v-card>
    <v-data-table
      :headers="visibleHeaders"
      :items="items"
      :sort-by.sync="sortBy"
      :sort-desc.sync="sortDesc"
      class="elevation-1"
      :loading="loading"
      :search="search"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <!-- Selector de columnas -->
          <ColumnSelector 
            v-model="selectedHeaders"
            :headers="allHeaders"
          />
          
          <v-spacer></v-spacer>
          
          <!-- Búsqueda -->
          <v-text-field
            v-model="search"
            append-icon="mdi-magnify"
            label="Buscar"
            single-line
            hide-details
            outlined
            dense
            clearable
            class="search-field"
          ></v-text-field>
          
          <v-spacer></v-spacer>
          
          <!-- Botón para agregar nuevo ítem -->
          <v-dialog v-model="dialog" max-width="600px">
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                color="primary"
                dark
                v-bind="attrs"
                v-on="on"
                class="ml-2"
              >
                <v-icon left>mdi-plus</v-icon>
                Nuevo ítem
              </v-btn>
            </template>
            
            <ItemFormDialog
              v-model="dialog"
              :item="editedItem"
              :title="formTitle"
              @save="saveItem"
              @close="closeDialog"
            />
          </v-dialog>
        </v-toolbar>
      </template>

      <!-- Acciones para cada fila -->
      <template v-slot:item.actions="{ item }">
        <TableActions
          @edit="editItem(item)"
          @delete="deleteItem(item)"
        />
      </template>

      <!-- Sin datos -->
      <template v-slot:no-data>
        <NoDataMessage @reset="initialize" />
      </template>
    </v-data-table>

    <!-- Diálogo de confirmación para eliminar -->
    <ConfirmationDialog
      v-model="deleteDialog"
      title="¿Confirmar eliminación?"
      message="¿Está seguro que desea eliminar este registro?"
      @confirm="confirmDelete"
      @close="closeDeleteDialog"
    />
  </v-card>
</template>

<script>
import { ref, computed, onMounted } from 'vue';

// Componentes
import ColumnSelector from '@/components/table/ColumnSelector.vue';
import ItemFormDialog from '@/components/table/ItemFormDialog.vue';
import TableActions from '@/components/table/TableActions.vue';
import NoDataMessage from '@/components/table/NoDataMessage.vue';
import ConfirmationDialog from '@/components/common/ConfirmationDialog.vue';

export default {
  name: 'DataTable',
  components: {
    ColumnSelector,
    ItemFormDialog,
    TableActions,
    NoDataMessage,
    ConfirmationDialog
  },
  setup() {
    // Estado
    const loading = ref(false);
    const search = ref('');
    const dialog = ref(false);
    const deleteDialog = ref(false);
    const sortBy = ref('name');
    const sortDesc = ref(false);
    const editedIndex = ref(-1);
    
    // Datos
    const items = ref([]);
    const selectedHeaders = ref([]);
    
    // Item editado
    const editedItem = ref({
      name: '',
      calories: 0,
      fat: 0,
      carbs: 0,
      protein: 0
    });
    
    // Configuración
    const allHeaders = ref([
      { text: "Postre (100g porción)", value: "name", align: "start", sortable: true },
      { text: "Calorías", value: "calories", sortable: true },
      { text: "Grasas (g)", value: "fat", sortable: true },
      { text: "Carbohidratos (g)", value: "carbs", sortable: true },
      { text: "Proteínas (g)", value: "protein", sortable: true },
      { text: "Acciones", value: "actions", sortable: false }
    ]);

    // Computed
    const visibleHeaders = computed(() => {
      return allHeaders.value.filter(header => 
        selectedHeaders.value.includes(header) || 
        header.value === 'actions'
      );
    });

    const formTitle = computed(() => {
      return editedIndex.value === -1 ? "Nuevo Ítem" : "Editar Ítem";
    });

    // Métodos
    const initialize = () => {
      loading.value = true;
      // Simular carga de datos
      setTimeout(() => {
        items.value = [
          {
            name: "Yogur Helado",
            calories: 159,
            fat: 6.0,
            carbs: 24,
            protein: 4.0
          },
          {
            name: "Sandwich de Helado",
            calories: 237,
            fat: 9.0,
            carbs: 37,
            protein: 4.3
          },
          // ... más items
        ];
        loading.value = false;
      }, 500);
    };

    const editItem = (item) => {
      editedIndex.value = items.value.indexOf(item);
      editedItem.value = Object.assign({}, item);
      dialog.value = true;
    };

    const deleteItem = (item) => {
      editedIndex.value = items.value.indexOf(item);
      editedItem.value = Object.assign({}, item);
      deleteDialog.value = true;
    };

    const confirmDelete = () => {
      items.value.splice(editedIndex.value, 1);
      closeDeleteDialog();
    };

    const saveItem = () => {
      if (editedIndex.value > -1) {
        Object.assign(items.value[editedIndex.value], editedItem.value);
      } else {
        items.value.push(editedItem.value);
      }
      closeDialog();
    };

    const closeDialog = () => {
      dialog.value = false;
      editedItem.value = {
        name: '',
        calories: 0,
        fat: 0,
        carbs: 0,
        protein: 0
      };
      editedIndex.value = -1;
    };

    const closeDeleteDialog = () => {
      deleteDialog.value = false;
      editedItem.value = {
        name: '',
        calories: 0,
        fat: 0,
        carbs: 0,
        protein: 0
      };
      editedIndex.value = -1;
    };

    // Inicialización
    onMounted(() => {
      initialize();
      selectedHeaders.value = [...allHeaders.value];
    });

    return {
      // Estado
      loading,
      search,
      dialog,
      deleteDialog,
      sortBy,
      sortDesc,
      items,
      selectedHeaders,
      editedItem,
      allHeaders,
      
      // Computed
      visibleHeaders,
      formTitle,
      
      // Métodos
      initialize,
      editItem,
      deleteItem,
      confirmDelete,
      saveItem,
      closeDialog,
      closeDeleteDialog
    };
  }
};
</script>

<style scoped>
.search-field {
  max-width: 300px;
}

.v-data-table {
  margin-top: 20px;
}
</style>