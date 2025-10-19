// Vectors and Norms - Interactive Visualization

// Calculate L1 norm
function l1Norm(v) {
    return v.reduce((sum, val) => sum + Math.abs(val), 0);
}

// Calculate L2 norm
function l2Norm(v) {
    return Math.sqrt(v.reduce((sum, val) => sum + val * val, 0));
}

// Calculate dot product
function dotProduct(a, b) {
    return a.reduce((sum, val, i) => sum + val * b[i], 0);
}

// Calculate cosine similarity
function cosineSimilarity(a, b) {
    const dot = dotProduct(a, b);
    const normA = l2Norm(a);
    const normB = l2Norm(b);
    
    if (normA === 0 || normB === 0) return 0;
    return dot / (normA * normB);
}

// Update visualization
function updateVectors() {
    // Get vector components
    const a1 = parseFloat(document.getElementById('a1').value);
    const a2 = parseFloat(document.getElementById('a2').value);
    const b1 = parseFloat(document.getElementById('b1').value);
    const b2 = parseFloat(document.getElementById('b2').value);
    
    // Update displays
    document.getElementById('a1-val').textContent = a1;
    document.getElementById('a2-val').textContent = a2;
    document.getElementById('b1-val').textContent = b1;
    document.getElementById('b2-val').textContent = b2;
    
    // Create vectors
    const vectorA = [a1, a2];
    const vectorB = [b1, b2];
    
    // Calculate norms
    const normAL1 = l1Norm(vectorA);
    const normAL2 = l2Norm(vectorA);
    const normBL1 = l1Norm(vectorB);
    const normBL2 = l2Norm(vectorB);
    
    // Calculate dot product and cosine similarity
    const dot = dotProduct(vectorA, vectorB);
    const cosSim = cosineSimilarity(vectorA, vectorB);
    
    // Calculate angle in degrees
    const angleRad = Math.acos(Math.max(-1, Math.min(1, cosSim))); // Clamp to [-1, 1]
    const angleDeg = (angleRad * 180 / Math.PI);
    
    // Update statistics
    document.getElementById('norm-a-l2').textContent = normAL2.toFixed(3);
    document.getElementById('norm-b-l2').textContent = normBL2.toFixed(3);
    document.getElementById('norm-a-l1').textContent = normAL1.toFixed(3);
    document.getElementById('norm-b-l1').textContent = normBL1.toFixed(3);
    document.getElementById('dot-product').textContent = dot.toFixed(3);
    document.getElementById('cosine-sim').textContent = cosSim.toFixed(3);
    document.getElementById('angle-deg').textContent = angleDeg.toFixed(1) + '°';
    
    // Color code cosine similarity
    const cosSimElement = document.getElementById('cosine-sim');
    if (cosSim > 0.7) {
        cosSimElement.style.color = '#4caf50'; // Similar direction
    } else if (cosSim > 0) {
        cosSimElement.style.color = '#8bc34a';
    } else if (cosSim === 0) {
        cosSimElement.style.color = '#ffc107'; // Orthogonal
    } else if (cosSim > -0.7) {
        cosSimElement.style.color = '#ff9800';
    } else {
        cosSimElement.style.color = '#e74c3c'; // Opposite direction
    }
    
    // Create visualization
    visualizeVectors(vectorA, vectorB);
}

// Visualize vectors
function visualizeVectors(vecA, vecB) {
    const traces = [];
    
    // Vector A
    traces.push({
        x: [0, vecA[0]],
        y: [0, vecA[1]],
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Vector A',
        line: {
            color: '#ff6b35',
            width: 4
        },
        marker: {
            size: [0, 12],
            color: '#ff6b35',
            symbol: ['circle', 'arrow-up']
        }
    });
    
    // Vector B
    traces.push({
        x: [0, vecB[0]],
        y: [0, vecB[1]],
        mode: 'lines+markers',
        type: 'scatter',
        name: 'Vector B',
        line: {
            color: '#4a90e2',
            width: 4
        },
        marker: {
            size: [0, 12],
            color: '#4a90e2',
            symbol: ['circle', 'arrow-up']
        }
    });
    
    // Sum vector (A + B)
    const sumVec = [vecA[0] + vecB[0], vecA[1] + vecB[1]];
    traces.push({
        x: [0, sumVec[0]],
        y: [0, sumVec[1]],
        mode: 'lines',
        type: 'scatter',
        name: 'A + B',
        line: {
            color: '#9b59b6',
            width: 2,
            dash: 'dash'
        }
    });
    
    // Parallelogram (to show vector addition)
    traces.push({
        x: [vecA[0], sumVec[0]],
        y: [vecA[1], sumVec[1]],
        mode: 'lines',
        type: 'scatter',
        showlegend: false,
        line: {
            color: 'rgba(74, 144, 226, 0.3)',
            width: 1,
            dash: 'dot'
        }
    });
    
    traces.push({
        x: [vecB[0], sumVec[0]],
        y: [vecB[1], sumVec[1]],
        mode: 'lines',
        type: 'scatter',
        showlegend: false,
        line: {
            color: 'rgba(255, 107, 53, 0.3)',
            width: 1,
            dash: 'dot'
        }
    });
    
    // Origin point
    traces.push({
        x: [0],
        y: [0],
        mode: 'markers',
        type: 'scatter',
        name: 'Origin',
        marker: {
            size: 10,
            color: '#333',
            symbol: 'circle'
        }
    });
    
    const layout = {
        title: '',
        xaxis: {
            title: 'X',
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#333',
            zerolinewidth: 2,
            range: [-6, 6]
        },
        yaxis: {
            title: 'Y',
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#333',
            zerolinewidth: 2,
            range: [-6, 6],
            scaleanchor: 'x',
            scaleratio: 1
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
        annotations: [
            {
                x: vecA[0] / 2,
                y: vecA[1] / 2,
                text: '<b>A</b>',
                showarrow: false,
                font: {size: 14, color: '#ff6b35'},
                bgcolor: 'rgba(255, 255, 255, 0.8)',
                borderpad: 4
            },
            {
                x: vecB[0] / 2,
                y: vecB[1] / 2,
                text: '<b>B</b>',
                showarrow: false,
                font: {size: 14, color: '#4a90e2'},
                bgcolor: 'rgba(255, 255, 255, 0.8)',
                borderpad: 4
            }
        ]
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('vector-plot', traces, layout, config);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateVectors();
});