// Quantization Interactive Demos
let quantState = {
    baselineSize: 100, // MB
    baselineAccuracy: 100.0,
    baselineSpeed: 1.0
};

document.addEventListener('DOMContentLoaded', () => {
    compareQuantization();
    updatePrecision(3.14159);
});

// ============================================================================
// Quantization Comparison
// ============================================================================

function compareQuantization() {
    const methods = [
        {
            name: 'FP32',
            size: 100,
            speed: 1.0,
            accuracy: 100.0,
            color: '#e74c3c'
        },
        {
            name: 'FP16',
            size: 50,
            speed: 2.5,
            accuracy: 99.9,
            color: '#f39c12'
        },
        {
            name: 'INT8',
            size: 25,
            speed: 3.5,
            accuracy: 98.5,
            color: '#2ecc71'
        },
        {
            name: 'INT4',
            size: 12.5,
            speed: 4.5,
            accuracy: 96.0,
            color: '#3498db'
        }
    ];

    // Size comparison
    const traceSizes = {
        x: methods.map(m => m.name),
        y: methods.map(m => m.size),
        type: 'bar',
        name: 'Model Size (MB)',
        marker: { color: methods.map(m => m.color) },
        text: methods.map(m => `${m.size} MB`),
        textposition: 'auto'
    };

    // Speed comparison
    const traceSpeeds = {
        x: methods.map(m => m.name),
        y: methods.map(m => m.speed),
        type: 'bar',
        name: 'Speedup (vs FP32)',
        yaxis: 'y2',
        marker: { color: methods.map(m => m.color), opacity: 0.6 },
        text: methods.map(m => `${m.speed}x`),
        textposition: 'auto'
    };

    const layout = {
        title: {
            text: 'Quantization Methods Comparison',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Precision Format',
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Model Size (MB)',
            gridcolor: '#ecf0f1',
            range: [0, 110]
        },
        yaxis2: {
            title: 'Speedup (x)',
            overlaying: 'y',
            side: 'right',
            gridcolor: '#ecf0f1',
            range: [0, 5]
        },
        showlegend: true,
        plot_bgcolor: '#fafafa',
        height: 500,
        barmode: 'group'
    };

    Plotly.newPlot('quantization-comparison', [traceSizes, traceSpeeds], layout, {responsive: true});

    // Update stats
    document.getElementById('stat-fp32-size').textContent = '100 MB';
    document.getElementById('stat-int8-size').textContent = '25 MB';
    document.getElementById('stat-reduction').textContent = '4x';
}

// ============================================================================
// Precision Formats Demo
// ============================================================================

function updatePrecision(value) {
    const floatValue = parseFloat(value);
    document.getElementById('precision-value').textContent = floatValue.toFixed(5);

    // Simulate different precisions
    const fp32 = floatValue;
    const fp16 = parseFloat(floatValue.toFixed(3)); // ~3 decimal digits
    const int8 = quantizeToInt8(floatValue);
    const int4 = quantizeToInt4(floatValue);

    // Create comparison chart
    const formats = ['FP32', 'FP16', 'INT8', 'INT4'];
    const values = [fp32, fp16, int8, int4];
    const errors = values.map(v => Math.abs(v - fp32));

    const traceValues = {
        x: formats,
        y: values,
        type: 'bar',
        name: 'Quantized Value',
        marker: {
            color: ['#e74c3c', '#f39c12', '#2ecc71', '#3498db']
        },
        text: values.map(v => v.toFixed(4)),
        textposition: 'auto'
    };

    const traceOriginal = {
        x: formats,
        y: [fp32, fp32, fp32, fp32],
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Original (FP32)',
        line: { color: '#95a5a6', width: 2, dash: 'dash' },
        marker: { size: 10 }
    };

    const layout = {
        title: {
            text: `Precision Representation: ${floatValue.toFixed(5)}`,
            font: { size: 16, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Format',
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Value',
            gridcolor: '#ecf0f1'
        },
        showlegend: true,
        hovermode: 'closest',
        plot_bgcolor: '#fafafa',
        height: 400,
        annotations: errors.map((err, i) => ({
            x: formats[i],
            y: values[i],
            text: `Error: ${err.toFixed(4)}`,
            showarrow: false,
            yshift: 20,
            font: { size: 10, color: '#7f8c8d' }
        }))
    };

    Plotly.newPlot('precision-plot', [traceValues, traceOriginal], layout, {responsive: true});
}

function quantizeToInt8(value) {
    // Simulate INT8 quantization with scale factor
    // Assuming range [-10, 10] maps to [-128, 127]
    const scale = 20.0 / 255.0; // (max - min) / range
    const zeroPoint = 0;

    // Quantize
    const quantized = Math.round((value - zeroPoint) / scale);
    const clipped = Math.max(-128, Math.min(127, quantized));

    // Dequantize
    return clipped * scale + zeroPoint;
}

function quantizeToInt4(value) {
    // Simulate INT4 quantization with scale factor
    // Assuming range [-10, 10] maps to [-8, 7]
    const scale = 20.0 / 15.0; // (max - min) / range
    const zeroPoint = 0;

    // Quantize
    const quantized = Math.round((value - zeroPoint) / scale);
    const clipped = Math.max(-8, Math.min(7, quantized));

    // Dequantize
    return clipped * scale + zeroPoint;
}
