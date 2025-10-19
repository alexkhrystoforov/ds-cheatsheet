// Gradient Descent Interactive Demos
let gdParams = {
    learningRate: 0.1,
    functionType: 'quadratic',
    linregLR: 0.01,
    animationSpeed: 50
};

let gdState = {
    path: [],
    currentX: 0,
    currentY: 0,
    iterations: 0,
    finalLoss: 0,
    converged: false,
    animationTimer: null
};

let linregData = {
    X: [],
    y: [],
    weights: null,
    bias: null,
    lossHistory: []
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    resetGradientDescent();
    generateRegressionData();
});

// ============================================================================
// 2D Gradient Descent Demo
// ============================================================================

function updateLearningRate(value) {
    gdParams.learningRate = parseFloat(value);
    document.getElementById('lr-value').textContent = value;
}

function updateAnimationSpeed(value) {
    gdParams.animationSpeed = parseInt(value);
    document.getElementById('speed-value').textContent = value;
}

function changeFunctionType() {
    gdParams.functionType = document.getElementById('function-select').value;
    resetGradientDescent();
}

// Define test functions
const testFunctions = {
    quadratic: {
        f: (x, y) => x * x + y * y,
        gradX: (x, y) => 2 * x,
        gradY: (x, y) => 2 * y,
        name: 'Quadratic Bowl: f(x,y) = x² + y²'
    },
    rosenbrock: {
        f: (x, y) => (1 - x) ** 2 + 100 * (y - x ** 2) ** 2,
        gradX: (x, y) => -2 * (1 - x) - 400 * x * (y - x ** 2),
        gradY: (x, y) => 200 * (y - x ** 2),
        name: 'Rosenbrock: f(x,y) = (1-x)² + 100(y-x²)²'
    },
    saddle: {
        f: (x, y) => x * x - y * y,
        gradX: (x, y) => 2 * x,
        gradY: (x, y) => -2 * y,
        name: 'Saddle Point: f(x,y) = x² - y²'
    }
};

function resetGradientDescent() {
    // Clear any running animation
    if (gdState.animationTimer) {
        clearTimeout(gdState.animationTimer);
        gdState.animationTimer = null;
    }

    // Random starting point
    gdState.currentX = (Math.random() - 0.5) * 4;
    gdState.currentY = (Math.random() - 0.5) * 4;
    gdState.path = [[gdState.currentX, gdState.currentY]];
    gdState.iterations = 0;
    gdState.finalLoss = 0;
    gdState.converged = false;

    const func = testFunctions[gdParams.functionType];
    gdState.finalLoss = func.f(gdState.currentX, gdState.currentY);

    document.getElementById('stat-iterations').textContent = '0';
    document.getElementById('stat-loss').textContent = gdState.finalLoss.toFixed(6);
    document.getElementById('stat-status').textContent = 'Ready';

    plotGradientDescent();
}

function stepGradientDescent() {
    if (gdState.converged) {
        return;
    }

    const func = testFunctions[gdParams.functionType];
    const lr = gdParams.learningRate;
    const tolerance = 1e-6;
    const maxIterations = 100;

    // Compute gradients
    const gradX = func.gradX(gdState.currentX, gdState.currentY);
    const gradY = func.gradY(gdState.currentX, gdState.currentY);

    // Check convergence
    const gradMagnitude = Math.sqrt(gradX ** 2 + gradY ** 2);
    if (gradMagnitude < tolerance) {
        gdState.converged = true;
        gdState.finalLoss = func.f(gdState.currentX, gdState.currentY);
        document.getElementById('stat-status').textContent = 'Converged';
        return;
    }

    // Update parameters
    gdState.currentX -= lr * gradX;
    gdState.currentY -= lr * gradY;
    gdState.path.push([gdState.currentX, gdState.currentY]);
    gdState.iterations++;

    // Check for divergence
    if (Math.abs(gdState.currentX) > 100 || Math.abs(gdState.currentY) > 100) {
        gdState.converged = true;
        gdState.finalLoss = func.f(gdState.currentX, gdState.currentY);
        document.getElementById('stat-status').textContent = 'Diverged';
        return;
    }

    // Check max iterations
    if (gdState.iterations >= maxIterations) {
        gdState.converged = true;
        gdState.finalLoss = func.f(gdState.currentX, gdState.currentY);
        document.getElementById('stat-status').textContent = 'Max iterations';
        return;
    }

    // Update stats
    gdState.finalLoss = func.f(gdState.currentX, gdState.currentY);
    document.getElementById('stat-iterations').textContent = gdState.iterations;
    document.getElementById('stat-loss').textContent = gdState.finalLoss.toFixed(6);
    document.getElementById('stat-status').textContent = 'Running...';

    plotGradientDescent();
}

function runGradientDescent() {
    // Clear any existing animation
    if (gdState.animationTimer) {
        clearTimeout(gdState.animationTimer);
        gdState.animationTimer = null;
    }

    // Reset if already converged
    if (gdState.converged) {
        resetGradientDescent();
    }

    function animateStep() {
        if (!gdState.converged) {
            stepGradientDescent();
            gdState.animationTimer = setTimeout(animateStep, gdParams.animationSpeed);
        }
    }

    animateStep();
}

function plotGradientDescent() {
    const func = testFunctions[gdParams.functionType];

    // Create contour plot
    const size = 50;
    const range = 5;
    const xValues = [];
    const yValues = [];
    const zValues = [];

    for (let i = 0; i < size; i++) {
        const row = [];
        for (let j = 0; j < size; j++) {
            const x = -range + (2 * range * i) / (size - 1);
            const y = -range + (2 * range * j) / (size - 1);
            row.push(func.f(x, y));
        }
        zValues.push(row);
    }

    for (let i = 0; i < size; i++) {
        xValues.push(-range + (2 * range * i) / (size - 1));
        yValues.push(-range + (2 * range * i) / (size - 1));
    }

    // Contour trace
    const contour = {
        x: xValues,
        y: yValues,
        z: zValues,
        type: 'contour',
        colorscale: 'Viridis',
        showscale: true,
        contours: {
            coloring: 'heatmap'
        }
    };

    // Path trace
    const pathX = gdState.path.map(p => p[0]);
    const pathY = gdState.path.map(p => p[1]);

    const path = {
        x: pathX,
        y: pathY,
        mode: 'lines+markers',
        type: 'scatter',
        name: 'GD Path',
        line: { color: 'red', width: 2 },
        marker: { size: 6, color: 'red' }
    };

    // Starting point
    const start = {
        x: [gdState.path[0][0]],
        y: [gdState.path[0][1]],
        mode: 'markers',
        type: 'scatter',
        name: 'Start',
        marker: { size: 12, color: 'lime', symbol: 'star' }
    };

    // Current point
    const current = {
        x: [gdState.currentX],
        y: [gdState.currentY],
        mode: 'markers',
        type: 'scatter',
        name: 'Current',
        marker: { size: 12, color: 'white', symbol: 'x' }
    };

    const layout = {
        title: {
            text: func.name,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: { title: 'x', gridcolor: '#ecf0f1', range: [-range, range] },
        yaxis: { title: 'y', gridcolor: '#ecf0f1', range: [-range, range] },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('gd-plot', [contour, path, start, current], layout, {responsive: true});
}

// ============================================================================
// Linear Regression with Gradient Descent
// ============================================================================

function updateLinRegLR(value) {
    gdParams.linregLR = parseFloat(value);
    document.getElementById('lr-linreg-value').textContent = value;
}

function generateRegressionData() {
    const n = 50;
    linregData.X = [];
    linregData.y = [];

    // True relationship: y = 2x + 1 + noise
    for (let i = 0; i < n; i++) {
        const x = (Math.random() - 0.5) * 10;
        const noise = (Math.random() - 0.5) * 2;
        const y = 2 * x + 1 + noise;

        linregData.X.push(x);
        linregData.y.push(y);
    }

    // Initialize random weights
    linregData.weights = Math.random() - 0.5;
    linregData.bias = Math.random() - 0.5;
    linregData.lossHistory = [];

    plotLinearRegression();
    plotLoss();
}

function trainLinearRegression() {
    const lr = gdParams.linregLR;
    const epochs = 100;
    const n = linregData.X.length;

    linregData.lossHistory = [];
    let w = Math.random() - 0.5;
    let b = Math.random() - 0.5;

    for (let epoch = 0; epoch < epochs; epoch++) {
        // Forward pass
        let totalLoss = 0;
        let gradW = 0;
        let gradB = 0;

        for (let i = 0; i < n; i++) {
            const x = linregData.X[i];
            const y = linregData.y[i];
            const yPred = w * x + b;

            // Accumulate loss
            totalLoss += (y - yPred) ** 2;

            // Accumulate gradients
            gradW += -2 * (y - yPred) * x;
            gradB += -2 * (y - yPred);
        }

        // Average loss and gradients
        totalLoss /= n;
        gradW /= n;
        gradB /= n;

        linregData.lossHistory.push(totalLoss);

        // Update parameters
        w -= lr * gradW;
        b -= lr * gradB;
    }

    linregData.weights = w;
    linregData.bias = b;

    plotLinearRegression();
    plotLoss();
}

function plotLinearRegression() {
    // Data points
    const dataTrace = {
        x: linregData.X,
        y: linregData.y,
        mode: 'markers',
        type: 'scatter',
        name: 'Data',
        marker: { size: 8, color: '#3498db', opacity: 0.6 }
    };

    // Fitted line
    const xRange = [-5, 5];
    const yRange = xRange.map(x => linregData.weights * x + linregData.bias);

    const lineTrace = {
        x: xRange,
        y: yRange,
        mode: 'lines',
        type: 'scatter',
        name: `y = ${linregData.weights.toFixed(2)}x + ${linregData.bias.toFixed(2)}`,
        line: { color: '#e74c3c', width: 3 }
    };

    const layout = {
        title: {
            text: 'Linear Regression Fit',
            font: { size: 16, color: '#2c3e50' }
        },
        xaxis: { title: 'X', gridcolor: '#ecf0f1' },
        yaxis: { title: 'Y', gridcolor: '#ecf0f1' },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 400
    };

    Plotly.newPlot('linreg-plot', [dataTrace, lineTrace], layout, {responsive: true});
}

function plotLoss() {
    if (linregData.lossHistory.length === 0) {
        const layout = {
            title: {
                text: 'Training Loss',
                font: { size: 16, color: '#2c3e50' }
            },
            xaxis: { title: 'Epoch', gridcolor: '#ecf0f1' },
            yaxis: { title: 'MSE Loss', gridcolor: '#ecf0f1' },
            plot_bgcolor: '#fafafa',
            height: 400
        };
        Plotly.newPlot('loss-plot', [], layout, {responsive: true});
        return;
    }

    const epochs = Array.from({length: linregData.lossHistory.length}, (_, i) => i);

    const lossTrace = {
        x: epochs,
        y: linregData.lossHistory,
        mode: 'lines',
        type: 'scatter',
        name: 'Loss',
        line: { color: '#2ecc71', width: 2 }
    };

    const layout = {
        title: {
            text: 'Training Loss',
            font: { size: 16, color: '#2c3e50' }
        },
        xaxis: { title: 'Epoch', gridcolor: '#ecf0f1' },
        yaxis: { title: 'MSE Loss', gridcolor: '#ecf0f1' },
        showlegend: false,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 400
    };

    Plotly.newPlot('loss-plot', [lossTrace], layout, {responsive: true});
}
