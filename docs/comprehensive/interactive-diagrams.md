# Interactive Diagram Rendering

This document provides guidance on rendering the Mermaid diagrams in our documentation interactively.

## Methods for Interactive Rendering

### 1. Live Editor Method

The simplest way to interact with any Mermaid diagram:

1. Copy the Mermaid diagram code (content between ```mermaid and ```)
2. Visit [Mermaid Live Editor](https://mermaid.live/)
3. Paste the diagram code
4. Edit and visualize in real-time

### 2. Embedded Interactive Viewer

For local viewing with interactive features, place this HTML file in your project:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FARMANESIA-EVO Interactive Diagrams</title>
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }
        .diagram-container {
            margin-bottom: 30px;
            border: 1px solid #ccc;
            border-radius: 5px;
            padding: 20px;
        }
        .diagram {
            width: 100%;
            overflow: auto;
        }
        .controls {
            margin-top: 10px;
            display: flex;
            gap: 10px;
        }
        button {
            background-color: #f8f8f8;
            border: 1px solid #ddd;
            border-radius: 4px;
            padding: 8px 12px;
            cursor: pointer;
        }
        button:hover {
            background-color: #e8e8e8;
        }
        .editor {
            width: 100%;
            height: 200px;
            margin-top: 10px;
            font-family: monospace;
            padding: 10px;
            border: 1px solid #ddd;
            display: none;
        }
        .tabs {
            display: flex;
            border-bottom: 1px solid #ddd;
            margin-bottom: 20px;
        }
        .tab {
            padding: 10px 20px;
            cursor: pointer;
            background-color: #f8f8f8;
            border: 1px solid #ddd;
            border-bottom: none;
            margin-right: 5px;
            border-top-left-radius: 5px;
            border-top-right-radius: 5px;
        }
        .tab.active {
            background-color: #fff;
            border-bottom: 1px solid #fff;
            margin-bottom: -1px;
        }
        .tab-content {
            display: none;
        }
        .tab-content.active {
            display: block;
        }
        .search-box {
            margin-bottom: 20px;
            padding: 10px;
        }
        .search-input {
            width: 300px;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
        }
    </style>
</head>
<body>
    <h1>FARMANESIA-EVO Interactive Diagrams</h1>
    
    <div class="search-box">
        <input type="text" id="searchInput" class="search-input" placeholder="Search diagrams...">
    </div>
    
    <div class="tabs" id="categoryTabs">
        <div class="tab active" data-category="all">All</div>
        <div class="tab" data-category="architecture">Architecture</div>
        <div class="tab" data-category="sequence">Sequence Diagrams</div>
        <div class="tab" data-category="erd">Entity Relationships</div>
        <div class="tab" data-category="journey">User Journeys</div>
    </div>

    <div class="tab-content active" id="diagramsContainer">
        <!-- Diagrams will be loaded here dynamically -->
    </div>

    <script>
        // Configure Mermaid
        mermaid.initialize({
            startOnLoad: true,
            theme: 'default',
            logLevel: 'error',
            securityLevel: 'loose',
            fontFamily: 'Arial',
        });

        // Sample diagram registry - would be auto-generated from documentation
        const diagrams = [
            {
                id: 'circuit-breaker',
                name: 'Circuit Breaker Pattern',
                category: 'architecture',
                definition: `
stateDiagram-v2
    [*] --> Closed
    Closed --> Open : Failure threshold exceeded
    Open --> HalfOpen : Timeout elapsed
    HalfOpen --> Closed : Success threshold reached
    HalfOpen --> Open : Failure occurs
                `
            },
            {
                id: 'retry-pattern',
                name: 'Retry Pattern with Exponential Backoff',
                category: 'architecture',
                definition: `
sequenceDiagram
    participant Client
    participant Service
    
    Client->>Service: Request
    Service--xClient: Failure
    Note over Client: Wait 100ms
    Client->>Service: Retry
    Service--xClient: Failure
    Note over Client: Wait 200ms
    Client->>Service: Retry
    Service--xClient: Failure
    Note over Client: Wait 400ms
    Client->>Service: Retry
    Service-->>Client: Success
                `
            },
            // Additional diagrams would be added here
        ];

        // Function to load diagrams from documentation files
        async function loadDiagramsFromDocs() {
            // In a full implementation, this would scan documentation files
            // and extract Mermaid diagrams along with their context
            console.log('Loading diagrams from documentation...');
            // This is a placeholder for actual implementation
        }

        // Function to render all diagrams
        function renderDiagrams(filterCategory = 'all', searchTerm = '') {
            const container = document.getElementById('diagramsContainer');
            container.innerHTML = '';

            diagrams.forEach(diagram => {
                // Apply filters
                if (filterCategory !== 'all' && diagram.category !== filterCategory) return;
                if (searchTerm && !diagram.name.toLowerCase().includes(searchTerm.toLowerCase())) return;

                // Create diagram container
                const diagramContainer = document.createElement('div');
                diagramContainer.className = 'diagram-container';
                diagramContainer.setAttribute('data-category', diagram.category);
                
                // Add diagram title
                const title = document.createElement('h3');
                title.textContent = diagram.name;
                diagramContainer.appendChild(title);
                
                // Add diagram content
                const diagramDiv = document.createElement('div');
                diagramDiv.className = 'diagram';
                diagramDiv.id = `diagram-${diagram.id}`;
                diagramDiv.innerHTML = `<pre class="mermaid">${diagram.definition.trim()}</pre>`;
                diagramContainer.appendChild(diagramDiv);
                
                // Add controls
                const controls = document.createElement('div');
                controls.className = 'controls';
                
                const editButton = document.createElement('button');
                editButton.textContent = 'Edit';
                editButton.onclick = () => toggleEditor(diagram.id);
                controls.appendChild(editButton);
                
                const exportButton = document.createElement('button');
                exportButton.textContent = 'Export SVG';
                exportButton.onclick = () => exportSVG(diagram.id);
                controls.appendChild(exportButton);
                
                const fullscreenButton = document.createElement('button');
                fullscreenButton.textContent = 'Fullscreen';
                fullscreenButton.onclick = () => viewFullscreen(`diagram-${diagram.id}`);
                controls.appendChild(fullscreenButton);
                
                diagramContainer.appendChild(controls);
                
                // Add hidden editor
                const editor = document.createElement('textarea');
                editor.className = 'editor';
                editor.id = `editor-${diagram.id}`;
                editor.value = diagram.definition.trim();
                diagramContainer.appendChild(editor);
                
                const updateButton = document.createElement('button');
                updateButton.textContent = 'Update Diagram';
                updateButton.style.display = 'none';
                updateButton.id = `update-${diagram.id}`;
                updateButton.onclick = () => updateDiagram(diagram.id);
                diagramContainer.appendChild(updateButton);
                
                container.appendChild(diagramContainer);
            });
            
            // Re-render all diagrams
            mermaid.init(undefined, document.querySelectorAll('.mermaid'));
        }

        // Toggle editor visibility
        function toggleEditor(id) {
            const editor = document.getElementById(`editor-${id}`);
            const updateButton = document.getElementById(`update-${id}`);
            
            if (editor.style.display === 'none' || editor.style.display === '') {
                editor.style.display = 'block';
                updateButton.style.display = 'block';
            } else {
                editor.style.display = 'none';
                updateButton.style.display = 'none';
            }
        }

        // Update diagram based on edited content
        function updateDiagram(id) {
            const editor = document.getElementById(`editor-${id}`);
            const diagramDiv = document.getElementById(`diagram-${id}`);
            
            // Update diagram in the registry
            const diagram = diagrams.find(d => d.id === id);
            diagram.definition = editor.value;
            
            // Re-render the diagram
            diagramDiv.innerHTML = `<pre class="mermaid">${editor.value}</pre>`;
            mermaid.init(undefined, diagramDiv.querySelector('.mermaid'));
        }

        // Export diagram as SVG
        function exportSVG(id) {
            const diagramDiv = document.getElementById(`diagram-${id}`);
            const svgElement = diagramDiv.querySelector('svg');
            
            if (svgElement) {
                const svgData = new XMLSerializer().serializeToString(svgElement);
                const blob = new Blob([svgData], { type: 'image/svg+xml' });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = `diagram-${id}.svg`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }
        }

        // View diagram in fullscreen
        function viewFullscreen(elementId) {
            const element = document.getElementById(elementId);
            if (element.requestFullscreen) {
                element.requestFullscreen();
            } else if (element.webkitRequestFullscreen) {
                element.webkitRequestFullscreen();
            } else if (element.msRequestFullscreen) {
                element.msRequestFullscreen();
            }
        }

        // Initialize the viewer
        document.addEventListener('DOMContentLoaded', () => {
            // Set up category tab filtering
            document.querySelectorAll('.tab').forEach(tab => {
                tab.addEventListener('click', function() {
                    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                    this.classList.add('active');
                    
                    const category = this.getAttribute('data-category');
                    const searchTerm = document.getElementById('searchInput').value;
                    renderDiagrams(category, searchTerm);
                });
            });
            
            // Set up search functionality
            document.getElementById('searchInput').addEventListener('input', function() {
                const activeCategory = document.querySelector('.tab.active').getAttribute('data-category');
                renderDiagrams(activeCategory, this.value);
            });
            
            // Initial render
            renderDiagrams();
            
            // In a full implementation, we would load diagrams from documentation
            loadDiagramsFromDocs();
        });
    </script>
</body>
</html>
```

### 3. Automated Diagram Extraction

To automatically extract all Mermaid diagrams from the documentation:

```javascript
// extract-diagrams.js
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Configuration
const docsDir = path.join(__dirname, 'docs/comprehensive');
const outputFile = path.join(__dirname, 'docs/comprehensive/extracted-diagrams.json');

// Regex for finding Mermaid diagrams in markdown files
const mermaidRegex = /```mermaid\s+([\s\S]*?)```/g;

// Categories based on file names
const categoryMap = {
  'architecture-documentation.md': 'architecture',
  'sequence-diagrams.md': 'sequence',
  'entity-relationship-diagram.md': 'erd',
  'customer-user-journeys.md': 'journey',
  'microservice-architecture.md': 'architecture'
};

// Extract diagrams from a single file
function extractDiagramsFromFile(filePath) {
  const fileName = path.basename(filePath);
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const diagrams = [];
  let match;

  // Get section heading for context
  const headingRegex = /^#+\s+(.+)$/gm;
  let headings = [];
  let headingMatch;
  
  while ((headingMatch = headingRegex.exec(fileContent)) !== null) {
    headings.push({
      title: headingMatch[1],
      position: headingMatch.index
    });
  }

  // Find all Mermaid diagrams
  while ((match = mermaidRegex.exec(fileContent)) !== null) {
    // Find the closest heading before this diagram
    let closestHeading = "Unknown Section";
    let closestDistance = Infinity;
    
    for (const heading of headings) {
      if (heading.position < match.index && (match.index - heading.position) < closestDistance) {
        closestHeading = heading.title;
        closestDistance = match.index - heading.position;
      }
    }

    diagrams.push({
      id: uuidv4(),
      name: closestHeading,
      category: categoryMap[fileName] || 'other',
      definition: match[1].trim(),
      sourcePath: filePath,
      sourceFile: fileName
    });
  }

  return diagrams;
}

// Process all markdown files in the docs directory
function extractAllDiagrams() {
  const diagrams = [];
  
  // Get all markdown files recursively
  function processDir(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        processDir(fullPath);
      } else if (path.extname(file) === '.md') {
        const fileDiagrams = extractDiagramsFromFile(fullPath);
        diagrams.push(...fileDiagrams);
      }
    }
  }
  
  processDir(docsDir);
  
  // Save extracted diagrams to JSON file
  fs.writeFileSync(outputFile, JSON.stringify(diagrams, null, 2));
  console.log(`Extracted ${diagrams.length} diagrams to ${outputFile}`);
  
  return diagrams;
}

// Run the extraction
extractAllDiagrams();
```

### 4. Using the Extracted Diagrams

After running the extraction script, modify the interactive viewer to load diagrams from the JSON file:

```javascript
// Add this to the interactive HTML file
async function loadExtractedDiagrams() {
  try {
    const response = await fetch('extracted-diagrams.json');
    const extractedDiagrams = await response.json();
    
    // Replace the diagrams array with extracted data
    diagrams.length = 0;
    diagrams.push(...extractedDiagrams);
    
    // Render the diagrams
    renderDiagrams();
  } catch (error) {
    console.error('Failed to load extracted diagrams:', error);
  }
}

// Replace loadDiagramsFromDocs() with loadExtractedDiagrams()
```

## Instructions for Use

### Setup

1. Copy the HTML file to `/docs/comprehensive/interactive-viewer.html`
2. Install required Node.js packages: `npm install uuid`
3. Run the extraction script: `node extract-diagrams.js`
4. Open the interactive viewer in a browser

### Usage

1. Use the category tabs to filter diagrams by type
2. Use the search box to find specific diagrams
3. Edit diagrams in real-time and export as SVG
4. View diagrams in fullscreen mode for presentations

### Integration with Documentation

Add the following link to each documentation file:

```markdown
[View Interactive Diagrams](./interactive-viewer.html)
```

Or add this snippet at the beginning of each file with diagrams:

```markdown
> **Interactive Visualization**: All diagrams in this document can be viewed and modified interactively. [Launch Interactive Viewer](./interactive-viewer.html)
```

## Advantages

1. **Better Understanding**: Interactive diagrams help readers understand complex systems
2. **Customization**: Users can modify diagrams to explore "what-if" scenarios
3. **Presentation Ready**: Export high-quality SVGs for presentations and reports
4. **Searchability**: Find relevant diagrams quickly across all documentation
5. **Consistency**: Centralized view ensures all diagrams follow the same style and conventions
