// Gaussian Splatting Visualization
// Interactive 2D Gaussian visualization to demonstrate core concepts

// State
let gaussianParams = {
    muX: 0,
    muY: 0,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 0.8
};

// Initialize visualization on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeControls();
    updateGaussianVisualization();
});

// Initialize slider controls
function initializeControls() {
    const controls = [
        { id: 'mu-x', param: 'muX', valueId: 'mu-x-value' },
        { id: 'mu-y', param: 'muY', valueId: 'mu-y-value' },
        { id: 'scale-x', param: 'scaleX', valueId: 'scale-x-value' },
        { id: 'scale-y', param: 'scaleY', valueId: 'scale-y-value' },
        { id: 'rotation', param: 'rotation', valueId: 'rotation-value' },
        { id: 'opacity', param: 'opacity', valueId: 'opacity-value' }
    ];

    controls.forEach(control => {
        const slider = document.getElementById(control.id);
        const valueDisplay = document.getElementById(control.valueId);

        slider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            gaussianParams[control.param] = value;

            // Update display
            if (control.param === 'rotation') {
                valueDisplay.textContent = value + '°';
            } else {
                valueDisplay.textContent = value.toFixed(1);
            }

            // Update visualization
            updateGaussianVisualization();
        });
    });
}

// Compute 2D Gaussian value at point (x, y)
function gaussian2D(x, y, muX, muY, sigmaX, sigmaY, rotation) {
    // Convert rotation to radians
    const theta = (rotation * Math.PI) / 180;
    const cosTheta = Math.cos(theta);
    const sinTheta = Math.sin(theta);

    // Rotate point to align with Gaussian axes
    const dx = x - muX;
    const dy = y - muY;
    const xRot = cosTheta * dx + sinTheta * dy;
    const yRot = -sinTheta * dx + cosTheta * dy;

    // Compute Gaussian value
    const exponent = -(
        (xRot * xRot) / (2 * sigmaX * sigmaX) +
        (yRot * yRot) / (2 * sigmaY * sigmaY)
    );

    return Math.exp(exponent);
}

// Create 2D grid for Gaussian evaluation
function createGaussianGrid(muX, muY, scaleX, scaleY, rotation, gridSize = 100) {
    const range = 5; // -5 to 5
    const step = (2 * range) / gridSize;

    const x = [];
    const y = [];
    const z = [];

    for (let i = 0; i < gridSize; i++) {
        const row = [];
        for (let j = 0; j < gridSize; j++) {
            const xi = -range + i * step;
            const yj = -range + j * step;

            if (i === 0) x.push(xi);
            if (j === 0) y.push(yj);

            const value = gaussian2D(xi, yj, muX, muY, scaleX, scaleY, rotation);
            row.push(value);
        }
        z.push(row);
    }

    return { x, y, z };
}

// Create contour lines for the Gaussian
function createContours(muX, muY, scaleX, scaleY, rotation) {
    const numContours = 5;
    const numPoints = 100;
    const contours = [];

    // Create ellipse contours at different levels
    const levels = [0.9, 0.7, 0.5, 0.3, 0.1];

    levels.forEach((level, idx) => {
        const points = [];
        const r = Math.sqrt(-2 * Math.log(level)); // Radius for this level

        for (let i = 0; i <= numPoints; i++) {
            const theta = (i / numPoints) * 2 * Math.PI;

            // Ellipse in standard position
            const xLocal = r * scaleX * Math.cos(theta);
            const yLocal = r * scaleY * Math.sin(theta);

            // Rotate ellipse
            const rot = (rotation * Math.PI) / 180;
            const cosRot = Math.cos(rot);
            const sinRot = Math.sin(rot);

            const xRot = cosRot * xLocal - sinRot * yLocal + muX;
            const yRot = sinRot * xLocal + cosRot * yLocal + muY;

            points.push([xRot, yRot]);
        }

        contours.push({
            x: points.map(p => p[0]),
            y: points.map(p => p[1]),
            level: level,
            color: `rgba(74, 144, 226, ${0.3 + idx * 0.15})`
        });
    });

    return contours;
}

// Update the Gaussian visualization
function updateGaussianVisualization() {
    const { muX, muY, scaleX, scaleY, rotation, opacity } = gaussianParams;

    // Create grid data
    const gridData = createGaussianGrid(muX, muY, scaleX, scaleY, rotation);

    // Create contour data
    const contours = createContours(muX, muY, scaleX, scaleY, rotation);

    // Create surface plot (heatmap)
    const heatmapTrace = {
        type: 'heatmap',
        x: gridData.x,
        y: gridData.y,
        z: gridData.z,
        colorscale: [
            [0, 'rgba(255, 255, 255, 0)'],
            [0.3, 'rgba(173, 216, 230, 0.3)'],
            [0.6, 'rgba(74, 144, 226, 0.6)'],
            [1, 'rgba(74, 144, 226, ' + opacity + ')']
        ],
        showscale: false,
        hovertemplate: 'x: %{x:.2f}<br>y: %{y:.2f}<br>value: %{z:.3f}<extra></extra>'
    };

    // Create contour traces
    const contourTraces = contours.map(contour => ({
        type: 'scatter',
        x: contour.x,
        y: contour.y,
        mode: 'lines',
        line: {
            color: contour.color,
            width: 2
        },
        name: `Level ${contour.level.toFixed(1)}`,
        showlegend: false,
        hoverinfo: 'skip'
    }));

    // Add center point
    const centerTrace = {
        type: 'scatter',
        x: [muX],
        y: [muY],
        mode: 'markers',
        marker: {
            size: 12,
            color: '#e74c3c',
            symbol: 'x',
            line: {
                width: 2,
                color: 'white'
            }
        },
        name: 'Center (μ)',
        hovertemplate: 'Center<br>x: %{x:.2f}<br>y: %{y:.2f}<extra></extra>'
    };

    // Add axis lines showing rotation
    const axisLength = Math.max(scaleX, scaleY) * 2;
    const rotRad = (rotation * Math.PI) / 180;
    const xAxisTrace = {
        type: 'scatter',
        x: [muX - axisLength * Math.cos(rotRad), muX + axisLength * Math.cos(rotRad)],
        y: [muY - axisLength * Math.sin(rotRad), muY + axisLength * Math.sin(rotRad)],
        mode: 'lines',
        line: {
            color: 'rgba(231, 76, 60, 0.4)',
            width: 2,
            dash: 'dash'
        },
        name: 'X-axis',
        showlegend: false,
        hoverinfo: 'skip'
    };

    const yAxisTrace = {
        type: 'scatter',
        x: [muX + axisLength * Math.sin(rotRad), muX - axisLength * Math.sin(rotRad)],
        y: [muY - axisLength * Math.cos(rotRad), muY + axisLength * Math.cos(rotRad)],
        mode: 'lines',
        line: {
            color: 'rgba(46, 204, 113, 0.4)',
            width: 2,
            dash: 'dash'
        },
        name: 'Y-axis',
        showlegend: false,
        hoverinfo: 'skip'
    };

    const data = [heatmapTrace, ...contourTraces, xAxisTrace, yAxisTrace, centerTrace];

    const layout = {
        title: {
            text: '2D Gaussian Distribution',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'X',
            range: [-5, 5],
            zeroline: true,
            zerolinecolor: '#ccc',
            zerolinewidth: 1,
            gridcolor: '#e0e0e0'
        },
        yaxis: {
            title: 'Y',
            range: [-5, 5],
            zeroline: true,
            zerolinecolor: '#ccc',
            zerolinewidth: 1,
            gridcolor: '#e0e0e0',
            scaleanchor: 'x',
            scaleratio: 1
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: 'white',
        margin: { t: 60, b: 60, l: 60, r: 40 },
        hovermode: 'closest',
        annotations: [
            {
                x: muX,
                y: muY + 0.3,
                text: `μ = (${muX.toFixed(1)}, ${muY.toFixed(1)})`,
                showarrow: false,
                font: { size: 12, color: '#e74c3c' },
                bgcolor: 'rgba(255, 255, 255, 0.8)',
                borderpad: 4
            }
        ]
    };

    const config = {
        responsive: true,
        displayModeBar: false
    };

    Plotly.newPlot('gaussian-plot', data, layout, config);
}

// Add informational annotations
function addInfoBox() {
    const infoHTML = `
        <div style="background: #e8f4f8; padding: 15px; border-radius: 6px; margin-top: 20px; border-left: 4px solid #4a90e2;">
            <strong style="color: #4a90e2;">Understanding the Visualization:</strong>
            <ul style="margin: 10px 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                <li><strong>Heat colors:</strong> Brighter = higher Gaussian value (more "probability mass")</li>
                <li><strong>Contour lines:</strong> Lines of equal Gaussian value</li>
                <li><strong>Red X:</strong> Center position (μ)</li>
                <li><strong>Dashed lines:</strong> Principal axes (oriented by rotation)</li>
                <li><strong>Scale X/Y:</strong> Control the spread in each direction (like standard deviation)</li>
                <li><strong>Rotation:</strong> Rotates the Gaussian's orientation</li>
            </ul>
        </div>
    `;

    const plotDiv = document.getElementById('gaussian-plot');
    if (plotDiv && !document.getElementById('gaussian-info')) {
        const infoDiv = document.createElement('div');
        infoDiv.id = 'gaussian-info';
        infoDiv.innerHTML = infoHTML;
        plotDiv.parentNode.insertBefore(infoDiv, plotDiv.nextSibling);
    }
}

// Call addInfoBox after initial render
setTimeout(addInfoBox, 500);
