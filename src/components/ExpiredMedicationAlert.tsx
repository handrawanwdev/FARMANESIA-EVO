import { useExpiredProducts } from '../hooks/useExpiredProducts';
import { Button } from './ui/button';
import { useAuth } from '../hooks/useAuth';

export const ExpiredMedicationAlert = () => {
  const { expiredProducts, loading, refresh } = useExpiredProducts();
  const { user } = useAuth();

  if (loading || !expiredProducts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg shadow-lg w-64">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-red-700">Expiring Soon:</span>
          <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs">
            {expiredProducts.length}
          </span>
        </div>
        
        {user?.role === 'PHARMACIST' && (
          <Button 
            size="sm" 
            variant="outline"
            onClick={refresh}
            className="self-end"
          >
            Refresh
          </Button>
        )}
      </div>
    </div>
  );
};
