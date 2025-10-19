// Naive Bayes Classifier Visualization

let dataPoints = {class0: [], class1: []};
let classifier = null;

// Gaussian Naive Bayes Classifier
class GaussianNB {
    constructor() {
        this.class0Stats = null;
        this.class1Stats = null;
        this.prior0 = 0;
        this.prior1 = 0;
    }

    // Calculate mean and variance
    calculateStats(points) {
        if (points.length === 0) return null;

        const xValues = points.map(p => p.x);
        const yValues = points.map(p => p.y);

        const meanX = xValues.reduce((a, b) => a + b, 0) / points.length;
        const meanY = yValues.reduce((a, b) => a + b, 0) / points.length;

        const varX = xValues.reduce((sum, val) => sum + Math.pow(val - meanX, 2), 0) / points.length;
        const varY = yValues.reduce((sum, val) => sum + Math.pow(val - meanY, 2), 0) / points.length;

        return {
            meanX, meanY,
            varX: varX + 1e-9, // Add small value to prevent division by zero
            varY: varY + 1e-9
        };
    }

    // Gaussian probability density function
    gaussianPDF(x, mean, variance) {
        const exponent = Math.exp(-Math.pow(x - mean, 2) / (2 * variance));
        return (1 / Math.sqrt(2 * Math.PI * variance)) * exponent;
    }

    // Train the classifier
    train(class0Points, class1Points) {
        this.class0Stats = this.calculateStats(class0Points);
        this.class1Stats = this.calculateStats(class1Points);

        const totalPoints = class0Points.length + class1Points.length;
        this.prior0 = class0Points.length / totalPoints;
        this.prior1 = class1Points.length / totalPoints;
    }

    // Predict class for a single point
    predict(x, y) {
        if (!this.class0Stats || !this.class1Stats) return null;

        // Calculate P(x,y | Class0) * P(Class0)
        const pX_given_C0 = this.gaussianPDF(x, this.class0Stats.meanX, this.class0Stats.varX);
        const pY_given_C0 = this.gaussianPDF(y, this.class0Stats.meanY, this.class0Stats.varY);
        const prob0 = pX_given_C0 * pY_given_C0 * this.prior0;

        // Calculate P(x,y | Class1) * P(Class1)
        const pX_given_C1 = this.gaussianPDF(x, this.class1Stats.meanX, this.class1Stats.varX);
        const pY_given_C1 = this.gaussianPDF(y, this.class1Stats.meanY, this.class1Stats.varY);
        const prob1 = pX_given_C1 * pY_given_C1 * this.prior1;

        return prob0 > prob1 ? 0 : 1;
    }

    // Calculate accuracy on training data
    calculateAccuracy(class0Points, class1Points) {
        let correct = 0;
        let total = class0Points.length + class1Points.length;

        for (const p of class0Points) {
            if (this.predict(p.x, p.y) === 0) correct++;
        }
        for (const p of class1Points) {
            if (this.predict(p.x, p.y) === 1) correct++;
        }

        return (correct / total * 100).toFixed(1);
    }
}

// Train the classifier
function trainClassifier() {
    if (dataPoints.class0.length === 0 || dataPoints.class1.length === 0) {
        alert('Please add data points for both classes before training!');
        return;
    }

    classifier = new GaussianNB();
    classifier.train(dataPoints.class0, dataPoints.class1);

    updateStats();
    updateVisualization();
}

// Update statistics display
function updateStats() {
    document.getElementById('stat-class0').textContent = dataPoints.class0.length;
    document.getElementById('stat-class1').textContent = dataPoints.class1.length;

    if (classifier) {
        const accuracy = classifier.calculateAccuracy(dataPoints.class0, dataPoints.class1);
        document.getElementById('stat-accuracy').textContent = accuracy + '%';
        document.getElementById('stat-prior').textContent = classifier.prior0.toFixed(3);
    } else {
        document.getElementById('stat-accuracy').textContent = '-';
        document.getElementById('stat-prior').textContent = '-';
    }
}

// Update visualization
function updateVisualization() {
    const traces = [];

    // Plot Class 0 points
    if (dataPoints.class0.length > 0) {
        traces.push({
            x: dataPoints.class0.map(p => p.x),
            y: dataPoints.class0.map(p => p.y),
            mode: 'markers',
            type: 'scatter',
            name: 'Class 0',
            marker: {
                size: 12,
                color: '#4a90e2',
                symbol: 'circle',
                line: { width: 2, color: '#fff' }
            }
        });
    }

    // Plot Class 1 points
    if (dataPoints.class1.length > 0) {
        traces.push({
            x: dataPoints.class1.map(p => p.x),
            y: dataPoints.class1.map(p => p.y),
            mode: 'markers',
            type: 'scatter',
            name: 'Class 1',
            marker: {
                size: 12,
                color: '#e74c3c',
                symbol: 'circle',
                line: { width: 2, color: '#fff' }
            }
        });
    }

    // Draw decision boundary if classifier is trained
    if (classifier && dataPoints.class0.length > 0 && dataPoints.class1.length > 0) {
        const resolution = 100;
        const xMin = -5, xMax = 5;
        const yMin = -5, yMax = 5;

        const xGrid = [], yGrid = [], zGrid = [];

        for (let i = 0; i < resolution; i++) {
            const x = xMin + (xMax - xMin) * i / (resolution - 1);
            xGrid.push(x);

            const zRow = [];
            for (let j = 0; j < resolution; j++) {
                const y = yMin + (yMax - yMin) * j / (resolution - 1);
                if (i === 0) yGrid.push(y);

                const prediction = classifier.predict(x, y);
                zRow.push(prediction);
            }
            zGrid.push(zRow);
        }

        // Add decision boundary as contour
        traces.unshift({
            x: xGrid,
            y: yGrid,
            z: zGrid,
            type: 'contour',
            colorscale: [
                [0, 'rgba(74, 144, 226, 0.2)'],
                [1, 'rgba(231, 76, 60, 0.2)']
            ],
            showscale: false,
            contours: {
                start: 0,
                end: 1,
                size: 1,
                coloring: 'fill'
            },
            line: { width: 0 },
            hoverinfo: 'skip'
        });
    }

    const layout = {
        title: 'Naive Bayes Classification',
        xaxis: {
            title: 'Feature 1 (X)',
            range: [-5, 5],
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        yaxis: {
            title: 'Feature 2 (Y)',
            range: [-5, 5],
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 1,
            xanchor: 'right',
            y: 1
        },
        hovermode: 'closest',
        margin: { l: 60, r: 40, t: 60, b: 60 },
        height: 500
    };

    const config = {
        displayModeBar: true,
        displaylogo: false
    };

    Plotly.newPlot('plot-nb', traces, layout, config);

    // Add click handlers
    const plotDiv = document.getElementById('plot-nb');

    // Left click for Class 0
    plotDiv.on('plotly_click', function(data) {
        const point = data.points[0];
        addDataPoint(point.x, point.y, 0);
    });

    // Right click for Class 1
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

// Add data point
function addDataPoint(x, y, classLabel) {
    const point = { x, y };

    if (classLabel === 0) {
        dataPoints.class0.push(point);
    } else {
        dataPoints.class1.push(point);
    }

    updateStats();
    updateVisualization();
}

// Generate sample data
function generateData() {
    clearData();

    // Generate Class 0 data (centered around (-1.5, -1.5))
    for (let i = 0; i < 30; i++) {
        const x = -1.5 + (Math.random() - 0.5) * 3;
        const y = -1.5 + (Math.random() - 0.5) * 3;
        dataPoints.class0.push({ x, y });
    }

    // Generate Class 1 data (centered around (1.5, 1.5))
    for (let i = 0; i < 30; i++) {
        const x = 1.5 + (Math.random() - 0.5) * 3;
        const y = 1.5 + (Math.random() - 0.5) * 3;
        dataPoints.class1.push({ x, y });
    }

    updateStats();
    updateVisualization();
}

// Clear all data
function clearData() {
    dataPoints = {class0: [], class1: []};
    classifier = null;
    updateStats();
    updateVisualization();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateVisualization();
    updateStats();
});
