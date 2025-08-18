# Documentation Navigation System

This document provides a comprehensive navigation system for FARMANESIA-EVO documentation, enabling quick access to related sections across documents.

## Navigation Methods

### 1. Document Cross-References

Each major documentation file includes a "Related Documentation" section with direct links:

```markdown
## Related Documentation

- [Architecture Overview](./architecture-documentation.md#system-overview)
- [API Authentication](./api-reference/auth-api.md)
- [User Authentication Sequence](./sequence-diagrams.md#user-authentication)
```

### 2. Interactive Table of Contents

```html
<details>
<summary>Document Contents</summary>

- [Introduction](#introduction)
- [System Components](#system-components)
  - [Frontend](#frontend)
  - [Backend](#backend)
- [Data Flow](#data-flow)
</details>
```

### 3. Tag-Based Navigation

Each document and major section has assigned tags that enable cross-cutting navigation:

```markdown
Tags: #authentication #security #user-management
```

## Navigation Map

```mermaid
graph LR
    Overview[Documentation Overview] --> Architecture[Architecture Documentation]
    Overview --> ERD[Entity Relationship Diagrams]
    Overview --> RDS[Relational Database Schema]
    Overview --> Sequence[Sequence Diagrams]
    Overview --> UserJourneys[Customer/User Journeys]
    Overview --> API[API Reference]
    
    Architecture --> SecurityArch[Security Architecture]
    Architecture --> DataArch[Data Architecture]
    Architecture --> DeployArch[Deployment Architecture]
    
    ERD --> Inventory[Inventory Entities]
    ERD --> Users[User Entities]
    ERD --> Finance[Financial Entities]
    
    Sequence --> Auth[Authentication Flows]
    Sequence --> POS[POS Transactions]
    Sequence --> Inventory[Inventory Management]
    
    UserJourneys --> Pharmacist[Pharmacist Journeys]
    UserJourneys --> Cashier[Cashier Journeys]
    UserJourneys --> Customer[Customer Journeys]
    
    API --> AuthAPI[Authentication API]
    API --> InventoryAPI[Inventory API]
    API --> POSAPI[POS API]
    
    click Overview "/docs/comprehensive/README.md"
    click Architecture "/docs/comprehensive/architecture-documentation.md"
    click ERD "/docs/comprehensive/entity-relationship-diagram.md"
    click RDS "/docs/comprehensive/relational-database-schema.md"
    click Sequence "/docs/comprehensive/sequence-diagrams.md"
    click UserJourneys "/docs/comprehensive/customer-user-journeys.md"
    click API "/docs/api-reference/README.md"
    
    click SecurityArch "/docs/comprehensive/architecture-documentation.md#security-architecture"
    click DataArch "/docs/comprehensive/architecture-documentation.md#data-architecture"
    click DeployArch "/docs/comprehensive/architecture-documentation.md#deployment"
```

## Topic-Based Navigation

### Authentication and Security

| Document | Section | Description |
|----------|---------|-------------|
| [Architecture Documentation](./architecture-documentation.md#security-architecture) | Security Architecture | Security principles and implementation |
| [Sequence Diagrams](./sequence-diagrams.md#authentication-flows) | Authentication Flows | Login and token validation sequences |
| [API Reference](../api-reference/auth-api.md) | Authentication API | API endpoints for authentication |
| [Entity Relationship Diagram](./entity-relationship-diagram.md#user-management) | User Entities | User and role entity relationships |

### Inventory Management

| Document | Section | Description |
|----------|---------|-------------|
| [Architecture Documentation](./architecture-documentation.md#inventory-service) | Inventory Service | Inventory service architecture |
| [Sequence Diagrams](./sequence-diagrams.md#inventory-management) | Inventory Workflows | Product creation and stock adjustment |
| [API Reference](../api-reference/inventory-api.md) | Inventory API | API endpoints for inventory management |
| [Entity Relationship Diagram](./entity-relationship-diagram.md#inventory) | Inventory Entities | Product and stock entity relationships |

### POS and Transactions

| Document | Section | Description |
|----------|---------|-------------|
| [Architecture Documentation](./architecture-documentation.md#pos-service) | POS Service | POS service architecture |
| [Sequence Diagrams](./sequence-diagrams.md#pos-operations) | POS Workflows | Sales transaction and payment processing |
| [API Reference](../api-reference/pos-api.md) | POS API | API endpoints for POS operations |
| [Entity Relationship Diagram](./entity-relationship-diagram.md#pos) | POS Entities | Transaction and payment entity relationships |
| [Customer Journeys](./customer-user-journeys.md#cashier-workflows) | Cashier Workflows | Cashier user journeys for POS operations |

### Financial Operations

| Document | Section | Description |
|----------|---------|-------------|
| [Architecture Documentation](./architecture-documentation.md#finance-service) | Finance Service | Finance service architecture |
| [Sequence Diagrams](./sequence-diagrams.md#financial-operations) | Finance Workflows | Expense recording and financial reporting |
| [API Reference](../api-reference/finance-api.md) | Finance API | API endpoints for financial operations |
| [Entity Relationship Diagram](./entity-relationship-diagram.md#finance) | Finance Entities | Financial entity relationships |

## How to Implement

### 1. Back/Next Navigation

Add the following at the end of each document:

```markdown
---

**Previous**: [Entity Relationship Diagram](./entity-relationship-diagram.md) | **Up**: [Documentation Overview](./README.md) | **Next**: [Sequence Diagrams](./sequence-diagrams.md)
```

### 2. Breadcrumbs

Add the following at the top of each document:

```markdown
[Documentation Home](./README.md) > [Architecture Documentation](./architecture-documentation.md) > Security Architecture
```

### 3. Related Topics

Add the following to each major section:

```markdown
**Related Topics**:
- [Authentication API](../api-reference/auth-api.md)
- [User Authentication Sequence](./sequence-diagrams.md#user-authentication)
- [User Entities](./entity-relationship-diagram.md#user-management)
```

## Interactive Documentation Portal

For a more advanced navigation experience, consider implementing an interactive documentation portal:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FARMANESIA-EVO Documentation Portal</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            display: grid;
            grid-template-columns: 300px 1fr;
            grid-template-rows: 60px 1fr 40px;
            grid-template-areas:
                "header header"
                "sidebar content"
                "footer footer";
            height: 100vh;
        }
        
        header {
            grid-area: header;
            background-color: #f04e31;
            color: white;
            display: flex;
            align-items: center;
            padding: 0 20px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }
        
        .sidebar {
            grid-area: sidebar;
            background-color: #f8f8f8;
            border-right: 1px solid #ddd;
            padding: 20px;
            overflow-y: auto;
        }
        
        .content {
            grid-area: content;
            padding: 20px;
            overflow-y: auto;
        }
        
        footer {
            grid-area: footer;
            background-color: #333;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.8em;
        }
        
        nav ul {
            list-style-type: none;
            padding: 0;
        }
        
        nav ul li {
            margin-bottom: 10px;
        }
        
        nav ul li a {
            color: #333;
            text-decoration: none;
            display: block;
            padding: 5px 0;
        }
        
        nav ul li a:hover {
            color: #f04e31;
        }
        
        .expandable > summary {
            cursor: pointer;
            font-weight: bold;
            margin-bottom: 5px;
        }
        
        .search-container {
            margin-bottom: 20px;
        }
        
        .search-input {
            width: 100%;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
        }
        
        .tag {
            display: inline-block;
            background-color: #f0f0f0;
            border-radius: 3px;
            padding: 2px 6px;
            margin: 2px;
            font-size: 0.8em;
            color: #555;
        }
        
        .tag:hover {
            background-color: #e0e0e0;
            cursor: pointer;
        }
        
        .breadcrumbs {
            margin-bottom: 20px;
            font-size: 0.9em;
        }
        
        .related-topics {
            margin-top: 40px;
            background-color: #f8f8f8;
            padding: 15px;
            border-radius: 4px;
            border-left: 4px solid #f04e31;
        }
    </style>
</head>
<body>
    <header>
        <h1>FARMANESIA-EVO Documentation Portal</h1>
    </header>
    
    <div class="sidebar">
        <div class="search-container">
            <input type="text" class="search-input" placeholder="Search documentation...">
        </div>
        
        <nav>
            <ul>
                <li><a href="index.html">Documentation Home</a></li>
                
                <li>
                    <details class="expandable">
                        <summary>Architecture Documentation</summary>
                        <ul>
                            <li><a href="architecture-documentation.html#system-overview">System Overview</a></li>
                            <li><a href="architecture-documentation.html#frontend-architecture">Frontend Architecture</a></li>
                            <li><a href="architecture-documentation.html#backend-services">Backend Services</a></li>
                            <li><a href="architecture-documentation.html#data-architecture">Data Architecture</a></li>
                            <li><a href="architecture-documentation.html#security-architecture">Security Architecture</a></li>
                        </ul>
                    </details>
                </li>
                
                <li>
                    <details class="expandable">
                        <summary>Entity Relationship Diagrams</summary>
                        <ul>
                            <li><a href="entity-relationship-diagram.html#system-erd">System-wide ERD</a></li>
                            <li><a href="entity-relationship-diagram.html#inventory">Inventory Module</a></li>
                            <li><a href="entity-relationship-diagram.html#pos">POS Module</a></li>
                            <li><a href="entity-relationship-diagram.html#user-management">User Management</a></li>
                            <li><a href="entity-relationship-diagram.html#finance-billing">Finance & Billing</a></li>
                        </ul>
                    </details>
                </li>
                
                <li>
                    <details class="expandable">
                        <summary>Sequence Diagrams</summary>
                        <ul>
                            <li><a href="sequence-diagrams.html#authentication-flows">Authentication Flows</a></li>
                            <li><a href="sequence-diagrams.html#inventory-management">Inventory Management</a></li>
                            <li><a href="sequence-diagrams.html#pos-operations">POS Operations</a></li>
                            <li><a href="sequence-diagrams.html#financial-operations">Financial Operations</a></li>
                        </ul>
                    </details>
                </li>
                
                <li>
                    <details class="expandable">
                        <summary>Customer/User Journeys</summary>
                        <ul>
                            <li><a href="customer-user-journeys.html#user-personas">User Personas</a></li>
                            <li><a href="customer-user-journeys.html#customer-journeys">Customer Journeys</a></li>
                            <li><a href="customer-user-journeys.html#staff-workflows">Staff Workflows</a></li>
                            <li><a href="customer-user-journeys.html#system-navigation">System Navigation Maps</a></li>
                        </ul>
                    </details>
                </li>
                
                <li>
                    <details class="expandable">
                        <summary>API Reference</summary>
                        <ul>
                            <li><a href="api-reference/auth-api.html">Authentication API</a></li>
                            <li><a href="api-reference/inventory-api.html">Inventory API</a></li>
                            <li><a href="api-reference/pos-api.html">POS API</a></li>
                            <li><a href="api-reference/finance-api.html">Finance API</a></li>
                        </ul>
                    </details>
                </li>
            </ul>
        </nav>
        
        <div style="margin-top: 30px;">
            <h3>Popular Tags</h3>
            <div>
                <span class="tag">#authentication</span>
                <span class="tag">#inventory</span>
                <span class="tag">#pos</span>
                <span class="tag">#finance</span>
                <span class="tag">#security</span>
                <span class="tag">#architecture</span>
            </div>
        </div>
    </div>
    
    <div class="content">
        <!-- Content will be loaded here -->
        <div class="breadcrumbs">
            <a href="index.html">Documentation Home</a> > <a href="architecture-documentation.html">Architecture Documentation</a> > <span>Security Architecture</span>
        </div>
        
        <h1>Security Architecture</h1>
        
        <p>This is a placeholder for documentation content. The actual content would be loaded dynamically based on the navigation.</p>
        
        <div class="related-topics">
            <h3>Related Topics</h3>
            <ul>
                <li><a href="api-reference/auth-api.html">Authentication API</a></li>
                <li><a href="sequence-diagrams.html#user-authentication">User Authentication Sequence</a></li>
                <li><a href="entity-relationship-diagram.html#user-management">User Entities</a></li>
            </ul>
        </div>
    </div>
    
    <footer>
        &copy; 2025 FARMANESIA-EVO Documentation | Last updated: August 18, 2025
    </footer>

    <script>
        // This would be expanded in a real implementation to handle navigation and content loading
        document.addEventListener('DOMContentLoaded', function() {
            // Handle tag clicks
            document.querySelectorAll('.tag').forEach(tag => {
                tag.addEventListener('click', function() {
                    alert('Would filter content by tag: ' + tag.textContent);
                });
            });
            
            // Handle search
            const searchInput = document.querySelector('.search-input');
            searchInput.addEventListener('keyup', function(e) {
                if (e.key === 'Enter') {
                    alert('Would search for: ' + searchInput.value);
                }
            });
        });
    </script>
</body>
</html>
```

## Implementation Guidelines

1. **Consistent Structure**
   - Apply the same heading structure across all documents
   - Use consistent naming for similar concepts

2. **Navigation Elements**
   - Add table of contents to all documents
   - Include related topics sections
   - Implement breadcrumb navigation

3. **Cross-Document References**
   - Use relative links with section anchors
   - Add hover tooltips with brief descriptions
   - Ensure links are regularly checked for validity

4. **Tag System**
   - Tag each document and major section
   - Create a tag index document
   - Allow filtering by tag

5. **Search Integration**
   - Implement full-text search across documentation
   - Include search hints for common terms
   - Provide search filters by document type

## Deployment Options

1. **GitHub Pages Integration**
   - Automatic rendering of Markdown
   - Navigation sidebar from repository structure
   - Search functionality via Jekyll plugins

2. **Static Site Generator (Docusaurus/VuePress)**
   - Enhanced navigation capabilities
   - Improved search functionality
   - Versioned documentation support

3. **Interactive Documentation Portal**
   - Custom navigation with filtering
   - Interactive diagrams integration
   - User feedback collection

## Next Steps

1. Apply navigation elements to all existing documentation files
2. Create an API reference structure that links to architecture documentation
3. Implement the tag system across all documents
4. Set up automated tools to verify cross-references
