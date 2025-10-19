// Docker Interactive Demos
let lifecycleState = {
    currentStage: 0,
    stages: [
        { name: 'Image', status: 'Blueprint stored', color: '#3498db' },
        { name: 'Create', status: 'Container created', color: '#9b59b6' },
        { name: 'Running', status: 'Container running', color: '#2ecc71' },
        { name: 'Stopped', status: 'Container stopped', color: '#f39c12' },
        { name: 'Removed', status: 'Container removed', color: '#e74c3c' }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    visualizeArchitecture();
    resetLifecycle();
});

// ============================================================================
// Docker Architecture Visualization
// ============================================================================

function visualizeArchitecture() {
    const architecture = [
        { layer: 'Application', size: 20, color: '#3498db', description: 'Your ML model + API code' },
        { layer: 'Dependencies', size: 60, color: '#9b59b6', description: 'Libraries (PyTorch, FastAPI, etc.)' },
        { layer: 'Runtime', size: 80, color: '#2ecc71', description: 'Python interpreter' },
        { layer: 'Base OS', size: 100, color: '#e74c3c', description: 'Ubuntu/Debian slim' }
    ];

    const trace = {
        x: architecture.map(a => a.layer),
        y: architecture.map(a => a.size),
        type: 'bar',
        marker: {
            color: architecture.map(a => a.color)
        },
        text: architecture.map(a => `${a.size} MB`),
        textposition: 'auto',
        hovertext: architecture.map(a => a.description),
        hoverinfo: 'text+y'
    };

    const layout = {
        title: {
            text: 'Docker Image Layers (Bottom to Top)',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Layer',
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Cumulative Size (MB)',
            gridcolor: '#ecf0f1'
        },
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('docker-visualization', [trace], layout, {responsive: true});
}

function visualizeLayers() {
    const layers = [
        { name: 'Base Image', instruction: 'FROM python:3.9-slim', size: 50, cached: true },
        { name: 'Dependencies', instruction: 'RUN pip install -r requirements.txt', size: 30, cached: true },
        { name: 'Code', instruction: 'COPY . /app', size: 5, cached: false },
        { name: 'Config', instruction: 'CMD ["python", "app.py"]', size: 0.1, cached: false }
    ];

    const trace = {
        labels: layers.map(l => l.name),
        values: layers.map(l => l.size),
        type: 'pie',
        marker: {
            colors: layers.map(l => l.cached ? '#2ecc71' : '#f39c12')
        },
        text: layers.map(l => l.instruction),
        textposition: 'inside',
        hoverinfo: 'label+value+text'
    };

    const layout = {
        title: {
            text: 'Docker Image Layer Breakdown',
            font: { size: 18, color: '#2c3e50' }
        },
        plot_bgcolor: '#fafafa',
        height: 500,
        annotations: [{
            text: 'Green = Cached<br>Orange = Rebuilt',
            showarrow: false,
            x: 0.5,
            y: -0.1,
            xref: 'paper',
            yref: 'paper',
            font: { size: 12, color: '#7f8c8d' }
        }]
    };

    Plotly.newPlot('docker-visualization', [trace], layout, {responsive: true});
}

// ============================================================================
// Container Lifecycle
// ============================================================================

function resetLifecycle() {
    lifecycleState.currentStage = 0;
    updateLifecycleDisplay();
}

function stepLifecycle() {
    if (lifecycleState.currentStage < lifecycleState.stages.length - 1) {
        lifecycleState.currentStage++;
    } else {
        lifecycleState.currentStage = 0; // Loop back
    }
    updateLifecycleDisplay();
}

function updateLifecycleDisplay() {
    const stages = lifecycleState.stages;
    const current = lifecycleState.currentStage;

    // Update stats
    document.getElementById('stat-stage').textContent = stages[current].name;
    document.getElementById('stat-status').textContent = stages[current].status;

    // Create flow visualization
    const trace = {
        x: stages.map((_, i) => i),
        y: stages.map(() => 1),
        mode: 'markers+text',
        type: 'scatter',
        text: stages.map(s => s.name),
        textposition: 'top center',
        marker: {
            size: stages.map((_, i) => i === current ? 50 : 30),
            color: stages.map((s, i) => i === current ? s.color : '#95a5a6'),
            line: {
                color: stages.map((_, i) => i === current ? '#2c3e50' : '#ecf0f1'),
                width: stages.map((_, i) => i === current ? 3 : 1)
            }
        },
        hovertext: stages.map(s => s.status),
        hoverinfo: 'text'
    };

    // Add arrows between stages
    const shapes = [];
    for (let i = 0; i < stages.length - 1; i++) {
        shapes.push({
            type: 'line',
            x0: i,
            y0: 1,
            x1: i + 1,
            y1: 1,
            line: {
                color: i < current ? stages[i].color : '#bdc3c7',
                width: 3
            }
        });

        // Add arrow head
        shapes.push({
            type: 'path',
            path: `M ${i + 0.9},0.95 L ${i + 1},1 L ${i + 0.9},1.05 Z`,
            line: {
                color: i < current ? stages[i].color : '#bdc3c7'
            },
            fillcolor: i < current ? stages[i].color : '#bdc3c7'
        });
    }

    const layout = {
        title: {
            text: `Container Lifecycle: ${stages[current].name}`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            visible: false,
            range: [-0.5, stages.length - 0.5]
        },
        yaxis: {
            visible: false,
            range: [0.5, 1.5]
        },
        shapes: shapes,
        plot_bgcolor: '#fafafa',
        height: 300,
        showlegend: false
    };

    Plotly.newPlot('lifecycle-plot', [trace], layout, {responsive: true});
}
