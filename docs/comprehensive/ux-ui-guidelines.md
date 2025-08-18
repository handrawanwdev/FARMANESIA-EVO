# FARMANESIA-EVO UX/UI Guidelines

## Brand Identity

### Color Scheme
FARMANESIA-EVO uses a red-orange color scheme as its primary visual identity, which replaced the previous orange-amber scheme.

#### Primary Colors
- **Main Red**: `#dc2626` (Tailwind: red-600)
- **Main Orange**: `#f97316` (Tailwind: orange-500)
- **Primary Gradient**: `bg-gradient-to-r from-red-600 to-orange-500`

#### Secondary Colors
- **Background**: `#ffffff` (white)
- **Border**: `#fee2e2` (Tailwind: red-100)
- **Hover**: `#fef2f2` (Tailwind: red-50)
- **Text Highlight**: `#dc2626` (Tailwind: red-600)
- **Shadow**: `shadow-sm` (Tailwind's subtle shadow)

### Typography
- **Primary Font**: Inter (Sans-serif)
- **Heading Sizes**:
  - H1: 24px (2rem) - Bold
  - H2: 20px (1.5rem) - Semibold
  - H3: 18px (1.25rem) - Semibold
  - H4: 16px (1rem) - Medium
- **Body Text**: 14px (0.875rem) - Regular
- **Small Text**: 12px (0.75rem) - Regular

## Component Guidelines

### Card Container
All content is presented in card containers with the following attributes:
- White background (`bg-white`)
- Light red border (`border border-red-100`)
- Rounded corners (`rounded-lg`)
- Subtle shadow (`shadow-sm`)
- Consistent padding (`p-4`)

```jsx
<div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
  {/* Card content */}
</div>
```

### Navigation Components

#### Horizontal Tab Navigation
Used consistently across all modules:
```jsx
<div className="bg-white border border-red-100 rounded-lg shadow-sm p-1 flex space-x-1">
  {tabs.map((tab) => (
    <button
      key={tab.href}
      className={`px-4 py-2 rounded-md ${
        isActive(tab.href)
          ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
          : "hover:bg-red-50 hover:text-red-600"
      }`}
      onClick={() => router.push(tab.href)}
    >
      {tab.label}
    </button>
  ))}
</div>
```

#### Sidebar Navigation
Used in admin panels and complex modules:
- White background
- Red-orange active indicator
- Icon + text format
- Collapsible on mobile

### Button Styles

#### Primary Button
Used for main actions and form submissions:
```jsx
<button className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md hover:opacity-90 transition-opacity">
  Simpan
</button>
```

#### Secondary Button
Used for secondary actions like cancellation:
```jsx
<button className="border border-red-200 text-red-600 px-4 py-2 rounded-md hover:bg-red-50 transition-colors">
  Batal
</button>
```

#### Tertiary Button (Text Button)
Used for minor actions:
```jsx
<button className="text-red-600 hover:underline">
  Lihat Detail
</button>
```

### Form Elements

#### Text Input
```jsx
<input
  type="text"
  className="w-full border border-red-100 rounded-md p-2 focus:ring-2 focus:ring-red-200 focus:border-red-300 outline-none"
  placeholder="Masukkan nama"
/>
```

#### Select Input
```jsx
<select className="w-full border border-red-100 rounded-md p-2 focus:ring-2 focus:ring-red-200 focus:border-red-300 outline-none">
  <option value="">Pilih opsi</option>
  {/* Options here */}
</select>
```

### Table Design
Tables follow a consistent pattern:
- White background
- Light borders
- Alternating row colors
- Red highlight for hover
- Responsive design with horizontal scrolling on mobile

```jsx
<div className="overflow-x-auto">
  <table className="min-w-full divide-y divide-red-100">
    <thead className="bg-red-50">
      <tr>
        {headers.map((header) => (
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            {header}
          </th>
        ))}
      </tr>
    </thead>
    <tbody className="bg-white divide-y divide-red-100">
      {/* Table rows */}
    </tbody>
  </table>
</div>
```

## Module-Specific Guidelines

### Inventory Module
- Uses horizontal tab navigation with specific tabs:
  - Beranda
  - Produk
  - Stock Opname
  - Kadaluarsa
  - Laporan
  - Penerimaan Barang
  - Penyesuaian
  - Grafik Stok
- Product cards with status indicators
- Filter panels for advanced searches

### Finance Module
- Dashboard with summary cards
- Financial charts with red-orange theming
- Transaction lists with status color coding
- Export options (PDF/Excel) with consistent styling

### POS (Kasir) Module
- Minimalist interface for speed
- Product cards with gradient headers
- Dynamic category icons
- Cart items with responsive layout
- Quick action buttons for frequent operations

### Purchasing Module
- Supplier cards with contact information
- Purchase order forms with expandable line items
- Status tracking with color-coded indicators
- Report templates with red-orange accents

## Responsive Design Guidelines

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Mobile Adaptations
- Stacked layouts instead of side-by-side
- Reduced padding and margins
- Collapsible components
- Touch-optimized tap targets (min 44px height)

### Tablet Adaptations
- Hybrid of mobile and desktop layouts
- Sidebar becomes collapsible
- Adjusted grid layouts (2-column instead of 4-column)

## Accessibility Guidelines

### Color Contrast
- Ensure text meets WCAG AA standards (4.5:1 for normal text, 3:1 for large text)
- Don't rely solely on color to convey information

### Focus States
- Visible focus indicators on all interactive elements
- Tab navigation flows logically

### Screen Reader Support
- Semantic HTML structure
- Proper ARIA attributes where needed
- Meaningful alt text for images

## Implementation Details

The design system is implemented with Tailwind CSS with custom configuration:

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        red: {
          50: '#fef2f2',
          100: '#fee2e2',
          // ... other shades
          600: '#dc2626',
        },
        orange: {
          // ... orange shades
          500: '#f97316',
        }
      }
    }
  }
}
```

## Design Principles

1. **Consistency** - All modules use the same color scheme and UI patterns
2. **Clarity** - Clear visual hierarchy with good color contrast
3. **Responsiveness** - All components work well on desktop and mobile
4. **Fallback UI** - Informative empty states, UI never blank
5. **Minimalism** - Focus on functionality over decoration
