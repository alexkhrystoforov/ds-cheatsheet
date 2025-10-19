// Matrices and Decompositions - Interactive Calculator

// Calculate determinant of 2x2 matrix
function determinant2x2(a11, a12, a21, a22) {
    return a11 * a22 - a12 * a21;
}

// Calculate trace of 2x2 matrix
function trace2x2(a11, a22) {
    return a11 + a22;
}

// Calculate eigenvalues of 2x2 matrix
function eigenvalues2x2(a11, a12, a21, a22) {
    const trace = a11 + a22;
    const det = a11 * a22 - a12 * a21;
    const discriminant = trace * trace - 4 * det;
    
    if (discriminant >= 0) {
        const lambda1 = (trace + Math.sqrt(discriminant)) / 2;
        const lambda2 = (trace - Math.sqrt(discriminant)) / 2;
        return { lambda1, lambda2, isReal: true };
    } else {
        const realPart = trace / 2;
        const imagPart = Math.sqrt(-discriminant) / 2;
        return { 
            lambda1: `${realPart.toFixed(2)}+${imagPart.toFixed(2)}i`,
            lambda2: `${realPart.toFixed(2)}-${imagPart.toFixed(2)}i`,
            isReal: false 
        };
    }
}

// Calculate eigenvector for given eigenvalue
function eigenvector2x2(a11, a12, a21, a22, lambda) {
    // Solve (A - λI)v = 0
    // Use first row: (a11 - λ)v1 + a12*v2 = 0
    // So v2 = -(a11 - λ)v1 / a12
    
    if (Math.abs(a12) > 0.0001) {
        const v1 = 1;
        const v2 = -(a11 - lambda) / a12;
        // Normalize
        const norm = Math.sqrt(v1*v1 + v2*v2);
        return [v1/norm, v2/norm];
    } else if (Math.abs(a21) > 0.0001) {
        const v2 = 1;
        const v1 = -(a22 - lambda) / a21;
        const norm = Math.sqrt(v1*v1 + v2*v2);
        return [v1/norm, v2/norm];
    } else {
        return [1, 0];
    }
}

// Check if matrix is symmetric
function isSymmetric(a11, a12, a21, a22) {
    return Math.abs(a12 - a21) < 0.0001;
}

// Check if matrix is orthogonal
function isOrthogonal(a11, a12, a21, a22) {
    // Check if A^T * A = I
    const ata11 = a11*a11 + a21*a21;
    const ata12 = a11*a12 + a21*a22;
    const ata21 = a12*a11 + a22*a21;
    const ata22 = a12*a12 + a22*a22;
    
    return Math.abs(ata11 - 1) < 0.01 && 
           Math.abs(ata22 - 1) < 0.01 && 
           Math.abs(ata12) < 0.01 && 
           Math.abs(ata21) < 0.01;
}

// Update matrix calculations
function updateMatrix() {
    const a11 = parseFloat(document.getElementById('a11').value) || 0;
    const a12 = parseFloat(document.getElementById('a12').value) || 0;
    const a21 = parseFloat(document.getElementById('a21').value) || 0;
    const a22 = parseFloat(document.getElementById('a22').value) || 0;
    
    // Calculate properties
    const det = determinant2x2(a11, a12, a21, a22);
    const tr = trace2x2(a11, a22);
    const eigenvals = eigenvalues2x2(a11, a12, a21, a22);
    
    // Calculate rank (simplified for 2x2)
    let rank = 2;
    if (Math.abs(det) < 0.0001) {
        if (Math.abs(a11) < 0.0001 && Math.abs(a12) < 0.0001 && 
            Math.abs(a21) < 0.0001 && Math.abs(a22) < 0.0001) {
            rank = 0;
        } else {
            rank = 1;
        }
    }
    
    // Calculate condition number (if matrix is invertible)
    let condition = 'N/A';
    if (eigenvals.isReal && Math.abs(det) > 0.0001) {
        const sigma1 = Math.abs(eigenvals.lambda1);
        const sigma2 = Math.abs(eigenvals.lambda2);
        if (sigma2 > 0.0001) {
            condition = (Math.max(sigma1, sigma2) / Math.min(sigma1, sigma2)).toFixed(2);
        }
    }
    
    // Update displays
    document.getElementById('determinant').textContent = det.toFixed(3);
    document.getElementById('trace').textContent = tr.toFixed(3);
    document.getElementById('rank').textContent = rank;
    document.getElementById('condition').textContent = condition;
    
    if (eigenvals.isReal) {
        document.getElementById('lambda1').textContent = eigenvals.lambda1.toFixed(3);
        document.getElementById('lambda2').textContent = eigenvals.lambda2.toFixed(3);
    } else {
        document.getElementById('lambda1').textContent = eigenvals.lambda1;
        document.getElementById('lambda2').textContent = eigenvals.lambda2;
    }
    
    // Check matrix types
    let types = [];
    
    if (isSymmetric(a11, a12, a21, a22)) {
        types.push('✅ <strong>Symmetric</strong> (A = Aᵀ)');
    }
    
    if (isOrthogonal(a11, a12, a21, a22)) {
        types.push('✅ <strong>Orthogonal</strong> (AᵀA = I)');
    }
    
    if (Math.abs(det) < 0.0001) {
        types.push('⚠️ <strong>Singular</strong> (det = 0)');
    } else {
        types.push('✅ <strong>Invertible</strong> (det ≠ 0)');
    }
    
    if (eigenvals.isReal && eigenvals.lambda1 > 0 && eigenvals.lambda2 > 0 && isSymmetric(a11, a12, a21, a22)) {
        types.push('✅ <strong>Positive Definite</strong>');
    }
    
    // Check idempotent (A² = A)
    const a2_11 = a11*a11 + a12*a21;
    const a2_12 = a11*a12 + a12*a22;
    const a2_21 = a21*a11 + a22*a21;
    const a2_22 = a21*a12 + a22*a22;
    
    if (Math.abs(a2_11 - a11) < 0.01 && Math.abs(a2_12 - a12) < 0.01 &&
        Math.abs(a2_21 - a21) < 0.01 && Math.abs(a2_22 - a22) < 0.01) {
        types.push('✅ <strong>Idempotent</strong> (A² = A)');
    }
    
    document.getElementById('matrix-types').innerHTML = types.join('<br>');
    
    // Visualize eigenvectors
    if (eigenvals.isReal) {
        visualizeEigenvectors(a11, a12, a21, a22, eigenvals.lambda1, eigenvals.lambda2);
    }
}

// Visualize eigenvectors
function visualizeEigenvectors(a11, a12, a21, a22, lambda1, lambda2) {
    const traces = [];
    
    // Get eigenvectors
    const v1 = eigenvector2x2(a11, a12, a21, a22, lambda1);
    const v2 = eigenvector2x2(a11, a12, a21, a22, lambda2);
    
    // Scale eigenvectors for visualization
    const scale1 = 2;
    const scale2 = 2;
    
    // Eigenvector 1
    traces.push({
        x: [0, v1[0] * scale1],
        y: [0, v1[1] * scale1],
        mode: 'lines+markers',
        type: 'scatter',
        name: `v₁ (λ=${lambda1.toFixed(2)})`,
        line: {
            color: '#e74c3c',
            width: 4
        },
        marker: {
            size: [0, 12],
            color: '#e74c3c'
        }
    });
    
    // Transformed eigenvector 1 (Av₁ = λ₁v₁)
    const av1 = [
        a11 * v1[0] + a12 * v1[1],
        a21 * v1[0] + a22 * v1[1]
    ];
    
    traces.push({
        x: [0, av1[0] * scale1],
        y: [0, av1[1] * scale1],
        mode: 'lines',
        type: 'scatter',
        name: 'Av₁',
        line: {
            color: '#e74c3c',
            width: 2,
            dash: 'dash'
        }
    });
    
    // Eigenvector 2
    traces.push({
        x: [0, v2[0] * scale2],
        y: [0, v2[1] * scale2],
        mode: 'lines+markers',
        type: 'scatter',
        name: `v₂ (λ=${lambda2.toFixed(2)})`,
        line: {
            color: '#4a90e2',
            width: 4
        },
        marker: {
            size: [0, 12],
            color: '#4a90e2'
        }
    });
    
    // Transformed eigenvector 2
    const av2 = [
        a11 * v2[0] + a12 * v2[1],
        a21 * v2[0] + a22 * v2[1]
    ];
    
    traces.push({
        x: [0, av2[0] * scale2],
        y: [0, av2[1] * scale2],
        mode: 'lines',
        type: 'scatter',
        name: 'Av₂',
        line: {
            color: '#4a90e2',
            width: 2,
            dash: 'dash'
        }
    });
    
    // Origin
    traces.push({
        x: [0],
        y: [0],
        mode: 'markers',
        type: 'scatter',
        name: 'Origin',
        marker: {
            size: 10,
            color: '#333'
        },
        showlegend: false
    });
    
    const layout = {
        title: 'Eigenvectors and their transformations',
        xaxis: {
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#333',
            zerolinewidth: 2,
            range: [-3, 3]
        },
        yaxis: {
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#333',
            zerolinewidth: 2,
            range: [-3, 3],
            scaleanchor: 'x',
            scaleratio: 1
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.9)'
        },
        margin: {l: 60, r: 40, t: 60, b: 60}
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('eigen-plot', traces, layout, config);
}

// Set identity matrix
function setIdentityMatrix() {
    document.getElementById('a11').value = 1;
    document.getElementById('a12').value = 0;
    document.getElementById('a21').value = 0;
    document.getElementById('a22').value = 1;
    updateMatrix();
}

// Set rotation matrix (45 degrees)
function setRotationMatrix() {
    const angle = Math.PI / 4; // 45 degrees
    document.getElementById('a11').value = Math.cos(angle).toFixed(3);
    document.getElementById('a12').value = (-Math.sin(angle)).toFixed(3);
    document.getElementById('a21').value = Math.sin(angle).toFixed(3);
    document.getElementById('a22').value = Math.cos(angle).toFixed(3);
    updateMatrix();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateMatrix();
});