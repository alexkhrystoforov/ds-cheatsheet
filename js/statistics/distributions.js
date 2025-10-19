// Probability Distributions - Interactive Visualization

// Current distribution and parameters
let currentDist = 'normal';
let params = {
    normal: { mu: 0, sigma: 1 },
    uniform: { a: 0, b: 10 },
    binomial: { n: 20, p: 0.5 },
    poisson: { lambda: 5 },
    exponential: { lambda: 1 }
};

// Mathematical functions
function factorial(n) {
    if (n <= 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

function binomialCoeff(n, k) {
    if (k > n) return 0;
    if (k === 0 || k === n) return 1;
    return factorial(n) / (factorial(k) * factorial(n - k));
}

// Normal distribution PDF
function normalPDF(x, mu, sigma) {
    const coefficient = 1 / (sigma * Math.sqrt(2 * Math.PI));
    const exponent = -0.5 * Math.pow((x - mu) / sigma, 2);
    return coefficient * Math.exp(exponent);
}

// Uniform distribution PDF
function uniformPDF(x, a, b) {
    return (x >= a && x <= b) ? 1 / (b - a) : 0;
}

// Binomial distribution PMF
function binomialPMF(k, n, p) {
    return binomialCoeff(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

// Poisson distribution PMF
function poissonPMF(k, lambda) {
    return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
}

// Exponential distribution PDF
function exponentialPDF(x, lambda) {
    return x >= 0 ? lambda * Math.exp(-lambda * x) : 0;
}

// Calculate distribution statistics
function calculateStats(distType, params) {
    let mean, variance, std, mode;
    
    switch(distType) {
        case 'normal':
            mean = params.mu;
            variance = params.sigma * params.sigma;
            std = params.sigma;
            mode = params.mu;
            break;
            
        case 'uniform':
            mean = (params.a + params.b) / 2;
            variance = Math.pow(params.b - params.a, 2) / 12;
            std = Math.sqrt(variance);
            mode = 'All values';
            break;
            
        case 'binomial':
            mean = params.n * params.p;
            variance = params.n * params.p * (1 - params.p);
            std = Math.sqrt(variance);
            mode = Math.floor((params.n + 1) * params.p);
            break;
            
        case 'poisson':
            mean = params.lambda;
            variance = params.lambda;
            std = Math.sqrt(params.lambda);
            mode = Math.floor(params.lambda);
            break;
            
        case 'exponential':
            mean = 1 / params.lambda;
            variance = 1 / (params.lambda * params.lambda);
            std = 1 / params.lambda;
            mode = 0;
            break;
    }
    
    return { mean, variance, std, mode };
}

// Generate data for plotting
function generateDistributionData(distType, params) {
    let xValues = [];
    let yValues = [];
    
    switch(distType) {
        case 'normal':
            // Generate x from mu - 4*sigma to mu + 4*sigma
            const xMin = params.mu - 4 * params.sigma;
            const xMax = params.mu + 4 * params.sigma;
            for (let x = xMin; x <= xMax; x += (xMax - xMin) / 200) {
                xValues.push(x);
                yValues.push(normalPDF(x, params.mu, params.sigma));
            }
            break;
            
        case 'uniform':
            // Generate uniform distribution
            const range = params.b - params.a;
            for (let x = params.a - range * 0.2; x <= params.b + range * 0.2; x += range / 100) {
                xValues.push(x);
                yValues.push(uniformPDF(x, params.a, params.b));
            }
            break;
            
        case 'binomial':
            // Discrete distribution - bars
            for (let k = 0; k <= params.n; k++) {
                xValues.push(k);
                yValues.push(binomialPMF(k, params.n, params.p));
            }
            break;
            
        case 'poisson':
            // Discrete distribution - bars
            const maxK = Math.min(50, params.lambda + 4 * Math.sqrt(params.lambda));
            for (let k = 0; k <= maxK; k++) {
                xValues.push(k);
                yValues.push(poissonPMF(k, params.lambda));
            }
            break;
            
        case 'exponential':
            // Generate from 0 to mean * 5
            const maxX = 5 / params.lambda;
            for (let x = 0; x <= maxX; x += maxX / 200) {
                xValues.push(x);
                yValues.push(exponentialPDF(x, params.lambda));
            }
            break;
    }
    
    return { xValues, yValues };
}

// Update parameter controls
function updateParameterControls() {
    const container = document.getElementById('params-container');
    container.innerHTML = '';
    
    const paramConfigs = {
        normal: [
            { name: 'mu', label: 'Mean (μ)', min: -10, max: 10, step: 0.5, default: 0 },
            { name: 'sigma', label: 'Std Dev (σ)', min: 0.1, max: 5, step: 0.1, default: 1 }
        ],
        uniform: [
            { name: 'a', label: 'Min (a)', min: -10, max: 5, step: 0.5, default: 0 },
            { name: 'b', label: 'Max (b)', min: 5, max: 20, step: 0.5, default: 10 }
        ],
        binomial: [
            { name: 'n', label: 'Trials (n)', min: 1, max: 50, step: 1, default: 20 },
            { name: 'p', label: 'Probability (p)', min: 0.01, max: 0.99, step: 0.01, default: 0.5 }
        ],
        poisson: [
            { name: 'lambda', label: 'Rate (λ)', min: 0.1, max: 20, step: 0.5, default: 5 }
        ],
        exponential: [
            { name: 'lambda', label: 'Rate (λ)', min: 0.1, max: 5, step: 0.1, default: 1 }
        ]
    };
    
    const config = paramConfigs[currentDist];
    
    config.forEach(param => {
        const value = params[currentDist][param.name];
        
        const div = document.createElement('div');
        div.style.marginBottom = '20px';
        div.innerHTML = `
            <label style="font-weight: 500; display: block; margin-bottom: 8px;">
                ${param.label}: <span id="${param.name}-val" style="color: #ff6b35;">${value}</span>
            </label>
            <input type="range" id="${param.name}-slider" 
                   min="${param.min}" max="${param.max}" step="${param.step}" value="${value}"
                   style="width: 100%;" 
                   oninput="updateParameter('${param.name}', this.value)">
        `;
        container.appendChild(div);
    });
}

// Update distribution info text
function updateDistributionInfo() {
    const info = document.getElementById('dist-info');
    
    const infoTexts = {
        normal: '<strong>Normal Distribution</strong><br>Bell curve, symmetric. Foundation of statistics. Use for continuous measurements when CLT applies.',
        uniform: '<strong>Uniform Distribution</strong><br>All values equally likely. Models complete uncertainty or random selection.',
        binomial: '<strong>Binomial Distribution</strong><br>Fixed trials, binary outcomes. Counts successes in independent experiments.',
        poisson: '<strong>Poisson Distribution</strong><br>Events in fixed interval. Rare events, no upper limit. Mean = Variance.',
        exponential: '<strong>Exponential Distribution</strong><br>Waiting times. Memoryless property. Related to Poisson process.'
    };
    
    info.innerHTML = infoTexts[currentDist];
}

// Change distribution
function changeDistribution() {
    currentDist = document.getElementById('dist-selector').value;
    updateParameterControls();
    updateDistributionInfo();
    updateVisualization();
}

// Update parameter value
function updateParameter(paramName, value) {
    params[currentDist][paramName] = parseFloat(value);
    document.getElementById(`${paramName}-val`).textContent = value;
    updateVisualization();
}

// Update visualization
function updateVisualization() {
    const stats = calculateStats(currentDist, params[currentDist]);
    const { xValues, yValues } = generateDistributionData(currentDist, params[currentDist]);
    
    // Update statistics display
    document.getElementById('dist-mean').textContent = typeof stats.mean === 'number' ? stats.mean.toFixed(2) : stats.mean;
    document.getElementById('dist-variance').textContent = typeof stats.variance === 'number' ? stats.variance.toFixed(2) : stats.variance;
    document.getElementById('dist-std').textContent = typeof stats.std === 'number' ? stats.std.toFixed(2) : stats.std;
    document.getElementById('dist-mode').textContent = stats.mode;
    
    // Create plot
    const traces = [];
    
    const isDiscrete = currentDist === 'binomial' || currentDist === 'poisson';
    
    if (isDiscrete) {
        // Bar chart for discrete distributions
        traces.push({
            x: xValues,
            y: yValues,
            type: 'bar',
            name: 'Probability',
            marker: {
                color: '#4a90e2',
                opacity: 0.7
            }
        });
    } else {
        // Line chart for continuous distributions
        traces.push({
            x: xValues,
            y: yValues,
            mode: 'lines',
            type: 'scatter',
            name: 'PDF',
            line: {
                color: '#4a90e2',
                width: 3
            },
            fill: 'tozeroy',
            fillcolor: 'rgba(74, 144, 226, 0.2)'
        });
    }
    
    // Add mean line
    const meanValue = stats.mean;
    if (typeof meanValue === 'number' && !isNaN(meanValue)) {
        const maxY = Math.max(...yValues);
        traces.push({
            x: [meanValue, meanValue],
            y: [0, maxY],
            mode: 'lines',
            type: 'scatter',
            name: 'Mean',
            line: {
                color: '#e74c3c',
                width: 2,
                dash: 'dash'
            }
        });
    }
    
    const layout = {
        title: '',
        xaxis: {
            title: 'Value',
            gridcolor: '#f0f0f0'
        },
        yaxis: {
            title: isDiscrete ? 'Probability' : 'Density',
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
        margin: {l: 60, r: 120, t: 40, b: 60}
    };
    
    const config = {
        displayModeBar: true,
        displaylogo: false
    };
    
    Plotly.newPlot('dist-plot', traces, layout, config);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateParameterControls();
    updateDistributionInfo();
    updateVisualization();
});