// Ensemble Methods Interactive Demo
let data = [];
let labels = [];
let models = [];
let ensemblePredictions = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    generateData();
});

// ============================================================================
// Data Generation
// ============================================================================

function generateData() {
    data = [];
    labels = [];

    const n = 200;

    // Generate two interleaved spirals
    for (let i = 0; i < n / 2; i++) {
        const t = i / (n / 2) * 4 * Math.PI;
        const r = t / 4;

        // Class 0 - first spiral
        const x1 = r * Math.cos(t) + (Math.random() - 0.5) * 0.3;
        const y1 = r * Math.sin(t) + (Math.random() - 0.5) * 0.3;
        data.push([x1, y1]);
        labels.push(0);

        // Class 1 - second spiral (offset by π)
        const x2 = r * Math.cos(t + Math.PI) + (Math.random() - 0.5) * 0.3;
        const y2 = r * Math.sin(t + Math.PI) + (Math.random() - 0.5) * 0.3;
        data.push([x2, y2]);
        labels.push(1);
    }

    visualizeData();
    updateStatistics();
}

// ============================================================================
// Simple Classifier Models
// ============================================================================

class WeakLinearClassifier {
    constructor(angle) {
        this.angle = angle || Math.random() * Math.PI * 2;
        this.threshold = (Math.random() - 0.5) * 3;
    }

    project(point) {
        // Project point onto line defined by angle
        return point[0] * Math.cos(this.angle) + point[1] * Math.sin(this.angle);
    }

    predict(point) {
        return this.project(point) > this.threshold ? 1 : 0;
    }

    train(data, labels) {
        // Simple training: find best threshold
        let bestThreshold = 0;
        let bestAccuracy = 0;

        const projections = data.map(p => this.project(p));
        const minProj = Math.min(...projections);
        const maxProj = Math.max(...projections);

        for (let t = minProj; t <= maxProj; t += (maxProj - minProj) / 20) {
            let correct = 0;
            for (let i = 0; i < data.length; i++) {
                const pred = projections[i] > t ? 1 : 0;
                if (pred === labels[i]) correct++;
            }
            const accuracy = correct / data.length;
            if (accuracy > bestAccuracy) {
                bestAccuracy = accuracy;
                bestThreshold = t;
            }
        }

        this.threshold = bestThreshold;
        return bestAccuracy;
    }

    getDecisionBoundary() {
        // Return points for decision boundary line
        const perpAngle = this.angle + Math.PI / 2;
        const centerX = this.threshold * Math.cos(this.angle);
        const centerY = this.threshold * Math.sin(this.angle);

        const points = [];
        for (let t = -5; t <= 5; t += 0.5) {
            const x = centerX + t * Math.cos(perpAngle);
            const y = centerY + t * Math.sin(perpAngle);
            points.push([x, y]);
        }
        return points;
    }
}

// ============================================================================
// Ensemble Training
// ============================================================================

function trainEnsemble() {
    const numModels = parseInt(document.getElementById('num-models').value) || 5;
    models = [];

    // Train individual weak classifiers with different angles
    for (let i = 0; i < numModels; i++) {
        const angle = (i / numModels) * Math.PI;
        const model = new WeakLinearClassifier(angle);
        model.train(data, labels);
        models.push(model);
    }

    // Get ensemble predictions (majority voting)
    ensemblePredictions = data.map((point, idx) => {
        const votes = models.map(m => m.predict(point));
        const sum = votes.reduce((a, b) => a + b, 0);
        return sum > numModels / 2 ? 1 : 0;
    });

    visualizeEnsemble();
    updateStatistics();
}

function showIndividualModels() {
    if (models.length === 0) {
        alert('Please train the ensemble first!');
        return;
    }

    visualizeIndividualModels();
}

// ============================================================================
// Visualization
// ============================================================================

function visualizeData() {
    const class0 = data.filter((_, i) => labels[i] === 0);
    const class1 = data.filter((_, i) => labels[i] === 1);

    const trace0 = {
        x: class0.map(p => p[0]),
        y: class0.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Class 0',
        marker: {
            size: 6,
            color: '#3498db',
            opacity: 0.7
        }
    };

    const trace1 = {
        x: class1.map(p => p[0]),
        y: class1.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Class 1',
        marker: {
            size: 6,
            color: '#e74c3c',
            opacity: 0.7
        }
    };

    const layout = {
        title: {
            text: 'Training Data (Spiral Pattern)',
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
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', [trace0, trace1], layout, {responsive: true});
}

function visualizeEnsemble() {
    // Show data colored by ensemble predictions
    const correctlyClassified = data.filter((_, i) => ensemblePredictions[i] === labels[i]);
    const incorrectlyClassified = data.filter((_, i) => ensemblePredictions[i] !== labels[i]);

    const traceCorrect = {
        x: correctlyClassified.map(p => p[0]),
        y: correctlyClassified.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Correct',
        marker: {
            size: 8,
            color: '#2ecc71',
            opacity: 0.7,
            symbol: 'circle'
        }
    };

    const traceIncorrect = {
        x: incorrectlyClassified.map(p => p[0]),
        y: incorrectlyClassified.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Incorrect',
        marker: {
            size: 10,
            color: '#e74c3c',
            opacity: 0.8,
            symbol: 'x'
        }
    };

    const layout = {
        title: {
            text: `Ensemble Predictions (${models.length} Models)`,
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
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', [traceCorrect, traceIncorrect], layout, {responsive: true});
}

function visualizeIndividualModels() {
    const traces = [];

    // Add data points
    const class0 = data.filter((_, i) => labels[i] === 0);
    const class1 = data.filter((_, i) => labels[i] === 1);

    traces.push({
        x: class0.map(p => p[0]),
        y: class0.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Class 0',
        marker: {
            size: 4,
            color: '#3498db',
            opacity: 0.5
        }
    });

    traces.push({
        x: class1.map(p => p[0]),
        y: class1.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Class 1',
        marker: {
            size: 4,
            color: '#e74c3c',
            opacity: 0.5
        }
    });

    // Add decision boundaries for each model
    const colors = ['#9b59b6', '#f39c12', '#1abc9c', '#34495e', '#16a085',
                   '#27ae60', '#e67e22', '#95a5a6', '#d35400', '#c0392b'];

    models.forEach((model, idx) => {
        const boundary = model.getDecisionBoundary();
        traces.push({
            x: boundary.map(p => p[0]),
            y: boundary.map(p => p[1]),
            mode: 'lines',
            type: 'scatter',
            name: `Model ${idx + 1}`,
            line: {
                width: 2,
                color: colors[idx % colors.length],
                dash: 'dash'
            }
        });
    });

    const layout = {
        title: {
            text: `Individual Model Decision Boundaries`,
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
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot', traces, layout, {responsive: true});
}

// ============================================================================
// Statistics
// ============================================================================

function updateStatistics() {
    if (models.length === 0) {
        document.getElementById('stat-individual').textContent = '-';
        document.getElementById('stat-ensemble').textContent = '-';
        document.getElementById('stat-improvement').textContent = '-';
        document.getElementById('stat-models').textContent = '-';
        return;
    }

    // Calculate individual model accuracy (average)
    const individualAccuracies = models.map(model => {
        let correct = 0;
        for (let i = 0; i < data.length; i++) {
            if (model.predict(data[i]) === labels[i]) correct++;
        }
        return correct / data.length;
    });
    const avgIndividual = individualAccuracies.reduce((a, b) => a + b, 0) / models.length;

    // Calculate ensemble accuracy
    let ensembleCorrect = 0;
    for (let i = 0; i < data.length; i++) {
        if (ensemblePredictions[i] === labels[i]) ensembleCorrect++;
    }
    const ensembleAccuracy = ensembleCorrect / data.length;

    // Calculate improvement
    const improvement = ((ensembleAccuracy - avgIndividual) / avgIndividual * 100);

    document.getElementById('stat-individual').textContent = `${(avgIndividual * 100).toFixed(1)}%`;
    document.getElementById('stat-ensemble').textContent = `${(ensembleAccuracy * 100).toFixed(1)}%`;
    document.getElementById('stat-improvement').textContent = improvement > 0
        ? `+${improvement.toFixed(1)}%`
        : `${improvement.toFixed(1)}%`;
    document.getElementById('stat-models').textContent = models.length;
}
