// Logistic Regression Visualization Logic

let dataPoints = {x: [], y: [], labels: []};
let addPointMode = false;
let selectedClass = 0;
let model = {w: 1, b: 0};

// Sigmoid function
function sigmoid(z) {
    return 1 / (1 + Math.exp(-z));
}

// Train logistic regression using gradient descent
function trainLogisticRegression(x, y, iterations = 100, learningRate = 0.1) {
    if (x.length < 2) return {w: 1, b: 0};
    
    let w = Math.random();
    let b = Math.random();
    const n = x.length;
    
    // Normalize x values for better convergence
    const xMean = x.reduce((a, b) => a + b, 0) / n;
    const xStd = Math.sqrt(x.reduce((sum, xi) => sum + (xi - xMean) ** 2, 0) / n) || 1;
    const xNorm = x.map(xi => (xi - xMean) / xStd);
    
    // Gradient descent
    for (let iter = 0; iter < iterations; iter++) {
        let dwSum = 0;
        let dbSum = 0;
        
        for (let i = 0; i < n; i++) {
            const z = w * xNorm[i] + b;
            const pred = sigmoid(z);
            const error = pred - y[i];
            
            dwSum += error * xNorm[i];
            dbSum += error;
        }
        
        w -= learningRate * (dwSum / n);
        b -= learningRate * (dbSum / n);
    }
    
    // Denormalize weights
    const wDenorm = w / xStd;
    const bDenorm = b - w * xMean / xStd;
    
    return {w: wDenorm, b: bDenorm};
}

// Calculate accuracy
function calculateAccuracy(x, y, w, b) {
    let correct = 0;
    for (let i = 0; i < x.length; i++) {
        const prob = sigmoid(w * x[i] + b);
        const pred = prob >= 0.5 ? 1 : 0;
        if (pred === y[i]) correct++;
    }
    return (correct / x.length) * 100;
}

// Update the plot with current data
function updatePlot() {
    const x = dataPoints.x;
    const labels = dataPoints.labels;
    
    // Separate points by class
    const class0X = [];
    const class0Y = [];
    const class1X = [];
    const class1Y = [];
    
    for (let i = 0; i < x.length; i++) {
        if (labels[i] === 0) {
            class0X.push(x[i]);
            class0Y.push(0);
        } else {
            class1X.push(x[i]);
            class1Y.push(1);
        }
    }
    
    const traces = [
        {
            x: class0X,
            y: class0Y,
            mode: 'markers',
            type: 'scatter',
            name: 'Class 0',
            marker: {
                size: 12,
                color: '#4a90e2'
            }
        },
        {
            x: class1X,
            y: class1Y,
            mode: 'markers',
            type: 'scatter',
            name: 'Class 1',
            marker: {
                size: 12,
                color: '#e74c3c'
            }
        }
    ];
    
    // Train model and plot decision boundary if we have data
    if (x.length >= 2 && class0X.length > 0 && class1X.length > 0) {
        model = trainLogisticRegression(x, labels);
        
        // Create sigmoid curve
        const minX = Math.min(...x) - 2;
        const maxX = Math.max(...x) + 2;
        const xRange = [];
        const yProb = [];
        
        for (let xi = minX; xi <= maxX; xi += 0.1) {
            xRange.push(xi);
            yProb.push(sigmoid(model.w * xi + model.b));
        }
        
        traces.push({
            x: xRange,
            y: yProb,
            mode: 'lines',
            type: 'scatter',
            name: 'P(y=1)',
            line: {
                color: '#ff6b35',
                width: 3
            }
        });
        
        // Add decision boundary (where P = 0.5)
        const boundaryX = -model.b / model.w;
        traces.push({
            x: [boundaryX, boundaryX],
            y: [0, 1],
            mode: 'lines',
            type: 'scatter',
            name: 'Decision Boundary',
            line: {
                color: '#333',
                width: 2,
                dash: 'dash'
            }
        });
        
        // Update statistics
        const accuracy = calculateAccuracy(x, labels, model.w, model.b);
        document.getElementById('stat-weight').textContent = model.w.toFixed(3);
        document.getElementById('stat-bias').textContent = model.b.toFixed(3);
        document.getElementById('stat-accuracy').textContent = accuracy.toFixed(1) + '%';
        document.getElementById('stat-points').textContent = x.length;
    } else {
        // Reset statistics if not enough data
        document.getElementById('stat-weight').textContent = '-';
        document.getElementById('stat-bias').textContent = '-';
        document.getElementById('stat-accuracy').textContent = '-';
        document.getElementById('stat-points').textContent = x.length;
    }
    
    const layout = {
        title: '',
        xaxis: {title: 'Feature (x)', gridcolor: '#f0f0f0'},
        yaxis: {title: 'Class / Probability', gridcolor: '#f0f0f0', range: [-0.1, 1.1]},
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
            
            // Calculate relative position
            const relX = event.clientX - plotBounds.left;
            
            // Convert to data coordinates
            const xData = xaxis.p2c(relX);
            
            // Add point with selected class
            dataPoints.x.push(xData);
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

// Reset all data points
function resetData() {
    dataPoints = {x: [], y: [], labels: []};
    updatePlot();
}

// Add random data points for demo
function addRandomPoints() {
    // Add Class 0 points (left side)
    for (let i = 0; i < 10; i++) {
        const x = Math.random() * 3 + 1;
        dataPoints.x.push(x);
        dataPoints.labels.push(0);
    }
    
    // Add Class 1 points (right side)
    for (let i = 0; i < 10; i++) {
        const x = Math.random() * 3 + 6;
        dataPoints.x.push(x);
        dataPoints.labels.push(1);
    }
    
    updatePlot();
}

// Initialize with random data on page load
document.addEventListener('DOMContentLoaded', () => {
    selectClass(0); // Start with class 0 selected
    addRandomPoints();
    updatePlot();
});