import { useToast } from '@/components/ui/use-toast';

// Utility for showing toast notifications outside of components
export const showToast = (props: {
  title: string;
  description: string;
  variant: 'default' | 'destructive';
}) => {
  // In a component, the toast would be called directly
  console.log('Toast:', props);
  // This will log the toast messages to console when not in a component
};

export default showToast;
