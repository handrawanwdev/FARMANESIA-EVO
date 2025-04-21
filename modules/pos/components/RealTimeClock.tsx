import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { FaClock } from 'react-icons/fa';

interface RealTimeClockProps {
  className?: string;
}

const RealTimeClock: React.FC<RealTimeClockProps> = ({ className }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Update time every second
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Clean up interval on component unmount
    return () => clearInterval(interval);
  }, []);

  // Format as HH:MM:SS with Indonesian locale
  const formattedTime = format(currentTime, 'HH:mm:ss', { locale: id });
  // Format as full date with day name in Indonesian
  const formattedDate = format(currentTime, 'EEEE, dd MMMM yyyy', { locale: id });

  return (
    <div className={`flex items-center ${className}`}>
      <div className="p-2 bg-red-50 rounded-lg mr-3">
        <FaClock className="text-red-500" />
      </div>
      <div>
        <p className="text-xl font-bold text-gray-800">{formattedTime}</p>
        <p className="text-sm text-gray-500">{formattedDate}</p>
      </div>
    </div>
  );
};

export default RealTimeClock;
