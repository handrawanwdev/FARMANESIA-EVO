# Inventory-Purchasing Data Flow Optimizations

## Current Implementation Analysis

The current data flow between the inventory low-stock module and the purchasing module uses the following approach:

1. Low stock products are identified via the `/api/inventory/low-stock` endpoint
2. Users select products to order through the `CreatePurchaseOrderButton` component
3. Selected products are grouped by supplier and stored in `localStorage` as JSON
4. The purchase order creation page retrieves this data from `localStorage` and populates the form

While functional, this approach has several limitations:

- **Persistence**: `localStorage` data is cleared if the user refreshes or navigates away
- **Size Limitations**: `localStorage` has a 5-10MB size limit depending on browser
- **No Server State**: The selection state isn't persisted server-side
- **Redundant API Calls**: Products are fetched again on the purchasing page
- **Error Prone**: Manual JSON parsing and potential synchronization issues

## Recommended Optimizations

### 1. Server-Side State Management

Replace `localStorage` with a server-side session or temporary draft order:

```typescript
// Instead of localStorage.setItem:
const saveDraftPurchaseOrder = async (products) => {
  try {
    await api.post('/api/purchasing/draft-orders', {
      products,
      createdFrom: 'low-stock',
      expiration: Date.now() + 24 * 60 * 60 * 1000 // 24 hour expiration
    });
    router.push('/purchasing/orders/create?source=draft');
  } catch (error) {
    // Fallback to localStorage if API fails
    localStorage.setItem('lowStockProductsForOrder', JSON.stringify(products));
    router.push('/purchasing/orders/create');
  }
};
```

### 2. Implement a Draft Orders API

Create a new endpoint to manage draft orders:

```typescript
// /api/purchasing/draft-orders.ts
async function handler(req, res) {
  if (req.method === 'POST') {
    // Create draft order
    const { products, createdFrom, expiration } = req.body;
    const session = await getServerSession(req, res, authOptions);
    
    // Store in database with TTL (time to live)
    const draftId = await draftOrdersRepository.create({
      products,
      userId: session.user.id,
      tenantId: session.user.tenantId,
      createdFrom,
      expiration
    });
    
    return success(res, { draftId });
  }
  
  if (req.method === 'GET') {
    // Retrieve draft orders
    const session = await getServerSession(req, res, authOptions);
    const drafts = await draftOrdersRepository.findByUser(session.user.id);
    
    return success(res, { drafts });
  }
}
```

### 3. Implement Context-Based State Management

Use React Context for short-lived state that needs to persist across page navigation:

```typescript
// /contexts/PurchasingContext.tsx
export const PurchasingContext = createContext();

export function PurchasingProvider({ children }) {
  const [draftOrders, setDraftOrders] = useState({});
  
  const addDraftOrder = (supplierId, products) => {
    setDraftOrders(prev => ({
      ...prev,
      [supplierId]: products
    }));
  };
  
  return (
    <PurchasingContext.Provider value={{ draftOrders, addDraftOrder }}>
      {children}
    </PurchasingContext.Provider>
  );
}

// Wrap pages in _app.tsx
function MyApp({ Component, pageProps }) {
  return (
    <PurchasingProvider>
      <Component {...pageProps} />
    </PurchasingProvider>
  );
}
```

### 4. Implement Data Prefetching

Prefetch product data when hovering over the "Create Purchase Order" button:

```typescript
function CreatePurchaseOrderButton({ products }) {
  const router = useRouter();
  
  useEffect(() => {
    // Prefetch the create order page
    router.prefetch('/purchasing/orders/create');
  }, []);
  
  // When mouse hovers over button, prefetch supplier data
  const handleMouseEnter = () => {
    if (products && products.length > 0) {
      const supplierIds = [...new Set(products.map(p => p.supplier?.id).filter(Boolean))];
      supplierIds.forEach(id => {
        api.prefetch(`/api/suppliers/${id}`);
      });
    }
  };
  
  return (
    <Button 
      onClick={handleCreateOrder} 
      onMouseEnter={handleMouseEnter}
    >
      Buat Pesanan Pembelian
    </Button>
  );
}
```

### 5. Implement Data Deduplication

Add a mechanism to prevent redundant API calls:

```typescript
// /hooks/use-api-data.ts
export function useApiData(url, options = {}) {
  const cache = useRef(new Map());
  
  const fetchData = useCallback(async () => {
    // Check if data exists in cache and is not stale
    const cachedData = cache.current.get(url);
    const now = Date.now();
    if (cachedData && (now - cachedData.timestamp < options.ttl || 60000)) {
      return cachedData.data;
    }
    
    // Fetch fresh data
    const response = await api.get(url);
    
    // Update cache
    cache.current.set(url, {
      data: response,
      timestamp: now
    });
    
    return response;
  }, [url, options.ttl]);
  
  // Rest of hook implementation
}
```

### 6. Optimize with GraphQL (Long-term)

Consider implementing GraphQL for more efficient data fetching:

```typescript
// Example GraphQL query for purchasing page
const CREATE_PURCHASE_ORDER_QUERY = gql`
  query CreatePurchaseOrder($supplierId: ID!) {
    supplier(id: $supplierId) {
      id
      name
      address
      phone
      products {
        id
        name
        sku
        price
        stock
        reorderPoint
        category {
          id
          name
        }
      }
    }
  }
`;
```

## Implementation Priority

1. **Short-term (Immediate)**:
   - Implement React Context for state management
   - Add data prefetching on hover
   - Improve error handling for localStorage fallback

2. **Medium-term (1-2 months)**:
   - Develop Draft Orders API
   - Migrate from localStorage to server-side state
   - Implement data deduplication mechanism

3. **Long-term (3-6 months)**:
   - Consider GraphQL implementation
   - Evaluate real-time updates using WebSockets
   - Implement offline support with ServiceWorker

## Expected Benefits

- **Improved Reliability**: Eliminate localStorage limitations
- **Better Performance**: Reduce redundant API calls
- **Enhanced UX**: Faster form population and fewer loading states
- **Maintainability**: Clearer data flow between modules
- **Scalability**: Support for larger datasets and complex workflows
