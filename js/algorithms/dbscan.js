// DBSCAN Algorithm Implementation
let data = [];
let labels = [];
let pointTypes = []; // 'core', 'border', 'noise'
let currentStep = 0;
let visited = [];
let clusters = [];
let currentCluster = -1;

// Initialize with sample data
document.addEventListener('DOMContentLoaded', () => {
    updateEpsilonDisplay();
    generateCircles();
});

// ============================================================================
// Data Generation
// ============================================================================

function generateCircles() {
    data = [];
    const n = 150;

    // Outer circle
    for (let i = 0; i < n; i++) {
        const angle = (i / n) * 2 * Math.PI;
        const radius = 3 + (Math.random() - 0.5) * 0.3;
        data.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
    }

    // Inner circle
    for (let i = 0; i < n/2; i++) {
        const angle = (i / (n/2)) * 2 * Math.PI;
        const radius = 1.5 + (Math.random() - 0.5) * 0.2;
        data.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
    }

    // Add some noise
    for (let i = 0; i < 10; i++) {
        data.push([(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10]);
    }

    resetAlgorithm();
    visualizeData();
}

function generateMoons() {
    data = [];
    const n = 100;

    // Upper moon
    for (let i = 0; i < n; i++) {
        const angle = Math.PI * (i / n);
        const x = Math.cos(angle) * 2;
        const y = Math.sin(angle) + (Math.random() - 0.5) * 0.2;
        data.push([x, y]);
    }

    // Lower moon (shifted and flipped)
    for (let i = 0; i < n; i++) {
        const angle = Math.PI * (i / n);
        const x = Math.cos(angle) * 2 + 2;
        const y = -Math.sin(angle) - 1 + (Math.random() - 0.5) * 0.2;
        data.push([x, y]);
    }

    // Add noise
    for (let i = 0; i < 10; i++) {
        data.push([(Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4]);
    }

    resetAlgorithm();
    visualizeData();
}

function generateBlobs() {
    data = [];
    const centers = [[-3, -3], [3, 3], [-3, 3], [3, -3]];
    const pointsPerBlob = 40;

    centers.forEach(center => {
        for (let i = 0; i < pointsPerBlob; i++) {
            const x = center[0] + (Math.random() - 0.5) * 1.5;
            const y = center[1] + (Math.random() - 0.5) * 1.5;
            data.push([x, y]);
        }
    });

    // Add noise
    for (let i = 0; i < 15; i++) {
        data.push([(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10]);
    }

    resetAlgorithm();
    visualizeData();
}

function generateNoise() {
    data = [];
    const n = 200;

    for (let i = 0; i < n; i++) {
        data.push([(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10]);
    }

    resetAlgorithm();
    visualizeData();
}

// ============================================================================
// DBSCAN Algorithm
// ============================================================================

function getEpsilon() {
    return parseFloat(document.getElementById('epsilon-slider').value);
}

function getMinPts() {
    return parseInt(document.getElementById('minpts-input').value);
}

function updateEpsilonDisplay() {
    const value = document.getElementById('epsilon-slider').value;
    document.getElementById('epsilon-value').textContent = parseFloat(value).toFixed(1);
}

function euclideanDistance(p1, p2) {
    const dx = p1[0] - p2[0];
    const dy = p1[1] - p2[1];
    return Math.sqrt(dx * dx + dy * dy);
}

function getNeighbors(pointIdx, epsilon) {
    const neighbors = [];
    for (let i = 0; i < data.length; i++) {
        if (euclideanDistance(data[pointIdx], data[i]) <= epsilon) {
            neighbors.push(i);
        }
    }
    return neighbors;
}

function expandCluster(pointIdx, neighbors, clusterLabel, epsilon, minPts) {
    labels[pointIdx] = clusterLabel;

    let i = 0;
    while (i < neighbors.length) {
        const neighborIdx = neighbors[i];

        if (!visited[neighborIdx]) {
            visited[neighborIdx] = true;
            const neighborNeighbors = getNeighbors(neighborIdx, epsilon);

            if (neighborNeighbors.length >= minPts) {
                // Merge neighbors
                neighborNeighbors.forEach(nn => {
                    if (!neighbors.includes(nn)) {
                        neighbors.push(nn);
                    }
                });
            }
        }

        if (labels[neighborIdx] === -1) {
            labels[neighborIdx] = clusterLabel;
        }

        i++;
    }
}

function runDBSCAN() {
    const epsilon = getEpsilon();
    const minPts = getMinPts();

    // Initialize
    labels = new Array(data.length).fill(-1); // -1 means noise
    visited = new Array(data.length).fill(false);
    pointTypes = new Array(data.length).fill('noise');
    let clusterLabel = 0;

    // Main DBSCAN loop
    for (let i = 0; i < data.length; i++) {
        if (visited[i]) continue;

        visited[i] = true;
        const neighbors = getNeighbors(i, epsilon);

        if (neighbors.length < minPts) {
            // Mark as noise (for now)
            labels[i] = -1;
            pointTypes[i] = 'noise';
        } else {
            // Core point - start new cluster
            expandCluster(i, neighbors, clusterLabel, epsilon, minPts);
            clusterLabel++;
        }
    }

    // Classify point types
    classifyPointTypes(epsilon, minPts);

    // Visualize result
    visualizeResult();
    updateStatistics();
}

function classifyPointTypes(epsilon, minPts) {
    for (let i = 0; i < data.length; i++) {
        if (labels[i] === -1) {
            pointTypes[i] = 'noise';
        } else {
            const neighbors = getNeighbors(i, epsilon);
            if (neighbors.length >= minPts) {
                pointTypes[i] = 'core';
            } else {
                pointTypes[i] = 'border';
            }
        }
    }
}

function stepDBSCAN() {
    const epsilon = getEpsilon();
    const minPts = getMinPts();

    if (currentStep === 0) {
        // Initialize on first step
        labels = new Array(data.length).fill(-1);
        visited = new Array(data.length).fill(false);
        pointTypes = new Array(data.length).fill('unvisited');
        currentCluster = 0;
    }

    // Find next unvisited point
    while (currentStep < data.length && visited[currentStep]) {
        currentStep++;
    }

    if (currentStep >= data.length) {
        // All points processed
        classifyPointTypes(epsilon, minPts);
        visualizeResult();
        updateStatistics();
        alert('DBSCAN completed! All points have been processed.');
        return;
    }

    // Process current point
    visited[currentStep] = true;
    const neighbors = getNeighbors(currentStep, epsilon);

    if (neighbors.length < minPts) {
        labels[currentStep] = -1;
        pointTypes[currentStep] = 'noise';
    } else {
        expandCluster(currentStep, neighbors, currentCluster, epsilon, minPts);
        currentCluster++;
    }

    currentStep++;

    // Visualize current state
    visualizeStepState();
    updateStatistics();
}

function resetAlgorithm() {
    labels = new Array(data.length).fill(-1);
    visited = new Array(data.length).fill(false);
    pointTypes = new Array(data.length).fill('unvisited');
    currentStep = 0;
    currentCluster = 0;
    updateStatistics();
}

// ============================================================================
// Visualization
// ============================================================================

function visualizeData() {
    const trace = {
        x: data.map(p => p[0]),
        y: data.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Data Points',
        marker: {
            size: 8,
            color: '#3498db',
            opacity: 0.7
        }
    };

    const layout = {
        title: {
            text: 'DBSCAN - Initial Data',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Feature 1',
            zeroline: true,
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Feature 2',
            zeroline: true,
            gridcolor: '#ecf0f1',
            scaleanchor: 'x',
            scaleratio: 1
        },
        showlegend: false,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', [trace], layout, {responsive: true});
}

function visualizeResult() {
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6',
                   '#1abc9c', '#e67e22', '#34495e', '#16a085', '#27ae60'];

    const traces = [];

    // Get unique clusters (excluding noise)
    const uniqueClusters = [...new Set(labels.filter(l => l !== -1))];

    // Create trace for each cluster
    uniqueClusters.forEach((cluster, idx) => {
        const clusterPoints = data.filter((_, i) => labels[i] === cluster);
        const clusterX = clusterPoints.map(p => p[0]);
        const clusterY = clusterPoints.map(p => p[1]);

        // Get point types for this cluster
        const clusterPointTypes = pointTypes.filter((_, i) => labels[i] === cluster);
        const coreIndices = [];
        const borderIndices = [];

        clusterPointTypes.forEach((type, i) => {
            if (type === 'core') coreIndices.push(i);
            if (type === 'border') borderIndices.push(i);
        });

        // Core points
        if (coreIndices.length > 0) {
            traces.push({
                x: coreIndices.map(i => clusterX[i]),
                y: coreIndices.map(i => clusterY[i]),
                mode: 'markers',
                type: 'scatter',
                name: `Cluster ${cluster} (Core)`,
                marker: {
                    size: 10,
                    color: colors[idx % colors.length],
                    opacity: 0.8,
                    symbol: 'circle'
                }
            });
        }

        // Border points
        if (borderIndices.length > 0) {
            traces.push({
                x: borderIndices.map(i => clusterX[i]),
                y: borderIndices.map(i => clusterY[i]),
                mode: 'markers',
                type: 'scatter',
                name: `Cluster ${cluster} (Border)`,
                marker: {
                    size: 8,
                    color: colors[idx % colors.length],
                    opacity: 0.5,
                    symbol: 'circle-open',
                    line: { width: 2 }
                }
            });
        }
    });

    // Noise points
    const noisePoints = data.filter((_, i) => labels[i] === -1);
    if (noisePoints.length > 0) {
        traces.push({
            x: noisePoints.map(p => p[0]),
            y: noisePoints.map(p => p[1]),
            mode: 'markers',
            type: 'scatter',
            name: 'Noise',
            marker: {
                size: 6,
                color: '#95a5a6',
                opacity: 0.6,
                symbol: 'x'
            }
        });
    }

    const layout = {
        title: {
            text: `DBSCAN Results - ${uniqueClusters.length} Clusters Found`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Feature 1',
            zeroline: true,
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Feature 2',
            zeroline: true,
            gridcolor: '#ecf0f1',
            scaleanchor: 'x',
            scaleratio: 1
        },
        showlegend: true,
        legend: {
            x: 1.05,
            y: 1
        },
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', traces, layout, {responsive: true});
}

function visualizeStepState() {
    // Similar to visualizeResult but shows current state during stepping
    visualizeResult();
}

function updateStatistics() {
    const uniqueClusters = new Set(labels.filter(l => l !== -1));
    const numClusters = uniqueClusters.size;
    const numCore = pointTypes.filter(t => t === 'core').length;
    const numBorder = pointTypes.filter(t => t === 'border').length;
    const numNoise = labels.filter(l => l === -1).length;

    document.getElementById('stat-clusters').textContent = numClusters || '-';
    document.getElementById('stat-core').textContent = numCore || '-';
    document.getElementById('stat-border').textContent = numBorder || '-';
    document.getElementById('stat-noise').textContent = numNoise || '-';
}
