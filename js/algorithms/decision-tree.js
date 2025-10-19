// Decision Tree Visualization Logic

let dataPoints = {x: [], y: [], labels: []};
let addPointMode = false;
let selectedClass = 0;
let maxDepth = 3;
let tree = null;
let currentDepth = 0;
let animationInterval = null;

// Tree Node structure
class TreeNode {
    constructor() {
        this.feature = null;      // 0 for x, 1 for y
        this.threshold = null;
        this.left = null;
        this.right = null;
        this.prediction = null;   // For leaf nodes
        this.samples = 0;
        this.impurity = 0;
        this.depth = 0;
    }
    
    isLeaf() {
        return this.prediction !== null;
    }
}

// Calculate Gini impurity
function calculateGini(labels) {
    if (labels.length === 0) return 0;
    
    const counts = {};
    for (const label of labels) {
        counts[label] = (counts[label] || 0) + 1;
    }
    
    let gini = 1;
    const total = labels.length;
    for (const count of Object.values(counts)) {
        const prob = count / total;
        gini -= prob * prob;
    }
    
    return gini;
}

// Calculate Entropy
function calculateEntropy(labels) {
    if (labels.length === 0) return 0;
    
    const counts = {};
    for (const label of labels) {
        counts[label] = (counts[label] || 0) + 1;
    }
    
    let entropy = 0;
    const total = labels.length;
    for (const count of Object.values(counts)) {
        const prob = count / total;
        if (prob > 0) {
            entropy -= prob * Math.log2(prob);
        }
    }
    
    return entropy;
}

// Get majority class
function getMajorityClass(labels) {
    const counts = {};
    for (const label of labels) {
        counts[label] = (counts[label] || 0) + 1;
    }
    
    let maxCount = 0;
    let majorityClass = 0;
    for (const [label, count] of Object.entries(counts)) {
        if (count > maxCount) {
            maxCount = count;
            majorityClass = parseInt(label);
        }
    }
    
    return majorityClass;
}

// Find best split
function findBestSplit(x, y, labels, criterion) {
    let bestFeature = null;
    let bestThreshold = null;
    let bestImpurity = Infinity;
    
    const impurityFunc = criterion === 'gini' ? calculateGini : calculateEntropy;
    
    // Try splitting on x
    const xValues = [...new Set(x)].sort((a, b) => a - b);
    for (let i = 0; i < xValues.length - 1; i++) {
        const threshold = (xValues[i] + xValues[i + 1]) / 2;
        
        const leftLabels = [];
        const rightLabels = [];
        
        for (let j = 0; j < x.length; j++) {
            if (x[j] <= threshold) {
                leftLabels.push(labels[j]);
            } else {
                rightLabels.push(labels[j]);
            }
        }
        
        const leftImpurity = impurityFunc(leftLabels);
        const rightImpurity = impurityFunc(rightLabels);
        const weightedImpurity = (leftLabels.length * leftImpurity + rightLabels.length * rightImpurity) / labels.length;
        
        if (weightedImpurity < bestImpurity) {
            bestImpurity = weightedImpurity;
            bestFeature = 0;
            bestThreshold = threshold;
        }
    }
    
    // Try splitting on y
    const yValues = [...new Set(y)].sort((a, b) => a - b);
    for (let i = 0; i < yValues.length - 1; i++) {
        const threshold = (yValues[i] + yValues[i + 1]) / 2;
        
        const leftLabels = [];
        const rightLabels = [];
        
        for (let j = 0; j < y.length; j++) {
            if (y[j] <= threshold) {
                leftLabels.push(labels[j]);
            } else {
                rightLabels.push(labels[j]);
            }
        }
        
        const leftImpurity = impurityFunc(leftLabels);
        const rightImpurity = impurityFunc(rightLabels);
        const weightedImpurity = (leftLabels.length * leftImpurity + rightLabels.length * rightImpurity) / labels.length;
        
        if (weightedImpurity < bestImpurity) {
            bestImpurity = weightedImpurity;
            bestFeature = 1;
            bestThreshold = threshold;
        }
    }
    
    return {feature: bestFeature, threshold: bestThreshold, impurity: bestImpurity};
}

// Build decision tree recursively with depth limit
function buildTree(x, y, labels, depth, criterion, maxAllowedDepth) {
    const node = new TreeNode();
    node.depth = depth;
    node.samples = labels.length;
    
    const impurityFunc = criterion === 'gini' ? calculateGini : calculateEntropy;
    node.impurity = impurityFunc(labels);
    
    // Stopping criteria - including maxAllowedDepth for progressive building
    if (depth >= maxAllowedDepth || labels.length < 2 || node.impurity === 0) {
        node.prediction = getMajorityClass(labels);
        return node;
    }
    
    // Find best split
    const split = findBestSplit(x, y, labels, criterion);
    
    if (split.feature === null) {
        node.prediction = getMajorityClass(labels);
        return node;
    }
    
    node.feature = split.feature;
    node.threshold = split.threshold;
    
    // Split data
    const leftX = [], leftY = [], leftLabels = [];
    const rightX = [], rightY = [], rightLabels = [];
    
    for (let i = 0; i < x.length; i++) {
        const value = split.feature === 0 ? x[i] : y[i];
        if (value <= split.threshold) {
            leftX.push(x[i]);
            leftY.push(y[i]);
            leftLabels.push(labels[i]);
        } else {
            rightX.push(x[i]);
            rightY.push(y[i]);
            rightLabels.push(labels[i]);
        }
    }
    
    // Build subtrees
    if (leftLabels.length > 0) {
        node.left = buildTree(leftX, leftY, leftLabels, depth + 1, criterion, maxAllowedDepth);
    }
    if (rightLabels.length > 0) {
        node.right = buildTree(rightX, rightY, rightLabels, depth + 1, criterion, maxAllowedDepth);
    }
    
    return node;
}

// Predict for a single point
function predictPoint(node, x, y) {
    if (node.isLeaf()) {
        return node.prediction;
    }
    
    const value = node.feature === 0 ? x : y;
    if (value <= node.threshold) {
        return node.left ? predictPoint(node.left, x, y) : node.prediction;
    } else {
        return node.right ? predictPoint(node.right, x, y) : node.prediction;
    }
}

// Count tree statistics
function countTreeStats(node) {
    if (!node) return {depth: 0, splits: 0, leaves: 0};
    
    if (node.isLeaf()) {
        return {depth: node.depth, splits: 0, leaves: 1};
    }
    
    const leftStats = countTreeStats(node.left);
    const rightStats = countTreeStats(node.right);
    
    return {
        depth: Math.max(leftStats.depth, rightStats.depth),
        splits: 1 + leftStats.splits + rightStats.splits,
        leaves: leftStats.leaves + rightStats.leaves
    };
}

// Visualize tree structure
function visualizeTree(node, container) {
    if (!node) return;
    
    container.innerHTML = '';
    
    function createNodeHTML(node, level = 0) {
        const indent = level * 30;
        const div = document.createElement('div');
        div.style.marginLeft = indent + 'px';
        div.style.marginTop = '10px';
        div.style.padding = '8px';
        div.style.borderLeft = '3px solid ' + (node.isLeaf() ? '#4caf50' : '#ff6b35');
        div.style.background = node.isLeaf() ? '#f0fff4' : '#fff5f0';
        div.style.borderRadius = '4px';
        div.style.fontFamily = 'monospace';
        div.style.fontSize = '13px';
        
        if (node.isLeaf()) {
            div.innerHTML = `
                🍃 <strong>Leaf:</strong> Predict Class ${node.prediction} 
                (samples: ${node.samples}, impurity: ${node.impurity.toFixed(3)})
            `;
        } else {
            const featureName = node.feature === 0 ? 'X' : 'Y';
            div.innerHTML = `
                🔀 <strong>Split:</strong> ${featureName} ≤ ${node.threshold.toFixed(2)} 
                (samples: ${node.samples}, impurity: ${node.impurity.toFixed(3)})
            `;
        }
        
        return div;
    }
    
    function renderTree(node, level = 0) {
        if (!node) return;
        
        container.appendChild(createNodeHTML(node, level));
        
        if (!node.isLeaf()) {
            if (node.left) renderTree(node.left, level + 1);
            if (node.right) renderTree(node.right, level + 1);
        }
    }
    
    renderTree(node);
}

// Update depth value
function updateDepth() {
    maxDepth = parseInt(document.getElementById('depth-slider').value);
    document.getElementById('depth-value').textContent = maxDepth;
}

// Step: grow tree by one level
function stepTree() {
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    if (x.length === 0) {
        alert('Add data points first!');
        return;
    }
    
    if (currentDepth >= maxDepth) {
        alert(`Tree has reached max depth (${maxDepth}). Reset to grow again.`);
        return;
    }
    
    currentDepth++;
    const criterion = document.getElementById('criterion-select').value;
    tree = buildTree(x, y, labels, 0, criterion, currentDepth);
    updatePlot();
}

// Build full tree to max depth
function buildFullTree() {
    stopAnimation();
    
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    if (x.length === 0) {
        alert('Add data points first!');
        return;
    }
    
    currentDepth = maxDepth;
    const criterion = document.getElementById('criterion-select').value;
    tree = buildTree(x, y, labels, 0, criterion, currentDepth);
    updatePlot();
}

// Reset tree (keep data)
function resetTree() {
    stopAnimation();
    tree = null;
    currentDepth = 0;
    document.getElementById('tree-viz').innerHTML = '<div style="text-align: center; color: #999; padding: 40px;">Build a tree to see its structure here</div>';
    document.getElementById('stat-depth').textContent = '-';
    document.getElementById('stat-splits').textContent = '-';
    document.getElementById('stat-leaves').textContent = '-';
    document.getElementById('stat-accuracy').textContent = '-';
    
    // Clear plot but keep data points
    if (dataPoints.x.length > 0) {
        renderDataPointsOnly();
    }
}

// Start animation
function startAnimation() {
    stopAnimation();
    
    if (dataPoints.x.length === 0) {
        alert('Add data points first!');
        return;
    }
    
    // Reset if already at max depth
    if (currentDepth >= maxDepth) {
        resetTree();
    }
    
    const btn = document.getElementById('animate-btn');
    btn.textContent = '⏸ Pause';
    btn.onclick = stopAnimation;
    
    animationInterval = setInterval(() => {
        if (currentDepth >= maxDepth) {
            stopAnimation();
            return;
        }
        stepTree();
    }, 1000); // 1 second per level
}

// Stop animation
function stopAnimation() {
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
    
    const btn = document.getElementById('animate-btn');
    btn.textContent = '▶ Animate Growth';
    btn.onclick = startAnimation;
}

// Render only data points (no tree)
function renderDataPointsOnly() {
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    const traces = [];
    
    const c0X = [], c0Y = [], c1X = [], c1Y = [];
    for (let i = 0; i < x.length; i++) {
        if (labels[i] === 0) {
            c0X.push(x[i]);
            c0Y.push(y[i]);
        } else {
            c1X.push(x[i]);
            c1Y.push(y[i]);
        }
    }
    
    traces.push({
        x: c0X,
        y: c0Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 0',
        marker: {
            size: 12,
            color: '#4a90e2',
            line: {color: '#fff', width: 2}
        }
    });
    
    traces.push({
        x: c1X,
        y: c1Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 1',
        marker: {
            size: 12,
            color: '#e74c3c',
            line: {color: '#fff', width: 2}
        }
    });
    
    const layout = {
        title: '',
        xaxis: {title: 'Feature X', gridcolor: '#f0f0f0'},
        yaxis: {title: 'Feature Y', gridcolor: '#f0f0f0'},
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        hovermode: 'closest'
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('plot', traces, layout, config);
    attachClickHandler();
}

// Attach click handler for adding points
function attachClickHandler() {
    const plotDiv = document.getElementById('plot');
    const plotElement = plotDiv.querySelector('.plotly');
    
    if (plotElement) {
        plotElement.onclick = function(event) {
            if (!addPointMode) return;
            
            const plotBounds = plotDiv.querySelector('.bg').getBoundingClientRect();
            const xaxis = plotDiv._fullLayout.xaxis;
            const yaxis = plotDiv._fullLayout.yaxis;
            
            const relX = event.clientX - plotBounds.left;
            const relY = event.clientY - plotBounds.top;
            
            const xData = xaxis.p2c(relX);
            const yData = yaxis.p2c(relY);
            
            dataPoints.x.push(xData);
            dataPoints.y.push(yData);
            dataPoints.labels.push(selectedClass);
            
            // Reset tree when adding new points
            if (tree) {
                resetTree();
            } else {
                renderDataPointsOnly();
            }
        };
    }
}

// Update the plot
function updatePlot() {
    const x = dataPoints.x;
    const y = dataPoints.y;
    const labels = dataPoints.labels;
    
    if (x.length === 0 || !tree) {
        return;
    }
    
    // Visualize tree structure
    visualizeTree(tree, document.getElementById('tree-viz'));
    
    // Update statistics
    const stats = countTreeStats(tree);
    document.getElementById('stat-depth').textContent = stats.depth;
    document.getElementById('stat-splits').textContent = stats.splits;
    document.getElementById('stat-leaves').textContent = stats.leaves;
    
    // Calculate accuracy
    let correct = 0;
    for (let i = 0; i < x.length; i++) {
        const pred = predictPoint(tree, x[i], y[i]);
        if (pred === labels[i]) correct++;
    }
    const accuracy = (correct / x.length * 100).toFixed(1);
    document.getElementById('stat-accuracy').textContent = accuracy + '%';
    
    // Generate decision boundary
    const traces = [];
    
    const minX = Math.min(...x) - 1;
    const maxX = Math.max(...x) + 1;
    const minY = Math.min(...y) - 1;
    const maxY = Math.max(...y) + 1;
    
    const resolution = 100;
    const stepX = (maxX - minX) / resolution;
    const stepY = (maxY - minY) / resolution;
    
    const class0X = [], class0Y = [];
    const class1X = [], class1Y = [];
    
    for (let i = 0; i <= resolution; i++) {
        for (let j = 0; j <= resolution; j++) {
            const px = minX + i * stepX;
            const py = minY + j * stepY;
            const pred = predictPoint(tree, px, py);
            
            if (pred === 0) {
                class0X.push(px);
                class0Y.push(py);
            } else {
                class1X.push(px);
                class1Y.push(py);
            }
        }
    }
    
    // Add background regions
    traces.push({
        x: class0X,
        y: class0Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 0 Region',
        marker: {
            size: 3,
            color: '#4a90e2',
            opacity: 0.3
        },
        showlegend: false,
        hoverinfo: 'skip'
    });
    
    traces.push({
        x: class1X,
        y: class1Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 1 Region',
        marker: {
            size: 3,
            color: '#e74c3c',
            opacity: 0.3
        },
        showlegend: false,
        hoverinfo: 'skip'
    });
    
    // Add training points
    const c0X = [], c0Y = [], c1X = [], c1Y = [];
    for (let i = 0; i < x.length; i++) {
        if (labels[i] === 0) {
            c0X.push(x[i]);
            c0Y.push(y[i]);
        } else {
            c1X.push(x[i]);
            c1Y.push(y[i]);
        }
    }
    
    traces.push({
        x: c0X,
        y: c0Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 0',
        marker: {
            size: 12,
            color: '#4a90e2',
            line: {color: '#fff', width: 2}
        }
    });
    
    traces.push({
        x: c1X,
        y: c1Y,
        mode: 'markers',
        type: 'scatter',
        name: 'Class 1',
        marker: {
            size: 12,
            color: '#e74c3c',
            line: {color: '#fff', width: 2}
        }
    });
    
    const layout = {
        title: '',
        xaxis: {title: 'Feature X', gridcolor: '#f0f0f0'},
        yaxis: {title: 'Feature Y', gridcolor: '#f0f0f0'},
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        hovermode: 'closest'
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('plot', traces, layout, config);
    attachClickHandler();
}

// Select which class to add
function selectClass(classNum) {
    selectedClass = classNum;
    const btn0 = document.getElementById('class-0-btn');
    const btn1 = document.getElementById('class-1-btn');
    
    if (classNum === 0) {
        btn0.style.border = '3px solid #000';
        btn1.style.border = 'none';
    } else {
        btn1.style.border = '3px solid #000';
        btn0.style.border = 'none';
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

// Reset all data
function resetData() {
    stopAnimation();
    dataPoints = {x: [], y: [], labels: []};
    tree = null;
    currentDepth = 0;
    document.getElementById('tree-viz').innerHTML = '<div style="text-align: center; color: #999; padding: 40px;">Build a tree to see its structure here</div>';
    document.getElementById('stat-depth').textContent = '-';
    document.getElementById('stat-splits').textContent = '-';
    document.getElementById('stat-leaves').textContent = '-';
    document.getElementById('stat-accuracy').textContent = '-';
    
    const plotDiv = document.getElementById('plot');
    if (plotDiv) {
        Plotly.purge(plotDiv);
    }
}

// Add random data points
function addRandomPoints() {
    // Class 0 - scattered in multiple regions
    for (let i = 0; i < 15; i++) {
        const x = Math.random() * 4 + 1;
        const y = Math.random() * 4 + 1;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
        dataPoints.labels.push(0);
    }
    
    // Class 1 - scattered in different regions
    for (let i = 0; i < 15; i++) {
        const x = Math.random() * 4 + 5;
        const y = Math.random() * 4 + 5;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
        dataPoints.labels.push(1);
    }
    
    // Add some overlap for interesting boundaries
    for (let i = 0; i < 5; i++) {
        const x = Math.random() * 2 + 4;
        const y = Math.random() * 2 + 4;
        const label = Math.random() > 0.5 ? 0 : 1;
        dataPoints.x.push(x);
        dataPoints.y.push(y);
        dataPoints.labels.push(label);
    }
    
    renderDataPointsOnly();
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    selectClass(0);
    addRandomPoints();
});