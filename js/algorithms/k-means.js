// K-Means Clustering Visualization Logic

let dataPoints = {x: [], y: []};
let centroids = [];
let clusterAssignments = [];
let addPointMode = false;
let k = 3;
let iterations = 0;
let isRunning = false;
let animationInterval = null;

const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e', '#95a5a6', '#d35400'];

// Calculate Euclidean distance
function euclideanDistance(x1, y1, x2, y2) {
    return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

// Initialize centroids randomly from data points
function initializeCentroids(x, y, k) {
    const centroids = [];
    const indices = new Set();
    
    // Randomly select k unique points as initial centroids
    while (centroids.length < k && centroids.length < x.length) {
        const idx = Math.floor(Math.random() * x.length);
        if (!indices.has(idx)) {
            indices.add(idx);
            centroids.push({x: x[idx], y: y[idx]});
        }
    }
    
    return centroids;
}

// Assign each point to nearest centroid
function assignClusters(x, y, centroids) {
    const assignments = [];
    
    for (let i = 0; i < x.length; i++) {
        let minDist = Infinity;
        let assignedCluster = 0;
        
        for (let k = 0; k < centroids.length; k++) {
            const dist = euclideanDistance(x[i], y[i], centroids[k].x, centroids[k].y);
            if (dist < minDist) {
                minDist = dist;
                assignedCluster = k;
            }
        }
        
        assignments.push(assignedCluster);
    }
    
    return assignments;
}

// Update centroid positions
function updateCentroids(x, y, assignments, k) {
    const newCentroids = [];
    
    for (let cluster = 0; cluster < k; cluster++) {
        const clusterX = [];
        const clusterY = [];
        
        for (let i = 0; i < x.length; i++) {
            if (assignments[i] === cluster) {
                clusterX.push(x[i]);
                clusterY.push(y[i]);
            }
        }
        
        if (clusterX.length > 0) {
            const meanX = clusterX.reduce((a, b) => a + b, 0) / clusterX.length;
            const meanY = clusterY.reduce((a, b) => a + b, 0) / clusterY.length;
            newCentroids.push({x: meanX, y: meanY});
        } else {
            // If cluster is empty, keep old centroid
            newCentroids.push(centroids[cluster] || {x: Math.random() * 10, y: Math.random() * 10});
        }
    }
    
    return newCentroids;
}

// Calculate inertia (within-cluster sum of squares)
function calculateInertia(x, y, centroids, assignments) {
    let inertia = 0;
    
    for (let i = 0; i < x.length; i++) {
        const cluster = assignments[i];
        const dist = euclideanDistance(x[i], y[i], centroids[cluster].x, centroids[cluster].y);
        inertia += dist ** 2;
    }
    
    return inertia;
}

// Check if centroids have converged
function hasConverged(oldCentroids, newCentroids) {
    if (oldCentroids.length !== newCentroids.length) return false;
    
    for (let i = 0; i < oldCentroids.length; i++) {
        const dist = euclideanDistance(
            oldCentroids[i].x, oldCentroids[i].y,
            newCentroids[i].x, newCentroids[i].y
        );
        if (dist > 0.001) return false;
    }
    return true;
}

// Initialize K-Means
function initializeKMeans() {
    const x = dataPoints.x;
    const y = dataPoints.y;
    
    k = parseInt(document.getElementById('k-input').value);
    
    if (x.length < k) {
        alert(`Need at least ${k} points for ${k} clusters! Add more points.`);
        return false;
    }
    
    centroids = initializeCentroids(x, y, k);
    clusterAssignments = assignClusters(x, y, centroids);
    iterations = 0;
    isRunning = true;
    
    updatePlot(true);
    updateButtonStates();
    return true;
}

// Run one iteration of K-Means
function stepKMeans() {
    if (!isRunning || centroids.length === 0) {
        if (!initializeKMeans()) return false;
    }
    
    const x = dataPoints.x;
    const y = dataPoints.y;
    
    const oldCentroids = JSON.parse(JSON.stringify(centroids));
    
    // Update step
    centroids = updateCentroids(x, y, clusterAssignments, k);
    
    // Assignment step
    clusterAssignments = assignClusters(x, y, centroids);
    
    iterations++;
    
    updatePlot(true);
    
    // Check convergence
    if (hasConverged(oldCentroids, centroids)) {
        isRunning = false;
        updateButtonStates();
        return false; // Converged
    }
    
    return true; // Continue
}

// Run K-Means to completion
function runKMeans() {
    stopAnimation();
    
    if (!initializeKMeans()) return;
    
    const maxIterations = 100;
    
    for (let iter = 0; iter < maxIterations; iter++) {
        const shouldContinue = stepKMeans();
        if (!shouldContinue) break;
    }
    
    isRunning = false;
    updateButtonStates();
}

// Start animation
function startAnimation() {
    stopAnimation();
    
    if (!isRunning) {
        if (!initializeKMeans()) return;
    }
    
    const btn = document.getElementById('animate-btn');
    btn.textContent = '⏸ Pause Animation';
    btn.onclick = stopAnimation;
    
    animationInterval = setInterval(() => {
        const shouldContinue = stepKMeans();
        if (!shouldContinue) {
            stopAnimation();
        }
    }, 800); // 800ms per iteration
}

// Stop animation
function stopAnimation() {
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
    
    const btn = document.getElementById('animate-btn');
    btn.textContent = '▶ Animate';
    btn.onclick = startAnimation;
}

// Reset algorithm (keep points)
function resetAlgorithm() {
    stopAnimation();
    centroids = [];
    clusterAssignments = [];
    iterations = 0;
    isRunning = false;
    updatePlot(false);
    updateButtonStates();
}

// Update button states
function updateButtonStates() {
    const stepBtn = document.getElementById('step-btn');
    const runBtn = document.getElementById('run-btn');
    const resetAlgoBtn = document.getElementById('reset-algo-btn');
    
    if (isRunning) {
        stepBtn.disabled = false;
        runBtn.disabled = true;
        resetAlgoBtn.disabled = false;
    } else if (centroids.length > 0) {
        stepBtn.disabled = true;
        runBtn.disabled = false;
        resetAlgoBtn.disabled = false;
    } else {
        stepBtn.disabled = false;
        runBtn.disabled = false;
        resetAlgoBtn.disabled = true;
    }
}

// Update the plot
function updatePlot(showClusters = false) {
    const x = dataPoints.x;
    const y = dataPoints.y;
    
    const traces = [];
    
    if (showClusters && centroids.length > 0) {
        // Group points by cluster
        for (let cluster = 0; cluster < k; cluster++) {
            const clusterX = [];
            const clusterY = [];
            
            for (let i = 0; i < x.length; i++) {
                if (clusterAssignments[i] === cluster) {
                    clusterX.push(x[i]);
                    clusterY.push(y[i]);
                }
            }
            
            if (clusterX.length > 0) {
                traces.push({
                    x: clusterX,
                    y: clusterY,
                    mode: 'markers',
                    type: 'scatter',
                    name: `Cluster ${cluster + 1}`,
                    marker: {
                        size: 10,
                        color: colors[cluster % colors.length],
                        opacity: 0.7
                    }
                });
            }
        }
        
        // Add centroids
        const centroidX = centroids.map(c => c.x);
        const centroidY = centroids.map(c => c.y);
        
        traces.push({
            x: centroidX,
            y: centroidY,
            mode: 'markers',
            type: 'scatter',
            name: 'Centroids',
            marker: {
                size: 20,
                color: '#000',
                symbol: 'x',
                line: {
                    width: 3
                }
            }
        });
        
        // Update statistics
        const inertia = calculateInertia(x, y, centroids, clusterAssignments);
        document.getElementById('stat-k').textContent = k;
        document.getElementById('stat-points').textContent = x.length;
        document.getElementById('stat-iterations').textContent = iterations;
        document.getElementById('stat-inertia').textContent = inertia.toFixed(2);
    } else {
        // Show all points without clustering
        traces.push({
            x: x,
            y: y,
            mode: 'markers',
            type: 'scatter',
            name: 'Data Points',
            marker: {
                size: 10,
                color: '#95a5a6'
            }
        });
        
        // Reset statistics
        document.getElementById('stat-k').textContent = '-';
        document.getElementById('stat-points').textContent = x.length;
        document.getElementById('stat-iterations').textContent = '-';
        document.getElementById('stat-inertia').textContent = '-';
    }
    
    const layout = {
        title: '',
        xaxis: {title: 'X', gridcolor: '#f0f0f0'},
        yaxis: {title: 'Y', gridcolor: '#f0f0f0'},
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        hovermode: 'closest',
        showlegend: true
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('plot', traces, layout, config);
    
    // Handle click events for adding points
    const plotDiv = document.getElementById('plot');
    const plotElement = plotDiv.querySelector('.plotly');
    
    if (plotElement) {
        plotElement.onclick = function(event) {
            if (!addPointMode) return;
            
            const plotBounds = plotDiv.querySelector('.bg').getBoundingClientRect();
            const xaxis = plotDiv._fullLayout.xaxis;
            const yaxis = plotDiv._fullLayout.yaxis;
            
            // Calculate relative position
            const relX = event.clientX - plotBounds.left;
            const relY = event.clientY - plotBounds.top;
            
            // Convert to data coordinates
            const xData = xaxis.p2c(relX);
            const yData = yaxis.p2c(relY);
            
            // Add point
            dataPoints.x.push(xData);
            dataPoints.y.push(yData);
            resetAlgorithm(); // Reset clustering when adding new points
        };
    }
}

// Toggle add point mode
function toggleAddPointMode() {
    addPointMode = !addPointMode;
    const btn = document.getElementById('add-point-btn');
    if (addPointMode) {
        btn.textContent = '✓ Click Plot to Add Points';
        btn.style.background = '#4caf50';
        document.getElementById('plot').style.cursor = 'crosshair';
    } else {
        btn.textContent = 'Enable Add Point Mode';
        btn.style.background = '#ff6b35';
        document.getElementById('plot').style.cursor = 'default';
    }
}

// Reset all data
function resetData() {
    stopAnimation();
    dataPoints = {x: [], y: []};
    centroids = [];
    clusterAssignments = [];
    iterations = 0;
    isRunning = false;
    updatePlot(false);
    updateButtonStates();
}

// Add random data points in clusters
function addRandomPoints() {
    // Create 3 natural clusters
    const clusterCenters = [
        {x: 2, y: 2},
        {x: 8, y: 3},
        {x: 5, y: 8}
    ];
    
    for (let cluster = 0; cluster < 3; cluster++) {
        for (let i = 0; i < 15; i++) {
            const x = clusterCenters[cluster].x + (Math.random() - 0.5) * 2;
            const y = clusterCenters[cluster].y + (Math.random() - 0.5) * 2;
            dataPoints.x.push(x);
            dataPoints.y.push(y);
        }
    }
    
    resetAlgorithm();
}

// Initialize with random data on page load
document.addEventListener('DOMContentLoaded', () => {
    addRandomPoints();
    updatePlot(false);
    updateButtonStates();
});