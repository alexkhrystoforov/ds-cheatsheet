// Linear Regression Visualization Logic

let dataPoints = {x: [], y: []};
let showResiduals = false;
let addPointMode = false;

// Calculate linear regression parameters using normal equation
function calculateRegression(x, y) {
    const n = x.length;
    if (n < 2) return {slope: 0, intercept: 0, r2: 0, mse: 0};

    const meanX = x.reduce((a, b) => a + b, 0) / n;
    const meanY = y.reduce((a, b) => a + b, 0) / n;

    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i < n; i++) {
        numerator += (x[i] - meanX) * (y[i] - meanY);
        denominator += (x[i] - meanX) ** 2;
    }

    const slope = denominator === 0 ? 0 : numerator / denominator;
    const intercept = meanY - slope * meanX;

    // Calculate R² and MSE
    let ssRes = 0;
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
        const predicted = slope * x[i] + intercept;
        ssRes += (y[i] - predicted) ** 2;
        ssTot += (y[i] - meanY) ** 2;
    }

    const r2 = ssTot === 0 ? 0 : 1 - (ssRes / ssTot);
    const mse = ssRes / n;

    return {slope, intercept, r2, mse};
}

// Update the plot with current data
function updatePlot() {
    const x = dataPoints.x;
    const y = dataPoints.y;

    const traces = [{
        x: x,
        y: y,
        mode: 'markers',
        type: 'scatter',
        name: 'Data Points',
        marker: {
            size: 10,
            color: '#ff6b35'
        }
    }];

    if (x.length >= 2) {
        const {slope, intercept, r2, mse} = calculateRegression(x, y);

        // Add regression line
        const minX = Math.min(...x);
        const maxX = Math.max(...x);
        const xLine = [minX - 1, maxX + 1];
        const yLine = xLine.map(xi => slope * xi + intercept);

        traces.push({
            x: xLine,
            y: yLine,
            mode: 'lines',
            type: 'scatter',
            name: 'Regression Line',
            line: {
                color: '#333',
                width: 2
            }
        });

        // Add residual lines if enabled
        if (showResiduals) {
            for (let i = 0; i < x.length; i++) {
                const predicted = slope * x[i] + intercept;
                traces.push({
                    x: [x[i], x[i]],
                    y: [y[i], predicted],
                    mode: 'lines',
                    type: 'scatter',
                    showlegend: false,
                    line: {
                        color: 'rgba(255, 107, 53, 0.3)',
                        width: 1,
                        dash: 'dot'
                    }
                });
            }
        }

        // Update statistics display
        document.getElementById('stat-slope').textContent = slope.toFixed(3);
        document.getElementById('stat-intercept').textContent = intercept.toFixed(3);
        document.getElementById('stat-r2').textContent = r2.toFixed(3);
        document.getElementById('stat-mse').textContent = mse.toFixed(3);
    } else {
        // Reset statistics if not enough points
        document.getElementById('stat-slope').textContent = '-';
        document.getElementById('stat-intercept').textContent = '-';
        document.getElementById('stat-r2').textContent = '-';
        document.getElementById('stat-mse').textContent = '-';
    }

    const layout = {
        title: '',
        xaxis: {title: 'X', gridcolor: '#f0f0f0'},
        yaxis: {title: 'Y', gridcolor: '#f0f0f0'},
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        hovermode: 'closest'
    };

    const config = {
        displayModeBar: true,
        displaylogo: false
    };

    Plotly.newPlot('plot', traces, layout, config);

    // Handle click events for adding points
    const plotDiv = document.getElementById('plot');
    const plotElement = plotDiv.querySelector('.plotly');
    
    if (plotElement) {
        plotElement.onclick = function(event) {
            if (!addPointMode) return;
            
            const plotBounds = plotDiv.querySelector('.bg').getBoundingClientRect();
            const xaxis = plotDiv._fullLayout.xaxis;
            const yaxis = plotDiv._fullLayout.yaxis;
            
            // Calculate relative position
            const relX = event.clientX - plotBounds.left;
            const relY = event.clientY - plotBounds.top;
            
            // Convert to data coordinates
            const xData = xaxis.p2c(relX);
            const yData = yaxis.p2c(relY);
            
            // Add point
            dataPoints.x.push(xData);
            dataPoints.y.push(yData);
            updatePlot();
        };
    }
}

// Toggle add point mode
function toggleAddPointMode() {
    addPointMode = !addPointMode;
    const btn = document.getElementById('add-point-btn');
    if (addPointMode) {
        btn.textContent = '✓ Click Plot to Add Points';
        btn.style.background = '#4caf50';
        document.getElementById('plot').style.cursor = 'crosshair';
    } else {
        btn.textContent = 'Enable Add Point Mode';
        btn.style.background = '#ff6b35';
        document.getElementById('plot').style.cursor = 'default';
    }
}

// Reset all data points
function resetData() {
    dataPoints = {x: [], y: []};
    updatePlot();
}

// Add random data points for demo
function addRandomPoints() {
    for (let i = 0; i < 10; i++) {
        const x = Math.random() * 10;
        const y = 2 * x + 3 + (Math.random() - 0.5) * 5;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
    }
    updatePlot();
}

// Toggle residual lines visibility
function toggleResiduals() {
    showResiduals = !showResiduals;
    updatePlot();
}

// Initialize with random data on page load
document.addEventListener('DOMContentLoaded', () => {
    addRandomPoints();
    updatePlot();
});