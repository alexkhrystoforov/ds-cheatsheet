// Descriptive Statistics - Interactive Visualization

// Initial data points
let dataPoints = [12, 15, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40, 45, 48, 50];

// Calculate all statistics
function calculateStatistics(data) {
    if (data.length === 0) return null;
    
    const sorted = [...data].sort((a, b) => a - b);
    const n = data.length;
    
    // Mean
    const mean = data.reduce((sum, val) => sum + val, 0) / n;
    
    // Median
    let median;
    if (n % 2 === 0) {
        median = (sorted[n/2 - 1] + sorted[n/2]) / 2;
    } else {
        median = sorted[Math.floor(n/2)];
    }
    
    // Mode
    const freq = {};
    let maxFreq = 0;
    let modes = [];
    
    for (const val of data) {
        freq[val] = (freq[val] || 0) + 1;
        if (freq[val] > maxFreq) {
            maxFreq = freq[val];
        }
    }
    
    for (const val in freq) {
        if (freq[val] === maxFreq) {
            modes.push(parseFloat(val));
        }
    }
    
    const mode = maxFreq === 1 ? 'None' : modes.join(', ');
    
    // Variance (sample variance with n-1)
    const squaredDiffs = data.map(val => (val - mean) ** 2);
    const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / (n - 1);
    
    // Standard deviation
    const std = Math.sqrt(variance);
    
    // Range
    const range = sorted[n - 1] - sorted[0];
    
    // Quartiles
    const q1 = percentile(sorted, 25);
    const q3 = percentile(sorted, 75);
    const iqr = q3 - q1;
    
    return {
        mean,
        median,
        mode,
        variance,
        std,
        range,
        q1,
        q3,
        iqr,
        count: n,
        min: sorted[0],
        max: sorted[n - 1]
    };
}

// Calculate percentile
function percentile(sortedData, p) {
    const index = (p / 100) * (sortedData.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;
    
    if (lower === upper) {
        return sortedData[lower];
    }
    
    return sortedData[lower] * (1 - weight) + sortedData[upper] * weight;
}

// Update visualization
function updateVisualization() {
    const stats = calculateStatistics(dataPoints);
    
    if (!stats) {
        return;
    }
    
    // Update statistics display
    document.getElementById('stat-mean').textContent = stats.mean.toFixed(2);
    document.getElementById('stat-median').textContent = stats.median.toFixed(2);
    document.getElementById('stat-mode').textContent = stats.mode;
    document.getElementById('stat-variance').textContent = stats.variance.toFixed(2);
    document.getElementById('stat-std').textContent = stats.std.toFixed(2);
    document.getElementById('stat-range').textContent = stats.range.toFixed(2);
    document.getElementById('stat-q1').textContent = stats.q1.toFixed(2);
    document.getElementById('stat-q3').textContent = stats.q3.toFixed(2);
    document.getElementById('stat-iqr').textContent = stats.iqr.toFixed(2);
    document.getElementById('stat-count').textContent = stats.count;
    
    // Create visualization
    const traces = [];
    
    // Histogram
    traces.push({
        x: dataPoints,
        type: 'histogram',
        name: 'Data Distribution',
        marker: {
            color: '#4a90e2',
            opacity: 0.7
        },
        nbinsx: Math.max(5, Math.floor(Math.sqrt(dataPoints.length)))
    });
    
    // Mean line
    traces.push({
        x: [stats.mean, stats.mean],
        y: [0, dataPoints.length * 0.3],
        mode: 'lines',
        type: 'scatter',
        name: 'Mean',
        line: {
            color: '#e74c3c',
            width: 3,
            dash: 'dash'
        }
    });
    
    // Median line
    traces.push({
        x: [stats.median, stats.median],
        y: [0, dataPoints.length * 0.25],
        mode: 'lines',
        type: 'scatter',
        name: 'Median',
        line: {
            color: '#2ecc71',
            width: 3,
            dash: 'dot'
        }
    });
    
    // Add individual points at the bottom
    traces.push({
        x: dataPoints,
        y: Array(dataPoints.length).fill(-0.5),
        mode: 'markers',
        type: 'scatter',
        name: 'Data Points',
        marker: {
            size: 10,
            color: '#ff6b35',
            symbol: 'circle',
            line: {
                color: '#fff',
                width: 1
            }
        },
        showlegend: false
    });
    
    const layout = {
        title: '',
        xaxis: {
            title: 'Value',
            gridcolor: '#f0f0f0'
        },
        yaxis: {
            title: 'Frequency',
            gridcolor: '#f0f0f0'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 1.02,
            y: 1,
            xanchor: 'left',
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            bordercolor: '#e0e0e0',
            borderwidth: 1
        },
        margin: {l: 60, r: 120, t: 40, b: 60},
        bargap: 0.1
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('stats-plot', traces, layout, config);
    
    // Add click handler to add/remove points
    const plotDiv = document.getElementById('stats-plot');
    plotDiv.on('plotly_click', function(data) {
        const clickedX = data.points[0].x;
        
        // Check if clicking near an existing point (within 2 units)
        const nearestPointIndex = dataPoints.findIndex(p => Math.abs(p - clickedX) < 2);
        
        if (nearestPointIndex !== -1 && data.points[0].curveNumber === 3) {
            // Remove point if clicking on a data point marker
            dataPoints.splice(nearestPointIndex, 1);
        } else if (data.points[0].curveNumber === 0) {
            // Add point if clicking on histogram
            dataPoints.push(Math.round(clickedX));
        }
        
        updateVisualization();
    });
}

// Add random point
function addRandomPoint() {
    const stats = calculateStatistics(dataPoints);
    const min = stats.min - 10;
    const max = stats.max + 10;
    const randomValue = Math.random() * (max - min) + min;
    dataPoints.push(Math.round(randomValue));
    updateVisualization();
}

// Reset to initial data
function resetData() {
    dataPoints = [12, 15, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40, 45, 48, 50];
    updateVisualization();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateVisualization();
});