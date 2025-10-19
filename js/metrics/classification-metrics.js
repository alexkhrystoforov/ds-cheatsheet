// Classification Metrics Calculator

function calculateMetrics() {
    // Get confusion matrix values
    const tp = parseFloat(document.getElementById('tp').value) || 0;
    const tn = parseFloat(document.getElementById('tn').value) || 0;
    const fp = parseFloat(document.getElementById('fp').value) || 0;
    const fn = parseFloat(document.getElementById('fn').value) || 0;
    
    const total = tp + tn + fp + fn;
    
    if (total === 0) {
        // Reset all metrics
        document.getElementById('metric-accuracy').textContent = '-';
        document.getElementById('metric-precision').textContent = '-';
        document.getElementById('metric-recall').textContent = '-';
        document.getElementById('metric-f1').textContent = '-';
        document.getElementById('metric-specificity').textContent = '-';
        return;
    }
    
    // Calculate Accuracy
    const accuracy = (tp + tn) / total;
    document.getElementById('metric-accuracy').textContent = (accuracy * 100).toFixed(2) + '%';
    
    // Calculate Precision
    const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    document.getElementById('metric-precision').textContent = (precision * 100).toFixed(2) + '%';
    
    // Calculate Recall
    const recall = (tp + fn) > 0 ? tp / (tp + fn) : 0;
    document.getElementById('metric-recall').textContent = (recall * 100).toFixed(2) + '%';
    
    // Calculate F1 Score
    const f1 = (precision + recall) > 0 ? 2 * (precision * recall) / (precision + recall) : 0;
    document.getElementById('metric-f1').textContent = (f1 * 100).toFixed(2) + '%';
    
    // Calculate Specificity
    const specificity = (tn + fp) > 0 ? tn / (tn + fp) : 0;
    document.getElementById('metric-specificity').textContent = (specificity * 100).toFixed(2) + '%';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    calculateMetrics();
});