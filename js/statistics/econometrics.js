// Econometrics - Interactive OLS Regression

// Initial data points
let dataPoints = [
    {x: 1, y: 2.5},
    {x: 2, y: 3.8},
    {x: 3, y: 5.2},
    {x: 4, y: 6.1},
    {x: 5, y: 7.5},
    {x: 6, y: 8.9},
    {x: 7, y: 10.2},
    {x: 8, y: 11.8},
    {x: 9, y: 13.1},
    {x: 10, y: 14.5}
];

// Calculate OLS regression coefficients
function calculateOLS(points) {
    const n = points.length;
    if (n < 2) return null;
    
    // Calculate means
    const meanX = points.reduce((sum, p) => sum + p.x, 0) / n;
    const meanY = points.reduce((sum, p) => sum + p.y, 0) / n;
    
    // Calculate slope (β₁)
    let numerator = 0;
    let denominator = 0;
    
    for (const p of points) {
        numerator += (p.x - meanX) * (p.y - meanY);
        denominator += (p.x - meanX) ** 2;
    }
    
    const slope = denominator !== 0 ? numerator / denominator : 0;
    
    // Calculate intercept (β₀)
    const intercept = meanY - slope * meanX;
    
    return { slope, intercept, meanX, meanY };
}

// Calculate R² and other statistics
function calculateStatistics(points, slope, intercept) {
    const n = points.length;
    const meanY = points.reduce((sum, p) => sum + p.y, 0) / n;
    
    // Calculate SST (total sum of squares)
    let sst = 0;
    for (const p of points) {
        sst += (p.y - meanY) ** 2;
    }
    
    // Calculate SSR (residual sum of squares)
    let ssr = 0;
    for (const p of points) {
        const predicted = slope * p.x + intercept;
        ssr += (p.y - predicted) ** 2;
    }
    
    // R²
    const r2 = sst !== 0 ? 1 - (ssr / sst) : 0;
    
    // Adjusted R² (for simple regression, p=1)
    const adjR2 = n > 2 ? 1 - ((1 - r2) * (n - 1)) / (n - 2) : r2;
    
    // MSE and RMSE
    const mse = ssr / n;
    const rmse = Math.sqrt(mse);
    
    return { r2, adjR2, mse, rmse, ssr, sst };
}

// Update visualization
function updateVisualization() {
    if (dataPoints.length < 2) {
        return;
    }
    
    const ols = calculateOLS(dataPoints);
    const stats = calculateStatistics(dataPoints, ols.slope, ols.intercept);
    
    // Update coefficient displays
    document.getElementById('coef-intercept').textContent = ols.intercept.toFixed(3);
    document.getElementById('coef-slope').textContent = ols.slope.toFixed(3);
    
    // Update statistics displays
    document.getElementById('r-squared').textContent = stats.r2.toFixed(3);
    document.getElementById('adj-r-squared').textContent = stats.adjR2.toFixed(3);
    document.getElementById('mse-value').textContent = stats.mse.toFixed(2);
    document.getElementById('rmse-value').textContent = stats.rmse.toFixed(2);
    
    // Color code R²
    const r2Element = document.getElementById('r-squared');
    if (stats.r2 >= 0.9) {
        r2Element.style.color = '#4caf50';
    } else if (stats.r2 >= 0.7) {
        r2Element.style.color = '#8bc34a';
    } else if (stats.r2 >= 0.5) {
        r2Element.style.color = '#ffc107';
    } else {
        r2Element.style.color = '#e74c3c';
    }
    
    // Update equation
    const sign = ols.intercept >= 0 ? '+' : '';
    document.getElementById('equation').textContent = 
        `y = ${ols.slope.toFixed(2)}x ${sign} ${ols.intercept.toFixed(2)}`;
    
    // Create plot
    createPlot(ols, stats);
}

// Create the regression plot
function createPlot(ols, stats) {
    const traces = [];
    const showResiduals = document.getElementById('show-residuals').checked;
    
    // Data points
    traces.push({
        x: dataPoints.map(p => p.x),
        y: dataPoints.map(p => p.y),
        mode: 'markers',
        type: 'scatter',
        name: 'Data Points',
        marker: {
            size: 10,
            color: '#ff6b35',
            line: {
                color: '#fff',
                width: 2
            }
        }
    });
    
    // Regression line
    const xMin = Math.min(...dataPoints.map(p => p.x));
    const xMax = Math.max(...dataPoints.map(p => p.x));
    const xRange = [xMin - 1, xMax + 1];
    const yRange = xRange.map(x => ols.slope * x + ols.intercept);
    
    traces.push({
        x: xRange,
        y: yRange,
        mode: 'lines',
        type: 'scatter',
        name: 'OLS Regression Line',
        line: {
            color: '#4a90e2',
            width: 3
        }
    });
    
    // Residual lines
    if (showResiduals) {
        for (const p of dataPoints) {
            const predicted = ols.slope * p.x + ols.intercept;
            traces.push({
                x: [p.x, p.x],
                y: [p.y, predicted],
                mode: 'lines',
                type: 'scatter',
                showlegend: false,
                line: {
                    color: 'rgba(231, 76, 60, 0.4)',
                    width: 2,
                    dash: 'dot'
                },
                hoverinfo: 'skip'
            });
        }
    }
    
    const layout = {
        title: '',
        xaxis: {
            title: 'X (Independent Variable)',
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        yaxis: {
            title: 'Y (Dependent Variable)',
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            bordercolor: '#e0e0e0',
            borderwidth: 1
        },
        margin: {l: 60, r: 40, t: 40, b: 60},
        hovermode: 'closest'
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('ols-plot', traces, layout, config);
    
    // Add click handler to add points
    const plotDiv = document.getElementById('ols-plot');
    plotDiv.on('plotly_click', function(data) {
        if (data.points[0].curveNumber === 0) {
            // Clicked on a data point - remove it
            const pointIndex = data.points[0].pointIndex;
            dataPoints.splice(pointIndex, 1);
            updateVisualization();
        }
    });
    
    // Add click handler to add points on plot background
    plotDiv.on('plotly_relayout', function() {
        // This enables clicking on the plot
    });
    
    // Double-click to add point
    plotDiv.on('plotly_doubleclick', function() {
        // Reset to default zoom
    });
}

// Add random point
function addRandomPoint() {
    const xMin = Math.min(...dataPoints.map(p => p.x));
    const xMax = Math.max(...dataPoints.map(p => p.x));
    const yMin = Math.min(...dataPoints.map(p => p.y));
    const yMax = Math.max(...dataPoints.map(p => p.y));
    
    const ols = calculateOLS(dataPoints);
    
    // Generate point near the regression line with some noise
    const x = Math.random() * (xMax - xMin) + xMin;
    const yPredicted = ols.slope * x + ols.intercept;
    const noise = (Math.random() - 0.5) * (yMax - yMin) * 0.3;
    const y = yPredicted + noise;
    
    dataPoints.push({ x: parseFloat(x.toFixed(2)), y: parseFloat(y.toFixed(2)) });
    updateVisualization();
}

// Reset data
function resetData() {
    dataPoints = [
        {x: 1, y: 2.5},
        {x: 2, y: 3.8},
        {x: 3, y: 5.2},
        {x: 4, y: 6.1},
        {x: 5, y: 7.5},
        {x: 6, y: 8.9},
        {x: 7, y: 10.2},
        {x: 8, y: 11.8},
        {x: 9, y: 13.1},
        {x: 10, y: 14.5}
    ];
    updateVisualization();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateVisualization();
});