// Simple Neural Network Visualization
// Architecture: 2 inputs -> 4 hidden neurons -> 1 output

let dataPoints = {x: [], y: [], labels: []};
let network = null;
let trainingHistory = {epochs: [], losses: [], gradients: []};
let isTraining = false;
let currentEpoch = 0;

// Neural Network Class
class NeuralNetwork {
    constructor() {
        // Initialize weights with small random values
        // Hidden layer: 2 inputs -> 4 neurons
        this.W1 = this.randomMatrix(2, 4, -1, 1);
        this.b1 = this.randomMatrix(1, 4, -1, 1)[0];

        // Output layer: 4 inputs -> 1 neuron
        this.W2 = this.randomMatrix(4, 1, -1, 1);
        this.b2 = [Math.random() * 2 - 1];

        this.learningRate = 0.1;
    }

    randomMatrix(rows, cols, min, max) {
        const matrix = [];
        for (let i = 0; i < rows; i++) {
            matrix[i] = [];
            for (let j = 0; j < cols; j++) {
                matrix[i][j] = Math.random() * (max - min) + min;
            }
        }
        return matrix;
    }

    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }

    sigmoidDerivative(x) {
        return x * (1 - x);
    }

    // Forward propagation
    forward(input) {
        // Hidden layer
        this.z1 = [];
        for (let i = 0; i < 4; i++) {
            let sum = this.b1[i];
            for (let j = 0; j < 2; j++) {
                sum += input[j] * this.W1[j][i];
            }
            this.z1[i] = this.sigmoid(sum);
        }

        // Output layer
        let sum = this.b2[0];
        for (let i = 0; i < 4; i++) {
            sum += this.z1[i] * this.W2[i][0];
        }
        this.output = this.sigmoid(sum);

        return this.output;
    }

    // Backpropagation
    backward(input, target) {
        // Output layer gradients
        const outputError = this.output - target;
        const outputDelta = outputError * this.sigmoidDerivative(this.output);

        // Hidden layer gradients
        const hiddenError = [];
        const hiddenDelta = [];
        for (let i = 0; i < 4; i++) {
            hiddenError[i] = outputDelta * this.W2[i][0];
            hiddenDelta[i] = hiddenError[i] * this.sigmoidDerivative(this.z1[i]);
        }

        // Store gradients for visualization (before update)
        this.lastGradientMagnitude = 0;

        // Calculate gradient magnitude for output layer
        for (let i = 0; i < 4; i++) {
            const grad = outputDelta * this.z1[i];
            this.lastGradientMagnitude += grad * grad;
        }
        this.lastGradientMagnitude += outputDelta * outputDelta;

        // Calculate gradient magnitude for hidden layer
        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 4; j++) {
                const grad = hiddenDelta[j] * input[i];
                this.lastGradientMagnitude += grad * grad;
            }
        }
        for (let i = 0; i < 4; i++) {
            this.lastGradientMagnitude += hiddenDelta[i] * hiddenDelta[i];
        }

        this.lastGradientMagnitude = Math.sqrt(this.lastGradientMagnitude);

        // Update output layer weights
        for (let i = 0; i < 4; i++) {
            this.W2[i][0] -= this.learningRate * outputDelta * this.z1[i];
        }
        this.b2[0] -= this.learningRate * outputDelta;

        // Update hidden layer weights
        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 4; j++) {
                this.W1[i][j] -= this.learningRate * hiddenDelta[j] * input[i];
            }
        }
        for (let i = 0; i < 4; i++) {
            this.b1[i] -= this.learningRate * hiddenDelta[i];
        }
    }

    // Calculate loss (Binary Cross-Entropy)
    calculateLoss(inputs, targets) {
        let totalLoss = 0;
        for (let i = 0; i < inputs.length; i++) {
            const pred = this.forward(inputs[i]);
            const epsilon = 1e-7; // Prevent log(0)
            totalLoss += -(targets[i] * Math.log(pred + epsilon) +
                          (1 - targets[i]) * Math.log(1 - pred + epsilon));
        }
        return totalLoss / inputs.length;
    }

    // Calculate accuracy
    calculateAccuracy(inputs, targets) {
        let correct = 0;
        for (let i = 0; i < inputs.length; i++) {
            const pred = this.forward(inputs[i]) > 0.5 ? 1 : 0;
            if (pred === targets[i]) correct++;
        }
        return (correct / inputs.length * 100).toFixed(1);
    }

    // Train for one epoch
    trainEpoch(inputs, targets) {
        let totalGradient = 0;
        for (let i = 0; i < inputs.length; i++) {
            this.forward(inputs[i]);
            this.backward(inputs[i], targets[i]);
            totalGradient += this.lastGradientMagnitude;
        }
        return totalGradient / inputs.length; // Return average gradient magnitude
    }
}

// Initialize network
function resetNetwork() {
    network = new NeuralNetwork();
    trainingHistory = {epochs: [], losses: [], gradients: []};
    currentEpoch = 0;
    updateStats();
    updatePlots();
}

// Train for N epochs
async function trainNEpochs(n) {
    if (dataPoints.x.length < 2) {
        alert('Please add at least 2 data points before training!');
        return;
    }

    if (!network) {
        network = new NeuralNetwork();
    }

    // Prepare training data
    const inputs = [];
    for (let i = 0; i < dataPoints.x.length; i++) {
        inputs.push([dataPoints.x[i], dataPoints.y[i]]);
    }
    const targets = dataPoints.labels;

    for (let i = 0; i < n; i++) {
        const avgGradient = network.trainEpoch(inputs, targets);
        currentEpoch++;

        const loss = network.calculateLoss(inputs, targets);
        trainingHistory.epochs.push(currentEpoch);
        trainingHistory.losses.push(loss);
        trainingHistory.gradients.push(avgGradient);
    }

    updateStats();
    updatePlots();
}

// Train one epoch
function trainOneEpoch() {
    trainNEpochs(1);
}

// Train 10 epochs
function train10Epochs() {
    trainNEpochs(10);
}

// Train the network
async function trainNetwork() {
    if (dataPoints.x.length < 2) {
        alert('Please add at least 2 data points before training!');
        return;
    }

    if (!network) {
        network = new NeuralNetwork();
    }

    // Prepare training data
    const inputs = [];
    for (let i = 0; i < dataPoints.x.length; i++) {
        inputs.push([dataPoints.x[i], dataPoints.y[i]]);
    }
    const targets = dataPoints.labels;

    // Train for 500 epochs
    const epochs = 500;
    const updateInterval = 10;

    for (let epoch = 0; epoch < epochs; epoch++) {
        const avgGradient = network.trainEpoch(inputs, targets);
        currentEpoch++;

        if (epoch % updateInterval === 0) {
            const loss = network.calculateLoss(inputs, targets);
            trainingHistory.epochs.push(currentEpoch);
            trainingHistory.losses.push(loss);
            trainingHistory.gradients.push(avgGradient);

            updateStats();
            updatePlots();

            // Small delay to allow UI updates
            if (epoch % 50 === 0) {
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        }
    }

    // Final update
    const finalLoss = network.calculateLoss(inputs, targets);
    const finalGradient = network.lastGradientMagnitude || 0;
    trainingHistory.epochs.push(currentEpoch);
    trainingHistory.losses.push(finalLoss);
    trainingHistory.gradients.push(finalGradient);
    updateStats();
    updatePlots();
}

// Update statistics display
function updateStats() {
    if (!network || dataPoints.x.length < 2) {
        document.getElementById('stat-loss').textContent = '-';
        document.getElementById('stat-accuracy').textContent = '-';
        document.getElementById('stat-epochs').textContent = currentEpoch;
        return;
    }

    const inputs = [];
    for (let i = 0; i < dataPoints.x.length; i++) {
        inputs.push([dataPoints.x[i], dataPoints.y[i]]);
    }
    const targets = dataPoints.labels;

    const loss = network.calculateLoss(inputs, targets);
    const accuracy = network.calculateAccuracy(inputs, targets);

    document.getElementById('stat-loss').textContent = loss.toFixed(4);
    document.getElementById('stat-accuracy').textContent = accuracy + '%';
    document.getElementById('stat-epochs').textContent = currentEpoch;
}

// Update all plots
function updatePlots() {
    updateBoundaryPlot();
    updateLossPlot();
    updateGradientPlot();
}

// Update decision boundary plot
function updateBoundaryPlot() {
    const traces = [];

    // Plot data points
    const class0X = [], class0Y = [];
    const class1X = [], class1Y = [];

    for (let i = 0; i < dataPoints.x.length; i++) {
        if (dataPoints.labels[i] === 0) {
            class0X.push(dataPoints.x[i]);
            class0Y.push(dataPoints.y[i]);
        } else {
            class1X.push(dataPoints.x[i]);
            class1Y.push(dataPoints.y[i]);
        }
    }

    traces.push({
        x: class0X,
        y: class0Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 0',
        marker: { size: 12, color: '#4a90e2', symbol: 'circle' }
    });

    traces.push({
        x: class1X,
        y: class1Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 1',
        marker: { size: 12, color: '#e74c3c', symbol: 'circle' }
    });

    // Draw decision boundary if network is trained
    if (network && dataPoints.x.length > 0) {
        const resolution = 50;
        const xMin = -2, xMax = 2;
        const yMin = -2, yMax = 2;

        const xGrid = [], yGrid = [], zGrid = [];

        for (let i = 0; i < resolution; i++) {
            const x = xMin + (xMax - xMin) * i / (resolution - 1);
            xGrid.push(x);

            const zRow = [];
            for (let j = 0; j < resolution; j++) {
                const y = yMin + (yMax - yMin) * j / (resolution - 1);
                if (i === 0) yGrid.push(y);

                const pred = network.forward([x, y]);
                zRow.push(pred);
            }
            zGrid.push(zRow);
        }

        traces.unshift({
            x: xGrid,
            y: yGrid,
            z: zGrid,
            type: 'contour',
            colorscale: [
                [0, 'rgba(74, 144, 226, 0.3)'],
                [0.5, 'rgba(255, 255, 255, 0.1)'],
                [1, 'rgba(231, 76, 60, 0.3)']
            ],
            showscale: false,
            contours: {
                start: 0,
                end: 1,
                size: 0.1
            },
            line: { width: 1 },
            hoverinfo: 'skip'
        });
    }

    const layout = {
        xaxis: { title: 'X₁', range: [-2, 2], gridcolor: '#f0f0f0' },
        yaxis: { title: 'X₂', range: [-2, 2], gridcolor: '#f0f0f0' },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        hovermode: 'closest',
        showlegend: true,
        legend: { x: 1, xanchor: 'right', y: 1 },
        margin: { l: 50, r: 20, t: 20, b: 50 }
    };

    const config = {
        displayModeBar: false
    };

    Plotly.newPlot('plot-boundary', traces, layout, config);

    // Add click handlers for adding points
    const plotDiv = document.getElementById('plot-boundary');
    plotDiv.on('plotly_click', function(data) {
        const point = data.points[0];
        addDataPoint(point.x, point.y, 0);
    });

    // Right click for class 1
    plotDiv.addEventListener('contextmenu', function(event) {
        event.preventDefault();

        const plotBounds = plotDiv.getBoundingClientRect();
        const xaxis = plotDiv._fullLayout.xaxis;
        const yaxis = plotDiv._fullLayout.yaxis;

        const relX = event.clientX - plotBounds.left;
        const relY = event.clientY - plotBounds.top;

        const xData = xaxis.p2c(relX);
        const yData = yaxis.p2c(relY);

        addDataPoint(xData, yData, 1);
    });
}

// Update loss plot
function updateLossPlot() {
    const trace = {
        x: trainingHistory.epochs,
        y: trainingHistory.losses,
        mode: 'lines',
        type: 'scatter',
        name: 'Training Loss',
        line: { color: '#ff6b35', width: 2 }
    };

    const layout = {
        xaxis: { title: 'Epoch', gridcolor: '#f0f0f0' },
        yaxis: { title: 'Loss (Binary Cross-Entropy)', gridcolor: '#f0f0f0' },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: false,
        margin: { l: 60, r: 20, t: 20, b: 50 }
    };

    const config = {
        displayModeBar: false
    };

    Plotly.newPlot('plot-loss', [trace], layout, config);
}

// Update gradient magnitude plot
function updateGradientPlot() {
    const trace = {
        x: trainingHistory.epochs,
        y: trainingHistory.gradients,
        mode: 'lines',
        type: 'scatter',
        name: 'Gradient Magnitude',
        line: { color: '#9b59b6', width: 2 }
    };

    const layout = {
        xaxis: { title: 'Epoch', gridcolor: '#f0f0f0' },
        yaxis: { title: 'Gradient Magnitude (L2 Norm)', gridcolor: '#f0f0f0' },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: false,
        margin: { l: 60, r: 20, t: 20, b: 50 }
    };

    const config = {
        displayModeBar: false
    };

    Plotly.newPlot('plot-gradient', [trace], layout, config);
}

// Add a data point
function addDataPoint(x, y, label) {
    dataPoints.x.push(x);
    dataPoints.y.push(y);
    dataPoints.labels.push(label);
    updatePlots();
}

// Clear all data
function clearData() {
    dataPoints = {x: [], y: [], labels: []};
    network = null;
    trainingHistory = {epochs: [], losses: [], gradients: []};
    currentEpoch = 0;
    updateStats();
    updatePlots();
}

// Generate circular data (non-linearly separable)
function generateCircularData() {
    clearData();

    const n = 50;
    for (let i = 0; i < n; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const r = Math.random() * 0.5 + 0.3;
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        addDataPoint(x, y, 0);
    }

    for (let i = 0; i < n; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const r = Math.random() * 0.5 + 1.0;
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        addDataPoint(x, y, 1);
    }
}

// Generate XOR data (classic non-linear problem)
function generateXORData() {
    clearData();

    const n = 25;
    const noise = 0.2;

    // Top-right and bottom-left (class 1)
    for (let i = 0; i < n; i++) {
        const x = Math.random() * 1.5 + 0.3 + (Math.random() - 0.5) * noise;
        const y = Math.random() * 1.5 + 0.3 + (Math.random() - 0.5) * noise;
        addDataPoint(x, y, 1);
    }

    for (let i = 0; i < n; i++) {
        const x = Math.random() * 1.5 - 1.8 + (Math.random() - 0.5) * noise;
        const y = Math.random() * 1.5 - 1.8 + (Math.random() - 0.5) * noise;
        addDataPoint(x, y, 1);
    }

    // Top-left and bottom-right (class 0)
    for (let i = 0; i < n; i++) {
        const x = Math.random() * 1.5 - 1.8 + (Math.random() - 0.5) * noise;
        const y = Math.random() * 1.5 + 0.3 + (Math.random() - 0.5) * noise;
        addDataPoint(x, y, 0);
    }

    for (let i = 0; i < n; i++) {
        const x = Math.random() * 1.5 + 0.3 + (Math.random() - 0.5) * noise;
        const y = Math.random() * 1.5 - 1.8 + (Math.random() - 0.5) * noise;
        addDataPoint(x, y, 0);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    network = new NeuralNetwork();
    updatePlots();
    updateStats();
});
