// K-Nearest Neighbors Visualization Logic

let dataPoints = {x: [], y: [], labels: []};
let addPointMode = false;
let selectedClass = 0;
let k = 3;

// Calculate Euclidean distance
function euclideanDistance(x1, y1, x2, y2) {
    return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

// KNN prediction for a single point
function knnPredict(x, y, trainX, trainY, trainLabels, k) {
    if (trainX.length === 0) return 0;
    
    // Calculate distances to all training points
    const distances = [];
    for (let i = 0; i < trainX.length; i++) {
        const dist = euclideanDistance(x, y, trainX[i], trainY[i]);
        distances.push({dist: dist, label: trainLabels[i], index: i});
    }
    
    // Sort by distance and take K nearest
    distances.sort((a, b) => a.dist - b.dist);
    const kNearest = distances.slice(0, Math.min(k, distances.length));
    
    // Count votes
    const votes = {};
    for (const neighbor of kNearest) {
        votes[neighbor.label] = (votes[neighbor.label] || 0) + 1;
    }
    
    // Return majority class and nearest neighbors
    let maxVotes = -1;
    let predictedClass = 0;
    for (const [label, count] of Object.entries(votes)) {
        if (count > maxVotes) {
            maxVotes = count;
            predictedClass = parseInt(label);
        }
    }
    
    return {prediction: predictedClass, neighbors: kNearest};
}

// Generate decision boundary grid
function generateDecisionBoundary(trainX, trainY, trainLabels, k, resolution = 50) {
    if (trainX.length === 0) return null;
    
    const minX = Math.min(...trainX) - 1;
    const maxX = Math.max(...trainX) + 1;
    const minY = Math.min(...trainY) - 1;
    const maxY = Math.max(...trainY) + 1;
    
    const stepX = (maxX - minX) / resolution;
    const stepY = (maxY - minY) / resolution;
    
    const gridX = [];
    const gridY = [];
    const predictions = [];
    
    for (let i = 0; i <= resolution; i++) {
        for (let j = 0; j <= resolution; j++) {
            const x = minX + i * stepX;
            const y = minY + j * stepY;
            const result = knnPredict(x, y, trainX, trainY, trainLabels, k);
            
            gridX.push(x);
            gridY.push(y);
            predictions.push(result.prediction);
        }
    }
    
    return {gridX, gridY, predictions, minX, maxX, minY, maxY};
}

// Update K value from slider
function updateK() {
    k = parseInt(document.getElementById('k-slider').value);
    document.getElementById('k-value').textContent = k;
    document.getElementById('stat-k').textContent = k;
}

// Update the plot
function updatePlot() {
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    const traces = [];
    
    // Generate decision boundary if we have data
    if (x.length > 0) {
        const boundary = generateDecisionBoundary(x, y, labels, k, 100);
        
        if (boundary) {
            // Create contour for decision boundary
            const class0X = [];
            const class0Y = [];
            const class1X = [];
            const class1Y = [];
            
            for (let i = 0; i < boundary.gridX.length; i++) {
                if (boundary.predictions[i] === 0) {
                    class0X.push(boundary.gridX[i]);
                    class0Y.push(boundary.gridY[i]);
                } else {
                    class1X.push(boundary.gridX[i]);
                    class1Y.push(boundary.gridY[i]);
                }
            }
            
            // Add background regions
            traces.push({
                x: class0X,
                y: class0Y,
                mode: 'markers',
                type: 'scatter',
                name: 'Class 0 Region',
                marker: {
                    size: 3,
                    color: '#4a90e2',
                    opacity: 0.3
                },
                showlegend: false,
                hoverinfo: 'skip'
            });
            
            traces.push({
                x: class1X,
                y: class1Y,
                mode: 'markers',
                type: 'scatter',
                name: 'Class 1 Region',
                marker: {
                    size: 3,
                    color: '#e74c3c',
                    opacity: 0.3
                },
                showlegend: false,
                hoverinfo: 'skip'
            });
        }
    }
    
    // Show nearest neighbors if checkbox is checked
    const showNeighbors = document.getElementById('show-neighbors-check').checked;
    if (showNeighbors && x.length > 0) {
        // For visualization, show neighbors of center point
        const centerX = (Math.min(...x) + Math.max(...x)) / 2;
        const centerY = (Math.min(...y) + Math.max(...y)) / 2;
        
        const result = knnPredict(centerX, centerY, x, y, labels, k);
        
        // Draw lines to K nearest neighbors
        for (const neighbor of result.neighbors) {
            traces.push({
                x: [centerX, x[neighbor.index]],
                y: [centerY, y[neighbor.index]],
                mode: 'lines',
                type: 'scatter',
                line: {
                    color: '#95a5a6',
                    width: 1,
                    dash: 'dot'
                },
                showlegend: false,
                hoverinfo: 'skip'
            });
        }
        
        // Mark the query point
        traces.push({
            x: [centerX],
            y: [centerY],
            mode: 'markers',
            type: 'scatter',
            name: 'Query Point',
            marker: {
                size: 15,
                color: result.prediction === 0 ? '#4a90e2' : '#e74c3c',
                symbol: 'star',
                line: {
                    color: '#000',
                    width: 2
                }
            }
        });
    }
    
    // Separate training points by class
    const class0X = [];
    const class0Y = [];
    const class1X = [];
    const class1Y = [];
    
    for (let i = 0; i < x.length; i++) {
        if (labels[i] === 0) {
            class0X.push(x[i]);
            class0Y.push(y[i]);
        } else {
            class1X.push(x[i]);
            class1Y.push(y[i]);
        }
    }
    
    // Add training points
    traces.push({
        x: class0X,
        y: class0Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 0',
        marker: {
            size: 12,
            color: '#4a90e2',
            line: {
                color: '#fff',
                width: 2
            }
        }
    });
    
    traces.push({
        x: class1X,
        y: class1Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 1',
        marker: {
            size: 12,
            color: '#e74c3c',
            line: {
                color: '#fff',
                width: 2
            }
        }
    });
    
    // Update statistics
    document.getElementById('stat-class0').textContent = class0X.length;
    document.getElementById('stat-class1').textContent = class1X.length;
    document.getElementById('stat-total').textContent = x.length;
    
    const layout = {
        title: '',
        xaxis: {title: 'Feature X', gridcolor: '#f0f0f0'},
        yaxis: {title: 'Feature Y', gridcolor: '#f0f0f0'},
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
            
            // Add point with selected class
            dataPoints.x.push(xData);
            dataPoints.y.push(yData);
            dataPoints.labels.push(selectedClass);
            updatePlot();
        };
    }
}

// Select which class to add
function selectClass(classNum) {
    selectedClass = classNum;
    const btn0 = document.getElementById('class-0-btn');
    const btn1 = document.getElementById('class-1-btn');
    
    if (classNum === 0) {
        btn0.style.border = '3px solid #000';
        btn1.style.border = 'none';
    } else {
        btn1.style.border = '3px solid #000';
        btn0.style.border = 'none';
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
    dataPoints = {x: [], y: [], labels: []};
    updatePlot();
}

// Add random data points
function addRandomPoints() {
    // Class 0 - bottom-left cluster
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * 3 + 1;
        const y = Math.random() * 3 + 1;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
        dataPoints.labels.push(0);
    }
    
    // Class 1 - top-right cluster
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * 3 + 6;
        const y = Math.random() * 3 + 6;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
        dataPoints.labels.push(1);
    }
    
    updatePlot();
}

// Initialize with random data on page load
document.addEventListener('DOMContentLoaded', () => {
    selectClass(0);
    addRandomPoints();
    updatePlot();
});