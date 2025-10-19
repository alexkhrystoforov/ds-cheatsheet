// Epipolar Geometry Visualization

let epipolarParams = {
    pointX: 0.0,
    pointY: 0.0,
    pointZ: 5.0,
    baseline: 0.5,
    focal: 500
};

// Camera intrinsics (same for both cameras)
const K = {
    fx: 500,
    fy: 500,
    cx: 320,
    cy: 240
};

// Update epipolar geometry visualization
function updateEpipolar() {
    // Get values from sliders
    epipolarParams.pointX = parseFloat(document.getElementById('point-x-slider').value);
    epipolarParams.pointY = parseFloat(document.getElementById('point-y-slider').value);
    epipolarParams.pointZ = parseFloat(document.getElementById('point-z-slider').value);
    epipolarParams.baseline = parseFloat(document.getElementById('baseline-slider').value);

    // Update labels
    document.getElementById('point-x-label').textContent = epipolarParams.pointX.toFixed(1);
    document.getElementById('point-y-label').textContent = epipolarParams.pointY.toFixed(1);
    document.getElementById('point-z-label').textContent = epipolarParams.pointZ.toFixed(1);
    document.getElementById('baseline-label').textContent = epipolarParams.baseline.toFixed(2);

    // Calculate projections and epipolar lines
    const result = computeEpipolarGeometry();

    // Update statistics
    updateStats(result);

    // Create visualization
    createVisualization(result);
}

// Compute epipolar geometry
function computeEpipolarGeometry() {
    const P = {
        x: epipolarParams.pointX,
        y: epipolarParams.pointY,
        z: epipolarParams.pointZ
    };

    // Camera centers (world coordinates)
    const C1 = { x: -epipolarParams.baseline / 2, y: 0, z: 0 };
    const C2 = { x: epipolarParams.baseline / 2, y: 0, z: 0 };

    // Point in camera 1 coordinates
    const P1 = {
        x: P.x - C1.x,
        y: P.y - C1.y,
        z: P.z - C1.z
    };

    // Point in camera 2 coordinates
    const P2 = {
        x: P.x - C2.x,
        y: P.y - C2.y,
        z: P.z - C2.z
    };

    // Project to image planes
    const p1 = projectToImage(P1);
    const p2 = projectToImage(P2);

    // Epipoles (projection of other camera center)
    // C2 in camera 1 coordinates
    const C2_in_C1 = {
        x: C2.x - C1.x,
        y: C2.y - C1.y,
        z: C2.z - C1.z
    };
    const e1 = projectToImage(C2_in_C1);

    // C1 in camera 2 coordinates
    const C1_in_C2 = {
        x: C1.x - C2.x,
        y: C1.y - C2.y,
        z: C1.z - C2.z
    };
    const e2 = projectToImage(C1_in_C2);

    // Compute epipolar lines
    // Line in image 1 from e1 to p1
    const l1 = computeLine(e1, p1);

    // Line in image 2 from e2 to p2
    const l2 = computeLine(e2, p2);

    return {
        p1, p2,
        e1, e2,
        l1, l2,
        P, C1, C2
    };
}

// Project 3D point to image (using camera intrinsics)
function projectToImage(P) {
    if (P.z <= 0) {
        // Point behind camera
        return { u: NaN, v: NaN };
    }

    const u = K.fx * (P.x / P.z) + K.cx;
    const v = K.fy * (P.y / P.z) + K.cy;

    return { u, v };
}

// Compute line equation from two points
function computeLine(p1, p2) {
    // Line equation: au + bv + c = 0
    // From two points: cross product of homogeneous coordinates
    const a = p1.v - p2.v;
    const b = p2.u - p1.u;
    const c = p1.u * p2.v - p2.u * p1.v;

    return { a, b, c };
}

// Get points on line for visualization
function getLinePoints(line, uMin, uMax) {
    // Line: au + bv + c = 0 => v = -(au + c) / b
    if (Math.abs(line.b) < 1e-6) {
        // Nearly vertical line: u = -c/a
        const u = -line.c / line.a;
        return [
            { u, v: 0 },
            { u, v: 480 }
        ];
    }

    const v1 = -(line.a * uMin + line.c) / line.b;
    const v2 = -(line.a * uMax + line.c) / line.b;

    return [
        { u: uMin, v: v1 },
        { u: uMax, v: v2 }
    ];
}

// Update statistics
function updateStats(result) {
    document.getElementById('stat-left-pixel').textContent =
        `(${result.p1.u.toFixed(1)}, ${result.p1.v.toFixed(1)})`;

    document.getElementById('stat-right-pixel').textContent =
        `(${result.p2.u.toFixed(1)}, ${result.p2.v.toFixed(1)})`;

    const epipoleDistance = Math.sqrt(
        Math.pow(result.e1.u - result.e2.u, 2) +
        Math.pow(result.e1.v - result.e2.v, 2)
    );
    document.getElementById('stat-epipole-dist').textContent =
        epipoleDistance.toFixed(1) + ' px';

    document.getElementById('stat-baseline').textContent =
        epipolarParams.baseline.toFixed(2) + ' m';
}

// Create visualization
function createVisualization(result) {
    const traces = [];

    // Top-down view showing 3D geometry
    const showTopDown = true;

    if (showTopDown) {
        // 3D Point
        traces.push({
            x: [result.P.x],
            y: [result.P.z],
            mode: 'markers',
            type: 'scatter',
            name: '3D Point P',
            marker: {
                size: 15,
                color: '#e74c3c',
                symbol: 'circle',
                line: { width: 2, color: 'white' }
            }
        });

        // Camera centers
        traces.push({
            x: [result.C1.x, result.C2.x],
            y: [result.C1.z, result.C2.z],
            mode: 'markers+text',
            type: 'scatter',
            name: 'Camera Centers',
            text: ['C₁', 'C₂'],
            textposition: 'bottom center',
            marker: {
                size: 12,
                color: '#4a90e2',
                symbol: 'square'
            }
        });

        // Baseline
        traces.push({
            x: [result.C1.x, result.C2.x],
            y: [result.C1.z, result.C2.z],
            mode: 'lines',
            type: 'scatter',
            name: 'Baseline',
            line: {
                color: '#f39c12',
                width: 3
            }
        });

        // Rays from cameras to point
        traces.push({
            x: [result.C1.x, result.P.x],
            y: [result.C1.z, result.P.z],
            mode: 'lines',
            type: 'scatter',
            name: 'Ray from C₁',
            line: {
                color: '#4a90e2',
                width: 2,
                dash: 'dot'
            }
        });

        traces.push({
            x: [result.C2.x, result.P.x],
            y: [result.C2.z, result.P.z],
            mode: 'lines',
            type: 'scatter',
            name: 'Ray from C₂',
            line: {
                color: '#9b59b6',
                width: 2,
                dash: 'dot'
            }
        });

        // Epipolar plane (triangle formed by C1, C2, P)
        traces.push({
            x: [result.C1.x, result.C2.x, result.P.x, result.C1.x],
            y: [result.C1.z, result.C2.z, result.P.z, result.C1.z],
            mode: 'lines',
            type: 'scatter',
            name: 'Epipolar Plane',
            fill: 'toself',
            fillcolor: 'rgba(39, 174, 96, 0.1)',
            line: {
                color: '#27ae60',
                width: 2,
                dash: 'dash'
            }
        });

        // Annotations
        const annotations = [
            {
                x: result.P.x,
                y: result.P.z + 0.5,
                text: `P(${result.P.x.toFixed(1)}, ${result.P.y.toFixed(1)}, ${result.P.z.toFixed(1)})`,
                showarrow: true,
                arrowhead: 2,
                ax: 0,
                ay: -40,
                font: { size: 12, color: '#e74c3c' }
            },
            {
                x: (result.C1.x + result.C2.x) / 2,
                y: -0.5,
                text: `Baseline = ${epipolarParams.baseline.toFixed(2)}m`,
                showarrow: false,
                font: { size: 12, color: '#f39c12', weight: 'bold' }
            }
        ];

        const layout = {
            title: 'Epipolar Geometry: Top-Down View',
            xaxis: {
                title: 'X Position (meters)',
                range: [-3, 3],
                gridcolor: '#f0f0f0',
                zeroline: true,
                zerolinecolor: '#333',
                zerolinewidth: 2
            },
            yaxis: {
                title: 'Z Depth (meters)',
                range: [-1, 12],
                gridcolor: '#f0f0f0',
                zeroline: true,
                zerolinecolor: '#333',
                zerolinewidth: 2,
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
            annotations: annotations,
            hovermode: 'closest',
            margin: { l: 60, r: 40, t: 60, b: 60 },
            height: 600
        };

        const config = {
            displayModeBar: true,
            displaylogo: false
        };

        Plotly.newPlot('plot-epipolar', traces, layout, config);
    }
}

// Reset to default parameters
function resetEpipolar() {
    document.getElementById('point-x-slider').value = 0;
    document.getElementById('point-y-slider').value = 0;
    document.getElementById('point-z-slider').value = 5;
    document.getElementById('baseline-slider').value = 0.5;
    updateEpipolar();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateEpipolar();
});
