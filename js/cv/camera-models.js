// Camera Models & Projection Visualization

let cameraParams = {
    fx: 500,
    fy: 500,
    cx: 320,
    cy: 240,
    z: 5.0,
    rotation: 0
};

// 3D cube points for visualization
const cubePoints = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],  // back face
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]       // front face
];

// Project 3D point to 2D using camera parameters
function projectPoint(x, y, z) {
    // Apply rotation (around Y-axis)
    const theta = cameraParams.rotation * Math.PI / 180;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const xRot = cosT * x + sinT * z;
    const zRot = -sinT * x + cosT * z;

    // Translate (move camera back by z distance)
    const zCam = zRot + cameraParams.z;

    // Perspective projection
    if (zCam <= 0) return null; // Behind camera

    const u = cameraParams.fx * (xRot / zCam) + cameraParams.cx;
    const v = cameraParams.fy * (y / zCam) + cameraParams.cy;

    return { u, v, depth: zCam };
}

// Update projection visualization
function updateProjection() {
    // Update parameters from sliders
    cameraParams.fx = parseInt(document.getElementById('fx-slider').value);
    cameraParams.fy = cameraParams.fx; // Assume square pixels
    cameraParams.cx = parseInt(document.getElementById('cx-slider').value);
    cameraParams.cy = 240; // Fixed for now
    cameraParams.z = parseFloat(document.getElementById('z-slider').value);
    cameraParams.rotation = parseInt(document.getElementById('rot-slider').value);

    // Update labels
    document.getElementById('fx-label').textContent = cameraParams.fx;
    document.getElementById('cx-label').textContent = cameraParams.cx;
    document.getElementById('z-label').textContent = cameraParams.z.toFixed(1);
    document.getElementById('rot-label').textContent = cameraParams.rotation;

    // Update stats
    updateStats();

    // Update visualization
    createVisualization();
}

// Update statistics
function updateStats() {
    // Focal length
    document.getElementById('stat-fx').textContent = cameraParams.fx;

    // Field of view (horizontal)
    const fov = 2 * Math.atan(320 / cameraParams.fx) * 180 / Math.PI;
    document.getElementById('stat-fov').textContent = fov.toFixed(1) + '°';

    // Principal point
    document.getElementById('stat-pp').textContent =
        `(${cameraParams.cx}, ${cameraParams.cy})`;

    // Camera position
    document.getElementById('stat-pos').textContent =
        `(0, 0, ${cameraParams.z.toFixed(1)})`;
}

// Create visualization
function createVisualization() {
    const traces = [];

    // Project cube points
    const projectedPoints = cubePoints.map(p => projectPoint(p[0], p[1], p[2]));
    const validPoints = projectedPoints.filter(p => p !== null);

    if (validPoints.length > 0) {
        // Draw projected cube edges
        const edges = [
            [0, 1], [1, 2], [2, 3], [3, 0],  // back face
            [4, 5], [5, 6], [6, 7], [7, 4],  // front face
            [0, 4], [1, 5], [2, 6], [3, 7]   // connecting edges
        ];

        for (const edge of edges) {
            const p1 = projectedPoints[edge[0]];
            const p2 = projectedPoints[edge[1]];

            if (p1 && p2) {
                traces.push({
                    x: [p1.u, p2.u],
                    y: [p1.v, p2.v],
                    mode: 'lines',
                    type: 'scatter',
                    line: {
                        color: '#4a90e2',
                        width: 2
                    },
                    showlegend: false,
                    hoverinfo: 'skip'
                });
            }
        }

        // Draw projected points
        traces.push({
            x: validPoints.map(p => p.u),
            y: validPoints.map(p => p.v),
            mode: 'markers',
            type: 'scatter',
            name: '3D Cube Projected',
            marker: {
                size: 8,
                color: '#e74c3c',
                line: { width: 1, color: '#fff' }
            }
        });
    }

    // Draw principal point
    traces.push({
        x: [cameraParams.cx],
        y: [cameraParams.cy],
        mode: 'markers',
        type: 'scatter',
        name: 'Principal Point',
        marker: {
            size: 12,
            color: '#f39c12',
            symbol: 'cross',
            line: { width: 2 }
        }
    });

    // Draw image boundary
    traces.push({
        x: [0, 640, 640, 0, 0],
        y: [0, 0, 480, 480, 0],
        mode: 'lines',
        type: 'scatter',
        name: 'Image Boundary',
        line: {
            color: '#999',
            width: 2,
            dash: 'dash'
        }
    });

    const layout = {
        title: 'Camera Projection: 3D Cube → 2D Image',
        xaxis: {
            title: 'u (pixels)',
            range: [-50, 690],
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        yaxis: {
            title: 'v (pixels)',
            range: [-50, 530],
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0',
            scaleanchor: 'x',
            scaleratio: 1
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 1,
            xanchor: 'right',
            y: 1
        },
        hovermode: 'closest',
        margin: { l: 60, r: 40, t: 60, b: 60 },
        height: 600
    };

    const config = {
        displayModeBar: true,
        displaylogo: false
    };

    Plotly.newPlot('plot-projection', traces, layout, config);
}

// Reset camera to defaults
function resetCamera() {
    document.getElementById('fx-slider').value = 500;
    document.getElementById('cx-slider').value = 320;
    document.getElementById('z-slider').value = 5;
    document.getElementById('rot-slider').value = 0;
    updateProjection();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateProjection();
});
