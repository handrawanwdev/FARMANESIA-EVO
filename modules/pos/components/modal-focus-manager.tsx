import React, { useRef, useEffect } from 'react';

/**
 * Component to trap focus within modals for accessibility
 * Ensures keyboard navigation stays within the modal when open
 */
export const ModalFocusManager = ({
  children,
  isOpen,
  onClose,
  initialFocusRef,
}: {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  initialFocusRef?: React.RefObject<HTMLElement>;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Handle focus trapping inside modal
  useEffect(() => {
    if (!isOpen) return;
    
    // Variables to keep track of elements
    const container = containerRef.current;
    if (!container) return;

    // Find all focusable elements
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    // Set initial focus
    if (initialFocusRef?.current) {
      initialFocusRef.current.focus();
    } else if (firstElement) {
      firstElement.focus();
    }
    
    // Handle keyboard trap
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        e.preventDefault();
        return;
      }
      
      if (e.key !== 'Tab') return;
      
      // If there are no focusable elements, do nothing
      if (focusableElements.length === 0) return;
      
      // Handle tab + shift to loop from first to last element
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } 
      // Handle tab to loop from last to first element
      else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };
    
    // Add event listener
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, initialFocusRef]);
  
  return (
    <div ref={containerRef}>
      {children}
    </div>
  );
};

export default ModalFocusManager;
