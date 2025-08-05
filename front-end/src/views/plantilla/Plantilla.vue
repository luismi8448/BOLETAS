<template>
  <v-container fluid>
    <!-- Título de la página -->
    <v-row class="mb-4">
      <v-col cols="12">
        <h1 class="text-h4 font-weight-bold primary--text">
          {{ pageTitle }}
        </h1>
        <v-breadcrumbs :items="breadcrumbs" class="px-0"></v-breadcrumbs>
      </v-col>
    </v-row>

    <!-- Contenido principal -->
    <v-card>
      <v-card-title>
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          label="Buscar"
          single-line
          hide-details
          outlined
          dense
          clearable
        ></v-text-field>
        <v-spacer></v-spacer>
        <v-btn 
          color="primary" 
          @click="openCreateDialog"
          depressed
        >
          <v-icon left>mdi-plus</v-icon>
          Nuevo
        </v-btn>
      </v-card-title>

      <v-data-table
        :headers="headers"
        :items="items"
        :search="search"
        :loading="loading"
        :items-per-page="10"
        class="elevation-1"
      >
        <template v-slot:item.actions="{ item }">
          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                small
                class="mr-2"
                @click="editItem(item)"
                v-bind="attrs"
                v-on="on"
              >
                mdi-pencil
              </v-icon>
            </template>
            <span>Editar</span>
          </v-tooltip>

          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                small
                @click="deleteItem(item)"
                v-bind="attrs"
                v-on="on"
              >
                mdi-delete
              </v-icon>
            </template>
            <span>Eliminar</span>
          </v-tooltip>
        </template>
      </v-data-table>
    </v-card>

    <!-- Diálogo de creación/edición -->
    <v-dialog v-model="dialog" max-width="600px" persistent>
      <v-card>
        <v-card-title>
          <span class="text-h5">{{ formTitle }}</span>
        </v-card-title>

        <v-card-text>
          <v-container>
            <v-row>
              <!-- Campos del formulario -->
              <v-col cols="12">
                <v-text-field
                  v-model="editedItem.name"
                  label="Nombre"
                  outlined
                  dense
                  :rules="[requiredRule]"
                ></v-text-field>
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="error" text @click="closeDialog">
            Cancelar
          </v-btn>
          <v-btn color="primary" text @click="save" :loading="saving">
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Diálogo de confirmación -->
    <v-dialog v-model="dialogDelete" max-width="400px">
      <v-card>
        <v-card-title class="text-h5"
          >¿Está seguro de eliminar este registro?</v-card-title
        >
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" text @click="closeDelete">Cancelar</v-btn>
          <v-btn color="error" text @click="confirmDelete">Eliminar</v-btn>
          <v-spacer></v-spacer>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';

export default {
  name: 'BaseTemplate',
  setup() {
    const store = useStore();
    
    // Estado
    const search = ref('');
    const loading = ref(false);
    const dialog = ref(false);
    const dialogDelete = ref(false);
    const saving = ref(false);
    const editedIndex = ref(-1);
    const editedItem = ref({
      id: null,
      name: '',
    });
    const defaultItem = ref({
      id: null,
      name: '',
    });

    // Datos de ejemplo
    const items = ref([
      { id: 1, name: 'Ejemplo 1' },
      { id: 2, name: 'Ejemplo 2' },
    ]);

    // Configuración de la tabla
    const headers = ref([
      { text: 'ID', value: 'id' },
      { text: 'Nombre', value: 'name' },
      { text: 'Acciones', value: 'actions', sortable: false, align: 'center' },
    ]);

    // Configuración de la página
    const pageTitle = ref('Plantilla Base');
    const breadcrumbs = ref([
      { text: 'Inicio', disabled: false, to: '/' },
      { text: 'Módulo', disabled: true },
    ]);

    // Reglas de validación
    const requiredRule = value => !!value || 'Campo requerido';

    // Computed
    const formTitle = computed(() => {
      return editedIndex.value === -1 ? 'Nuevo Registro' : 'Editar Registro';
    });

    // Métodos
    const initialize = async () => {
      loading.value = true;
      try {
        // Aquí iría la llamada a la API
        // items.value = await fetchData();
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        loading.value = false;
      }
    };

    const openCreateDialog = () => {
      editedItem.value = Object.assign({}, defaultItem.value);
      editedIndex.value = -1;
      dialog.value = true;
    };

    const editItem = item => {
      editedIndex.value = items.value.indexOf(item);
      editedItem.value = Object.assign({}, item);
      dialog.value = true;
    };

    const deleteItem = item => {
      editedIndex.value = items.value.indexOf(item);
      editedItem.value = Object.assign({}, item);
      dialogDelete.value = true;
    };

    const confirmDelete = async () => {
      try {
        // Aquí iría la llamada a la API para eliminar
        items.value.splice(editedIndex.value, 1);
        closeDelete();
      } catch (error) {
        console.error('Error al eliminar:', error);
      }
    };

    const save = async () => {
      saving.value = true;
      try {
        if (editedIndex.value > -1) {
          // Editar
          Object.assign(items.value[editedIndex.value], editedItem.value);
        } else {
          // Crear
          editedItem.value.id = Math.max(...items.value.map(i => i.id), 0) + 1;
          items.value.push(editedItem.value);
        }
        closeDialog();
      } catch (error) {
        console.error('Error al guardar:', error);
      } finally {
        saving.value = false;
      }
    };

    const closeDialog = () => {
      dialog.value = false;
      editedItem.value = Object.assign({}, defaultItem.value);
      editedIndex.value = -1;
    };

    const closeDelete = () => {
      dialogDelete.value = false;
      editedItem.value = Object.assign({}, defaultItem.value);
      editedIndex.value = -1;
    };

    // Ciclo de vida
    onMounted(() => {
      initialize();
    });

    return {
      // Estado
      search,
      loading,
      dialog,
      dialogDelete,
      saving,
      editedItem,
      items,
      headers,
      pageTitle,
      breadcrumbs,
      
      // Computed
      formTitle,
      
      // Reglas
      requiredRule,
      
      // Métodos
      openCreateDialog,
      editItem,
      deleteItem,
      confirmDelete,
      save,
      closeDialog,
      closeDelete
    };
  }
};
</script>

<style lang="scss" scoped>
// Estilos específicos del componente
.v-data-table {
  .v-icon {
    cursor: pointer;
    transition: color 0.2s ease;
    
    &:hover {
      color: var(--v-primary-base);
    }
    
    &.error--text:hover {
      color: var(--v-error-base);
    }
  }
}
</style>