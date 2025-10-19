# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an interactive data science cheatsheet website that provides visualizations and explanations for ML/CV algorithms, metrics, linear algebra, and statistics concepts. It's a static website built with vanilla JavaScript, HTML, and CSS.

## Technology Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Visualization**: Plotly.js (v2.27.0) for interactive charts
- **Math Rendering**: MathJax 3 for LaTeX formulas
- **No build process**: Direct HTML/CSS/JS files served statically

## Project Architecture

The codebase follows a modular structure where each topic has paired HTML and JavaScript files:

```
/
├── index.html                    - Main landing page
├── css/style.css                 - Global styles
├── js/
│   ├── main.js                   - Main application logic
│   ├── components/
│   │   └── sidebar.js            - Navigation sidebar (injected on every page)
│   ├── algorithms/               - JS for ML algorithm visualizations
│   ├── metrics/                  - JS for metrics visualizations
│   ├── statistics/               - JS for statistics visualizations
│   └── linear-algebra/           - JS for linear algebra visualizations
└── pages/
    ├── ml/                       - HTML pages for ML algorithms
    ├── metrics/                  - HTML pages for metrics
    ├── statistics/               - HTML pages for statistics
    └── linear-algebra/           - HTML pages for linear algebra
```

### Key Architectural Patterns

**Page Structure Pattern**: Each topic page follows this structure:
- HTML file in `pages/<category>/<topic>.html`
- Corresponding JavaScript in `js/<category>/<topic>.js`
- HTML includes CDN scripts for Plotly and MathJax
- Sidebar is dynamically injected via `sidebar.js` on page load
- JavaScript handles all interactive visualizations and calculations

**Sidebar Component**:
- `js/components/sidebar.js` creates a dynamic navigation sidebar
- Uses `getBasePath()` to handle relative paths from different directory depths
- Automatically highlights active category and page based on current URL
- Collapsible sections for algorithm lists

**Visualization Pattern**: Algorithm pages typically include:
- Interactive Plotly visualizations with user controls
- Real-time calculation of metrics/statistics displayed in stat cards
- Event handlers for adding/modifying data points
- Toggle controls for visualization features (e.g., residuals, decision boundaries)

**Path Resolution**:
- Pages in `/pages/` subdirectories use relative paths `../../` to access root-level resources
- `getBasePath()` in sidebar.js handles this automatically
- CSS and JS paths must account for directory depth

## Development Commands

Since this is a static website with no build process:

**Local Development**:
```bash
# Serve locally with Python
python -m http.server 5500
# or with Python 2
python -m SimpleHTTPServer 5500

# Then open http://localhost:5500
```

**Testing**:
- No automated tests currently
- Manual testing by opening pages in browser

## Adding New Content

When adding a new algorithm/topic:

1. Create HTML file in appropriate `pages/<category>/` directory
2. Create corresponding JS file in `js/<category>/` directory
3. Follow the existing page structure pattern:
   - Include Plotly and MathJax CDN scripts in HTML
   - Link to `../../css/style.css`
   - Include sidebar.js: `<script src="../../js/components/sidebar.js"></script>`
   - Include topic JS: `<script src="../../js/<category>/<topic>.js"></script>`
4. Update `js/components/sidebar.js` to add navigation link
5. Use LaTeX syntax within MathJax for mathematical formulas
6. Use Plotly.js for interactive visualizations

## Code Conventions

- Use vanilla JavaScript (no frameworks)
- Initialize visualizations in `DOMContentLoaded` event listeners
- Store state in module-level variables (e.g., `dataPoints`, `showResiduals`)
- Update visualizations by recreating plots with `Plotly.newPlot()`
- Use formula boxes with colored borders for different types of information (Goal, Input, Output)
- Mathematical notation should use LaTeX wrapped in appropriate MathJax delimiters
