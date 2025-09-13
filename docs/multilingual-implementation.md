# FARMANESIA-EVO Multilingual Implementation Guide

## Overview
This document provides comprehensive guidance for the multilingual (i18n) system implemented in FARMANESIA-EVO, supporting Indonesian, English, and Japanese languages.

## System Architecture

### Core Components

#### 1. Translation System (`/lib/i18n.ts`)
- Context-based translation system with React hooks
- Parameter substitution support for dynamic content
- Automatic language detection from browser settings
- Local storage persistence for user preferences
- Type-safe translation keys

#### 2. Translation Provider (`/components/providers/TranslationProvider.tsx`)
- React context provider for global language state management
- Loads translation files dynamically
- Provides translation function throughout the application
- Handles language switching and persistence

#### 3. Language Switcher (`/components/ui/LanguageSwitcher.tsx`)
- UI component for language selection
- Two variants: select dropdown and button group
- Flag icons and language names display
- Integrated in main header between approvals and notifications

### Translation Files Structure

```
/locales/
├── id.json    # Indonesian (base language)
├── en.json    # English translations
└── ja.json    # Japanese translations
```

Each translation file contains structured keys organized by modules:

```json
{
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete"
  },
  "inventory": {
    "products": "Products",
    "categories": "Categories",
    "lowStock": "Low Stock"
  },
  "pos": {
    "cashier": "Cashier",
    "sales": "Sales",
    "customers": "Customers"
  }
}
```

## Implementation Guide

### 1. Adding Translation Support to Pages

Import and use the translation hook:

```tsx
import { useTranslation } from '@/lib/i18n';

const MyComponent = () => {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('common.title')}</h1>
      <p>{t('module.description')}</p>
    </div>
  );
};
```

### 2. Parameter Substitution

For dynamic content with parameters:

```tsx
// Translation file
{
  "messages": {
    "welcome": "Welcome, {name}!"
  }
}

// Component usage
const message = t('messages.welcome', { name: 'John' });
```

### 3. Adding New Translation Keys

1. Add the key to all translation files (`id.json`, `en.json`, `ja.json`)
2. Use consistent key naming: `module.feature.element`
3. Ensure all languages have the same key structure

### 4. Language Switcher Integration

The language switcher is already integrated in the main header. To add it elsewhere:

```tsx
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';

// Button variant (recommended for header)
<LanguageSwitcher variant="buttons" />

// Select dropdown variant
<LanguageSwitcher variant="select" />
```

## Module Coverage Status

### ✅ Completed Modules
- **HR Module** - Full translation support
- **Inventory Module** - Dashboard and core components
- **POS Module** - Main page and feature cards
- **Finance Module** - Dashboard summary cards
- **Purchasing Module** - Header and main sections

### 🔄 In Progress
- Finance module - Complete all sections
- Purchasing module - Complete all components
- Settings module - Add translation support

### ⏳ Pending
- Schedule module
- Reports module
- User management pages

## Technical Features

### Language Detection
- Automatic browser language detection on first visit
- Fallback to Indonesian if unsupported language
- User preference persistence in localStorage

### Performance Optimization
- Lazy loading of translation files
- Context-based state management
- Minimal re-renders on language changes

### Type Safety
- TypeScript interfaces for translation keys
- Compile-time validation of translation usage
- IntelliSense support for translation keys

## Best Practices

### 1. Translation Key Naming
- Use hierarchical structure: `module.section.element`
- Keep keys descriptive but concise
- Use camelCase for consistency

### 2. Content Guidelines
- Keep translations contextually appropriate
- Maintain consistent terminology across modules
- Consider cultural nuances for Japanese translations

### 3. Testing
- Test language switching on all pages
- Verify parameter substitution works correctly
- Check for missing translations (fallback behavior)

## Troubleshooting

### Common Issues

#### Language Switcher Not Visible
- Check import statement: use named import `{ LanguageSwitcher }`
- Verify component is not hidden by CSS classes
- Ensure TranslationProvider wraps the application

#### Missing Translations
- Check if key exists in all translation files
- Verify key naming matches exactly
- Check for typos in translation keys

#### Language Not Persisting
- Check localStorage permissions
- Verify TranslationProvider is properly configured
- Check browser console for errors

### Debug Mode
Enable debug logging by setting localStorage:
```javascript
localStorage.setItem('i18n-debug', 'true');
```

## Deployment Considerations

### Production Checklist
- [ ] All translation files are complete
- [ ] No missing translation keys
- [ ] Language switcher is visible and functional
- [ ] Performance testing completed
- [ ] Cross-browser compatibility verified

### CDN Considerations
- Translation files are served from the same domain
- No CORS issues with language file loading
- Proper caching headers for translation files

## Future Enhancements

### Planned Features
1. **RTL Language Support** - For Arabic/Hebrew languages
2. **Pluralization Rules** - Advanced plural form handling
3. **Date/Number Formatting** - Locale-specific formatting
4. **Translation Management** - Admin interface for translations
5. **Lazy Loading** - Load translations on-demand per module

### Additional Languages
- Arabic (ar)
- Chinese Simplified (zh-CN)
- Spanish (es)
- French (fr)

## Support and Maintenance

### Adding New Languages
1. Create new translation file in `/locales/`
2. Add language to `supportedLanguages` in `i18n.ts`
3. Add flag icon and language name to `LanguageSwitcher`
4. Update language detection logic if needed

### Updating Translations
1. Modify translation files directly
2. Test changes in development environment
3. Deploy updated files to production
4. Clear browser cache if needed

## API Integration

### Backend Considerations
- API responses should be language-agnostic
- Error messages can be translated on frontend
- Consider server-side translation for SEO if needed

### Database Schema
- Store user language preferences
- Consider multilingual content fields if needed
- Maintain audit trails for translation changes

---

**Last Updated:** January 2025  
**Version:** 1.0  
**Maintainer:** FARMANESIA Development Team
