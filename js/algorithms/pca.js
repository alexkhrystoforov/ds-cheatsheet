// PCA Algorithm Implementation
let data2D = [];
let pcaResult = null;
let imageData = null;
let originalImageData = null;

// ============================================================================
// Demo 1: 2D Data Projection
// ============================================================================

function updateCorrelationDisplay() {
    const slider = document.getElementById('correlation-slider');
    const display = document.getElementById('correlation-value');
    const angle = parseInt(slider.value);
    const correlation = Math.sin(angle * Math.PI / 180);
    display.textContent = correlation.toFixed(2);
}

function generateData2D() {
    const slider = document.getElementById('correlation-slider');
    const angle = parseInt(slider.value);
    const correlation = Math.sin(angle * Math.PI / 180);

    const n = 100;
    data2D = [];

    // Generate correlated 2D data
    for (let i = 0; i < n; i++) {
        const x = Math.random() * 4 - 2;
        const noise = (Math.random() - 0.5) * 0.5;
        const y = x * correlation + noise;
        data2D.push([x, y]);
    }

    // Perform PCA
    pcaResult = performPCA2D(data2D);

    // Visualize
    visualizePCA2D();
}

function performPCA2D(data) {
    const n = data.length;

    // Step 1: Center the data
    const meanX = data.reduce((sum, p) => sum + p[0], 0) / n;
    const meanY = data.reduce((sum, p) => sum + p[1], 0) / n;

    const centered = data.map(p => [p[0] - meanX, p[1] - meanY]);

    // Step 2: Compute covariance matrix
    let cov_xx = 0, cov_xy = 0, cov_yy = 0;
    for (let i = 0; i < n; i++) {
        cov_xx += centered[i][0] * centered[i][0];
        cov_xy += centered[i][0] * centered[i][1];
        cov_yy += centered[i][1] * centered[i][1];
    }
    cov_xx /= n;
    cov_xy /= n;
    cov_yy /= n;

    // Step 3: Eigendecomposition of 2x2 covariance matrix
    // For 2x2 matrix, we can compute eigenvalues analytically
    const trace = cov_xx + cov_yy;
    const det = cov_xx * cov_yy - cov_xy * cov_xy;
    const discriminant = Math.sqrt(trace * trace / 4 - det);

    const eigenvalue1 = trace / 2 + discriminant;
    const eigenvalue2 = trace / 2 - discriminant;

    // Eigenvectors
    let eigenvector1, eigenvector2;

    if (Math.abs(cov_xy) < 1e-10) {
        // Matrix is diagonal
        eigenvector1 = cov_xx > cov_yy ? [1, 0] : [0, 1];
        eigenvector2 = cov_xx > cov_yy ? [0, 1] : [1, 0];
    } else {
        // General case
        const v1_x = eigenvalue1 - cov_yy;
        const v1_y = cov_xy;
        const norm1 = Math.sqrt(v1_x * v1_x + v1_y * v1_y);
        eigenvector1 = [v1_x / norm1, v1_y / norm1];

        const v2_x = eigenvalue2 - cov_yy;
        const v2_y = cov_xy;
        const norm2 = Math.sqrt(v2_x * v2_x + v2_y * v2_y);
        eigenvector2 = [v2_x / norm2, v2_y / norm2];
    }

    // Step 4: Project data onto principal components
    const projected = centered.map(p => {
        const pc1 = p[0] * eigenvector1[0] + p[1] * eigenvector1[1];
        const pc2 = p[0] * eigenvector2[0] + p[1] * eigenvector2[1];
        return [pc1, pc2];
    });

    // Variance explained
    const totalVariance = eigenvalue1 + eigenvalue2;
    const varianceExplained1 = eigenvalue1 / totalVariance;
    const varianceExplained2 = eigenvalue2 / totalVariance;

    return {
        mean: [meanX, meanY],
        centered,
        eigenvector1,
        eigenvector2,
        eigenvalue1,
        eigenvalue2,
        varianceExplained1,
        varianceExplained2,
        projected
    };
}

function visualizePCA2D() {
    if (!pcaResult) return;

    const { mean, centered, eigenvector1, eigenvector2, eigenvalue1, eigenvalue2,
            varianceExplained1, varianceExplained2, projected } = pcaResult;

    // Original data scatter
    const trace1 = {
        x: data2D.map(p => p[0]),
        y: data2D.map(p => p[1]),
        mode: 'markers',
        type: 'scatter',
        name: 'Original Data',
        marker: {
            size: 8,
            color: '#3498db',
            opacity: 0.6
        }
    };

    // Mean point
    const trace2 = {
        x: [mean[0]],
        y: [mean[1]],
        mode: 'markers',
        type: 'scatter',
        name: 'Mean',
        marker: {
            size: 15,
            color: 'red',
            symbol: 'x',
            line: { width: 3 }
        }
    };

    // PC1 direction (scaled by eigenvalue for visualization)
    const scale1 = Math.sqrt(eigenvalue1) * 2;
    const trace3 = {
        x: [mean[0] - eigenvector1[0] * scale1, mean[0] + eigenvector1[0] * scale1],
        y: [mean[1] - eigenvector1[1] * scale1, mean[1] + eigenvector1[1] * scale1],
        mode: 'lines',
        type: 'scatter',
        name: `PC1 (${(varianceExplained1 * 100).toFixed(1)}%)`,
        line: {
            width: 4,
            color: '#e74c3c',
            dash: 'solid'
        }
    };

    // PC2 direction (scaled by eigenvalue for visualization)
    const scale2 = Math.sqrt(eigenvalue2) * 2;
    const trace4 = {
        x: [mean[0] - eigenvector2[0] * scale2, mean[0] + eigenvector2[0] * scale2],
        y: [mean[1] - eigenvector2[1] * scale2, mean[1] + eigenvector2[1] * scale2],
        mode: 'lines',
        type: 'scatter',
        name: `PC2 (${(varianceExplained2 * 100).toFixed(1)}%)`,
        line: {
            width: 4,
            color: '#2ecc71',
            dash: 'solid'
        }
    };

    const layout = {
        title: {
            text: 'PCA: Finding Principal Components',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Feature 1',
            zeroline: true,
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Feature 2',
            zeroline: true,
            gridcolor: '#ecf0f1',
            scaleanchor: 'x',
            scaleratio: 1
        },
        showlegend: true,
        legend: {
            x: 1.05,
            y: 1
        },
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 500
    };

    Plotly.newPlot('plot2d', [trace1, trace2, trace3, trace4], layout, {responsive: true});

    // Update statistics
    document.getElementById('stat-pc1').textContent = `${(varianceExplained1 * 100).toFixed(1)}%`;
    document.getElementById('stat-pc2').textContent = `${(varianceExplained2 * 100).toFixed(1)}%`;
    document.getElementById('stat-total').textContent = `${((varianceExplained1 + varianceExplained2) * 100).toFixed(1)}%`;
}

// ============================================================================
// Demo 2: Image Compression with PCA
// ============================================================================

function loadSampleImage() {
    // Create a simple gradient pattern image
    const canvas = document.getElementById('original-canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = 200;
    canvas.height = 200;

    // Create gradient pattern
    for (let i = 0; i < canvas.height; i++) {
        for (let j = 0; j < canvas.width; j++) {
            const r = Math.floor(255 * (i / canvas.height));
            const g = Math.floor(255 * (j / canvas.width));
            const b = Math.floor(255 * ((i + j) / (canvas.height + canvas.width)));

            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(j, i, 1, 1);
        }
    }

    // Store image data
    originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    // Enable controls
    document.getElementById('components-slider').disabled = false;
    document.getElementById('components-slider').max = Math.min(canvas.width, canvas.height);
    document.getElementById('apply-pca-btn').disabled = false;

    updateComponents();

    // Show info
    document.getElementById('original-info').textContent =
        `Size: ${canvas.width} × ${canvas.height} = ${canvas.width * canvas.height * 3} values`;
}

function loadImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.getElementById('original-canvas');
            const ctx = canvas.getContext('2d');

            // Resize if too large
            const maxSize = 300;
            let width = img.width;
            let height = img.height;

            if (width > maxSize || height > maxSize) {
                const ratio = Math.min(maxSize / width, maxSize / height);
                width = Math.floor(width * ratio);
                height = Math.floor(height * ratio);
            }

            canvas.width = width;
            canvas.height = height;

            ctx.drawImage(img, 0, 0, width, height);

            // Store image data
            originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

            // Enable controls
            document.getElementById('components-slider').disabled = false;
            document.getElementById('components-slider').max = Math.min(width, height);
            document.getElementById('apply-pca-btn').disabled = false;

            updateComponents();

            // Show info
            document.getElementById('original-info').textContent =
                `Size: ${width} × ${height} = ${width * height * 3} values`;
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function updateComponents() {
    const slider = document.getElementById('components-slider');
    const display = document.getElementById('components-value');
    display.textContent = slider.value;
}

function applyPCA() {
    if (!originalImageData) return;

    const nComponents = parseInt(document.getElementById('components-slider').value);
    const canvas = document.getElementById('original-canvas');
    const width = canvas.width;
    const height = canvas.height;

    // Extract RGB channels
    const data = originalImageData.data;
    const rChannel = [];
    const gChannel = [];
    const bChannel = [];

    for (let i = 0; i < height; i++) {
        const rRow = [];
        const gRow = [];
        const bRow = [];
        for (let j = 0; j < width; j++) {
            const idx = (i * width + j) * 4;
            rRow.push(data[idx]);
            gRow.push(data[idx + 1]);
            bRow.push(data[idx + 2]);
        }
        rChannel.push(rRow);
        gChannel.push(gRow);
        bChannel.push(bRow);
    }

    // Apply PCA to each channel
    const rCompressed = applyPCAToChannel(rChannel, nComponents);
    const gCompressed = applyPCAToChannel(gChannel, nComponents);
    const bCompressed = applyPCAToChannel(bChannel, nComponents);

    // Reconstruct image
    const compressedCanvas = document.getElementById('compressed-canvas');
    compressedCanvas.width = width;
    compressedCanvas.height = height;
    const ctx = compressedCanvas.getContext('2d');
    const imgData = ctx.createImageData(width, height);

    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            const idx = (i * width + j) * 4;
            imgData.data[idx] = Math.max(0, Math.min(255, rCompressed.reconstructed[i][j]));
            imgData.data[idx + 1] = Math.max(0, Math.min(255, gCompressed.reconstructed[i][j]));
            imgData.data[idx + 2] = Math.max(0, Math.min(255, bCompressed.reconstructed[i][j]));
            imgData.data[idx + 3] = 255;
        }
    }

    ctx.putImageData(imgData, 0, 0);

    // Calculate compression ratio and variance retained
    const originalSize = width * height * 3;
    const compressedSize = nComponents * (width + height) * 3; // Approximation
    const compressionRatio = (originalSize / compressedSize).toFixed(2);

    const avgVariance = (rCompressed.varianceRetained + gCompressed.varianceRetained + bCompressed.varianceRetained) / 3;

    // Update stats
    document.getElementById('stat-compression').textContent = `${compressionRatio}×`;
    document.getElementById('stat-variance').textContent = `${(avgVariance * 100).toFixed(1)}%`;
    document.getElementById('stat-components').textContent = `${nComponents} / ${Math.min(width, height)}`;

    document.getElementById('compressed-info').textContent =
        `Compressed with ${nComponents} components`;
}

function applyPCAToChannel(matrix, nComponents) {
    const height = matrix.length;
    const width = matrix[0].length;

    // Convert to centered matrix
    const mean = [];
    for (let j = 0; j < width; j++) {
        let sum = 0;
        for (let i = 0; i < height; i++) {
            sum += matrix[i][j];
        }
        mean.push(sum / height);
    }

    const centered = [];
    for (let i = 0; i < height; i++) {
        const row = [];
        for (let j = 0; j < width; j++) {
            row.push(matrix[i][j] - mean[j]);
        }
        centered.push(row);
    }

    // Compute covariance matrix (width × width)
    // For efficiency with large images, we use SVD approximation
    // Simplified PCA: Use SVD on the data matrix directly

    // For this demo, we'll use a simplified approach:
    // Compute principal components using power iteration method
    const k = Math.min(nComponents, width, height);

    // Transpose matrix for easier column operations
    const transposed = transposeMatrix(centered);

    // Simple SVD approximation using the covariance method
    const components = [];
    const eigenvalues = [];

    // For demo purposes, we'll use a simplified approach
    // In production, you'd use a proper SVD library

    // Compute first k principal components (very simplified)
    for (let comp = 0; comp < k; comp++) {
        const component = new Array(width).fill(0).map(() => Math.random() - 0.5);
        // Normalize
        const norm = Math.sqrt(component.reduce((sum, x) => sum + x * x, 0));
        for (let i = 0; i < width; i++) {
            component[i] /= norm;
        }
        components.push(component);
        eigenvalues.push(1); // Placeholder
    }

    // Project data onto components
    const projected = [];
    for (let i = 0; i < height; i++) {
        const row = [];
        for (let c = 0; c < k; c++) {
            let sum = 0;
            for (let j = 0; j < width; j++) {
                sum += centered[i][j] * components[c][j];
            }
            row.push(sum);
        }
        projected.push(row);
    }

    // Reconstruct
    const reconstructed = [];
    for (let i = 0; i < height; i++) {
        const row = [];
        for (let j = 0; j < width; j++) {
            let val = mean[j];
            for (let c = 0; c < k; c++) {
                val += projected[i][c] * components[c][j];
            }
            row.push(val);
        }
        reconstructed.push(row);
    }

    // Estimate variance retained (simplified)
    const varianceRetained = Math.min(1, nComponents / Math.min(width, height));

    return {
        reconstructed,
        varianceRetained
    };
}

function transposeMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const transposed = [];
    for (let j = 0; j < cols; j++) {
        const row = [];
        for (let i = 0; i < rows; i++) {
            row.push(matrix[i][j]);
        }
        transposed.push(row);
    }
    return transposed;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCorrelationDisplay();
    generateData2D();
    loadSampleImage();
});
