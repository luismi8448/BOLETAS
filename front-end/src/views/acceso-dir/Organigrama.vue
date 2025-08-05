<template>
  <v-container fluid class="pa-0">
    <!-- Navegación mejorada -->
    <v-breadcrumbs :items="breadcrumbs" class="px-0">
      <template v-slot:divider>
        <v-icon>mdi-chevron-right</v-icon>
      </template>
    </v-breadcrumbs>

    <!-- Contenido principal -->
    <v-card class="mt-4" elevation="1">
      <v-card-title class="d-flex align-center">
        <v-icon large left color="warning">mdi-cog-outline</v-icon>
        <span>ORGANIGRAMA DEL PERSONAL ACTIVO</span>
        <v-chip small color="warning" class="ml-2">EN CONSTRUCCIÓN</v-chip>
      </v-card-title>
      
      <v-card-text>
        <div class="organigrama-container">
          <GChart
            type="OrgChart"
            :data="chartData"
            :settings="chartSettings"
            :events="chartEvents"
            class="organigrama-chart"
          />
        </div>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { GChart } from "vue-google-charts";

export default {
  name: 'OrganigramaView',
  components: {
    GChart
  },
  data() {
    return {
      breadcrumbs: [
        {
          text: 'Principal',
          disabled: false,
          href: '/Intranet',
        },
        {
          text: 'Organigrama',
          disabled: true,
        }
      ],
      chartSettings: {
        packages: ['orgchart'],
        callback: this.drawChart
      },
      chartEvents: {
        ready: this.onChartReady,
        error: this.onChartError
      },
      chartData: null,
      isLoading: true
    };
  },
  methods: {
    drawChart() {
      this.chartData = new google.visualization.DataTable();
      this.chartData.addColumn("string", "Nombre");
      this.chartData.addColumn("string", "Superior");
      this.chartData.addColumn("string", "ToolTip");

      // Datos del organigrama
      this.chartData.addRows(this.getOrganigramaData());

      this.isLoading = false;
    },
    
    getOrganigramaData() {
      return [
        [
          {
            v: "director_ejecutivo",
            f: '<div class="orgchart-node orgchart-director">Cnl. DESP. Juan Roman Peña Rojas<div class="orgchart-title">DIRECTOR EJECUTIVO</div></div>'
          },
          "",
          "Director Ejecutivo de COVIPOL"
        ],
        [
          {
            v: "asesoria_juridica",
            f: '<div class="orgchart-node orgchart-department">Lic. Ibon Ticona Marin<div class="orgchart-title">DEPTO. DE ASESORÍA JURÍDICA</div></div>'
          },
          "director_ejecutivo",
          "Departamento de Asesoría Jurídica"
        ],
        [
          {
            v: "asistente_legal",
            f: '<div class="orgchart-node orgchart-position">Lic. Coral Hortencia Guzman Vergara<div class="orgchart-title">Asistente Legal 2</div></div>'
          },
          "asesoria_juridica",
          "Asistente Legal"
        ],
        [
          {
            v: "admin_financiero",
            f: '<div class="orgchart-node orgchart-department">Lic. Carlos Alberto Rodriguez Ichazu<div class="orgchart-title">DEPTO. ADMINISTRATIVO FINANCIERO</div></div>'
          },
          "director_ejecutivo",
          "Departamento Administrativo Financiero"
        ],
        [
          {
            v: "tecnico",
            f: '<div class="orgchart-node orgchart-department">Arq. Rodriguez Limachi Jhonny<div class="orgchart-title">DEPTO. TÉCNICO</div></div>'
          },
          "director_ejecutivo",
          "Departamento Técnico"
        ],
        [
          {
            v: "social",
            f: '<div class="orgchart-node orgchart-department">Lic. Carmen Rosa Santa Cruz Arandia<div class="orgchart-title">DEPTO. SOCIAL</div></div>'
          },
          "director_ejecutivo",
          "Departamento Social"
        ],
        [
          {
            v: "auditoria",
            f: '<div class="orgchart-node orgchart-department">Lic. Felix Armando Cuevas Montecinos<div class="orgchart-title">UNIDAD DE AUDITORÍA INTERNA</div></div>'
          },
          "director_ejecutivo",
          "Unidad de Auditoría Interna"
        ]
      ];
    },

    onChartReady(chart, google) {
      const options = {
        allowHtml: true,
        size: 'large',
        nodeClass: 'orgchart-node',
        selectedNodeClass: 'orgchart-node-selected',
        allowCollapse: true
      };
      chart.draw(this.chartData, options);
    },

    onChartError(error) {
      console.error("Error al cargar el organigrama:", error);
      this.isLoading = false;
    }
  }
};
</script>

<style scoped>
.organigrama-container {
  width: 100%;
  min-height: 600px;
  position: relative;
  overflow: auto;
}

.organigrama-chart {
  width: 100%;
  height: 100%;
}

.v-card-title {
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}
</style>

<style>
/* Estilos globales para el organigrama */
.orgchart-node {
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 8px;
  text-align: center;
  font-family: Arial, sans-serif;
}

.orgchart-director {
  background-color: #1976D2;
  color: white;
  border: 2px solid #0D47A1;
}

.orgchart-department {
  background-color: #FFC107;
  color: #212121;
  border: 2px solid #FFA000;
}

.orgchart-position {
  background-color: #E0E0E0;
  color: #212121;
  border: 2px solid #BDBDBD;
}

.orgchart-title {
  font-weight: bold;
  margin-top: 4px;
  font-size: 0.9em;
}

.orgchart-node-selected {
  box-shadow: 0 0 10px #2196F3;
}

.google-visualization-orgchart-table {
  margin: 0 auto;
}

.google-visualization-orgchart-node {
  cursor: pointer;
  transition: all 0.3s ease;
}

.google-visualization-orgchart-node:hover {
  transform: scale(1.05);
}
</style>