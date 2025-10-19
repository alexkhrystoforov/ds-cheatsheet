// K-Fold Cross Validation Visualization

let datasetSize = 100;
let kFolds = 5;
let currentFold = 1;
let animationInterval = null;

// Update visualization when parameters change
function updateVisualization() {
    datasetSize = parseInt(document.getElementById('dataset-size').value);
    kFolds = parseInt(document.getElementById('k-folds').value);

    // Reset current fold if it exceeds new K
    if (currentFold > kFolds) {
        currentFold = 1;
        document.getElementById('current-fold').value = 1;
    }

    // Update max value for current fold slider
    document.getElementById('current-fold').max = kFolds;

    // Update labels
    document.getElementById('dataset-size-label').textContent = datasetSize;
    document.getElementById('k-folds-label').textContent = kFolds;
    document.getElementById('current-fold-label').textContent = currentFold;
    document.getElementById('total-folds-label').textContent = kFolds;

    // Calculate statistics
    const foldSize = Math.floor(datasetSize / kFolds);
    const trainSize = datasetSize - foldSize;
    const valSize = foldSize;

    document.getElementById('stat-train').textContent = trainSize;
    document.getElementById('stat-val').textContent = valSize;
    document.getElementById('stat-folds').textContent = kFolds;
    document.getElementById('stat-efficiency').textContent = '100%';

    // Update info box
    document.getElementById('info-fold-num').textContent = currentFold;
    document.getElementById('info-train-samples').textContent = trainSize;
    document.getElementById('info-val-samples').textContent = valSize;
    document.getElementById('info-fold-percent').textContent = Math.round(100 / kFolds);

    // Update plot
    createKFoldPlot();
}

// Update current fold display
function updateCurrentFold() {
    currentFold = parseInt(document.getElementById('current-fold').value);
    document.getElementById('current-fold-label').textContent = currentFold;

    // Update info box
    const foldSize = Math.floor(datasetSize / kFolds);
    const trainSize = datasetSize - foldSize;
    const valSize = foldSize;

    document.getElementById('info-fold-num').textContent = currentFold;
    document.getElementById('info-train-samples').textContent = trainSize;
    document.getElementById('info-val-samples').textContent = valSize;

    createKFoldPlot();
}

// Create the K-Fold visualization
function createKFoldPlot() {
    const traces = [];
    const foldSize = Math.floor(datasetSize / kFolds);

    // Create visual representation of all samples
    const samplesPerRow = 20;
    const rows = Math.ceil(datasetSize / samplesPerRow);

    // Determine which samples are in validation set for current fold
    const valStart = (currentFold - 1) * foldSize;
    const valEnd = Math.min(currentFold * foldSize, datasetSize);

    // Create arrays for training and validation points
    const trainX = [], trainY = [];
    const valX = [], valY = [];

    for (let i = 0; i < datasetSize; i++) {
        const x = i % samplesPerRow;
        const y = Math.floor(i / samplesPerRow);

        if (i >= valStart && i < valEnd) {
            valX.push(x);
            valY.push(y);
        } else {
            trainX.push(x);
            trainY.push(y);
        }
    }

    // Training samples
    traces.push({
        x: trainX,
        y: trainY,
        mode: 'markers',
        type: 'scatter',
        name: 'Training Set',
        marker: {
            size: 10,
            color: '#4a90e2',
            symbol: 'square',
            line: { width: 1, color: '#fff' }
        },
        hovertemplate: 'Training<br>Sample %{text}<extra></extra>',
        text: trainX.map((_, idx) => {
            let sampleIdx = 0;
            let count = 0;
            for (let i = 0; i < datasetSize; i++) {
                if (i >= valStart && i < valEnd) continue;
                if (count === idx) {
                    sampleIdx = i;
                    break;
                }
                count++;
            }
            return sampleIdx;
        })
    });

    // Validation samples
    traces.push({
        x: valX,
        y: valY,
        mode: 'markers',
        type: 'scatter',
        name: 'Validation Set',
        marker: {
            size: 10,
            color: '#e74c3c',
            symbol: 'square',
            line: { width: 1, color: '#fff' }
        },
        hovertemplate: 'Validation<br>Sample %{text}<extra></extra>',
        text: Array.from({length: valX.length}, (_, i) => valStart + i)
    });

    const layout = {
        title: {
            text: `K-Fold Cross Validation (K=${kFolds}) - Fold ${currentFold}/${kFolds}`,
            font: { size: 16 }
        },
        xaxis: {
            title: '',
            showticklabels: false,
            showgrid: false,
            zeroline: false,
            range: [-1, samplesPerRow]
        },
        yaxis: {
            title: '',
            showticklabels: false,
            showgrid: false,
            zeroline: false,
            autorange: 'reversed',
            scaleanchor: 'x'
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
        margin: { l: 40, r: 40, t: 60, b: 60 },
        height: 400
    };

    const config = {
        displayModeBar: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d', 'autoScale2d', 'zoom2d']
    };

    Plotly.newPlot('plot-kfold', traces, layout, config);

    // Add fold boundaries visualization
    addFoldBoundaries();
}

// Add visual representation of all folds
function addFoldBoundaries() {
    const plotDiv = document.getElementById('plot-kfold');
    if (!plotDiv) return;

    // This could add annotations showing fold boundaries
    // For now, the color coding makes it clear
}

// Animate through all folds
function animateFolds() {
    stopAnimation();

    currentFold = 1;
    document.getElementById('current-fold').value = currentFold;
    updateCurrentFold();

    animationInterval = setInterval(() => {
        currentFold++;
        if (currentFold > kFolds) {
            currentFold = 1;
        }

        document.getElementById('current-fold').value = currentFold;
        updateCurrentFold();
    }, 1500); // Change fold every 1.5 seconds
}

// Stop animation
function stopAnimation() {
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateVisualization();
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    stopAnimation();
});
