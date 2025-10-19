// Stereo Vision & Depth Estimation Visualization

let stereoParams = {
    depth: 3.0,      // meters
    x: 0.0,          // meters
    baseline: 0.1,   // meters
    focal: 500       // pixels
};

// Update stereo visualization
function updateStereo() {
    // Get values from sliders
    stereoParams.depth = parseFloat(document.getElementById('depth-slider').value);
    stereoParams.x = parseFloat(document.getElementById('x-slider').value);
    stereoParams.baseline = parseFloat(document.getElementById('baseline-slider').value);
    stereoParams.focal = parseInt(document.getElementById('focal-slider').value);

    // Update labels
    document.getElementById('depth-label').textContent = stereoParams.depth.toFixed(1);
    document.getElementById('x-label').textContent = stereoParams.x.toFixed(1);
    document.getElementById('baseline-label').textContent = stereoParams.baseline.toFixed(2);
    document.getElementById('focal-label').textContent = stereoParams.focal;

    // Calculate projections
    const leftCamera = { x: -stereoParams.baseline / 2, y: 0 };
    const rightCamera = { x: stereoParams.baseline / 2, y: 0 };

    // 3D point position
    const point3D = {
        x: stereoParams.x,
        y: 0,
        z: stereoParams.depth
    };

    // Project to left camera (pixel coordinates)
    const uLeft = stereoParams.focal * (point3D.x - leftCamera.x) / point3D.z + 320;

    // Project to right camera (pixel coordinates)
    const uRight = stereoParams.focal * (point3D.x - rightCamera.x) / point3D.z + 320;

    // Calculate disparity
    const disparity = uLeft - uRight;

    // Calculate depth from disparity (should match original depth)
    const computedDepth = (stereoParams.baseline * stereoParams.focal) / disparity;

    // Calculate error
    const depthError = Math.abs(computedDepth - stereoParams.depth) / stereoParams.depth * 100;

    // Update statistics
    document.getElementById('stat-disparity').textContent = disparity.toFixed(1);
    document.getElementById('stat-depth').textContent = computedDepth.toFixed(2);
    document.getElementById('stat-baseline').textContent = stereoParams.baseline.toFixed(2);
    document.getElementById('stat-error').textContent = depthError.toFixed(2) + '%';

    // Create visualization
    createVisualization(leftCamera, rightCamera, point3D, uLeft, uRight, disparity);
}

// Create stereo visualization
function createVisualization(leftCam, rightCam, point3D, uLeft, uRight, disparity) {
    const traces = [];

    // Draw cameras (top-down view)
    traces.push({
        x: [leftCam.x, rightCam.x],
        y: [leftCam.y, rightCam.y],
        mode: 'markers',
        type: 'scatter',
        name: 'Cameras',
        marker: {
            size: 15,
            color: '#4a90e2',
            symbol: 'square'
        }
    });

    // Draw 3D point
    traces.push({
        x: [point3D.x],
        y: [point3D.z],
        mode: 'markers',
        type: 'scatter',
        name: '3D Point',
        marker: {
            size: 12,
            color: '#e74c3c',
            symbol: 'circle'
        }
    });

    // Draw rays from cameras to point
    traces.push({
        x: [leftCam.x, point3D.x],
        y: [leftCam.y, point3D.z],
        mode: 'lines',
        type: 'scatter',
        name: 'Left Ray',
        line: {
            color: '#4a90e2',
            width: 2,
            dash: 'dot'
        }
    });

    traces.push({
        x: [rightCam.x, point3D.x],
        y: [rightCam.y, point3D.z],
        mode: 'lines',
        type: 'scatter',
        name: 'Right Ray',
        line: {
            color: '#9b59b6',
            width: 2,
            dash: 'dot'
        }
    });

    // Draw baseline
    traces.push({
        x: [leftCam.x, rightCam.x],
        y: [leftCam.y, rightCam.y],
        mode: 'lines',
        type: 'scatter',
        name: 'Baseline',
        line: {
            color: '#f39c12',
            width: 3
        }
    });

    // Add annotations
    const annotations = [
        {
            x: (leftCam.x + rightCam.x) / 2,
            y: -0.2,
            text: `Baseline = ${stereoParams.baseline.toFixed(2)}m`,
            showarrow: false,
            font: { size: 12, color: '#f39c12' }
        },
        {
            x: point3D.x,
            y: point3D.z + 0.3,
            text: `Depth = ${stereoParams.depth.toFixed(1)}m`,
            showarrow: true,
            arrowhead: 2,
            ax: 0,
            ay: -40,
            font: { size: 12, color: '#e74c3c' }
        },
        {
            x: leftCam.x - 0.5,
            y: leftCam.y,
            text: 'Left Camera',
            showarrow: false,
            font: { size: 11, color: '#4a90e2' }
        },
        {
            x: rightCam.x + 0.5,
            y: rightCam.y,
            text: 'Right Camera',
            showarrow: false,
            font: { size: 11, color: '#9b59b6' }
        },
        {
            x: point3D.x,
            y: point3D.z / 2,
            text: `Disparity = ${disparity.toFixed(1)} px`,
            showarrow: false,
            font: { size: 13, color: '#333', weight: 'bold' },
            bgcolor: 'rgba(255,255,255,0.8)',
            bordercolor: '#4a90e2',
            borderwidth: 2
        }
    ];

    const layout = {
        title: 'Stereo Vision: Top-Down View',
        xaxis: {
            title: 'X Position (meters)',
            range: [-3, 3],
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        yaxis: {
            title: 'Z Depth (meters)',
            range: [-1, 11],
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
        annotations: annotations,
        hovermode: 'closest',
        margin: { l: 60, r: 40, t: 60, b: 60 },
        height: 600
    };

    const config = {
        displayModeBar: true,
        displaylogo: false
    };

    Plotly.newPlot('plot-stereo', traces, layout, config);
}

// Reset to default parameters
function resetStereo() {
    document.getElementById('depth-slider').value = 3;
    document.getElementById('x-slider').value = 0;
    document.getElementById('baseline-slider').value = 0.1;
    document.getElementById('focal-slider').value = 500;
    updateStereo();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateStereo();
});
