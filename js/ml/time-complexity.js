// Time Complexity Visualization

let inputSize = 100;
let visibleComplexities = {
    constant: true,
    log: true,
    linear: true,
    nlogn: true,
    quadratic: true,
    cubic: true,
    exponential: false  // Hidden by default as it grows too fast
};

// Update visualization
function updateVisualization() {
    inputSize = parseInt(document.getElementById('input-size').value);
    document.getElementById('input-size-label').textContent = inputSize;
    document.getElementById('current-n').textContent = inputSize;

    // Calculate values for current n
    const constant = 1;
    const log = Math.log2(inputSize);
    const linear = inputSize;
    const nlogn = inputSize * Math.log2(inputSize);
    const quadratic = inputSize * inputSize;
    const cubic = inputSize * inputSize * inputSize;

    // Update stats
    document.getElementById('stat-constant').textContent = formatNumber(constant);
    document.getElementById('stat-log').textContent = formatNumber(log);
    document.getElementById('stat-linear').textContent = formatNumber(linear);
    document.getElementById('stat-nlogn').textContent = formatNumber(nlogn);
    document.getElementById('stat-quadratic').textContent = formatNumber(quadratic);
    document.getElementById('stat-cubic').textContent = formatNumber(cubic);

    // Create plot
    createComplexityPlot();
}

// Format large numbers
function formatNumber(num) {
    if (num < 1000) return Math.round(num).toString();
    if (num < 1000000) return (num / 1000).toFixed(1) + 'K';
    if (num < 1000000000) return (num / 1000000).toFixed(1) + 'M';
    return (num / 1000000000).toFixed(1) + 'B';
}

// Create complexity plot
function createComplexityPlot() {
    const traces = [];
    const maxN = Math.min(1000, inputSize * 2);
    const nValues = [];

    // Generate n values (logarithmic spacing for better visualization)
    for (let i = 1; i <= 100; i++) {
        nValues.push(Math.floor(Math.pow(maxN, i / 100)));
    }

    // Remove duplicates and sort
    const uniqueN = [...new Set(nValues)].sort((a, b) => a - b);

    // O(1) - Constant
    if (visibleComplexities.constant) {
        traces.push({
            x: uniqueN,
            y: uniqueN.map(() => 1),
            mode: 'lines',
            type: 'scatter',
            name: 'O(1) - Constant',
            line: { color: '#2ecc71', width: 3 }
        });
    }

    // O(log n) - Logarithmic
    if (visibleComplexities.log) {
        traces.push({
            x: uniqueN,
            y: uniqueN.map(n => Math.log2(n)),
            mode: 'lines',
            type: 'scatter',
            name: 'O(log n) - Logarithmic',
            line: { color: '#3498db', width: 3 }
        });
    }

    // O(n) - Linear
    if (visibleComplexities.linear) {
        traces.push({
            x: uniqueN,
            y: uniqueN.map(n => n),
            mode: 'lines',
            type: 'scatter',
            name: 'O(n) - Linear',
            line: { color: '#f39c12', width: 3 }
        });
    }

    // O(n log n) - Linearithmic
    if (visibleComplexities.nlogn) {
        traces.push({
            x: uniqueN,
            y: uniqueN.map(n => n * Math.log2(n)),
            mode: 'lines',
            type: 'scatter',
            name: 'O(n log n) - Linearithmic',
            line: { color: '#9b59b6', width: 3 }
        });
    }

    // O(n²) - Quadratic
    if (visibleComplexities.quadratic) {
        traces.push({
            x: uniqueN,
            y: uniqueN.map(n => n * n),
            mode: 'lines',
            type: 'scatter',
            name: 'O(n²) - Quadratic',
            line: { color: '#e67e22', width: 3 }
        });
    }

    // O(n³) - Cubic
    if (visibleComplexities.cubic) {
        traces.push({
            x: uniqueN,
            y: uniqueN.map(n => n * n * n),
            mode: 'lines',
            type: 'scatter',
            name: 'O(n³) - Cubic',
            line: { color: '#e74c3c', width: 3 }
        });
    }

    // O(2ⁿ) - Exponential (only for small n)
    if (visibleComplexities.exponential) {
        const smallN = uniqueN.filter(n => n <= 20); // Only show up to n=20
        traces.push({
            x: smallN,
            y: smallN.map(n => Math.pow(2, n)),
            mode: 'lines',
            type: 'scatter',
            name: 'O(2ⁿ) - Exponential',
            line: { color: '#c2185b', width: 3, dash: 'dash' }
        });
    }

    // Add vertical line at current n
    const maxY = Math.max(...traces.flatMap(t => t.y));
    traces.push({
        x: [inputSize, inputSize],
        y: [0, maxY],
        mode: 'lines',
        type: 'scatter',
        name: 'Current n',
        line: { color: '#000', width: 2, dash: 'dot' },
        showlegend: false,
        hoverinfo: 'skip'
    });

    const layout = {
        title: {
            text: 'Time Complexity Growth Rates',
            font: { size: 16 }
        },
        xaxis: {
            title: 'Input Size (n)',
            type: 'log',
            gridcolor: '#f0f0f0'
        },
        yaxis: {
            title: 'Number of Operations',
            type: 'log',
            gridcolor: '#f0f0f0'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255,255,255,0.8)',
            bordercolor: '#ddd',
            borderwidth: 1
        },
        hovermode: 'x unified',
        margin: { l: 60, r: 40, t: 60, b: 60 },
        height: 500
    };

    const config = {
        displayModeBar: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['lasso2d', 'select2d']
    };

    Plotly.newPlot('plot-complexity', traces, layout, config);
}

// Toggle specific complexity
function toggleComplexity(type) {
    visibleComplexities[type] = !visibleComplexities[type];
    updateVisualization();
}

// Show all complexities
function showAllComplexities() {
    Object.keys(visibleComplexities).forEach(key => {
        visibleComplexities[key] = true;
    });
    updateVisualization();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateVisualization();
});
