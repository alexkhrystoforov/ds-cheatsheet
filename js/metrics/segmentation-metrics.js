// Segmentation Metrics - Interactive Visualization

// Grid size
const gridSize = 20;

// Ground truth mask (create a simple shape - circle in center)
function createGroundTruthMask() {
    const mask = Array(gridSize).fill(0).map(() => Array(gridSize).fill(0));
    const centerX = gridSize / 2;
    const centerY = gridSize / 2;
    const radius = 6;
    
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const dist = Math.sqrt((i - centerY) ** 2 + (j - centerX) ** 2);
            if (dist <= radius) {
                mask[i][j] = 1;
            }
        }
    }
    return mask;
}

const groundTruthMask = createGroundTruthMask();

// Create prediction mask with offset and scale
function createPredictionMask(offsetX, offsetY, scale) {
    const mask = Array(gridSize).fill(0).map(() => Array(gridSize).fill(0));
    const centerX = gridSize / 2 + offsetX;
    const centerY = gridSize / 2 + offsetY;
    const radius = 6 * scale;
    
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const dist = Math.sqrt((i - centerY) ** 2 + (j - centerX) ** 2);
            if (dist <= radius) {
                mask[i][j] = 1;
            }
        }
    }
    return mask;
}

// Calculate segmentation metrics
function calculateMetrics(gtMask, predMask) {
    let tp = 0, fp = 0, fn = 0, tn = 0;
    
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const gt = gtMask[i][j];
            const pred = predMask[i][j];
            
            if (gt === 1 && pred === 1) tp++;
            else if (gt === 0 && pred === 1) fp++;
            else if (gt === 1 && pred === 0) fn++;
            else tn++;
        }
    }
    
    // Calculate metrics
    const iou = (tp + fp + fn) > 0 ? tp / (tp + fp + fn) : 0;
    const dice = (2 * tp + fp + fn) > 0 ? (2 * tp) / (2 * tp + fp + fn) : 0;
    const pixelAcc = (tp + tn + fp + fn) > 0 ? (tp + tn) / (tp + tn + fp + fn) : 0;
    const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    const recall = (tp + fn) > 0 ? tp / (tp + fn) : 0;
    
    return {
        iou,
        dice,
        pixelAcc,
        precision,
        recall,
        tp,
        fp,
        fn,
        tn
    };
}

// Create comparison mask for visualization (0=TN, 1=TP, 2=FP, 3=FN)
function createComparisonMask(gtMask, predMask) {
    const compMask = Array(gridSize).fill(0).map(() => Array(gridSize).fill(0));
    
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const gt = gtMask[i][j];
            const pred = predMask[i][j];
            
            if (gt === 1 && pred === 1) compMask[i][j] = 1; // TP - green
            else if (gt === 0 && pred === 1) compMask[i][j] = 2; // FP - orange
            else if (gt === 1 && pred === 0) compMask[i][j] = 3; // FN - red
            else compMask[i][j] = 0; // TN - white/light gray
        }
    }
    
    return compMask;
}

// Update visualization
function updateSegmentation() {
    const offsetX = parseFloat(document.getElementById('offset-x').value);
    const offsetY = parseFloat(document.getElementById('offset-y').value);
    const scale = parseFloat(document.getElementById('scale').value);
    
    // Update slider displays
    document.getElementById('offset-x-val').textContent = offsetX;
    document.getElementById('offset-y-val').textContent = offsetY;
    document.getElementById('scale-val').textContent = scale.toFixed(1);
    
    // Create prediction mask
    const predMask = createPredictionMask(offsetX, offsetY, scale);
    
    // Calculate metrics
    const metrics = calculateMetrics(groundTruthMask, predMask);
    
    // Update metrics display
    document.getElementById('metric-iou').textContent = (metrics.iou * 100).toFixed(1) + '%';
    document.getElementById('metric-dice').textContent = (metrics.dice * 100).toFixed(1) + '%';
    document.getElementById('metric-pixel-acc').textContent = (metrics.pixelAcc * 100).toFixed(1) + '%';
    document.getElementById('metric-precision').textContent = (metrics.precision * 100).toFixed(1) + '%';
    document.getElementById('metric-recall').textContent = (metrics.recall * 100).toFixed(1) + '%';
    
    // Update pixel counts
    document.getElementById('count-tp').textContent = metrics.tp;
    document.getElementById('count-fp').textContent = metrics.fp;
    document.getElementById('count-fn').textContent = metrics.fn;
    document.getElementById('count-tn').textContent = metrics.tn;
    
    // Color code IoU
    const iouElement = document.getElementById('metric-iou');
    if (metrics.iou >= 0.9) {
        iouElement.style.color = '#4caf50';
    } else if (metrics.iou >= 0.7) {
        iouElement.style.color = '#8bc34a';
    } else if (metrics.iou >= 0.5) {
        iouElement.style.color = '#ffc107';
    } else {
        iouElement.style.color = '#e74c3c';
    }
    
    // Create comparison mask
    const compMask = createComparisonMask(groundTruthMask, predMask);
    
    // Create visualization
    const traces = [];
    
    // Custom colorscale: 0=TN(light gray), 1=TP(green), 2=FP(orange), 3=FN(red)
    const colorscale = [
        [0, '#f5f5f5'],      // TN - light gray
        [0.33, '#4caf50'],   // TP - green
        [0.66, '#ff9800'],   // FP - orange
        [1, '#e74c3c']       // FN - red
    ];
    
    traces.push({
        z: compMask,
        type: 'heatmap',
        colorscale: colorscale,
        showscale: false,
        hovertemplate: 'Row: %{y}<br>Col: %{x}<br>Status: %{text}<extra></extra>',
        text: compMask.map(row => row.map(val => {
            if (val === 0) return 'TN (Correct Background)';
            if (val === 1) return 'TP (Correct Foreground)';
            if (val === 2) return 'FP (False Alarm)';
            return 'FN (Missed)';
        }))
    });
    
    // Add ground truth outline
    const gtOutline = [];
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            if (groundTruthMask[i][j] === 1) {
                // Check if it's an edge pixel
                const isEdge = 
                    i === 0 || i === gridSize - 1 || 
                    j === 0 || j === gridSize - 1 ||
                    groundTruthMask[i-1][j] === 0 ||
                    groundTruthMask[i+1][j] === 0 ||
                    groundTruthMask[i][j-1] === 0 ||
                    groundTruthMask[i][j+1] === 0;
                
                if (isEdge) {
                    gtOutline.push([j, i]);
                }
            }
        }
    }
    
    if (gtOutline.length > 0) {
        traces.push({
            x: gtOutline.map(p => p[0]),
            y: gtOutline.map(p => p[1]),
            mode: 'markers',
            type: 'scatter',
            name: 'Ground Truth Border',
            marker: {
                size: 8,
                color: 'rgba(33, 150, 243, 0.8)',
                symbol: 'square'
            },
            showlegend: true
        });
    }
    
    // Add prediction outline
    const predOutline = [];
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            if (predMask[i][j] === 1) {
                // Check if it's an edge pixel
                const isEdge = 
                    i === 0 || i === gridSize - 1 || 
                    j === 0 || j === gridSize - 1 ||
                    predMask[i-1][j] === 0 ||
                    predMask[i+1][j] === 0 ||
                    predMask[i][j-1] === 0 ||
                    predMask[i][j+1] === 0;
                
                if (isEdge) {
                    predOutline.push([j, i]);
                }
            }
        }
    }
    
    if (predOutline.length > 0) {
        traces.push({
            x: predOutline.map(p => p[0]),
            y: predOutline.map(p => p[1]),
            mode: 'markers',
            type: 'scatter',
            name: 'Prediction Border',
            marker: {
                size: 8,
                color: 'rgba(255, 107, 53, 0.8)',
                symbol: 'square'
            },
            showlegend: true
        });
    }
    
    const layout = {
        title: '',
        xaxis: {
            title: '',
            gridcolor: '#e0e0e0',
            showticklabels: false,
            zeroline: false
        },
        yaxis: {
            title: '',
            gridcolor: '#e0e0e0',
            showticklabels: false,
            zeroline: false,
            scaleanchor: 'x',
            scaleratio: 1,
            autorange: 'reversed'
        },
        plot_bgcolor: '#ffffff',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            bordercolor: '#e0e0e0',
            borderwidth: 1
        },
        margin: {l: 40, r: 40, t: 60, b: 40},
        annotations: [
            {
                text: '<b>Legend:</b><br>🟩 TP (Correct) | 🟧 FP (False Alarm)<br>🟥 FN (Missed) | ⬜ TN (Background)',
                xref: 'paper',
                yref: 'paper',
                x: 0.5,
                y: 1.1,
                xanchor: 'center',
                yanchor: 'top',
                showarrow: false,
                font: {size: 12, color: '#666'},
                bgcolor: 'rgba(255, 255, 255, 0.9)',
                bordercolor: '#e0e0e0',
                borderwidth: 1,
                borderpad: 8
            }
        ]
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('segmentation-plot', traces, layout, config);
}

// Reset to perfect match
function resetSegmentation() {
    document.getElementById('offset-x').value = 0;
    document.getElementById('offset-y').value = 0;
    document.getElementById('scale').value = 1.0;
    updateSegmentation();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateSegmentation();
});