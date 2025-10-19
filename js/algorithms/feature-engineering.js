// Feature Engineering Interactive Demo
let data = { x: [], y: [], yTrue: [] };
let models = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    generateData();
});

// ============================================================================
// Data Generation
// ============================================================================

function generateData() {
    const n = 100;
    data.x = [];
    data.y = [];
    data.yTrue = [];

    // Generate non-linear relationship: y = x^2 + noise
    for (let i = 0; i < n; i++) {
        const x = (Math.random() - 0.5) * 4; // Range: -2 to 2
        const yTrue = x * x; // Quadratic relationship
        const noise = (Math.random() - 0.5) * 2;
        const y = yTrue + noise;

        data.x.push(x);
        data.yTrue.push(yTrue);
        data.y.push(y);
    }

    // Train models with different feature sets
    trainModels();
    showOriginal();
}

// ============================================================================
// Simple Linear Regression
// ============================================================================

function linearRegression(X, y) {
    // X is array of feature arrays: [[x1_1, x1_2, ...], [x2_1, x2_2, ...], ...]
    // y is array of targets
    const n = X.length;
    const m = X[0].length;

    // Add bias term (column of ones)
    const XWithBias = X.map(row => [1, ...row]);

    // Compute (X^T X)^-1 X^T y using normal equation
    // For simplicity, we'll use a basic implementation

    // Calculate X^T X
    const XtX = [];
    for (let i = 0; i <= m; i++) {
        XtX[i] = [];
        for (let j = 0; j <= m; j++) {
            let sum = 0;
            for (let k = 0; k < n; k++) {
                sum += XWithBias[k][i] * XWithBias[k][j];
            }
            XtX[i][j] = sum;
        }
    }

    // Calculate X^T y
    const Xty = [];
    for (let i = 0; i <= m; i++) {
        let sum = 0;
        for (let k = 0; k < n; k++) {
            sum += XWithBias[k][i] * y[k];
        }
        Xty[i] = sum;
    }

    // Solve (X^T X) w = X^T y using simple methods
    // For 2x2 case (bias + 1 feature), use closed form
    const weights = solveLinearSystem(XtX, Xty);

    return weights;
}

function solveLinearSystem(A, b) {
    // Simple solver for small systems
    const n = A.length;

    // Make copies
    const Acopy = A.map(row => [...row]);
    const bcopy = [...b];

    // Gaussian elimination with partial pivoting
    for (let i = 0; i < n; i++) {
        // Find pivot
        let maxRow = i;
        for (let k = i + 1; k < n; k++) {
            if (Math.abs(Acopy[k][i]) > Math.abs(Acopy[maxRow][i])) {
                maxRow = k;
            }
        }

        // Swap rows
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

function predict(weights, X) {
    return X.map(row => {
        let sum = weights[0]; // bias
        for (let i = 0; i < row.length; i++) {
            sum += weights[i + 1] * row[i];
        }
        return sum;
    });
}

function calculateR2(yTrue, yPred) {
    const mean = yTrue.reduce((a, b) => a + b, 0) / yTrue.length;
    const ssTot = yTrue.reduce((sum, y) => sum + Math.pow(y - mean, 2), 0);
    const ssRes = yTrue.reduce((sum, y, i) => sum + Math.pow(y - yPred[i], 2), 0);
    return 1 - (ssRes / ssTot);
}

// ============================================================================
// Feature Transformations
// ============================================================================

function trainModels() {
    // Model 1: Original features (just x)
    const X_original = data.x.map(x => [x]);
    models.original = {
        weights: linearRegression(X_original, data.y),
        transform: (x) => [x]
    };

    // Model 2: Scaled features (standardization)
    const mean = data.x.reduce((a, b) => a + b, 0) / data.x.length;
    const std = Math.sqrt(data.x.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / data.x.length);
    const X_scaled = data.x.map(x => [(x - mean) / std]);
    models.scaled = {
        weights: linearRegression(X_scaled, data.y),
        transform: (x) => [(x - mean) / std],
        mean: mean,
        std: std
    };

    // Model 3: Polynomial features (x, x^2)
    const X_poly = data.x.map(x => [x, x * x]);
    models.polynomial = {
        weights: linearRegression(X_poly, data.y),
        transform: (x) => [x, x * x]
    };

    // Calculate R² for each model
    const xTest = data.x.map(x => [x]);
    models.original.r2 = calculateR2(data.y, predict(models.original.weights, xTest));

    const xTestScaled = data.x.map(x => [(x - mean) / std]);
    models.scaled.r2 = calculateR2(data.y, predict(models.scaled.weights, xTestScaled));

    const xTestPoly = data.x.map(x => [x, x * x]);
    models.polynomial.r2 = calculateR2(data.y, predict(models.polynomial.weights, xTestPoly));

    updateStatistics();
}

// ============================================================================
// Visualization
// ============================================================================

function showOriginal() {
    const sortedIndices = data.x.map((_, i) => i).sort((a, b) => data.x[a] - data.x[b]);
    const xSorted = sortedIndices.map(i => data.x[i]);
    const ySorted = sortedIndices.map(i => data.y[i]);

    // Generate prediction line
    const xLine = [];
    const yLine = [];
    for (let x = -2; x <= 2; x += 0.1) {
        xLine.push(x);
        const features = models.original.transform(x);
        const pred = models.original.weights[0] + models.original.weights[1] * features[0];
        yLine.push(pred);
    }

    const trace1 = {
        x: xSorted,
        y: ySorted,
        mode: 'markers',
        type: 'scatter',
        name: 'Data',
        marker: {
            size: 8,
            color: '#3498db',
            opacity: 0.6
        }
    };

    const trace2 = {
        x: xLine,
        y: yLine,
        mode: 'lines',
        type: 'scatter',
        name: 'Linear Fit',
        line: {
            color: '#e74c3c',
            width: 3
        }
    };

    const layout = {
        title: {
            text: `Original Features (R² = ${models.original.r2.toFixed(3)})`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'X',
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Y',
            gridcolor: '#ecf0f1'
        },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', [trace1, trace2], layout, {responsive: true});
}

function showScaled() {
    const sortedIndices = data.x.map((_, i) => i).sort((a, b) => data.x[a] - data.x[b]);
    const xSorted = sortedIndices.map(i => data.x[i]);
    const ySorted = sortedIndices.map(i => data.y[i]);

    const mean = models.scaled.mean;
    const std = models.scaled.std;
    const xScaled = xSorted.map(x => (x - mean) / std);

    // Generate prediction line
    const xLine = [];
    const yLine = [];
    for (let x = -2; x <= 2; x += 0.1) {
        xLine.push(x);
        const features = models.scaled.transform(x);
        const pred = models.scaled.weights[0] + models.scaled.weights[1] * features[0];
        yLine.push(pred);
    }

    const trace1 = {
        x: xScaled,
        y: ySorted,
        mode: 'markers',
        type: 'scatter',
        name: 'Data (Scaled)',
        marker: {
            size: 8,
            color: '#9b59b6',
            opacity: 0.6
        }
    };

    const trace2 = {
        x: xLine.map(x => (x - mean) / std),
        y: yLine,
        mode: 'lines',
        type: 'scatter',
        name: 'Linear Fit',
        line: {
            color: '#e74c3c',
            width: 3
        }
    };

    const layout = {
        title: {
            text: `Scaled Features (R² = ${models.scaled.r2.toFixed(3)})`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'X (Standardized)',
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Y',
            gridcolor: '#ecf0f1'
        },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', [trace1, trace2], layout, {responsive: true});
}

function showPolynomial() {
    const sortedIndices = data.x.map((_, i) => i).sort((a, b) => data.x[a] - data.x[b]);
    const xSorted = sortedIndices.map(i => data.x[i]);
    const ySorted = sortedIndices.map(i => data.y[i]);

    // Generate prediction line
    const xLine = [];
    const yLine = [];
    for (let x = -2; x <= 2; x += 0.05) {
        xLine.push(x);
        const features = models.polynomial.transform(x);
        const pred = models.polynomial.weights[0] +
                     models.polynomial.weights[1] * features[0] +
                     models.polynomial.weights[2] * features[1];
        yLine.push(pred);
    }

    const trace1 = {
        x: xSorted,
        y: ySorted,
        mode: 'markers',
        type: 'scatter',
        name: 'Data',
        marker: {
            size: 8,
            color: '#3498db',
            opacity: 0.6
        }
    };

    const trace2 = {
        x: xLine,
        y: yLine,
        mode: 'lines',
        type: 'scatter',
        name: 'Polynomial Fit (degree 2)',
        line: {
            color: '#2ecc71',
            width: 3
        }
    };

    const layout = {
        title: {
            text: `Polynomial Features (R² = ${models.polynomial.r2.toFixed(3)})`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'X',
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Y',
            gridcolor: '#ecf0f1'
        },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', [trace1, trace2], layout, {responsive: true});
}

function showComparison() {
    const sortedIndices = data.x.map((_, i) => i).sort((a, b) => data.x[a] - data.x[b]);
    const xSorted = sortedIndices.map(i => data.x[i]);
    const ySorted = sortedIndices.map(i => data.y[i]);

    // Data points
    const trace1 = {
        x: xSorted,
        y: ySorted,
        mode: 'markers',
        type: 'scatter',
        name: 'Data',
        marker: {
            size: 6,
            color: '#34495e',
            opacity: 0.5
        }
    };

    // Original linear fit
    const xLine1 = [];
    const yLine1 = [];
    for (let x = -2; x <= 2; x += 0.1) {
        xLine1.push(x);
        const features = models.original.transform(x);
        const pred = models.original.weights[0] + models.original.weights[1] * features[0];
        yLine1.push(pred);
    }

    const trace2 = {
        x: xLine1,
        y: yLine1,
        mode: 'lines',
        type: 'scatter',
        name: `Linear (R²=${models.original.r2.toFixed(2)})`,
        line: {
            color: '#e74c3c',
            width: 2,
            dash: 'dash'
        }
    };

    // Polynomial fit
    const xLine2 = [];
    const yLine2 = [];
    for (let x = -2; x <= 2; x += 0.05) {
        xLine2.push(x);
        const features = models.polynomial.transform(x);
        const pred = models.polynomial.weights[0] +
                     models.polynomial.weights[1] * features[0] +
                     models.polynomial.weights[2] * features[1];
        yLine2.push(pred);
    }

    const trace3 = {
        x: xLine2,
        y: yLine2,
        mode: 'lines',
        type: 'scatter',
        name: `Polynomial (R²=${models.polynomial.r2.toFixed(2)})`,
        line: {
            color: '#2ecc71',
            width: 3
        }
    };

    const layout = {
        title: {
            text: 'Comparison: Linear vs Polynomial Features',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'X',
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Y',
            gridcolor: '#ecf0f1'
        },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', [trace1, trace2, trace3], layout, {responsive: true});
}

// ============================================================================
// Statistics
// ============================================================================

function updateStatistics() {
    document.getElementById('stat-original').textContent = models.original.r2.toFixed(3);
    document.getElementById('stat-scaled').textContent = models.scaled.r2.toFixed(3);
    document.getElementById('stat-poly').textContent = models.polynomial.r2.toFixed(3);

    // Find best method
    const r2Values = {
        'Original': models.original.r2,
        'Scaled': models.scaled.r2,
        'Polynomial': models.polynomial.r2
    };

    const bestMethod = Object.keys(r2Values).reduce((a, b) =>
        r2Values[a] > r2Values[b] ? a : b
    );

    document.getElementById('stat-best').textContent = bestMethod;
}
