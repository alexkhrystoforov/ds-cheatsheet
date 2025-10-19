// Transformations & Rotations Visualization

let transformParams = {
    type: 'euclidean',  // euclidean, affine, projective
    rotation: 30,       // degrees
    tx: 0.5,           // translation x
    ty: 0.5,           // translation y
    scale: 1.0,        // uniform scale
    shear: 0.0,        // shear parameter
    h31: 0.0,          // projective parameters
    h32: 0.0
};

// Original square points
const originalSquare = [
    [0, 0, 1],
    [2, 0, 1],
    [2, 2, 1],
    [0, 2, 1],
    [0, 0, 1]  // Close the square
];

// Get transformation matrix based on type
function getTransformationMatrix() {
    const theta = transformParams.rotation * Math.PI / 180;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const s = transformParams.scale;
    const sh = transformParams.shear;
    const tx = transformParams.tx;
    const ty = transformParams.ty;

    let matrix;

    switch (transformParams.type) {
        case 'euclidean':
            // Rotation + Translation (3 DOF)
            matrix = [
                [cos, -sin, tx],
                [sin, cos, ty],
                [0, 0, 1]
            ];
            break;

        case 'affine':
            // Rotation + Translation + Scale + Shear (6 DOF)
            matrix = [
                [s * cos, -s * sin + sh, tx],
                [s * sin, s * cos, ty],
                [0, 0, 1]
            ];
            break;

        case 'projective':
            // Full projective transformation (8 DOF)
            matrix = [
                [s * cos, -s * sin + sh, tx],
                [s * sin, s * cos, ty],
                [transformParams.h31, transformParams.h32, 1]
            ];
            break;

        default:
            // Identity
            matrix = [
                [1, 0, 0],
                [0, 1, 0],
                [0, 0, 1]
            ];
    }

    return matrix;
}

// Apply transformation matrix to points
function transformPoints(points, matrix) {
    return points.map(p => {
        // Matrix multiplication: H * p
        const x = matrix[0][0] * p[0] + matrix[0][1] * p[1] + matrix[0][2] * p[2];
        const y = matrix[1][0] * p[0] + matrix[1][1] * p[1] + matrix[1][2] * p[2];
        const w = matrix[2][0] * p[0] + matrix[2][1] * p[1] + matrix[2][2] * p[2];

        // Normalize by homogeneous coordinate
        return [x / w, y / w, 1];
    });
}

// Update transformation visualization
function updateTransformation() {
    // Get values from controls
    transformParams.type = document.querySelector('input[name="transform-type"]:checked').value;
    transformParams.rotation = parseInt(document.getElementById('rotation-slider').value);
    transformParams.tx = parseFloat(document.getElementById('tx-slider').value);
    transformParams.ty = parseFloat(document.getElementById('ty-slider').value);
    transformParams.scale = parseFloat(document.getElementById('scale-slider').value);
    transformParams.shear = parseFloat(document.getElementById('shear-slider').value);
    transformParams.h31 = parseFloat(document.getElementById('h31-slider').value);
    transformParams.h32 = parseFloat(document.getElementById('h32-slider').value);

    // Update labels
    document.getElementById('rotation-label').textContent = transformParams.rotation + '°';
    document.getElementById('tx-label').textContent = transformParams.tx.toFixed(1);
    document.getElementById('ty-label').textContent = transformParams.ty.toFixed(1);
    document.getElementById('scale-label').textContent = transformParams.scale.toFixed(1);
    document.getElementById('shear-label').textContent = transformParams.shear.toFixed(1);
    document.getElementById('h31-label').textContent = transformParams.h31.toFixed(2);
    document.getElementById('h32-label').textContent = transformParams.h32.toFixed(2);

    // Show/hide controls based on transformation type
    updateControlVisibility();

    // Update matrix display and stats
    updateMatrixDisplay();
    updateStats();

    // Update visualization
    createVisualization();
}

// Update control visibility based on transformation type
function updateControlVisibility() {
    const type = transformParams.type;

    // Scale and shear only for affine and projective
    const showScaleShear = type === 'affine' || type === 'projective';
    document.getElementById('scale-control').style.display = showScaleShear ? 'block' : 'none';
    document.getElementById('shear-control').style.display = showScaleShear ? 'block' : 'none';

    // Projective parameters only for projective
    const showProjective = type === 'projective';
    document.getElementById('h31-control').style.display = showProjective ? 'block' : 'none';
    document.getElementById('h32-control').style.display = showProjective ? 'block' : 'none';
}

// Update matrix display
function updateMatrixDisplay() {
    const matrix = getTransformationMatrix();
    const matrixHTML = `
        <div style="font-family: monospace; font-size: 14px; line-height: 1.8;">
            [ ${matrix[0][0].toFixed(3)}, ${matrix[0][1].toFixed(3)}, ${matrix[0][2].toFixed(3)} ]<br>
            [ ${matrix[1][0].toFixed(3)}, ${matrix[1][1].toFixed(3)}, ${matrix[1][2].toFixed(3)} ]<br>
            [ ${matrix[2][0].toFixed(3)}, ${matrix[2][1].toFixed(3)}, ${matrix[2][2].toFixed(3)} ]
        </div>
    `;
    document.getElementById('matrix-display').innerHTML = matrixHTML;
}

// Update statistics
function updateStats() {
    const matrix = getTransformationMatrix();
    const type = transformParams.type;

    // DOF
    let dof;
    switch (type) {
        case 'euclidean': dof = 3; break;
        case 'affine': dof = 6; break;
        case 'projective': dof = 8; break;
    }
    document.getElementById('stat-dof').textContent = dof;

    // Properties preserved
    let preserved;
    switch (type) {
        case 'euclidean':
            preserved = 'Distances, Angles, Parallelism';
            break;
        case 'affine':
            preserved = 'Parallelism, Ratios';
            break;
        case 'projective':
            preserved = 'Collinearity, Cross-ratios';
            break;
    }
    document.getElementById('stat-preserved').textContent = preserved;

    // Determinant (area scaling factor for affine transformations)
    const det = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
    document.getElementById('stat-det').textContent = det.toFixed(3);

    // Type name
    const typeNames = {
        'euclidean': 'Euclidean (Rigid)',
        'affine': 'Affine',
        'projective': 'Projective (Homography)'
    };
    document.getElementById('stat-type').textContent = typeNames[type];
}

// Create visualization
function createVisualization() {
    const traces = [];
    const matrix = getTransformationMatrix();
    const transformedSquare = transformPoints(originalSquare, matrix);

    // Original square (semi-transparent)
    traces.push({
        x: originalSquare.map(p => p[0]),
        y: originalSquare.map(p => p[1]),
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Original Square',
        line: {
            color: '#bbb',
            width: 2,
            dash: 'dash'
        },
        marker: {
            size: 6,
            color: '#bbb'
        }
    });

    // Transformed square
    traces.push({
        x: transformedSquare.map(p => p[0]),
        y: transformedSquare.map(p => p[1]),
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Transformed Square',
        line: {
            color: '#e74c3c',
            width: 3
        },
        marker: {
            size: 8,
            color: '#e74c3c',
            line: { width: 1, color: '#fff' }
        }
    });

    // Add grid lines to show distortion
    const gridLines = [];
    for (let i = 0; i <= 2; i += 0.5) {
        // Vertical lines
        const vLine = [[i, 0, 1], [i, 2, 1]];
        const transformedVLine = transformPoints(vLine, matrix);
        gridLines.push({
            x: transformedVLine.map(p => p[0]),
            y: transformedVLine.map(p => p[1]),
            mode: 'lines',
            type: 'scatter',
            line: {
                color: 'rgba(74, 144, 226, 0.3)',
                width: 1
            },
            showlegend: false,
            hoverinfo: 'skip'
        });

        // Horizontal lines
        const hLine = [[0, i, 1], [2, i, 1]];
        const transformedHLine = transformPoints(hLine, matrix);
        gridLines.push({
            x: transformedHLine.map(p => p[0]),
            y: transformedHLine.map(p => p[1]),
            mode: 'lines',
            type: 'scatter',
            line: {
                color: 'rgba(74, 144, 226, 0.3)',
                width: 1
            },
            showlegend: false,
            hoverinfo: 'skip'
        });
    }

    traces.push(...gridLines);

    // Add origin marker
    const origin = transformPoints([[0, 0, 1]], matrix)[0];
    traces.push({
        x: [origin[0]],
        y: [origin[1]],
        mode: 'markers',
        type: 'scatter',
        name: 'Transformed Origin',
        marker: {
            size: 12,
            color: '#f39c12',
            symbol: 'x',
            line: { width: 2 }
        }
    });

    const layout = {
        title: 'Geometric Transformation Visualization',
        xaxis: {
            title: 'X',
            range: [-2, 6],
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#333',
            zerolinewidth: 2
        },
        yaxis: {
            title: 'Y',
            range: [-2, 6],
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
        hovermode: 'closest',
        margin: { l: 60, r: 40, t: 60, b: 60 },
        height: 600
    };

    const config = {
        displayModeBar: true,
        displaylogo: false
    };

    Plotly.newPlot('plot-transformation', traces, layout, config);
}

// Reset to default parameters
function resetTransformation() {
    document.getElementById('euclidean-radio').checked = true;
    document.getElementById('rotation-slider').value = 30;
    document.getElementById('tx-slider').value = 0.5;
    document.getElementById('ty-slider').value = 0.5;
    document.getElementById('scale-slider').value = 1.0;
    document.getElementById('shear-slider').value = 0.0;
    document.getElementById('h31-slider').value = 0.0;
    document.getElementById('h32-slider').value = 0.0;
    updateTransformation();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Add event listeners for radio buttons
    document.querySelectorAll('input[name="transform-type"]').forEach(radio => {
        radio.addEventListener('change', updateTransformation);
    });

    updateTransformation();
});
