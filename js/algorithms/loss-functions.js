// Loss Functions Interactive Demos
let regressionState = {
    trueValue: 5.0,
    predValue: 5.0
};

let classificationState = {
    trueClass: 1,
    probValue: 0.5
};

let multiclassState = {
    trueClass: 0,
    p0: 0.33,
    p1: 0.33,
    p2: 0.34
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateRegressionLoss();
    updateClassificationLoss();
    updateMulticlassLoss();
});

// ============================================================================
// Regression Loss Functions
// ============================================================================

function updateTrueValue(value) {
    regressionState.trueValue = parseFloat(value);
    document.getElementById('true-value').textContent = value;
    updateRegressionLoss();
}

function updatePredValue(value) {
    regressionState.predValue = parseFloat(value);
    document.getElementById('pred-value').textContent = value;
    updateRegressionLoss();
}

function mseLoss(y, yHat) {
    return Math.pow(y - yHat, 2);
}

function maeLoss(y, yHat) {
    return Math.abs(y - yHat);
}

function huberLoss(y, yHat, delta = 1.0) {
    const error = Math.abs(y - yHat);
    if (error <= delta) {
        return 0.5 * Math.pow(error, 2);
    } else {
        return delta * (error - 0.5 * delta);
    }
}

function updateRegressionLoss() {
    const y = regressionState.trueValue;
    const yHat = regressionState.predValue;

    // Calculate losses
    const mse = mseLoss(y, yHat);
    const mae = maeLoss(y, yHat);
    const huber = huberLoss(y, yHat, 1.0);

    // Update stats
    document.getElementById('stat-mse').textContent = mse.toFixed(4);
    document.getElementById('stat-mae').textContent = mae.toFixed(4);
    document.getElementById('stat-huber').textContent = huber.toFixed(4);

    // Plot loss curves
    const predRange = [];
    const mseCurve = [];
    const maeCurve = [];
    const huberCurve = [];

    for (let pred = 0; pred <= 10; pred += 0.1) {
        predRange.push(pred);
        mseCurve.push(mseLoss(y, pred));
        maeCurve.push(maeLoss(y, pred));
        huberCurve.push(huberLoss(y, pred, 1.0));
    }

    const traceMSE = {
        x: predRange,
        y: mseCurve,
        mode: 'lines',
        type: 'scatter',
        name: 'MSE',
        line: { color: '#e74c3c', width: 2 }
    };

    const traceMAE = {
        x: predRange,
        y: maeCurve,
        mode: 'lines',
        type: 'scatter',
        name: 'MAE',
        line: { color: '#3498db', width: 2 }
    };

    const traceHuber = {
        x: predRange,
        y: huberCurve,
        mode: 'lines',
        type: 'scatter',
        name: 'Huber (δ=1)',
        line: { color: '#2ecc71', width: 2 }
    };

    // True value line
    const trueValueLine = {
        x: [y, y],
        y: [0, Math.max(...mseCurve)],
        mode: 'lines',
        type: 'scatter',
        name: 'True Value',
        line: { color: '#95a5a6', width: 2, dash: 'dash' }
    };

    // Current prediction point
    const currentPoint = {
        x: [yHat, yHat, yHat],
        y: [mse, mae, huber],
        mode: 'markers',
        type: 'scatter',
        name: 'Current Prediction',
        marker: { size: 12, color: '#f39c12', symbol: 'star' }
    };

    const layout = {
        title: {
            text: 'Regression Loss Functions',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: { title: 'Predicted Value (ŷ)', gridcolor: '#ecf0f1' },
        yaxis: { title: 'Loss', gridcolor: '#ecf0f1' },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('regression-loss-plot', [traceMSE, traceMAE, traceHuber, trueValueLine, currentPoint], layout, {responsive: true});
}

// ============================================================================
// Binary Classification Loss
// ============================================================================

function updateTrueClass() {
    classificationState.trueClass = parseInt(document.getElementById('true-class-select').value);
    updateClassificationLoss();
}

function updateProbValue(value) {
    classificationState.probValue = parseFloat(value);
    document.getElementById('prob-value').textContent = value;
    updateClassificationLoss();
}

function binaryCrossEntropy(y, yHat) {
    const epsilon = 1e-15;
    yHat = Math.max(epsilon, Math.min(1 - epsilon, yHat));
    if (y === 1) {
        return -Math.log(yHat);
    } else {
        return -Math.log(1 - yHat);
    }
}

function updateClassificationLoss() {
    const y = classificationState.trueClass;

    // Plot BCE for both classes
    const probRange = [];
    const bcePos = [];
    const bceNeg = [];

    for (let p = 0.01; p <= 0.99; p += 0.01) {
        probRange.push(p);
        bcePos.push(binaryCrossEntropy(1, p));
        bceNeg.push(binaryCrossEntropy(0, p));
    }

    const tracePos = {
        x: probRange,
        y: bcePos,
        mode: 'lines',
        type: 'scatter',
        name: 'y = 1 (Positive)',
        line: { color: '#2ecc71', width: 3 }
    };

    const traceNeg = {
        x: probRange,
        y: bceNeg,
        mode: 'lines',
        type: 'scatter',
        name: 'y = 0 (Negative)',
        line: { color: '#e74c3c', width: 3 }
    };

    // Current point
    const currentLoss = binaryCrossEntropy(y, classificationState.probValue);
    const currentPoint = {
        x: [classificationState.probValue],
        y: [currentLoss],
        mode: 'markers',
        type: 'scatter',
        name: `Current (Loss=${currentLoss.toFixed(3)})`,
        marker: { size: 15, color: '#f39c12', symbol: 'star' }
    };

    const layout = {
        title: {
            text: 'Binary Cross-Entropy Loss',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: { title: 'Predicted Probability P(y=1)', gridcolor: '#ecf0f1' },
        yaxis: { title: 'Loss', gridcolor: '#ecf0f1', range: [0, 5] },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('classification-loss-plot', [tracePos, traceNeg, currentPoint], layout, {responsive: true});
}

// ============================================================================
// Multi-class Classification Loss
// ============================================================================

function updateMulticlassTrue() {
    multiclassState.trueClass = parseInt(document.getElementById('multiclass-select').value);
    updateMulticlassLoss();
}

function updateP0(value) {
    multiclassState.p0 = parseFloat(value);
    normalizeProbs();
    updateMulticlassLoss();
}

function updateP1(value) {
    multiclassState.p1 = parseFloat(value);
    normalizeProbs();
    updateMulticlassLoss();
}

function normalizeProbs() {
    const sum = multiclassState.p0 + multiclassState.p1;
    if (sum >= 1.0) {
        // Renormalize p0 and p1
        const scale = 0.98 / sum;
        multiclassState.p0 *= scale;
        multiclassState.p1 *= scale;
    }
    multiclassState.p2 = 1.0 - multiclassState.p0 - multiclassState.p1;

    document.getElementById('p0-value').textContent = multiclassState.p0.toFixed(2);
    document.getElementById('p1-value').textContent = multiclassState.p1.toFixed(2);
    document.getElementById('p2-value').textContent = multiclassState.p2.toFixed(2);

    // Update sliders
    document.querySelector('input[oninput="updateP0(this.value)"]').value = multiclassState.p0;
    document.querySelector('input[oninput="updateP1(this.value)"]').value = multiclassState.p1;
}

function categoricalCrossEntropy(trueClass, probs) {
    const epsilon = 1e-15;
    const p = Math.max(epsilon, Math.min(1 - epsilon, probs[trueClass]));
    return -Math.log(p);
}

function updateMulticlassLoss() {
    const probs = [multiclassState.p0, multiclassState.p1, multiclassState.p2];
    const loss = categoricalCrossEntropy(multiclassState.trueClass, probs);

    // Update stats
    document.getElementById('stat-ce').textContent = loss.toFixed(4);

    // Create bar chart
    const traceProbs = {
        x: ['Class 0', 'Class 1', 'Class 2'],
        y: probs,
        type: 'bar',
        name: 'Predicted Probabilities',
        marker: {
            color: probs.map((p, i) => i === multiclassState.trueClass ? '#2ecc71' : '#3498db')
        }
    };

    // True class indicator
    const trueOneHot = [0, 0, 0];
    trueOneHot[multiclassState.trueClass] = 1;

    const traceTrue = {
        x: ['Class 0', 'Class 1', 'Class 2'],
        y: trueOneHot,
        type: 'scatter',
        mode: 'markers',
        name: 'True Class',
        marker: { size: 15, color: '#e74c3c', symbol: 'star' }
    };

    const layout = {
        title: {
            text: `Categorical Cross-Entropy (Loss = ${loss.toFixed(3)})`,
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: { title: 'Class', gridcolor: '#ecf0f1' },
        yaxis: { title: 'Probability', gridcolor: '#ecf0f1', range: [0, 1] },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('multiclass-loss-plot', [traceProbs, traceTrue], layout, {responsive: true});
}
