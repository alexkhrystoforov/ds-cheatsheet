// Clustering Metrics - Interactive Visualization

let dataPoints = [];
let clusterAssignments = [];
let centroids = [];

// Generate synthetic clustered data
function generateClusteredData(nClusters, separation, spread) {
    const pointsPerCluster = 30;
    const points = [];
    const trueLabels = [];
    
    // Generate cluster centers
    const centers = [];
    const angleStep = (2 * Math.PI) / nClusters;
    
    for (let i = 0; i < nClusters; i++) {
        const angle = i * angleStep;
        const x = separation * Math.cos(angle);
        const y = separation * Math.sin(angle);
        centers.push({x, y});
    }
    
    // Generate points around each center
    for (let i = 0; i < nClusters; i++) {
        for (let j = 0; j < pointsPerCluster; j++) {
            const angle = Math.random() * 2 * Math.PI;
            const radius = Math.random() * spread;
            const x = centers[i].x + radius * Math.cos(angle);
            const y = centers[i].y + radius * Math.sin(angle);
            points.push({x, y});
            trueLabels.push(i);
        }
    }
    
    return {points, trueLabels};
}

// K-means clustering algorithm
function kMeansClustering(points, k) {
    const maxIterations = 100;
    const n = points.length;
    
    // Initialize centroids randomly
    let centroids = [];
    const usedIndices = new Set();
    while (centroids.length < k) {
        const idx = Math.floor(Math.random() * n);
        if (!usedIndices.has(idx)) {
            centroids.push({...points[idx]});
            usedIndices.add(idx);
        }
    }
    
    let assignments = new Array(n).fill(0);
    let changed = true;
    let iterations = 0;
    
    while (changed && iterations < maxIterations) {
        changed = false;
        
        // Assignment step
        for (let i = 0; i < n; i++) {
            let minDist = Infinity;
            let bestCluster = 0;
            
            for (let j = 0; j < k; j++) {
                const dist = Math.sqrt(
                    (points[i].x - centroids[j].x) ** 2 +
                    (points[i].y - centroids[j].y) ** 2
                );
                if (dist < minDist) {
                    minDist = dist;
                    bestCluster = j;
                }
            }
            
            if (assignments[i] !== bestCluster) {
                changed = true;
                assignments[i] = bestCluster;
            }
        }
        
        // Update step
        for (let j = 0; j < k; j++) {
            const clusterPoints = points.filter((_, i) => assignments[i] === j);
            if (clusterPoints.length > 0) {
                centroids[j] = {
                    x: clusterPoints.reduce((sum, p) => sum + p.x, 0) / clusterPoints.length,
                    y: clusterPoints.reduce((sum, p) => sum + p.y, 0) / clusterPoints.length
                };
            }
        }
        
        iterations++;
    }
    
    return {assignments, centroids};
}

// Calculate Euclidean distance
function euclideanDistance(p1, p2) {
    return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

// Calculate Silhouette Score
function calculateSilhouette(points, assignments, k) {
    const n = points.length;
    let totalSilhouette = 0;
    
    for (let i = 0; i < n; i++) {
        const clusterI = assignments[i];
        
        // Calculate a(i) - average distance to points in same cluster
        const sameCluster = points.filter((_, idx) => assignments[idx] === clusterI && idx !== i);
        const a = sameCluster.length > 0
            ? sameCluster.reduce((sum, p) => sum + euclideanDistance(points[i], p), 0) / sameCluster.length
            : 0;
        
        // Calculate b(i) - minimum average distance to points in other clusters
        let b = Infinity;
        for (let j = 0; j < k; j++) {
            if (j !== clusterI) {
                const otherCluster = points.filter((_, idx) => assignments[idx] === j);
                if (otherCluster.length > 0) {
                    const avgDist = otherCluster.reduce((sum, p) => sum + euclideanDistance(points[i], p), 0) / otherCluster.length;
                    b = Math.min(b, avgDist);
                }
            }
        }
        
        // Calculate silhouette for this point
        const s = b === Infinity ? 0 : (b - a) / Math.max(a, b);
        totalSilhouette += s;
    }
    
    return totalSilhouette / n;
}

// Calculate Davies-Bouldin Index
function calculateDaviesBouldin(points, assignments, centroids, k) {
    const clusterScatters = new Array(k).fill(0);
    const clusterSizes = new Array(k).fill(0);
    
    // Calculate average distance within each cluster (scatter)
    for (let i = 0; i < points.length; i++) {
        const cluster = assignments[i];
        clusterScatters[cluster] += euclideanDistance(points[i], centroids[cluster]);
        clusterSizes[cluster]++;
    }
    
    for (let i = 0; i < k; i++) {
        if (clusterSizes[i] > 0) {
            clusterScatters[i] /= clusterSizes[i];
        }
    }
    
    // Calculate DBI
    let dbi = 0;
    for (let i = 0; i < k; i++) {
        let maxRatio = 0;
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                const centroidDist = euclideanDistance(centroids[i], centroids[j]);
                if (centroidDist > 0) {
                    const ratio = (clusterScatters[i] + clusterScatters[j]) / centroidDist;
                    maxRatio = Math.max(maxRatio, ratio);
                }
            }
        }
        dbi += maxRatio;
    }
    
    return dbi / k;
}

// Calculate Calinski-Harabasz Index
function calculateCalinskiHarabasz(points, assignments, centroids, k) {
    const n = points.length;
    
    // Calculate global centroid
    const globalCentroid = {
        x: points.reduce((sum, p) => sum + p.x, 0) / n,
        y: points.reduce((sum, p) => sum + p.y, 0) / n
    };
    
    // Calculate between-cluster dispersion
    let betweenClusterDispersion = 0;
    const clusterSizes = new Array(k).fill(0);
    
    for (let i = 0; i < n; i++) {
        clusterSizes[assignments[i]]++;
    }
    
    for (let i = 0; i < k; i++) {
        if (clusterSizes[i] > 0) {
            const dist = euclideanDistance(centroids[i], globalCentroid);
            betweenClusterDispersion += clusterSizes[i] * dist * dist;
        }
    }
    
    // Calculate within-cluster dispersion
    let withinClusterDispersion = 0;
    for (let i = 0; i < n; i++) {
        const dist = euclideanDistance(points[i], centroids[assignments[i]]);
        withinClusterDispersion += dist * dist;
    }
    
    if (withinClusterDispersion === 0) return 0;
    
    return (betweenClusterDispersion / withinClusterDispersion) * ((n - k) / (k - 1));
}

// Calculate Inertia (WCSS)
function calculateInertia(points, assignments, centroids) {
    let inertia = 0;
    for (let i = 0; i < points.length; i++) {
        const dist = euclideanDistance(points[i], centroids[assignments[i]]);
        inertia += dist * dist;
    }
    return inertia;
}

// Update clustering visualization
function updateClustering() {
    const nClusters = parseInt(document.getElementById('n-clusters').value);
    const separation = parseFloat(document.getElementById('separation').value);
    const spread = parseFloat(document.getElementById('spread').value);
    
    // Update slider displays
    document.getElementById('n-clusters-val').textContent = nClusters;
    document.getElementById('separation-val').textContent = separation.toFixed(1);
    document.getElementById('spread-val').textContent = spread.toFixed(1);
    
    // Generate new data with current parameters
    const {points} = generateClusteredData(nClusters, separation, spread);
    dataPoints = points;
    
    // Perform K-means clustering
    const {assignments, centroids: newCentroids} = kMeansClustering(points, nClusters);
    clusterAssignments = assignments;
    centroids = newCentroids;
    
    // Calculate metrics
    const silhouette = calculateSilhouette(points, assignments, nClusters);
    const daviesBouldin = calculateDaviesBouldin(points, assignments, centroids, nClusters);
    const calinskiHarabasz = calculateCalinskiHarabasz(points, assignments, centroids, nClusters);
    const inertia = calculateInertia(points, assignments, centroids);
    
    // Update metrics display
    document.getElementById('metric-silhouette').textContent = silhouette.toFixed(3);
    document.getElementById('metric-davies').textContent = daviesBouldin.toFixed(3);
    document.getElementById('metric-calinski').textContent = calinskiHarabasz.toFixed(1);
    document.getElementById('metric-inertia').textContent = inertia.toFixed(1);
    
    // Color code Silhouette
    const silElement = document.getElementById('metric-silhouette');
    if (silhouette >= 0.7) {
        silElement.style.color = '#4caf50';
    } else if (silhouette >= 0.5) {
        silElement.style.color = '#8bc34a';
    } else if (silhouette >= 0.25) {
        silElement.style.color = '#ffc107';
    } else {
        silElement.style.color = '#e74c3c';
    }
    
    // Color code Davies-Bouldin (lower is better)
    const dbElement = document.getElementById('metric-davies');
    if (daviesBouldin <= 0.5) {
        dbElement.style.color = '#4caf50';
    } else if (daviesBouldin <= 1.0) {
        dbElement.style.color = '#8bc34a';
    } else if (daviesBouldin <= 1.5) {
        dbElement.style.color = '#ffc107';
    } else {
        dbElement.style.color = '#e74c3c';
    }
    
    // Visualize
    visualizeClustering();
}

// Visualize clustering results
function visualizeClustering() {
    const traces = [];
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];
    
    // Group points by cluster
    const k = Math.max(...clusterAssignments) + 1;
    
    for (let i = 0; i < k; i++) {
        const clusterPoints = dataPoints.filter((_, idx) => clusterAssignments[idx] === i);
        
        traces.push({
            x: clusterPoints.map(p => p.x),
            y: clusterPoints.map(p => p.y),
            mode: 'markers',
            type: 'scatter',
            name: `Cluster ${i + 1}`,
            marker: {
                size: 8,
                color: colors[i % colors.length],
                opacity: 0.7,
                line: {
                    color: '#fff',
                    width: 1
                }
            }
        });
    }
    
    // Add centroids
    traces.push({
        x: centroids.map(c => c.x),
        y: centroids.map(c => c.y),
        mode: 'markers',
        type: 'scatter',
        name: 'Centroids',
        marker: {
            size: 16,
            color: '#333',
            symbol: 'x',
            line: {
                color: '#fff',
                width: 2
            }
        }
    });
    
    const layout = {
        title: '',
        xaxis: {
            title: '',
            gridcolor: '#f0f0f0',
            showticklabels: false,
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        yaxis: {
            title: '',
            gridcolor: '#f0f0f0',
            showticklabels: false,
            zeroline: true,
            zerolinecolor: '#e0e0e0',
            scaleanchor: 'x',
            scaleratio: 1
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
        margin: {l: 40, r: 120, t: 40, b: 40}
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('clustering-plot', traces, layout, config);
}

// Regenerate data with same parameters
function regenerateData() {
    updateClustering();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateClustering();
});