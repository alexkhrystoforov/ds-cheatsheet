// LLM Function Calling Interactive Demos
let pipelineState = {
    currentStage: 0,
    stages: [],
    userCommand: "",
    functionCall: "",
    status: "ready"
};

// Simulated example database
const exampleDatabase = [
    {
        text: "create user John with email john@test.com as admin",
        func: "create_user('John', 'john@test.com', 'admin')",
        embedding: [0.8, 0.6, 0.3, 0.1]
    },
    {
        text: "add new user Bob Wilson as manager",
        func: "create_user('Bob Wilson', 'bob@company.com', 'manager')",
        embedding: [0.7, 0.5, 0.4, 0.2]
    },
    {
        text: "list all admin users",
        func: "list_users('admin')",
        embedding: [0.2, 0.1, 0.7, 0.8]
    },
    {
        text: "delete user with email old@test.com",
        func: "delete_user('old@test.com')",
        embedding: [0.3, 0.2, 0.1, 0.9]
    },
    {
        text: "update user email to new@test.com",
        func: "update_user_email('old@test.com', 'new@test.com')",
        embedding: [0.4, 0.3, 0.2, 0.5]
    }
];

document.addEventListener('DOMContentLoaded', () => {
    resetPipeline();
    computeSimilarities();
});

// ============================================================================
// Pipeline Processing
// ============================================================================

function resetPipeline() {
    pipelineState = {
        currentStage: 0,
        stages: [],
        userCommand: document.getElementById('user-command').value,
        functionCall: "",
        status: "ready"
    };

    document.getElementById('stat-stage').textContent = 'Ready';
    document.getElementById('stat-function').textContent = '-';
    document.getElementById('stat-status').textContent = '-';

    plotPipeline();
}

function processPipeline() {
    const command = document.getElementById('user-command').value;

    // Stage 1: Preprocessing
    const cleaned = preprocessText(command);

    // Stage 2: Get similar examples (simulated embeddings)
    const queryEmbedding = simulateEmbedding(cleaned);
    const similar = findSimilar(queryEmbedding, 3);

    // Stage 3: Build prompt
    const prompt = buildPrompt(cleaned, similar);

    // Stage 4: Simulate LLM response
    const llmResponse = simulateLLM(cleaned);

    // Stage 5: Parse and validate
    const parsed = parseFunction(llmResponse);

    // Stage 6: Simulate execution
    const result = simulateExecution(parsed);

    // Update state
    pipelineState.stages = [
        { name: 'Input', value: command, color: '#95a5a6' },
        { name: 'Preprocessed', value: cleaned, color: '#3498db' },
        { name: 'Top Match', value: similar[0].text, color: '#9b59b6' },
        { name: 'LLM Response', value: llmResponse, color: '#e74c3c' },
        { name: 'Parsed', value: `${parsed.func}(${parsed.params.join(', ')})`, color: '#f39c12' },
        { name: 'Result', value: result, color: '#2ecc71' }
    ];

    pipelineState.functionCall = llmResponse;
    pipelineState.status = parsed.valid ? 'Success' : 'Failed';

    document.getElementById('stat-stage').textContent = 'Complete';
    document.getElementById('stat-function').textContent = llmResponse;
    document.getElementById('stat-status').textContent = pipelineState.status;

    plotPipeline();
}

function preprocessText(text) {
    // Remove extra whitespace
    text = text.trim().replace(/\s+/g, ' ');
    // Normalize
    text = text.toLowerCase();
    return text;
}

function simulateEmbedding(text) {
    // Simulate embedding based on keywords
    const embedding = [0, 0, 0, 0];

    if (text.includes('create') || text.includes('add') || text.includes('new')) {
        embedding[0] = 0.8;
        embedding[1] = 0.6;
    }
    if (text.includes('list') || text.includes('show') || text.includes('get')) {
        embedding[2] = 0.8;
        embedding[3] = 0.6;
    }
    if (text.includes('delete') || text.includes('remove')) {
        embedding[3] = 0.9;
    }
    if (text.includes('update') || text.includes('change')) {
        embedding[3] = 0.5;
        embedding[2] = 0.3;
    }

    return embedding;
}

function cosineSimilarity(a, b) {
    let dot = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        magA += a[i] * a[i];
        magB += b[i] * b[i];
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) return 0;
    return dot / (magA * magB);
}

function findSimilar(queryEmbedding, topK) {
    const similarities = exampleDatabase.map(ex => ({
        ...ex,
        similarity: cosineSimilarity(queryEmbedding, ex.embedding)
    }));

    similarities.sort((a, b) => b.similarity - a.similarity);
    return similarities.slice(0, topK);
}

function buildPrompt(command, examples) {
    let prompt = "You are a function call generator.\n\n";
    prompt += "EXAMPLES:\n";
    examples.forEach(ex => {
        prompt += `User: ${ex.text}\nFunction: ${ex.func}\n\n`;
    });
    prompt += `USER COMMAND: "${command}"\nFUNCTION CALL:`;
    return prompt;
}

function simulateLLM(command) {
    // Simple pattern matching to simulate LLM
    command = command.toLowerCase();

    if (command.includes('create') || command.includes('add')) {
        const nameMatch = command.match(/user\s+(\w+)/);
        const emailMatch = command.match(/email\s+([\w\.-]+@[\w\.-]+\.\w+)/);
        const roleMatch = command.match(/as\s+(\w+)/);

        const name = nameMatch ? nameMatch[1] : 'User';
        const email = emailMatch ? emailMatch[1] : 'user@test.com';
        const role = roleMatch ? roleMatch[1] : 'user';

        return `create_user('${name}', '${email}', '${role}')`;
    }

    if (command.includes('list')) {
        const roleMatch = command.match(/list\s+(?:all\s+)?(\w+)\s+users/);
        const role = roleMatch ? roleMatch[1] : 'all';
        return `list_users('${role}')`;
    }

    if (command.includes('delete')) {
        const emailMatch = command.match(/email\s+([\w\.-]+@[\w\.-]+\.\w+)/);
        const email = emailMatch ? emailMatch[1] : 'user@test.com';
        return `delete_user('${email}')`;
    }

    return "unknown_function()";
}

function parseFunction(llmResponse) {
    const match = llmResponse.match(/(\w+)\((.*)\)/);
    if (!match) {
        return { func: 'unknown', params: [], valid: false };
    }

    const func = match[1];
    const paramsStr = match[2];

    // Extract quoted parameters
    const params = [];
    const paramMatches = paramsStr.matchAll(/'([^']*)'/g);
    for (const m of paramMatches) {
        params.push(m[1]);
    }

    return { func, params, valid: true };
}

function simulateExecution(parsed) {
    if (!parsed.valid) {
        return 'Error: Invalid function call';
    }

    if (parsed.func === 'create_user') {
        const [name, email, role] = parsed.params;
        return `✓ User created: ${name} (${email}) as ${role}`;
    }

    if (parsed.func === 'list_users') {
        return `✓ Listed users with role: ${parsed.params[0]}`;
    }

    if (parsed.func === 'delete_user') {
        return `✓ Deleted user: ${parsed.params[0]}`;
    }

    return '✓ Function executed successfully';
}

function plotPipeline() {
    if (pipelineState.stages.length === 0) {
        const layout = {
            title: {
                text: 'Pipeline Flow - Enter command and click Process',
                font: { size: 16, color: '#2c3e50' }
            },
            xaxis: { visible: false },
            yaxis: { visible: false },
            plot_bgcolor: '#fafafa',
            height: 400
        };
        Plotly.newPlot('pipeline-flow', [], layout, { responsive: true });
        return;
    }

    const stages = pipelineState.stages;

    // Create flow diagram using scatter plot
    const trace = {
        x: stages.map((_, i) => i),
        y: stages.map(() => 1),
        mode: 'markers+text',
        type: 'scatter',
        text: stages.map(s => s.name),
        textposition: 'top center',
        marker: {
            size: 40,
            color: stages.map(s => s.color)
        },
        hovertext: stages.map(s => s.value),
        hoverinfo: 'text'
    };

    // Add arrows between stages
    const shapes = [];
    for (let i = 0; i < stages.length - 1; i++) {
        shapes.push({
            type: 'line',
            x0: i,
            y0: 1,
            x1: i + 1,
            y1: 1,
            line: { color: '#34495e', width: 2 }
        });
    }

    const layout = {
        title: {
            text: 'Pipeline Flow',
            font: { size: 18, color: '#2c3e50' }
        },
        xaxis: {
            visible: false,
            range: [-0.5, stages.length - 0.5]
        },
        yaxis: {
            visible: false,
            range: [0.5, 1.5]
        },
        shapes: shapes,
        plot_bgcolor: '#fafafa',
        height: 400,
        showlegend: false
    };

    Plotly.newPlot('pipeline-flow', [trace], layout, { responsive: true });
}

// ============================================================================
// Similarity Demo
// ============================================================================

function computeSimilarities() {
    const query = document.getElementById('query-text').value;
    const queryEmbedding = simulateEmbedding(query.toLowerCase());

    const results = exampleDatabase.map(ex => ({
        text: ex.text,
        similarity: cosineSimilarity(queryEmbedding, ex.embedding)
    }));

    results.sort((a, b) => b.similarity - a.similarity);

    const trace = {
        x: results.map(r => r.similarity),
        y: results.map(r => r.text),
        type: 'bar',
        orientation: 'h',
        marker: {
            color: results.map(r => r.similarity),
            colorscale: 'Viridis',
            showscale: true
        },
        text: results.map(r => r.similarity.toFixed(3)),
        textposition: 'auto'
    };

    const layout = {
        title: {
            text: `Cosine Similarity for: "${query}"`,
            font: { size: 16, color: '#2c3e50' }
        },
        xaxis: {
            title: 'Similarity Score',
            range: [0, 1],
            gridcolor: '#ecf0f1'
        },
        yaxis: {
            title: 'Examples',
            gridcolor: '#ecf0f1'
        },
        plot_bgcolor: '#fafafa',
        height: 400
    };

    Plotly.newPlot('similarity-plot', [trace], layout, { responsive: true });
}
