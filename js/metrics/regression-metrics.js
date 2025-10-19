// Regression Metrics Interactive Calculator

// Sample data: actual values (fixed)
const actualValues = [10, 25, 35, 50, 65, 80, 95, 110, 125, 140];

// Initial predictions (perfect predictions)
let predictedValues = [...actualValues];

// Initialize sliders
function initializeSliders() {
    const container = document.getElementById('sliders-container');
    container.innerHTML = '';
    
    for (let i = 0; i < actualValues.length; i++) {
        const sliderDiv = document.createElement('div');
        sliderDiv.style.marginBottom = '15px';
        sliderDiv.style.padding = '10px';
        sliderDiv.style.background = '#fafafa';
        sliderDiv.style.borderRadius = '8px';
        
        sliderDiv.innerHTML = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span style="font-size: 13px; color: #666;">Point ${i + 1} (Actual: ${actualValues[i]})</span>
                <span id="pred-val-${i}" style="font-size: 13px; font-weight: 600; color: #ff6b35;">${predictedValues[i]}</span>
            </div>
            <input type="range" id="pred-slider-${i}" 
                   min="0" max="${actualValues[i] * 2}" 
                   value="${predictedValues[i]}" 
                   step="0.5"
                   style="width: 100%;" 
                   oninput="updatePrediction(${i})">
        `;
        
        container.appendChild(sliderDiv);
    }
}

// Update single prediction
function updatePrediction(index) {
    const value = parseFloat(document.getElementById(`pred-slider-${index}`).value);
    predictedValues[index] = value;
    document.getElementById(`pred-val-${index}`).textContent = value.toFixed(1);
    updateMetrics();
    updatePlot();
}

// Calculate all metrics
function calculateMetrics(actual, predicted) {
    const n = actual.length;
    
    // Calculate mean of actual values
    const meanActual = actual.reduce((sum, val) => sum + val, 0) / n;
    
    // MSE
    let sumSquaredError = 0;
    for (let i = 0; i < n; i++) {
        sumSquaredError += (actual[i] - predicted[i]) ** 2;
    }
    const mse = sumSquaredError / n;
    
    // RMSE
    const rmse = Math.sqrt(mse);
    
    // MAE
    let sumAbsError = 0;
    for (let i = 0; i < n; i++) {
        sumAbsError += Math.abs(actual[i] - predicted[i]);
    }
    const mae = sumAbsError / n;
    
    // R²
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
        ssTot += (actual[i] - meanActual) ** 2;
    }
    const r2 = ssTot > 0 ? 1 - (sumSquaredError / ssTot) : 0;
    
    // MAPE
    let sumPercentError = 0;
    let validCount = 0;
    for (let i = 0; i < n; i++) {
        if (actual[i] !== 0) {
            sumPercentError += Math.abs((actual[i] - predicted[i]) / actual[i]);
            validCount++;
        }
    }
    const mape = validCount > 0 ? (sumPercentError / validCount) * 100 : 0;
    
    return {mse, rmse, mae, r2, mape};
}

// Update displayed metrics
function updateMetrics() {
    const metrics = calculateMetrics(actualValues, predictedValues);
    
    document.getElementById('metric-mse').textContent = metrics.mse.toFixed(2);
    document.getElementById('metric-rmse').textContent = metrics.rmse.toFixed(2);
    document.getElementById('metric-mae').textContent = metrics.mae.toFixed(2);
    
    // Color code R²
    const r2Element = document.getElementById('metric-r2');
    r2Element.textContent = metrics.r2.toFixed(3);
    if (metrics.r2 >= 0.9) {
        r2Element.style.color = '#4caf50';
    } else if (metrics.r2 >= 0.7) {
        r2Element.style.color = '#8bc34a';
    } else if (metrics.r2 >= 0.5) {
        r2Element.style.color = '#ffc107';
    } else if (metrics.r2 >= 0) {
        r2Element.style.color = '#ff9800';
    } else {
        r2Element.style.color = '#e74c3c';
    }
    
    document.getElementById('metric-mape').textContent = metrics.mape.toFixed(2) + '%';
}

// Update plot
function updatePlot() {
    const traces = [];
    
    // Perfect prediction line (y=x)
    const maxVal = Math.max(...actualValues, ...predictedValues);
    traces.push({
        x: [0, maxVal],
        y: [0, maxVal],
        mode: 'lines',
        type: 'scatter',
        name: 'Perfect Prediction',
        line: {
            color: '#4caf50',
            width: 2,
            dash: 'dash'
        }
    });
    
    // Actual vs Predicted points
    traces.push({
        x: actualValues,
        y: predictedValues,
        mode: 'markers',
        type: 'scatter',
        name: 'Predictions',
        marker: {
            size: 12,
            color: '#2196f3',
            line: {
                color: '#fff',
                width: 2
            }
        },
        text: actualValues.map((val, i) => `Actual: ${val}<br>Predicted: ${predictedValues[i].toFixed(1)}<br>Error: ${(predictedValues[i] - val).toFixed(1)}`),
        hovertemplate: '%{text}<extra></extra>'
    });
    
    // Error lines (residuals)
    for (let i = 0; i < actualValues.length; i++) {
        traces.push({
            x: [actualValues[i], actualValues[i]],
            y: [actualValues[i], predictedValues[i]],
            mode: 'lines',
            type: 'scatter',
            showlegend: false,
            line: {
                color: 'rgba(255, 107, 53, 0.4)',
                width: 2
            },
            hoverinfo: 'skip'
        });
    }
    
    const layout = {
        title: '',
        xaxis: {
            title: 'Actual Values',
            gridcolor: '#f0f0f0'
        },
        yaxis: {
            title: 'Predicted Values',
            gridcolor: '#f0f0f0'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.8)'
        }
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('regression-plot', traces, layout, config);
}

// Add some random errors for demo
function addRandomErrors() {
    for (let i = 0; i < predictedValues.length; i++) {
        const error = (Math.random() - 0.5) * 20; // Random error between -10 and +10
        predictedValues[i] = Math.max(0, actualValues[i] + error);
        document.getElementById(`pred-slider-${i}`).value = predictedValues[i];
        document.getElementById(`pred-val-${i}`).textContent = predictedValues[i].toFixed(1);
    }
    updateMetrics();
    updatePlot();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeSliders();
    addRandomErrors(); // Start with some errors to show metrics
    updateMetrics();
    updatePlot();
});