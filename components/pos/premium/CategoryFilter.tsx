import React, { useRef, useState } from 'react';
import { FaTags } from 'react-icons/fa';

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  className?: string;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  className
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const startDragging = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    setIsDragging(true);
    
    if ('touches' in e) {
      setStartX(e.touches[0].pageX - scrollRef.current!.offsetLeft);
    } else {
      setStartX(e.pageX - scrollRef.current!.offsetLeft);
    }
    
    setScrollLeft(scrollRef.current!.scrollLeft);
  };

  const stopDragging = () => {
    setIsDragging(false);
  };

  const onDrag = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.preventDefault();
    
    let x;
    if ('touches' in e) {
      x = e.touches[0].pageX - scrollRef.current!.offsetLeft;
    } else {
      x = e.pageX - scrollRef.current!.offsetLeft;
    }
    
    const walk = (x - startX) * 2; // Scroll speed multiplier
    scrollRef.current!.scrollLeft = scrollLeft - walk;
  };
  
  return (
    <div className={`mb-4 ${className || ''}`} style={{ width: '100%' }}>
      <div className="flex items-center mb-2">
        <FaTags className="text-orange-500 mr-2" />
        <h3 className="text-xs font-medium text-gray-800">Kategori Produk</h3>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar"
        style={{ scrollBehavior: 'smooth' }}
        onMouseDown={startDragging}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        onMouseMove={onDrag}
        onTouchStart={startDragging}
        onTouchEnd={stopDragging}
        onTouchMove={onDrag}
      >
        <button
          className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
            selectedCategory === null
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          onClick={() => onSelectCategory(null)}
        >
          Semua
        </button>
        
        {categories.map((category) => (
          <button
            key={category}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              selectedCategory === category
                ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default CategoryFilter;
