// Object Detection Metrics - IoU Calculator and mAP Visualization

// Ground truth box (fixed)
const gtBox = {
    x: 100,
    y: 100,
    width: 200,
    height: 200
};

// Sample detections data for PR curve (confidence, isCorrect)
const sampleDetections = [
    {confidence: 0.95, isCorrect: true},
    {confidence: 0.92, isCorrect: true},
    {confidence: 0.88, isCorrect: true},
    {confidence: 0.85, isCorrect: false},
    {confidence: 0.80, isCorrect: true},
    {confidence: 0.75, isCorrect: true},
    {confidence: 0.70, isCorrect: false},
    {confidence: 0.65, isCorrect: true},
    {confidence: 0.60, isCorrect: false},
    {confidence: 0.55, isCorrect: true},
    {confidence: 0.50, isCorrect: false},
    {confidence: 0.45, isCorrect: true},
    {confidence: 0.40, isCorrect: false},
    {confidence: 0.35, isCorrect: false},
    {confidence: 0.30, isCorrect: true},
    {confidence: 0.25, isCorrect: false},
    {confidence: 0.20, isCorrect: false},
    {confidence: 0.15, isCorrect: true},
    {confidence: 0.10, isCorrect: false},
    {confidence: 0.05, isCorrect: false}
];

const totalGroundTruth = 12; // Total objects in dataset

// Calculate IoU between two boxes
function calculateIoU(box1, box2) {
    // Calculate intersection
    const x1 = Math.max(box1.x, box2.x);
    const y1 = Math.max(box1.y, box2.y);
    const x2 = Math.min(box1.x + box1.width, box2.x + box2.width);
    const y2 = Math.min(box1.y + box1.height, box2.y + box2.height);
    
    const intersectionWidth = Math.max(0, x2 - x1);
    const intersectionHeight = Math.max(0, y2 - y1);
    const intersectionArea = intersectionWidth * intersectionHeight;
    
    // Calculate union
    const box1Area = box1.width * box1.height;
    const box2Area = box2.width * box2.height;
    const unionArea = box1Area + box2Area - intersectionArea;
    
    // Calculate IoU
    const iou = unionArea > 0 ? intersectionArea / unionArea : 0;
    
    return {
        iou: iou,
        intersection: {x: x1, y: y1, width: intersectionWidth, height: intersectionHeight}
    };
}

// Update IoU visualization
function updateIoU() {
    // Get predicted box values
    const predBox = {
        x: parseFloat(document.getElementById('pred-x').value),
        y: parseFloat(document.getElementById('pred-y').value),
        width: parseFloat(document.getElementById('pred-w').value),
        height: parseFloat(document.getElementById('pred-h').value)
    };
    
    // Update slider value displays
    document.getElementById('pred-x-val').textContent = predBox.x;
    document.getElementById('pred-y-val').textContent = predBox.y;
    document.getElementById('pred-w-val').textContent = predBox.width;
    document.getElementById('pred-h-val').textContent = predBox.height;
    
    // Calculate IoU
    const result = calculateIoU(gtBox, predBox);
    const iou = result.iou;
    const intersection = result.intersection;
    
    // Update IoU display
    document.getElementById('iou-value').textContent = iou.toFixed(3);
    
    // Color code based on IoU
    const iouElement = document.getElementById('iou-value');
    if (iou >= 0.9) {
        iouElement.style.color = '#4caf50'; // Excellent
    } else if (iou >= 0.7) {
        iouElement.style.color = '#8bc34a'; // Very good
    } else if (iou >= 0.5) {
        iouElement.style.color = '#ffc107'; // Good
    } else if (iou >= 0.3) {
        iouElement.style.color = '#ff9800'; // Fair
    } else {
        iouElement.style.color = '#e74c3c'; // Poor
    }
    
    // Create visualization
    const traces = [];
    
    // Ground truth box (green)
    traces.push({
        x: [gtBox.x, gtBox.x + gtBox.width, gtBox.x + gtBox.width, gtBox.x, gtBox.x],
        y: [gtBox.y, gtBox.y, gtBox.y + gtBox.height, gtBox.y + gtBox.height, gtBox.y],
        mode: 'lines',
        type: 'scatter',
        name: 'Ground Truth',
        line: {
            color: '#4caf50',
            width: 3
        },
        fill: 'toself',
        fillcolor: 'rgba(76, 175, 80, 0.1)'
    });
    
    // Predicted box (blue)
    traces.push({
        x: [predBox.x, predBox.x + predBox.width, predBox.x + predBox.width, predBox.x, predBox.x],
        y: [predBox.y, predBox.y, predBox.y + predBox.height, predBox.y + predBox.height, predBox.y],
        mode: 'lines',
        type: 'scatter',
        name: 'Prediction',
        line: {
            color: '#2196f3',
            width: 3
        },
        fill: 'toself',
        fillcolor: 'rgba(33, 150, 243, 0.1)'
    });
    
    // Intersection area (orange)
    if (intersection.width > 0 && intersection.height > 0) {
        traces.push({
            x: [intersection.x, intersection.x + intersection.width, 
                intersection.x + intersection.width, intersection.x, intersection.x],
            y: [intersection.y, intersection.y, 
                intersection.y + intersection.height, intersection.y + intersection.height, intersection.y],
            mode: 'lines',
            type: 'scatter',
            name: 'Intersection',
            line: {
                color: '#ff6b35',
                width: 2
            },
            fill: 'toself',
            fillcolor: 'rgba(255, 107, 53, 0.3)'
        });
    }
    
    const layout = {
        title: '',
        xaxis: {
            title: '',
            range: [0, 500],
            gridcolor: '#f0f0f0',
            showticklabels: false
        },
        yaxis: {
            title: '',
            range: [0, 500],
            gridcolor: '#f0f0f0',
            showticklabels: false,
            scaleanchor: 'x',
            scaleratio: 1
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.98,
            bgcolor: 'rgba(255, 255, 255, 0.8)'
        },
        margin: {l: 40, r: 40, t: 40, b: 40}
    };
    
    const config = {
        displayModeBar: false,
        staticPlot: true
    };
    
    Plotly.newPlot('iou-plot', traces, layout, config);
}

// Calculate precision and recall for given threshold
function calculatePRAtThreshold(threshold) {
    let tp = 0;
    let fp = 0;
    
    // Count TP and FP for detections above threshold
    for (const detection of sampleDetections) {
        if (detection.confidence >= threshold) {
            if (detection.isCorrect) {
                tp++;
            } else {
                fp++;
            }
        }
    }
    
    // FN = total ground truth - TP
    const fn = totalGroundTruth - tp;
    
    // Calculate metrics
    const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    const recall = (tp + fn) > 0 ? tp / (tp + fn) : 0;
    const f1 = (precision + recall) > 0 ? 2 * (precision * recall) / (precision + recall) : 0;
    
    return {precision, recall, f1, tp, fp, fn};
}

// Calculate Average Precision (AP)
function calculateAP() {
    // Generate PR curve points at all confidence thresholds
    const prPoints = [];
    
    for (const detection of sampleDetections) {
        const {precision, recall} = calculatePRAtThreshold(detection.confidence);
        prPoints.push({precision, recall, confidence: detection.confidence});
    }
    
    // Add endpoints
    prPoints.unshift({precision: 1, recall: 0, confidence: 1.0});
    prPoints.push({precision: 0, recall: 1, confidence: 0.0});
    
    // Sort by recall
    prPoints.sort((a, b) => a.recall - b.recall);
    
    // Calculate AP using all-point interpolation (COCO style)
    let ap = 0;
    for (let i = 1; i < prPoints.length; i++) {
        const recallDiff = prPoints[i].recall - prPoints[i - 1].recall;
        const maxPrecision = Math.max(...prPoints.slice(i).map(p => p.precision));
        ap += recallDiff * maxPrecision;
    }
    
    return ap;
}

// Update Precision-Recall curve visualization
function updatePRCurve() {
    const threshold = parseFloat(document.getElementById('conf-threshold').value);
    document.getElementById('conf-threshold-val').textContent = threshold.toFixed(2);
    
    // Calculate metrics at current threshold
    const currentMetrics = calculatePRAtThreshold(threshold);
    
    // Update current metrics display
    document.getElementById('current-precision').textContent = (currentMetrics.precision * 100).toFixed(1) + '%';
    document.getElementById('current-recall').textContent = (currentMetrics.recall * 100).toFixed(1) + '%';
    document.getElementById('current-f1').textContent = (currentMetrics.f1 * 100).toFixed(1) + '%';
    
    // Calculate and display AP
    const ap = calculateAP();
    document.getElementById('ap-value').textContent = (ap * 100).toFixed(1) + '%';
    
    // Generate smoothed PR curve using actual detection confidences
    const prPoints = [];
    
    // Calculate PR at each detection's confidence level
    const sortedDetections = [...sampleDetections].sort((a, b) => b.confidence - a.confidence);
    
    for (const detection of sortedDetections) {
        const {precision, recall} = calculatePRAtThreshold(detection.confidence);
        prPoints.push({recall, precision});
    }
    
    // Add corner points for complete curve
    prPoints.unshift({recall: 0, precision: 1});
    prPoints.push({recall: 1, precision: 0});
    
    // Apply interpolation for smooth monotonic decreasing precision
    for (let i = prPoints.length - 2; i >= 0; i--) {
        prPoints[i].precision = Math.max(prPoints[i].precision, prPoints[i + 1].precision);
    }
    
    const sortedRecall = prPoints.map(p => p.recall);
    const sortedPrecision = prPoints.map(p => p.precision);
    
    // Create PR curve plot
    const traces = [];
    
    // PR Curve with smooth line interpolation
    traces.push({
        x: sortedRecall,
        y: sortedPrecision,
        mode: 'lines',
        type: 'scatter',
        name: 'PR Curve',
        line: {
            color: '#4a90e2',
            width: 3,
            shape: 'spline',  // Smooth spline interpolation
            smoothing: 1.3    // Smoothing factor
        },
        fill: 'tozeroy',
        fillcolor: 'rgba(74, 144, 226, 0.1)'
    });
    
    // Current point
    traces.push({
        x: [currentMetrics.recall],
        y: [currentMetrics.precision],
        mode: 'markers',
        type: 'scatter',
        name: 'Current Threshold',
        marker: {
            size: 12,
            color: '#ff6b35',
            line: {
                color: '#fff',
                width: 2
            }
        }
    });
    
    const layout = {
        title: '',
        xaxis: {
            title: 'Recall',
            range: [0, 1],
            gridcolor: '#f0f0f0'
        },
        yaxis: {
            title: 'Precision',
            range: [0, 1],
            gridcolor: '#f0f0f0'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: '#ffffff',
        showlegend: true,
        legend: {
            x: 0.02,
            y: 0.02,
            bgcolor: 'rgba(255, 255, 255, 0.8)'
        },
        margin: {l: 60, r: 40, t: 40, b: 60}
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('pr-curve-plot', traces, layout, config);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateIoU();
    updatePRCurve();
});