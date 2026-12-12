
// Dimensions
var width1 = 750;
var height1 = 500;

var width2 = 400;
var height2 = 440;

// Chart 1 changes
var category = "All";
var horAxis = "Protein";
var chartType = "Bee Swarm Plot"

var svg = d3.select('svg');

var data = [];
var selected = [{},{}];
var lastSelected = 1;

var label = "Food";

// Nutrient DVs
const METRICS = [
  { key: "Calories",      label: "Calories",      dv: 2000  },
  { key: "Total_Fat",     label: "Fat",           dv: 78    },
  { key: "Saturated_Fat", label: "Saturated fat", dv: 20    },
  { key: "Cholesterol",   label: "Cholesterol",   dv: 300   },
  { key: "Sodium",        label: "Sodium",        dv: 2300  },
  { key: "Protein",       label: "Protein",       dv: 100,  },
  { key: "Total_Carbs",   label: "Carbs",         dv: 275   },
  { key: "Fiber",         label: "Fiber",         dv: 28    },
  { key: "Sugars",        label: "Sugars",        dv: 50    }
];

const swarmChart = new d3plus.Plot().select("#chart1");
const radarChart = new d3plus.Radar().select("#chart2");

// Chart Configs
var swarmConfig = {
    data: data,
    groupBy: "Item",
    color: "TopLabel",
    x: "Calories",
    y: "Calories",
    swarm: true,
    duration: 0,
    shapeConfig: {
    Circle: {
        trail: false,
        stroke: d => isSelected(d) ? "#101418" : "none",                // dark outline on selected dots
        strokeWidth: d => isSelected(d) ? 2.5 : 0
    }
},
    tooltipConfig: {
        title: d => d.Item,
        tbody: [
            ["Label", d => d.TopLabel],
            ["Calories", d => d.Calories],
            ["Protein", d => d.Protein],
            ["Fat", d => d.Total_Fat],
            ["Carbs", d => d.Total_Carbs],            
        ]
    },
    on: {"click.shape": function(d){ // Add clicked shape to selected if it is not already
            if (selected[lastSelected].Item != d.Item) {
                lastSelected = Math.abs(lastSelected - 1);
                selected[lastSelected] = d;   
            }
            // console.log(selected[0].Item, " | ", selected[1].Item);
            update();
        },
        "click.legend": () => {},
        "mousemove.legend": () => {},
    },
    zoomDoubleClick: false,
    zoomScroll: false

};

var radarConfig = {
    data: [],
    groupBy: "id",
    metric: "axis",
    value: "pct",
    duration: 0,
    levelFormat: d => `${Math.floor(Math.pow(d, 2) * 100)}%`,
    tooltipConfig: {
        title: d => d.id,
        tbody: [
            ["Nutrient", d => d.axis],
            ["Amount", d => d.value],
            ["% Daily value", d => `${Math.floor(Math.pow(d.pct, 2) * 100)}%`]
        ]
    },
    axisConfig: {
        gridConfig: { // Make plot grid and show 100% DV line
            stroke: ring => isDV(ring) ? "#101418" : "#d0d0d0",
            strokeWidth: ring => isDV(ring) ? 2.5 : 1,
            strokeDasharray: ring => isDV(ring) ? "6 4" : "0"
        },
        barConfig: {
            stroke: "#d0d0d0",
            strokeWidth: 1
        }
    },
    on: { 
            "click.legend": () => {},
            "mousemove.legend": () => {}, 
        },
    zoomScroll: false
};

// Helper Functions
const isDV = ring => Math.abs(ring.value - 1) < 1e-9;

const isSelected = d => selected.some(s => s.Item === d.Item);

function renderSwarm() { // Render chart 1
    if (!data.length) return;
    swarmChart
        .config(swarmConfig)
        .render();
}

function renderCompare() { // Render chart 2
    const rows = [];
    selected.forEach(d => METRICS.forEach(m => rows.push({
        id: d.Item, axis: m.label,
        pct: Math.sqrt(d[m.key] / m.dv),
        value: d[m.key]
    })));
    if (rows[0].id == undefined ) {
        METRICS.forEach(m => rows[0] = { id: "Click a Point to see Data", axis: m.label, value: 1 });
    }
    radarConfig.data = rows;
    radarChart.config(radarConfig).render();
}

function update() { // Re-render both charts
    renderSwarm(); 
    renderCompare(); 
}

// Chart 1 Dropdown Functions
function onCategoryChanged() {
    var select = d3.select('#categorySelect').node();
    category = select.options[select.selectedIndex].value;
    console.log(category)

    if (category == "All") {
        swarmConfig.data = data;
    } else {
        swarmConfig.data = data.filter((d) => d.TopLabel == category);
    }

    update();
}

function onAxisChanged() {
    var select = d3.select('#axisSelect').node();
    horAxis = select.options[select.selectedIndex].value;

    swarmConfig.x = horAxis;

    update();
}

function onChartChanged() {
    var select = d3.select('#chartSelect').node();
    chartType = select.options[select.selectedIndex].value;

    if (chartType == "Bee Swarm Plot") {
        swarmConfig.y = "Calories";
        swarmConfig.swarm = true;
    } else if (chartType == "Multi Swarm Plot") {
        swarmConfig.y = "TopLabel";
        swarmConfig.swarm = true;
    } else if (chartType == "Scatter Plot") {
        swarmConfig.y = "Calories";
        swarmConfig.swarm = false;
        if (swarmConfig.x == "Calories") {
            swarmConfig.x = "Protein";
            var select = d3.select('#axisSelect').node().selectedIndex = 1;
            console.log(select.selectedIndex)
        }
    }

    update();
}

// Render Page
d3.csv('./MyCheesecakeFactoryData_clean.csv', function (csv) {
    csv.forEach(d => METRICS.forEach(m => { d[m.key] = +d[m.key]; }));  

    data = csv;

    swarmConfig.data = data;

    
    //Create SVGs for charts
    d3.select("#chart1")
        .append("svg:svg")
        .attr("id", "svg1")
        .attr("width", width1)
        .attr("height", height1);

    d3.select("#chart2")
        .append("svg:svg")
        .attr("id", "svg2")
        .attr("width", width2)
        .attr("height", height2);
        
        
    const key = d3.select("#svg2")
        .append("svg")
        .attr("width", 220)
        .attr("height", 20)
        .attr("y", 410)
        .attr("x", 100);

    key.append("line")
        .attr("x1", 0).attr("x2", 28)
        .attr("y1", 10).attr("y2", 10)
        .style("stroke", "#101418")
        .style("stroke-width", "2.5")
        .style("stroke-dasharray", "6 4");

    key.append("text")
        .attr("x", 36).attr("y", 14)
        .style("font-size", "10px")
        .style("fill", "#555c66")
        .text("FDA Daily Recomended Amount");


    renderSwarm();
    renderCompare();

});

