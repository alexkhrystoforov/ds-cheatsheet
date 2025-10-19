// Hypothesis Testing - Interactive t-Test Calculator

// t-distribution PDF approximation using gamma function
function gamma(z) {
    // Lanczos approximation
    const g = 7;
    const coef = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7
    ];
    
    if (z < 0.5) {
        return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    }
    
    z -= 1;
    let x = coef[0];
    for (let i = 1; i < g + 2; i++) {
        x += coef[i] / (z + i);
    }
    
    const t = z + g + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}

// t-distribution PDF
function tDistPDF(x, df) {
    const numerator = gamma((df + 1) / 2);
    const denominator = Math.sqrt(df * Math.PI) * gamma(df / 2);
    const base = 1 + (x * x) / df;
    return (numerator / denominator) * Math.pow(base, -(df + 1) / 2);
}

// Calculate t-statistic
function calculateTStatistic(sampleMean, nullMean, sampleStd, sampleSize) {
    const standardError = sampleStd / Math.sqrt(sampleSize);
    return (sampleMean - nullMean) / standardError;
}

// Approximate t-CDF using numerical integration
function tDistCDF(x, df) {
    if (x < -10) return 0;
    if (x > 10) return 1;
    
    // Simpson's rule for numerical integration
    const steps = 1000;
    const start = -10;
    const h = (x - start) / steps;
    
    let sum = tDistPDF(start, df) + tDistPDF(x, df);
    
    for (let i = 1; i < steps; i++) {
        const xi = start + i * h;
        const weight = (i % 2 === 0) ? 2 : 4;
        sum += weight * tDistPDF(xi, df);
    }
    
    return (h / 3) * sum;
}

// Calculate two-tailed p-value
function calculatePValue(tStat, df) {
    const absTStat = Math.abs(tStat);
    const oneTailedP = 1 - tDistCDF(absTStat, df);
    return 2 * oneTailedP; // Two-tailed
}

// Calculate critical t-value for confidence interval (approximation)
function getCriticalT(alpha, df) {
    // Rough approximation for common alpha values
    if (df >= 30) {
        // Use z-values for large df
        if (alpha === 0.05) return 1.96;
        if (alpha === 0.01) return 2.576;
        if (alpha === 0.10) return 1.645;
    }
    
    // For smaller df, use approximations
    if (alpha === 0.05) {
        if (df === 5) return 2.571;
        if (df === 10) return 2.228;
        if (df === 20) return 2.086;
        if (df < 30) return 2.042;
        return 1.96;
    }
    
    // Default fallback
    return 2.0;
}

// Update t-test visualization
function updateTTest() {
    // Get parameter values
    const sampleMean = parseFloat(document.getElementById('sample-mean').value);
    const sampleSize = parseInt(document.getElementById('sample-size').value);
    const sampleStd = parseFloat(document.getElementById('sample-std').value);
    const nullMean = parseFloat(document.getElementById('null-mean').value);
    const alpha = parseFloat(document.getElementById('alpha').value);
    
    // Update displays
    document.getElementById('sample-mean-val').textContent = sampleMean.toFixed(1);
    document.getElementById('sample-size-val').textContent = sampleSize;
    document.getElementById('sample-std-val').textContent = sampleStd.toFixed(1);
    document.getElementById('null-mean-val').textContent = nullMean.toFixed(1);
    document.getElementById('alpha-val').textContent = alpha.toFixed(2);
    
    // Calculate statistics
    const df = sampleSize - 1;
    const tStat = calculateTStatistic(sampleMean, nullMean, sampleStd, sampleSize);
    const pValue = calculatePValue(tStat, df);
    
    // Calculate confidence interval
    const criticalT = getCriticalT(alpha, df);
    const standardError = sampleStd / Math.sqrt(sampleSize);
    const marginOfError = criticalT * standardError;
    const ciLower = sampleMean - marginOfError;
    const ciUpper = sampleMean + marginOfError;
    
    // Update results display
    document.getElementById('t-statistic').textContent = tStat.toFixed(3);
    document.getElementById('p-value').textContent = pValue.toFixed(4);
    document.getElementById('df-value').textContent = df;
    document.getElementById('ci-value').textContent = `[${ciLower.toFixed(2)}, ${ciUpper.toFixed(2)}]`;
    
    // Decision
    const decisionCard = document.getElementById('decision-card');
    const decisionElement = document.getElementById('decision');
    
    if (pValue < alpha) {
        decisionElement.textContent = 'Reject H₀';
        decisionElement.style.color = '#e74c3c';
        decisionCard.style.background = '#ffebee';
    } else {
        decisionElement.textContent = 'Fail to Reject H₀';
        decisionElement.style.color = '#4caf50';
        decisionCard.style.background = '#e8f5e9';
    }
    
    // Create visualization
    visualizeTTest(tStat, df, alpha);
}

// Visualize t-distribution and test statistic
function visualizeTTest(tStat, df, alpha) {
    // Generate t-distribution curve
    const xValues = [];
    const yValues = [];
    
    for (let x = -4; x <= 4; x += 0.05) {
        xValues.push(x);
        yValues.push(tDistPDF(x, df));
    }
    
    const traces = [];
    
    // t-distribution curve
    traces.push({
        x: xValues,
        y: yValues,
        mode: 'lines',
        type: 'scatter',
        name: `t-distribution (df=${df})`,
        line: {
            color: '#4a90e2',
            width: 3
        },
        fill: 'tozeroy',
        fillcolor: 'rgba(74, 144, 226, 0.1)'
    });
    
    // Critical regions (rejection regions)
    const criticalT = getCriticalT(alpha, df);
    
    // Left tail
    const leftTailX = xValues.filter(x => x <= -criticalT);
    const leftTailY = leftTailX.map(x => tDistPDF(x, df));
    
    traces.push({
        x: leftTailX,
        y: leftTailY,
        mode: 'lines',
        type: 'scatter',
        name: 'Rejection Region',
        line: {
            color: '#e74c3c',
            width: 0
        },
        fill: 'tozeroy',
        fillcolor: 'rgba(231, 76, 60, 0.3)',
        showlegend: true
    });
    
    // Right tail
    const rightTailX = xValues.filter(x => x >= criticalT);
    const rightTailY = rightTailX.map(x => tDistPDF(x, df));
    
    traces.push({
        x: rightTailX,
        y: rightTailY,
        mode: 'lines',
        type: 'scatter',
        name: 'Rejection Region',
        line: {
            color: '#e74c3c',
            width: 0
        },
        fill: 'tozeroy',
        fillcolor: 'rgba(231, 76, 60, 0.3)',
        showlegend: false
    });
    
    // Observed t-statistic line
    const maxY = Math.max(...yValues);
    traces.push({
        x: [tStat, tStat],
        y: [0, tDistPDF(tStat, df)],
        mode: 'lines',
        type: 'scatter',
        name: `Observed t = ${tStat.toFixed(2)}`,
        line: {
            color: '#ff6b35',
            width: 3,
            dash: 'dash'
        }
    });
    
    // Critical value lines
    traces.push({
        x: [-criticalT, -criticalT],
        y: [0, tDistPDF(-criticalT, df)],
        mode: 'lines',
        type: 'scatter',
        name: `Critical t = ±${criticalT.toFixed(2)}`,
        line: {
            color: '#e74c3c',
            width: 2,
            dash: 'dot'
        }
    });
    
    traces.push({
        x: [criticalT, criticalT],
        y: [0, tDistPDF(criticalT, df)],
        mode: 'lines',
        type: 'scatter',
        name: `Critical t = ±${criticalT.toFixed(2)}`,
        line: {
            color: '#e74c3c',
            width: 2,
            dash: 'dot'
        },
        showlegend: false
    });
    
    const layout = {
        title: '',
        xaxis: {
            title: 't-value',
            gridcolor: '#f0f0f0',
            zeroline: true,
            zerolinecolor: '#e0e0e0'
        },
        yaxis: {
            title: 'Probability Density',
            gridcolor: '#f0f0f0'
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
        margin: {l: 60, r: 180, t: 40, b: 60},
        annotations: [
            {
                x: 0,
                y: maxY * 0.5,
                text: `<b>α = ${alpha}</b><br>Two-tailed test`,
                showarrow: false,
                font: {size: 12, color: '#666'},
                bgcolor: 'rgba(255, 255, 255, 0.9)',
                bordercolor: '#e0e0e0',
                borderwidth: 1,
                borderpad: 6
            }
        ]
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('ttest-plot', traces, layout, config);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateTTest();
});