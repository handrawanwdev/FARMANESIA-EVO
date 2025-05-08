# Billing UI Components Guide

## Overview

This document provides a detailed guide to the UI components used in the Billing Module of FARMANESIA-EVO. All components follow the project's established design pattern with a red-orange color scheme, card-based containers, and consistent styling.

## Color Scheme

The Billing Module follows the project-wide red-orange color scheme:

- **Primary Gradient**: `bg-gradient-to-r from-red-600 to-orange-500`
- **Accent Colors**: `text-red-600`, `border-red-100`, `bg-red-50`
- **Status Colors**:
  - Paid/Success: `green-500`
  - Pending/Warning: `yellow-500`
  - Overdue/Error: `red-600`
  - Expired/Disabled: `gray-500`

## Core Components

### BillingStats

A statistics dashboard component that displays key financial metrics using card-based UI.

#### Visual Design
- Card container with white background and subtle border (`border-red-100`)
- Red-orange gradient headers
- Large, bold numbers for key metrics
- Secondary text in gray for labels

#### Implementation

```tsx
// BillingStats.tsx
import React from 'react';
import { BillingStats as BillingStatsType } from '../types';

interface BillingStatsProps {
  stats: BillingStatsType;
  isLoading?: boolean;
}

const BillingStats: React.FC<BillingStatsProps> = ({ stats, isLoading = false }) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Loading skeletons */}
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-2 animate-pulse"></div>
            <div className="h-8 bg-gray-200 rounded w-2/3 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
        <h3 className="text-sm font-medium text-gray-500">Total Paid</h3>
        <p className="text-2xl font-bold text-gray-800">{formatCurrency(stats.totalPaid)}</p>
        <p className="text-sm text-gray-600">{stats.countPaid} invoices</p>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
        <h3 className="text-sm font-medium text-gray-500">Total Pending</h3>
        <p className="text-2xl font-bold text-gray-800">{formatCurrency(stats.totalPending)}</p>
        <p className="text-sm text-gray-600">{stats.countPending} invoices</p>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
        <h3 className="text-sm font-medium text-gray-500">Total Overdue</h3>
        <p className="text-2xl font-bold text-gray-800">{formatCurrency(stats.totalOverdue)}</p>
        <p className="text-sm text-gray-600">{stats.countOverdue} invoices</p>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
        <h3 className="text-sm font-medium text-gray-500">Active Trials</h3>
        <p className="text-2xl font-bold text-gray-800">{stats.activeTrials}</p>
        <p className="text-sm text-gray-600">Free trial pharmacies</p>
      </div>
    </div>
  );
};

export default BillingStats;
```

#### Usage

```tsx
import BillingStats from './components/BillingStats';
import { BillingStats as BillingStatsType } from './types';

// Example usage with data
const stats: BillingStatsType = {
  totalPaid: 2985000,
  countPaid: 12,
  totalPending: 747000,
  countPending: 5,
  totalOverdue: 449000,
  countOverdue: 3,
  activeTrials: 8
};

// In your component's render function
<BillingStats stats={stats} />

// Loading state
<BillingStats stats={stats} isLoading={true} />
```

### StatusBadge

A visual indicator for different statuses using appropriate colors and icons.

#### Visual Design
- Rounded pill shape with colored background
- Icon on the left
- Status text in the center

#### Implementation

```tsx
// StatusBadge.tsx
import React from 'react';
import { CheckCircleIcon, ClockIcon, ExclamationCircleIcon, XCircleIcon } from '@heroicons/react/solid';

type Status = 'paid' | 'pending' | 'overdue' | 'canceled' | 'active' | 'expiring' | 'expired' | 'converted';

interface StatusBadgeProps {
  status: Status;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusConfig = (status: Status) => {
    switch (status) {
      case 'paid':
      case 'converted':
      case 'active':
        return {
          bg: 'bg-green-100',
          text: 'text-green-800',
          icon: <CheckCircleIcon className="h-4 w-4 text-green-500" />,
          label: status.charAt(0).toUpperCase() + status.slice(1)
        };
      case 'pending':
      case 'expiring':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-800',
          icon: <ClockIcon className="h-4 w-4 text-yellow-500" />,
          label: status.charAt(0).toUpperCase() + status.slice(1)
        };
      case 'overdue':
        return {
          bg: 'bg-red-100',
          text: 'text-red-800',
          icon: <ExclamationCircleIcon className="h-4 w-4 text-red-600" />,
          label: 'Overdue'
        };
      case 'canceled':
      case 'expired':
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          icon: <XCircleIcon className="h-4 w-4 text-gray-500" />,
          label: status.charAt(0).toUpperCase() + status.slice(1)
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          icon: <XCircleIcon className="h-4 w-4 text-gray-500" />,
          label: status.charAt(0).toUpperCase() + status.slice(1)
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.icon}
      <span className="ml-1">{config.label}</span>
    </span>
  );
};

export default StatusBadge;
```

#### Usage

```tsx
import StatusBadge from './components/StatusBadge';

// In your component's render function
<StatusBadge status="paid" />
<StatusBadge status="pending" />
<StatusBadge status="overdue" />
<StatusBadge status="active" />
```

### Pagination

A pagination component for navigating through multi-page tables.

#### Visual Design
- Horizontally aligned pagination buttons
- Current page with red-orange gradient background
- Previous/Next buttons with red accents on hover
- Disabled state for unavailable navigation

#### Implementation

```tsx
// Pagination.tsx
import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  
  const maxPageButtons = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxPageButtons / 2));
  let endPage = Math.min(totalPages, startPage + maxPageButtons - 1);
  
  if (endPage - startPage + 1 < maxPageButtons) {
    startPage = Math.max(1, endPage - maxPageButtons + 1);
  }
  
  const pageNumbers = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);
  
  return (
    <div className="flex justify-center mt-4 space-x-2">
      <button
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-3 py-1 rounded-md ${
          currentPage === 1
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        &laquo; Prev
      </button>
      
      {pageNumbers.map(page => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`px-3 py-1 rounded-md ${
            currentPage === page
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
          }`}
        >
          {page}
        </button>
      ))}
      
      <button
        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-3 py-1 rounded-md ${
          currentPage === totalPages
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        Next &raquo;
      </button>
    </div>
  );
};

export default Pagination;
```

#### Usage

```tsx
import { useState } from 'react';
import Pagination from './components/Pagination';

// In your component
const [currentPage, setCurrentPage] = useState(1);
const totalPages = 5;

// In your render function
<Pagination 
  currentPage={currentPage} 
  totalPages={totalPages} 
  onPageChange={setCurrentPage} 
/>
```

### SearchAndFilter

A component for searching and filtering data in tables.

#### Visual Design
- Search input with red border focus
- Filter dropdown with red accents
- Clear filter button

#### Implementation

```tsx
// SearchAndFilter.tsx
import React, { useState } from 'react';
import { SearchIcon } from '@heroicons/react/outline';

interface SearchAndFilterProps {
  onSearch: (query: string) => void;
  onFilter: (filter: string) => void;
  filterOptions: { value: string; label: string }[];
  currentFilter?: string;
}

const SearchAndFilter: React.FC<SearchAndFilterProps> = ({
  onSearch,
  onFilter,
  filterOptions,
  currentFilter = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilter(e.target.value);
  };

  const clearFilter = () => {
    onFilter('');
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <form onSubmit={handleSearchSubmit} className="w-full sm:w-2/3">
        <div className="relative">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
          />
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <button
            type="submit"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 px-2 py-1 text-sm text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md"
          >
            Search
          </button>
        </div>
      </form>
      
      <div className="w-full sm:w-1/3 flex gap-2">
        <select
          value={currentFilter}
          onChange={handleFilterChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
        >
          <option value="">All Statuses</option>
          {filterOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        
        {currentFilter && (
          <button
            onClick={clearFilter}
            className="px-3 py-2 text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchAndFilter;
```

#### Usage

```tsx
import { useState } from 'react';
import SearchAndFilter from './components/SearchAndFilter';

// In your component
const [searchQuery, setSearchQuery] = useState('');
const [statusFilter, setStatusFilter] = useState('');

const filterOptions = [
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'overdue', label: 'Overdue' }
];

// In your render function
<SearchAndFilter
  onSearch={setSearchQuery}
  onFilter={setStatusFilter}
  filterOptions={filterOptions}
  currentFilter={statusFilter}
/>
```

### BillingTabs

A tab navigation component for switching between different billing views.

#### Visual Design
- Tab-style navigation with underline indicator
- Active tab with red-orange gradient underline
- Inactive tabs with hover effect

#### Implementation

```tsx
// BillingTabs.tsx
import React from 'react';
import { TabType } from '../types';

interface BillingTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  paidCount: number;
  trialCount: number;
}

const BillingTabs: React.FC<BillingTabsProps> = ({
  activeTab,
  onTabChange,
  paidCount,
  trialCount,
}) => {
  return (
    <div className="border-b border-gray-200 mb-6">
      <nav className="-mb-px flex space-x-8">
        <button
          onClick={() => onTabChange('paid')}
          className={`pb-4 px-1 border-b-2 font-medium text-sm ${
            activeTab === 'paid'
              ? 'border-gradient-to-r from-red-600 to-orange-500 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          Paid Subscriptions ({paidCount})
        </button>
        
        <button
          onClick={() => onTabChange('trial')}
          className={`pb-4 px-1 border-b-2 font-medium text-sm ${
            activeTab === 'trial'
              ? 'border-gradient-to-r from-red-600 to-orange-500 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          Free Trials ({trialCount})
        </button>
      </nav>
    </div>
  );
};

export default BillingTabs;
```

#### Usage

```tsx
import { useState } from 'react';
import BillingTabs from './components/BillingTabs';
import { TabType } from './types';

// In your component
const [activeTab, setActiveTab] = useState<TabType>('paid');
const paidSubscriptionsCount = 20;
const freeTrialsCount = 8;

// In your render function
<BillingTabs
  activeTab={activeTab}
  onTabChange={setActiveTab}
  paidCount={paidSubscriptionsCount}
  trialCount={freeTrialsCount}
/>
```

## Table Components

### InvoicesTable

A table component for displaying invoice data with sorting and filtering capabilities.

#### Visual Design
- Card container with white background and subtle border
- Column headers with sort indicators
- Status badges for visual status representation
- Action buttons with red accents

#### Key Features
- Sortable columns
- Row hover effect with subtle background change
- Responsive layout with horizontal scrolling on small screens
- Status badges using the StatusBadge component

#### Usage

```tsx
import InvoicesTable from './components/InvoicesTable';
import { Invoice } from './types';

// Example usage with data
const invoices: Invoice[] = [...]; // Your invoice data

// In your component's render function
<InvoicesTable 
  invoices={invoices} 
  isLoading={false} 
  onViewDetails={(id) => handleViewDetails(id)}
  onRecordPayment={(id) => handleRecordPayment(id)}
/>
```

### FreeTrialsTable

A table component for displaying free trial pharmacies with filtering and action capabilities.

#### Visual Design
- Consistent with InvoicesTable design
- Days left indicator with color-coded display
- Convert button with red-orange gradient

#### Key Features
- Sortable by start date, end date, and days left
- Status filtering
- Convert to paid subscription action button
- Days left countdown with visual indicators

#### Usage

```tsx
import FreeTrialsTable from './components/FreeTrialsTable';
import { FreeTrialPharmacy } from './types';

// Example usage with data
const freeTrials: FreeTrialPharmacy[] = [...]; // Your free trial data

// In your component's render function
<FreeTrialsTable 
  freeTrials={freeTrials} 
  isLoading={false} 
  onViewDetails={(id) => handleViewDetails(id)}
  onConvert={(id) => handleConvertToSubscription(id)}
/>
```

## Component Integration

The following diagram shows how these components are integrated in the Billing page:

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Billing Page (index.tsx)                                                │
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ BillingStats                                                        │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ BillingTabs                                                         │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ SearchAndFilter                                                     │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ InvoicesTable / FreeTrialsTable (based on active tab)               │ │
│ │                                                                     │ │
│ │  ┌────────┐                                                         │ │
│ │  │StatusBadge│ (Used inside table rows)                             │ │
│ │  └────────┘                                                         │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│ ┌─────────────────────────────────────────────────────────────────────┐ │
│ │ Pagination                                                          │ │
│ └─────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

## Best Practices

When working with these components, follow these best practices:

1. **Maintain Color Consistency**: Always use the red-orange gradient for primary actions and accents.

2. **Loading States**: Implement proper loading states for all async operations to maintain good UX.

3. **Error Handling**: Display friendly error messages with retry options when API calls fail.

4. **Accessibility**: Ensure proper color contrast ratios and keyboard navigation.

5. **Responsive Design**: Test all components across different screen sizes.

6. **Fallback Data**: Always include fallback to mock data when API fails to maintain UI consistency.

7. **Type Safety**: Use TypeScript interfaces for all component props and data structures.

## CSS Class Reference

### Commonly Used Classes

| CSS Class | Purpose |
|-----------|---------|
| `bg-gradient-to-r from-red-600 to-orange-500` | Primary gradient for buttons and accents |
| `text-red-600` | Primary text color for links and emphasis |
| `border-red-100` | Subtle border color for containers |
| `bg-red-50` | Subtle background color for hover states |
| `hover:bg-red-50` | Hover effect for interactive elements |

### Layout Classes

| CSS Class | Purpose |
|-----------|---------|
| `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4` | Responsive grid layout |
| `flex justify-center` | Centered flex container |
| `space-x-2` | Horizontal spacing between elements |
| `mt-4 mb-6` | Vertical margins for spacing |
| `px-3 py-1` | Padding for buttons and interactive elements |

## Related Documentation

- [Billing Module Overview](billing-module.md)
- [Billing API Reference](../api/billing.md)
- [Data Flow Diagrams](billing-data-flow.md)
