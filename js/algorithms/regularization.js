// Regularization Interactive Demos
let regData = {
    trainX: [],
    trainY: [],
    testX: [],
    testY: []
};

let regParams = {
    degree: 5,
    l1Lambda: 0.01,
    l2Lambda: 0.01,
    dropoutRate: 0.5,
    patience: 5
};

let dropoutState = {
    epoch: 0,
    network: null,
    history: []
};

let earlyStoppingState = {
    trainLoss: [],
    valLoss: [],
    bestEpoch: 0,
    stoppedEpoch: 0
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    generateData();
    initializeDropout();
    initializeEarlyStopping();
});

// ============================================================================
// L1/L2 Regularization Demo
// ============================================================================

function generateData() {
    const n = 50;
    regData.trainX = [];
    regData.trainY = [];
    regData.testX = [];
    regData.testY = [];

    // True function: y = sin(2πx) + noise
    for (let i = 0; i < n; i++) {
        const x = Math.random();
        const yTrue = Math.sin(2 * Math.PI * x);
        const noise = (Math.random() - 0.5) * 0.3;
        regData.trainX.push(x);
        regData.trainY.push(yTrue + noise);
    }

    // Test data (more points for smooth curve)
    for (let i = 0; i < 100; i++) {
        const x = i / 99;
        const yTrue = Math.sin(2 * Math.PI * x);
        const noise = (Math.random() - 0.5) * 0.1;
        regData.testX.push(x);
        regData.testY.push(yTrue + noise);
    }

    trainAndPlotModels();
}

function updateDegree(value) {
    regParams.degree = parseInt(value);
    document.getElementById('degree-value').textContent = value;
    trainAndPlotModels();
}

function updateL1Lambda(value) {
    regParams.l1Lambda = parseFloat(value);
    document.getElementById('l1-lambda-value').textContent = value;
    trainAndPlotModels();
}

function updateL2Lambda(value) {
    regParams.l2Lambda = parseFloat(value);
    document.getElementById('l2-lambda-value').textContent = value;
    trainAndPlotModels();
}

function polynomialFeatures(x, degree) {
    const features = [1]; // bias term
    for (let d = 1; d <= degree; d++) {
        features.push(Math.pow(x, d));
    }
    return features;
}

function createFeatureMatrix(xArray, degree) {
    return xArray.map(x => polynomialFeatures(x, degree));
}

// No regularization
function fitOLS(X, y) {
    const n = X.length;
    const m = X[0].length;

    // Calculate X^T X
    const XtX = [];
    for (let i = 0; i < m; i++) {
        XtX[i] = [];
        for (let j = 0; j < m; j++) {
            let sum = 0;
            for (let k = 0; k < n; k++) {
                sum += X[k][i] * X[k][j];
            }
            XtX[i][j] = sum;
        }
    }

    // Calculate X^T y
    const Xty = [];
    for (let i = 0; i < m; i++) {
        let sum = 0;
        for (let k = 0; k < n; k++) {
            sum += X[k][i] * y[k];
        }
        Xty[i] = sum;
    }

    return solveLinearSystem(XtX, Xty);
}

// L2 (Ridge) Regression
function fitRidge(X, y, lambda) {
    const n = X.length;
    const m = X[0].length;

    // Calculate X^T X + λI
    const XtX = [];
    for (let i = 0; i < m; i++) {
        XtX[i] = [];
        for (let j = 0; j < m; j++) {
            let sum = 0;
            for (let k = 0; k < n; k++) {
                sum += X[k][i] * X[k][j];
            }
            // Add λ to diagonal
            if (i === j) {
                sum += lambda;
            }
            XtX[i][j] = sum;
        }
    }

    // Calculate X^T y
    const Xty = [];
    for (let i = 0; i < m; i++) {
        let sum = 0;
        for (let k = 0; k < n; k++) {
            sum += X[k][i] * y[k];
        }
        Xty[i] = sum;
    }

    return solveLinearSystem(XtX, Xty);
}

// L1 (Lasso) Regression using coordinate descent
function fitLasso(X, y, lambda, maxIter = 200) {
    const n = X.length;
    const m = X[0].length;
    let w = new Array(m).fill(0);

    // Compute X^T X diagonal
    const XtX_diag = [];
    for (let j = 0; j < m; j++) {
        let sum = 0;
        for (let i = 0; i < n; i++) {
            sum += X[i][j] * X[i][j];
        }
        XtX_diag[j] = sum;
    }

    for (let iter = 0; iter < maxIter; iter++) {
        for (let j = 0; j < m; j++) {
            // Compute residual without feature j
            const residual = [];
            for (let i = 0; i < n; i++) {
                let pred = 0;
                for (let k = 0; k < m; k++) {
                    if (k !== j) {
                        pred += X[i][k] * w[k];
                    }
                }
                residual.push(y[i] - pred);
            }

            // Compute rho = X_j^T * residual
            let rho = 0;
            for (let i = 0; i < n; i++) {
                rho += X[i][j] * residual[i];
            }

            // Soft thresholding
            if (rho < -lambda / 2) {
                w[j] = (rho + lambda / 2) / XtX_diag[j];
            } else if (rho > lambda / 2) {
                w[j] = (rho - lambda / 2) / XtX_diag[j];
            } else {
                w[j] = 0;
            }
        }
    }

    return w;
}

function solveLinearSystem(A, b) {
    const n = A.length;
    const Acopy = A.map(row => [...row]);
    const bcopy = [...b];

    // Gaussian elimination
    for (let i = 0; i < n; i++) {
        // Find pivot
        let maxRow = i;
        for (let k = i + 1; k < n; k++) {
            if (Math.abs(Acopy[k][i]) > Math.abs(Acopy[maxRow][i])) {
                maxRow = k;
            }
        }

        [Acopy[i], Acopy[maxRow]] = [Acopy[maxRow], Acopy[i]];
        [bcopy[i], bcopy[maxRow]] = [bcopy[maxRow], bcopy[i]];

        // Eliminate
        for (let k = i + 1; k < n; k++) {
            const factor = Acopy[k][i] / Acopy[i][i];
            for (let j = i; j < n; j++) {
                Acopy[k][j] -= factor * Acopy[i][j];
            }
            bcopy[k] -= factor * bcopy[i];
        }
    }

    // Back substitution
    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) {
        x[i] = bcopy[i];
        for (let j = i + 1; j < n; j++) {
            x[i] -= Acopy[i][j] * x[j];
        }
        x[i] /= Acopy[i][i];
    }

    return x;
}

function predict(X, weights) {
    return X.map(row => {
        let sum = 0;
        for (let i = 0; i < row.length; i++) {
            sum += row[i] * weights[i];
        }
        return sum;
    });
}

function calculateMSE(yTrue, yPred) {
    const n = yTrue.length;
    let sum = 0;
    for (let i = 0; i < n; i++) {
        sum += Math.pow(yTrue[i] - yPred[i], 2);
    }
    return sum / n;
}

function trainAndPlotModels() {
    const degree = regParams.degree;

    // Create feature matrices
    const XTrain = createFeatureMatrix(regData.trainX, degree);
    const XTest = createFeatureMatrix(regData.testX, degree);

    // Train models
    const weightsNone = fitOLS(XTrain, regData.trainY);
    const weightsL1 = fitLasso(XTrain, regData.trainY, regParams.l1Lambda);
    const weightsL2 = fitRidge(XTrain, regData.trainY, regParams.l2Lambda);

    // Predictions
    const predNone = predict(XTest, weightsNone);
    const predL1 = predict(XTest, weightsL1);
    const predL2 = predict(XTest, weightsL2);

    // Calculate MSE on test set
    const mseNone = calculateMSE(regData.testY, predNone);
    const mseL1 = calculateMSE(regData.testY, predL1);
    const mseL2 = calculateMSE(regData.testY, predL2);

    // Count non-zero weights for L1
    const nonZeroL1 = weightsL1.filter(w => Math.abs(w) > 1e-5).length;

    // Update stats
    document.getElementById('stat-none').textContent = mseNone.toFixed(4);
    document.getElementById('stat-l1').textContent = mseL1.toFixed(4);
    document.getElementById('stat-l2').textContent = mseL2.toFixed(4);
    document.getElementById('stat-l1-sparsity').textContent = `${nonZeroL1}/${degree + 1}`;

    // Plot
    const traceData = {
        x: regData.trainX,
        y: regData.trainY,
        mode: 'markers',
        type: 'scatter',
        name: 'Training Data',
        marker: { size: 8, color: '#34495e', opacity: 0.6 }
    };

    const traceTrue = {
        x: regData.testX,
        y: regData.testY.map((_, i) => Math.sin(2 * Math.PI * regData.testX[i])),
        mode: 'lines',
        type: 'scatter',
        name: 'True Function',
        line: { color: '#95a5a6', width: 2, dash: 'dot' }
    };

    const traceNone = {
        x: regData.testX,
        y: predNone,
        mode: 'lines',
        type: 'scatter',
        name: `No Reg (MSE=${mseNone.toFixed(3)})`,
        line: { color: '#e74c3c', width: 2 }
    };

    const traceL1 = {
        x: regData.testX,
        y: predL1,
        mode: 'lines',
        type: 'scatter',
        name: `L1 (MSE=${mseL1.toFixed(3)})`,
        line: { color: '#3498db', width: 2 }
    };

    const traceL2 = {
        x: regData.testX,
        y: predL2,
        mode: 'lines',
        type: 'scatter',
        name: `L2 (MSE=${mseL2.toFixed(3)})`,
        line: { color: '#2ecc71', width: 2 }
    };

    const layout = {
        title: {
            text: `Polynomial Regression (degree=${degree}) with Regularization`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: { title: 'X', gridcolor: '#ecf0f1' },
        yaxis: { title: 'Y', gridcolor: '#ecf0f1' },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('reg-plot', [traceData, traceTrue, traceNone, traceL1, traceL2], layout, {responsive: true});
}

// ============================================================================
// Dropout Demo
// ============================================================================

function initializeDropout() {
    dropoutState.epoch = 0;
    dropoutState.network = {
        layer1: new Array(10).fill(1),
        layer2: new Array(10).fill(1),
        layer3: new Array(10).fill(1)
    };
    dropoutState.history = [];
    plotDropout();
}

function resetDropout() {
    initializeDropout();
}

function updateDropoutRate(value) {
    regParams.dropoutRate = parseFloat(value);
    document.getElementById('dropout-rate-value').textContent = value;
}

function demonstrateDropout() {
    dropoutState.epoch++;

    // Apply dropout to each layer
    const rate = regParams.dropoutRate;

    const layer1Active = dropoutState.network.layer1.map(() => Math.random() > rate ? 1 : 0);
    const layer2Active = dropoutState.network.layer2.map(() => Math.random() > rate ? 1 : 0);
    const layer3Active = dropoutState.network.layer3.map(() => Math.random() > rate ? 1 : 0);

    // Count active neurons
    const active1 = layer1Active.filter(x => x === 1).length;
    const active2 = layer2Active.filter(x => x === 1).length;
    const active3 = layer3Active.filter(x => x === 1).length;

    dropoutState.history.push({
        epoch: dropoutState.epoch,
        layer1: active1,
        layer2: active2,
        layer3: active3
    });

    // Update visualization
    plotDropout(layer1Active, layer2Active, layer3Active);
}

function plotDropout(layer1 = null, layer2 = null, layer3 = null) {
    if (!layer1) {
        // Initial state - all active
        layer1 = new Array(10).fill(1);
        layer2 = new Array(10).fill(1);
        layer3 = new Array(10).fill(1);
    }

    const createLayerTrace = (layerActive, layerNum, xOffset) => {
        const active = [];
        const inactive = [];

        layerActive.forEach((isActive, i) => {
            const point = {
                x: xOffset,
                y: i,
                marker: { size: 20, color: isActive ? '#2ecc71' : '#e74c3c' }
            };

            if (isActive) {
                active.push(point);
            } else {
                inactive.push(point);
            }
        });

        return [
            {
                x: active.map(p => p.x),
                y: active.map(p => p.y),
                mode: 'markers',
                type: 'scatter',
                name: `Layer ${layerNum} (Active)`,
                marker: { size: 20, color: '#2ecc71' },
                showlegend: layerNum === 1
            },
            {
                x: inactive.map(p => p.x),
                y: inactive.map(p => p.y),
                mode: 'markers',
                type: 'scatter',
                name: `Layer ${layerNum} (Dropped)`,
                marker: { size: 20, color: '#e74c3c', opacity: 0.3 },
                showlegend: layerNum === 1
            }
        ];
    };

    const traces = [
        ...createLayerTrace(layer1, 1, 0),
        ...createLayerTrace(layer2, 2, 1),
        ...createLayerTrace(layer3, 3, 2)
    ];

    const layout = {
        title: {
            text: `Dropout Visualization (Epoch ${dropoutState.epoch}, Rate=${regParams.dropoutRate})`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Layer',
            tickvals: [0, 1, 2],
            ticktext: ['Input Layer', 'Hidden Layer', 'Output Layer'],
            gridcolor: '#ecf0f1',
            range: [-0.5, 2.5]
        },
        yaxis: {
            title: 'Neuron Index',
            gridcolor: '#ecf0f1'
        },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('dropout-plot', traces, layout, {responsive: true});
}

// ============================================================================
// Early Stopping Demo
// ============================================================================

function initializeEarlyStopping() {
    earlyStoppingState.trainLoss = [];
    earlyStoppingState.valLoss = [];
    earlyStoppingState.bestEpoch = 0;
    earlyStoppingState.stoppedEpoch = 0;

    document.getElementById('best-epoch').textContent = '-';
    document.getElementById('stopped-epoch').textContent = '-';
    document.getElementById('best-val-loss').textContent = '-';

    plotEarlyStopping();
}

function resetEarlyStopping() {
    initializeEarlyStopping();
}

function updatePatience(value) {
    regParams.patience = parseInt(value);
    document.getElementById('patience-value').textContent = value;
}

function trainWithEarlyStopping() {
    earlyStoppingState.trainLoss = [];
    earlyStoppingState.valLoss = [];

    const maxEpochs = 100;
    let bestValLoss = Infinity;
    let bestEpoch = 0;
    let patience = regParams.patience;
    let waitCount = 0;
    let stoppedEpoch = maxEpochs;

    // Simulate training curve
    for (let epoch = 1; epoch <= maxEpochs; epoch++) {
        // Training loss decreases monotonically
        const trainLoss = 2.0 * Math.exp(-0.05 * epoch) + 0.1 + Math.random() * 0.05;

        // Validation loss decreases then increases (overfitting)
        let valLoss;
        if (epoch < 30) {
            valLoss = 2.5 * Math.exp(-0.04 * epoch) + 0.3 + Math.random() * 0.1;
        } else {
            valLoss = 0.3 + 0.01 * (epoch - 30) + Math.random() * 0.15;
        }

        earlyStoppingState.trainLoss.push(trainLoss);
        earlyStoppingState.valLoss.push(valLoss);

        // Early stopping logic
        if (valLoss < bestValLoss) {
            bestValLoss = valLoss;
            bestEpoch = epoch;
            waitCount = 0;
        } else {
            waitCount++;
            if (waitCount >= patience) {
                stoppedEpoch = epoch;
                break;
            }
        }
    }

    earlyStoppingState.bestEpoch = bestEpoch;
    earlyStoppingState.stoppedEpoch = stoppedEpoch;

    // Update stats
    document.getElementById('best-epoch').textContent = bestEpoch;
    document.getElementById('stopped-epoch').textContent = stoppedEpoch;
    document.getElementById('best-val-loss').textContent = bestValLoss.toFixed(4);

    plotEarlyStopping();
}

function plotEarlyStopping() {
    const epochs = Array.from({length: earlyStoppingState.trainLoss.length}, (_, i) => i + 1);

    const traceTrain = {
        x: epochs,
        y: earlyStoppingState.trainLoss,
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Training Loss',
        line: { color: '#3498db', width: 2 },
        marker: { size: 6 }
    };

    const traceVal = {
        x: epochs,
        y: earlyStoppingState.valLoss,
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Validation Loss',
        line: { color: '#e74c3c', width: 2 },
        marker: { size: 6 }
    };

    const traces = [traceTrain, traceVal];

    // Add vertical line at best epoch
    if (earlyStoppingState.bestEpoch > 0) {
        traces.push({
            x: [earlyStoppingState.bestEpoch, earlyStoppingState.bestEpoch],
            y: [0, Math.max(...earlyStoppingState.valLoss)],
            mode: 'lines',
            type: 'scatter',
            name: 'Best Epoch',
            line: { color: '#2ecc71', width: 2, dash: 'dash' }
        });
    }

    // Add vertical line at stopped epoch
    if (earlyStoppingState.stoppedEpoch > 0 && earlyStoppingState.stoppedEpoch < 100) {
        traces.push({
            x: [earlyStoppingState.stoppedEpoch, earlyStoppingState.stoppedEpoch],
            y: [0, Math.max(...earlyStoppingState.valLoss)],
            mode: 'lines',
            type: 'scatter',
            name: 'Stopped Epoch',
            line: { color: '#9b59b6', width: 2, dash: 'dot' }
        });
    }

    const layout = {
        title: {
            text: 'Early Stopping: Training vs Validation Loss',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: { title: 'Epoch', gridcolor: '#ecf0f1' },
        yaxis: { title: 'Loss', gridcolor: '#ecf0f1' },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('early-stopping-plot', traces, layout, {responsive: true});
}
