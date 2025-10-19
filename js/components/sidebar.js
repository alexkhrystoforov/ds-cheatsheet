// Sidebar Component - renders navigation sidebar on all pages
function createSidebar() {
    const currentPath = window.location.pathname;
    
    return `
        <aside class="sidebar">
            <div class="logo">
                <h1>Data Science<br><span class="accent">Cheatsheet</span></h1>
                <div class="subtitle">Interactive Guide</div>
            </div>
            <nav>
                <a href="${getBasePath()}index.html" class="category ${currentPath.includes('index') || currentPath === '/' ? 'active' : ''}">
                    🏠 Home
                </a>
                
                <div class="category ${currentPath.includes('/ml/') ? 'active' : ''}" onclick="toggleAlgorithmList('ml-list')">
                    📊 ML Algorithms
                </div>
                <div class="algorithm-list ${currentPath.includes('/ml/') ? 'show' : ''}" id="ml-list">
                    <a href="${getBasePath()}pages/ml/time-complexity.html"
                    class="algorithm ${currentPath.includes('time-complexity') ? 'active' : ''}">
                        Time Complexity (Big O)
                    </a>
                    <a href="${getBasePath()}pages/ml/train-val-test-split.html"
                    class="algorithm ${currentPath.includes('train-val-test-split') ? 'active' : ''}">
                        Train/Val/Test Split
                    </a>
                    <a href="${getBasePath()}pages/ml/k-fold-cv.html"
                    class="algorithm ${currentPath.includes('k-fold-cv') ? 'active' : ''}">
                        K-Fold Cross Validation
                    </a>
                    <a href="${getBasePath()}pages/ml/naive-bayes.html"
                    class="algorithm ${currentPath.includes('naive-bayes') ? 'active' : ''}">
                        Naive Bayes
                    </a>
                    <a href="${getBasePath()}pages/ml/linear-regression.html"
                    class="algorithm ${currentPath.includes('linear-regression') ? 'active' : ''}">
                        Linear Regression
                    </a>
                    <a href="${getBasePath()}pages/ml/logistic-regression.html"
                    class="algorithm ${currentPath.includes('logistic-regression') ? 'active' : ''}">
                        Logistic Regression
                    </a>
                    <a href="${getBasePath()}pages/ml/k-means.html"
                    class="algorithm ${currentPath.includes('k-means') ? 'active' : ''}">
                        K-Means Clustering
                    </a>
                    <a href="${getBasePath()}pages/ml/knn.html"
                    class="algorithm ${currentPath.includes('knn') ? 'active' : ''}">
                        K-Nearest Neighbors
                    </a>
                    <a href="${getBasePath()}pages/ml/decision-tree.html"
                    class="algorithm ${currentPath.includes('decision-tree') ? 'active' : ''}">
                        Decision Tree
                    </a>
                    <a href="${getBasePath()}pages/ml/svm.html"
                    class="algorithm ${currentPath.includes('svm') ? 'active' : ''}">
                        Support Vector Machine
                    </a>
                    <a href="${getBasePath()}pages/ml/pca.html"
                    class="algorithm ${currentPath.includes('pca') ? 'active' : ''}">
                        PCA (Dimensionality Reduction)
                    </a>
                    <a href="${getBasePath()}pages/ml/dbscan.html"
                    class="algorithm ${currentPath.includes('dbscan') ? 'active' : ''}">
                        DBSCAN (Density Clustering)
                    </a>
                    <a href="${getBasePath()}pages/ml/ensemble-methods.html"
                    class="algorithm ${currentPath.includes('ensemble-methods') ? 'active' : ''}">
                        Ensemble Methods
                    </a>
                    <a href="${getBasePath()}pages/ml/feature-engineering.html"
                    class="algorithm ${currentPath.includes('feature-engineering') ? 'active' : ''}">
                        Feature Engineering
                    </a>
                </div>

                <div class="category ${currentPath.includes('/dl/') ? 'active' : ''}" onclick="toggleAlgorithmList('dl-list')">
                    🧠 Deep Learning
                </div>
                <div class="algorithm-list ${currentPath.includes('/dl/') ? 'show' : ''}" id="dl-list">
                    <a href="${getBasePath()}pages/dl/simple-nn.html"
                    class="algorithm ${currentPath.includes('simple-nn') ? 'active' : ''}">
                        Simple Neural Network
                    </a>
                    <a href="${getBasePath()}pages/dl/loss-functions.html"
                    class="algorithm ${currentPath.includes('loss-functions') ? 'active' : ''}">
                        Loss Functions
                    </a>
                    <a href="${getBasePath()}pages/dl/gradient-descent.html"
                    class="algorithm ${currentPath.includes('gradient-descent') ? 'active' : ''}">
                        Gradient Descent
                    </a>
                    <a href="${getBasePath()}pages/dl/regularization.html"
                    class="algorithm ${currentPath.includes('regularization') ? 'active' : ''}">
                        Regularization (L1, L2, Dropout)
                    </a>
                </div>

                <div class="category ${currentPath.includes('/cv/') ? 'active' : ''}" onclick="toggleAlgorithmList('cv-list')">
                    👁️ Computer Vision
                </div>
                <div class="algorithm-list ${currentPath.includes('/cv/') ? 'show' : ''}" id="cv-list">
                    <a href="${getBasePath()}pages/cv/camera-models.html"
                    class="algorithm ${currentPath.includes('camera-models') ? 'active' : ''}">
                        Camera Models & Projections
                    </a>
                    <a href="${getBasePath()}pages/cv/stereo-vision.html"
                    class="algorithm ${currentPath.includes('stereo-vision') ? 'active' : ''}">
                        Stereo Vision & Depth
                    </a>
                    <a href="${getBasePath()}pages/cv/transformations.html"
                    class="algorithm ${currentPath.includes('transformations') ? 'active' : ''}">
                        Transformations & Rotations
                    </a>
                    <a href="${getBasePath()}pages/cv/epipolar-geometry.html"
                    class="algorithm ${currentPath.includes('epipolar-geometry') ? 'active' : ''}">
                        Epipolar Geometry
                    </a>
                    <a href="${getBasePath()}pages/cv/3d-reconstruction.html"
                    class="algorithm ${currentPath.includes('3d-reconstruction') ? 'active' : ''}">
                        3D Reconstruction
                    </a>
                    <a href="${getBasePath()}pages/cv/3d-data-representations.html"
                    class="algorithm ${currentPath.includes('3d-data-representations') ? 'active' : ''}">
                        3D Data Representations
                    </a>
                </div>
                
                <div class="category ${currentPath.includes('/metrics/') ? 'active' : ''}" onclick="toggleAlgorithmList('metrics-list')">
                    📊 Metrics & Evaluation
                </div>
                <div class="algorithm-list ${currentPath.includes('/metrics/') ? 'show' : ''}" id="metrics-list">
                    <a href="${getBasePath()}pages/metrics/classification-metrics.html" 
                    class="algorithm ${currentPath.includes('classification-metrics') ? 'active' : ''}">
                        Classification Metrics
                    </a>
                    <a href="${getBasePath()}pages/metrics/regression-metrics.html" 
                    class="algorithm ${currentPath.includes('regression-metrics') ? 'active' : ''}">
                        Regression Metrics
                    </a>
                    <a href="${getBasePath()}pages/metrics/object-detection-metrics.html" 
                    class="algorithm ${currentPath.includes('object-detection-metrics') ? 'active' : ''}">
                        Object Detection (mAP, IoU)
                    </a>
                    <a href="${getBasePath()}pages/metrics/segmentation-metrics.html" 
                    class="algorithm ${currentPath.includes('segmentation-metrics') ? 'active' : ''}">
                        Segmentation (IoU, Dice)
                    </a>
                    <a href="${getBasePath()}pages/metrics/clustering-metrics.html" 
                    class="algorithm ${currentPath.includes('clustering-metrics') ? 'active' : ''}">
                        Clustering Metrics
                    </a>
                </div>

                <div class="category ${currentPath.includes('/llm/') ? 'active' : ''}" onclick="toggleAlgorithmList('llm-list')">
                    💬 LLM
                </div>
                <div class="algorithm-list ${currentPath.includes('/llm/') ? 'show' : ''}" id="llm-list">
                    <a href="${getBasePath()}pages/llm/transformers-attention.html"
                    class="algorithm ${currentPath.includes('transformers-attention') ? 'active' : ''}">
                        Transformers & Attention
                    </a>
                    <a href="${getBasePath()}pages/llm/llm-function-calling.html"
                    class="algorithm ${currentPath.includes('llm-function-calling') ? 'active' : ''}">
                        Function Calling & RAG
                    </a>
                </div>

                <div class="category ${currentPath.includes('/linear-algebra/') ? 'active' : ''}" onclick="toggleAlgorithmList('linear-algebra-list')">
                    📐 Linear Algebra
                </div>
                <div class="algorithm-list ${currentPath.includes('/linear-algebra/') ? 'show' : ''}" id="linear-algebra-list">
                    <a href="${getBasePath()}pages/linear-algebra/vectors-and-norms.html" 
                    class="algorithm ${currentPath.includes('vectors-and-norms') ? 'active' : ''}">
                        Vectors & Norms
                    </a>
                    <a href="${getBasePath()}pages/linear-algebra/matrices-and-decompositions.html" 
                    class="algorithm ${currentPath.includes('matrices-and-decompositions') ? 'active' : ''}">
                        Matrices & Decompositions
                    </a>
                    <a href="${getBasePath()}pages/linear-algebra/linear-systems.html" 
                    class="algorithm ${currentPath.includes('linear-systems') ? 'active' : ''}">
                        Linear Systems
                    </a>
                </div>

                <div class="category ${currentPath.includes('/statistics/') ? 'active' : ''}" onclick="toggleAlgorithmList('statistics-list')">
                    📈 Statistics & Econometrics
                </div>
                <div class="algorithm-list ${currentPath.includes('/statistics/') ? 'show' : ''}" id="statistics-list">
                    <a href="${getBasePath()}pages/statistics/descriptive-statistics.html" 
                    class="algorithm ${currentPath.includes('descriptive-statistics') ? 'active' : ''}">
                        Descriptive Statistics
                    </a>
                    <a href="${getBasePath()}pages/statistics/distributions.html" 
                    class="algorithm ${currentPath.includes('distributions') ? 'active' : ''}">
                        Probability Distributions
                    </a>
                    <a href="${getBasePath()}pages/statistics/hypothesis-testing.html" 
                    class="algorithm ${currentPath.includes('hypothesis-testing') ? 'active' : ''}">
                        Hypothesis Testing
                    </a>
                    <a href="${getBasePath()}pages/statistics/econometrics.html" 
                    class="algorithm ${currentPath.includes('econometrics') ? 'active' : ''}">
                        Econometrics & OLS
                    </a>
                </div>

                <div class="category ${currentPath.includes('/deployment/') ? 'active' : ''}" onclick="toggleAlgorithmList('deployment-list')">
                    🚀 Deployment & Production
                </div>
                <div class="algorithm-list ${currentPath.includes('/deployment/') ? 'show' : ''}" id="deployment-list">
                    <a href="${getBasePath()}pages/deployment/quantization.html"
                    class="algorithm ${currentPath.includes('quantization') ? 'active' : ''}">
                        Model Quantization
                    </a>
                    <a href="${getBasePath()}pages/deployment/docker.html"
                    class="algorithm ${currentPath.includes('docker') ? 'active' : ''}">
                        Docker & Containerization
                    </a>
                </div>

                <div class="category ${currentPath.includes('/probability/') ? 'active' : ''}" onclick="toggleAlgorithmList('probability-list')">
                    🎲 Probability Theory
                </div>
                <div class="algorithm-list ${currentPath.includes('/probability/') ? 'show' : ''}" id="probability-list">
                    <a href="${getBasePath()}pages/probability/random-variables.html"
                    class="algorithm ${currentPath.includes('random-variables') ? 'active' : ''}">
                        Random Variables
                    </a>
                    <a href="${getBasePath()}pages/probability/expectation-variance.html"
                    class="algorithm ${currentPath.includes('expectation-variance') ? 'active' : ''}">
                        Expectation & Variance
                    </a>
                    <a href="${getBasePath()}pages/probability/lln-clt.html"
                    class="algorithm ${currentPath.includes('lln-clt') ? 'active' : ''}">
                        Law of Large Numbers & CLT
                    </a>
                </div>
            </nav>
        </aside>
    `;
}

// Get base path based on current location
function getBasePath() {
    const path = window.location.pathname;
    if (path.includes('/pages/')) {
        return '../../';
    }
    return './';
}

// Toggle algorithm list visibility
function toggleAlgorithmList(id) {
    const list = document.getElementById(id);
    if (list) {
        list.classList.toggle('show');
    }
}

// Inject sidebar into page on load
document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('afterbegin', createSidebar());
});