// Train/Val/Test Split Visualization

let datasetSize = 1000;
let trainSplit = 70;
let valSplit = 15;
let testSplit = 15;

// Update splits when sliders change
function updateSplits() {
    // Get values from sliders
    datasetSize = parseInt(document.getElementById('dataset-size').value);
    trainSplit = parseInt(document.getElementById('train-split').value);
    valSplit = parseInt(document.getElementById('val-split').value);

    // Calculate test split (remainder)
    testSplit = 100 - trainSplit - valSplit;

    // Ensure valid splits
    if (testSplit < 0) {
        testSplit = 0;
        trainSplit = 100 - valSplit;
    }

    // Update labels
    document.getElementById('dataset-size-label').textContent = datasetSize;
    document.getElementById('train-split-label').textContent = trainSplit;
    document.getElementById('val-split-label').textContent = valSplit;
    document.getElementById('test-split-label').textContent = testSplit;
    document.getElementById('test-split-value').textContent = testSplit;

    // Calculate actual sample counts
    const trainSamples = Math.floor(datasetSize * trainSplit / 100);
    const valSamples = Math.floor(datasetSize * valSplit / 100);
    const testSamples = datasetSize - trainSamples - valSamples;

    // Update statistics
    document.getElementById('stat-train').textContent = trainSamples;
    document.getElementById('stat-val').textContent = valSamples;
    document.getElementById('stat-test').textContent = testSamples;
    document.getElementById('stat-total').textContent = datasetSize;

    // Update visualization
    updateVisualization(trainSamples, valSamples, testSamples);
}

// Create visualization
function updateVisualization(trainSamples, valSamples, testSamples) {
    // Create sample indices visualization
    const traces = [];

    // Generate sample data points for visualization
    const allIndices = Array.from({length: Math.min(datasetSize, 500)}, (_, i) => i);

    const trainEnd = Math.floor(allIndices.length * trainSplit / 100);
    const valEnd = trainEnd + Math.floor(allIndices.length * valSplit / 100);

    // Training set
    const trainIndices = allIndices.slice(0, trainEnd);
    traces.push({
        x: trainIndices.map((_, i) => i % 50),
        y: trainIndices.map((_, i) => Math.floor(i / 50)),
        mode: 'markers',
        type: 'scatter',
        name: `Training (${trainSplit}%)`,
        marker: {
            size: 8,
            color: '#4a90e2',
            symbol: 'circle'
        },
        hovertemplate: 'Training Set<br>Sample %{text}<extra></extra>',
        text: trainIndices
    });

    // Validation set
    const valIndices = allIndices.slice(trainEnd, valEnd);
    traces.push({
        x: valIndices.map((_, i) => (trainEnd + i) % 50),
        y: valIndices.map((_, i) => Math.floor((trainEnd + i) / 50)),
        mode: 'markers',
        type: 'scatter',
        name: `Validation (${valSplit}%)`,
        marker: {
            size: 8,
            color: '#f39c12',
            symbol: 'square'
        },
        hovertemplate: 'Validation Set<br>Sample %{text}<extra></extra>',
        text: valIndices
    });

    // Test set
    const testIndices = allIndices.slice(valEnd);
    traces.push({
        x: testIndices.map((_, i) => (valEnd + i) % 50),
        y: testIndices.map((_, i) => Math.floor((valEnd + i) / 50)),
        mode: 'markers',
        type: 'scatter',
        name: `Test (${testSplit}%)`,
        marker: {
            size: 8,
            color: '#e74c3c',
            symbol: 'diamond'
        },
        hovertemplate: 'Test Set<br>Sample %{text}<extra></extra>',
        text: testIndices
    });

    const layout = {
        title: {
            text: 'Dataset Split Visualization',
            font: { size: 16 }
        },
        xaxis: {
            title: '',
            showticklabels: false,
            showgrid: false,
            zeroline: false
        },
        yaxis: {
            title: '',
            showticklabels: false,
            showgrid: false,
            zeroline: false,
            autorange: 'reversed'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.5,
            xanchor: 'center',
            y: -0.1,
            yanchor: 'top',
            orientation: 'h'
        },
        hovermode: 'closest',
        margin: { l: 40, r: 40, t: 60, b: 60 }
    };

    const config = {
        displayModeBar: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d', 'autoScale2d']
    };

    Plotly.newPlot('plot-split', traces, layout, config);

    // Create additional bar chart showing split proportions
    createProportionChart(trainSplit, valSplit, testSplit);
}

// Create bar chart showing proportions
function createProportionChart(train, val, test) {
    // This creates a visual bar representation but we'll add it as annotations
    // to the main plot for simplicity
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateSplits();
});
