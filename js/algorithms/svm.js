// SVM Visualization Logic

let dataPoints = {x: [], y: [], labels: []}; // labels are -1 and +1
let addPointMode = false;
let selectedClass = 0; // 0 maps to -1, 1 maps to +1
let C = 1.0;
let svm = null; // {w: [w1, w2], b: bias, supportVectors: [], iterations: 0}
let animationInterval = null;
let trainingState = null; // For progressive training

// Initialize training state
function initializeTraining(X, y, C) {
    return {
        X: X,
        y: y,
        C: C,
        w: [Math.random() - 0.5, Math.random() - 0.5],
        b: 0,
        iterations: 0,
        learningRate: 0.01
    };
}

// Perform N training iterations
function trainIterations(state, numIterations) {
    const n = state.X.length;
    
    for (let iter = 0; iter < numIterations; iter++) {
        const lr = state.learningRate / (1 + state.iterations / 100);
        
        for (let i = 0; i < n; i++) {
            const xi = state.X[i];
            const yi = state.y[i];
            
            // Compute margin
            const margin = yi * (state.w[0] * xi[0] + state.w[1] * xi[1] + state.b);
            
            if (margin < 1) {
                state.w[0] = state.w[0] - lr * (state.w[0] - state.C * yi * xi[0]);
                state.w[1] = state.w[1] - lr * (state.w[1] - state.C * yi * xi[1]);
                state.b = state.b + lr * state.C * yi;
            } else {
                state.w[0] = state.w[0] - lr * state.w[0];
                state.w[1] = state.w[1] - lr * state.w[1];
            }
        }
        
        state.iterations++;
    }
    
    // Find support vectors
    const supportVectors = [];
    const threshold = 0.1;
    
    for (let i = 0; i < n; i++) {
        const xi = state.X[i];
        const yi = state.y[i];
        const margin = Math.abs(yi * (state.w[0] * xi[0] + state.w[1] * xi[1] + state.b));
        
        if (Math.abs(margin - 1) < threshold || margin < 1) {
            supportVectors.push(i);
        }
    }
    
    return {
        w: state.w,
        b: state.b,
        supportVectors: supportVectors,
        iterations: state.iterations
    };
}

// Simple SVM training using gradient descent (for full training)
function trainSVMSimple(X, y, C, learningRate = 0.01, iterations = 1000) {
    const n = X.length;
    if (n < 2) return null;
    
    // Initialize weights
    let w = [Math.random() - 0.5, Math.random() - 0.5];
    let b = 0;
    
    // Gradient descent
    for (let iter = 0; iter < iterations; iter++) {
        const lr = learningRate / (1 + iter / 100);
        
        for (let i = 0; i < n; i++) {
            const xi = X[i];
            const yi = y[i];
            
            const margin = yi * (w[0] * xi[0] + w[1] * xi[1] + b);
            
            if (margin < 1) {
                w[0] = w[0] - lr * (w[0] - C * yi * xi[0]);
                w[1] = w[1] - lr * (w[1] - C * yi * xi[1]);
                b = b + lr * C * yi;
            } else {
                w[0] = w[0] - lr * w[0];
                w[1] = w[1] - lr * w[1];
            }
        }
    }
    
    // Find support vectors
    const supportVectors = [];
    const threshold = 0.1;
    
    for (let i = 0; i < n; i++) {
        const xi = X[i];
        const yi = y[i];
        const margin = Math.abs(yi * (w[0] * xi[0] + w[1] * xi[1] + b));
        
        if (Math.abs(margin - 1) < threshold || margin < 1) {
            supportVectors.push(i);
        }
    }
    
    return {w, b, supportVectors, iterations: iterations};
}

// Predict using SVM
function predictSVM(svm, x, y) {
    if (!svm) return 0;
    const score = svm.w[0] * x + svm.w[1] * y + svm.b;
    return score >= 0 ? 1 : -1;
}

// Calculate margin width
function calculateMargin(w) {
    const norm = Math.sqrt(w[0] * w[0] + w[1] * w[1]);
    return norm > 0 ? 2 / norm : 0;
}

// Update C parameter
function updateC() {
    C = parseFloat(document.getElementById('c-slider').value);
    document.getElementById('c-value').textContent = C.toFixed(1);
}

// Step training: perform 10 iterations
function stepSVM() {
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    if (x.length < 2) {
        alert('Add at least 2 data points!');
        return;
    }
    
    const hasClass1 = labels.includes(-1);
    const hasClass2 = labels.includes(1);
    
    if (!hasClass1 || !hasClass2) {
        alert('Add points from both classes!');
        return;
    }
    
    // Initialize training state if not exists
    if (!trainingState) {
        const X = [];
        for (let i = 0; i < x.length; i++) {
            X.push([x[i], y[i]]);
        }
        trainingState = initializeTraining(X, labels, C);
    }
    
    // Train for 10 iterations
    svm = trainIterations(trainingState, 10);
    updatePlot();
}

// Train to convergence
function trainSVM() {
    stopAnimation();
    
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    if (x.length < 2) {
        alert('Add at least 2 data points!');
        return;
    }
    
    const hasClass1 = labels.includes(-1);
    const hasClass2 = labels.includes(1);
    
    if (!hasClass1 || !hasClass2) {
        alert('Add points from both classes!');
        return;
    }
    
    // Prepare data
    const X = [];
    for (let i = 0; i < x.length; i++) {
        X.push([x[i], y[i]]);
    }
    
    // Train SVM to convergence
    trainingState = null;
    svm = trainSVMSimple(X, labels, C);
    
    updatePlot();
}

// Reset SVM (keep data)
function resetSVM() {
    stopAnimation();
    svm = null;
    trainingState = null;
    document.getElementById('stat-sv').textContent = '-';
    document.getElementById('stat-margin').textContent = '-';
    document.getElementById('stat-iterations').textContent = '-';
    document.getElementById('stat-accuracy').textContent = '-';
    updatePlot();
}

// Start animation
function startAnimation() {
    stopAnimation();
    
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    if (x.length < 2) {
        alert('Add at least 2 data points!');
        return;
    }
    
    const hasClass1 = labels.includes(-1);
    const hasClass2 = labels.includes(1);
    
    if (!hasClass1 || !hasClass2) {
        alert('Add points from both classes!');
        return;
    }
    
    // Initialize if needed
    if (!trainingState) {
        const X = [];
        for (let i = 0; i < x.length; i++) {
            X.push([x[i], y[i]]);
        }
        trainingState = initializeTraining(X, labels, C);
    }
    
    const btn = document.getElementById('animate-btn');
    btn.textContent = '⏸ Pause';
    btn.onclick = stopAnimation;
    
    animationInterval = setInterval(() => {
        if (trainingState.iterations >= 1000) {
            stopAnimation();
            return;
        }
        stepSVM();
    }, 100); // 100ms per 10 iterations
}

// Stop animation
function stopAnimation() {
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
    
    const btn = document.getElementById('animate-btn');
    btn.textContent = '▶ Animate Training';
    btn.onclick = startAnimation;
}

// Update the plot
function updatePlot() {
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    if (x.length === 0) {
        // Show empty plot with no data
        const traces = [];
        
        const layout = {
            title: '',
            xaxis: {title: 'Feature X', gridcolor: '#f0f0f0', range: [0, 10]},
            yaxis: {title: 'Feature Y', gridcolor: '#f0f0f0', range: [0, 10]},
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
        attachClickHandler();
        return;
    }
    
    const traces = [];
    
    // Generate decision boundary if SVM is trained
    if (svm) {
        const minX = Math.min(...x) - 2;
        const maxX = Math.max(...x) + 2;
        const minY = Math.min(...y) - 2;
        const maxY = Math.max(...y) + 2;
        
        const resolution = 100;
        const stepX = (maxX - minX) / resolution;
        const stepY = (maxY - minY) / resolution;
        
        const class1X = [], class1Y = [];
        const class2X = [], class2Y = [];
        
        for (let i = 0; i <= resolution; i++) {
            for (let j = 0; j <= resolution; j++) {
                const px = minX + i * stepX;
                const py = minY + j * stepY;
                const pred = predictSVM(svm, px, py);
                
                if (pred === -1) {
                    class1X.push(px);
                    class1Y.push(py);
                } else {
                    class2X.push(px);
                    class2Y.push(py);
                }
            }
        }
        
        // Add background regions
        traces.push({
            x: class1X,
            y: class1Y,
            mode: 'markers',
            type: 'scatter',
            name: 'Class -1 Region',
            marker: {
                size: 3,
                color: '#4a90e2',
                opacity: 0.1
            },
            showlegend: false,
            hoverinfo: 'skip'
        });
        
        traces.push({
            x: class2X,
            y: class2Y,
            mode: 'markers',
            type: 'scatter',
            name: 'Class +1 Region',
            marker: {
                size: 3,
                color: '#e74c3c',
                opacity: 0.1
            },
            showlegend: false,
            hoverinfo: 'skip'
        });
        
        // Draw decision boundary and margins if enabled
        const showMargin = document.getElementById('show-margin-check').checked;
        
        if (showMargin) {
            const w = svm.w;
            const b = svm.b;
            
            if (Math.abs(w[1]) > 0.001) {
                const boundaryX = [minX, maxX];
                const boundaryY = boundaryX.map(xi => -(w[0] * xi + b) / w[1]);
                
                traces.push({
                    x: boundaryX,
                    y: boundaryY,
                    mode: 'lines',
                    type: 'scatter',
                    name: 'Decision Boundary',
                    line: {
                        color: '#000',
                        width: 3
                    }
                });
                
                const margin1Y = boundaryX.map(xi => -(w[0] * xi + b - 1) / w[1]);
                const margin2Y = boundaryX.map(xi => -(w[0] * xi + b + 1) / w[1]);
                
                traces.push({
                    x: boundaryX,
                    y: margin1Y,
                    mode: 'lines',
                    type: 'scatter',
                    name: 'Margin +1',
                    line: {
                        color: '#e74c3c',
                        width: 2,
                        dash: 'dash'
                    }
                });
                
                traces.push({
                    x: boundaryX,
                    y: margin2Y,
                    mode: 'lines',
                    type: 'scatter',
                    name: 'Margin -1',
                    line: {
                        color: '#4a90e2',
                        width: 2,
                        dash: 'dash'
                    }
                });
            }
        }
        
        // Update statistics
        const margin = calculateMargin(svm.w);
        document.getElementById('stat-sv').textContent = svm.supportVectors.length;
        document.getElementById('stat-margin').textContent = margin.toFixed(3);
        document.getElementById('stat-iterations').textContent = svm.iterations || '-';
        
        // Calculate accuracy
        let correct = 0;
        for (let i = 0; i < x.length; i++) {
            const pred = predictSVM(svm, x[i], y[i]);
            if (pred === labels[i]) correct++;
        }
        const accuracy = (correct / x.length * 100).toFixed(1);
        document.getElementById('stat-accuracy').textContent = accuracy + '%';
    } else {
        // Reset statistics
        document.getElementById('stat-sv').textContent = '-';
        document.getElementById('stat-margin').textContent = '-';
        document.getElementById('stat-iterations').textContent = '-';
        document.getElementById('stat-accuracy').textContent = '-';
    }
    
    // Separate data points by class
    const c1X = [], c1Y = [], c2X = [], c2Y = [];
    const svX = [], svY = [];
    
    for (let i = 0; i < x.length; i++) {
        if (svm && svm.supportVectors.includes(i)) {
            svX.push(x[i]);
            svY.push(y[i]);
        } else if (labels[i] === -1) {
            c1X.push(x[i]);
            c1Y.push(y[i]);
        } else {
            c2X.push(x[i]);
            c2Y.push(y[i]);
        }
    }
    
    // Add regular points
    traces.push({
        x: c1X,
        y: c1Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class -1',
        marker: {
            size: 12,
            color: '#4a90e2',
            line: {color: '#fff', width: 2}
        }
    });
    
    traces.push({
        x: c2X,
        y: c2Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class +1',
        marker: {
            size: 12,
            color: '#e74c3c',
            line: {color: '#fff', width: 2}
        }
    });
    
    // Add support vectors with special styling
    if (svX.length > 0) {
        traces.push({
            x: svX,
            y: svY,
            mode: 'markers',
            type: 'scatter',
            name: 'Support Vectors',
            marker: {
                size: 16,
                color: '#ff6b35',
                symbol: 'circle',
                line: {
                    color: '#000',
                    width: 3
                }
            }
        });
    }
    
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
    attachClickHandler();
}

// Attach click handler for adding points
function attachClickHandler() {
    const plotDiv = document.getElementById('plot');
    const plotElement = plotDiv.querySelector('.plotly');
    
    if (plotElement) {
        plotElement.onclick = function(event) {
            if (!addPointMode) return;
            
            const plotBounds = plotDiv.querySelector('.bg').getBoundingClientRect();
            const xaxis = plotDiv._fullLayout.xaxis;
            const yaxis = plotDiv._fullLayout.yaxis;
            
            const relX = event.clientX - plotBounds.left;
            const relY = event.clientY - plotBounds.top;
            
            const xData = xaxis.p2c(relX);
            const yData = yaxis.p2c(relY);
            
            dataPoints.x.push(xData);
            dataPoints.y.push(yData);
            dataPoints.labels.push(selectedClass === 0 ? -1 : 1);
            
            // Reset SVM when adding new points
            svm = null;
            trainingState = null;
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
    stopAnimation();
    dataPoints = {x: [], y: [], labels: []};
    svm = null;
    trainingState = null;
    document.getElementById('stat-sv').textContent = '-';
    document.getElementById('stat-margin').textContent = '-';
    document.getElementById('stat-iterations').textContent = '-';
    document.getElementById('stat-accuracy').textContent = '-';
    
    const plotDiv = document.getElementById('plot');
    if (plotDiv) {
        Plotly.purge(plotDiv);
    }
}

// Add random data points
function addRandomPoints() {
    // Class -1 (left-bottom cluster)
    for (let i = 0; i < 15; i++) {
        const x = Math.random() * 3 + 1;
        const y = Math.random() * 3 + 1;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
        dataPoints.labels.push(-1);
    }
    
    // Class +1 (right-top cluster)
    for (let i = 0; i < 15; i++) {
        const x = Math.random() * 3 + 6;
        const y = Math.random() * 3 + 6;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
        dataPoints.labels.push(1);
    }
    
    updatePlot();
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    selectClass(0);
    addRandomPoints();
    updatePlot();
});