
import React, { useState, useEffect } from 'react';

interface CapsuleCountdownProps {
  targetDate: string;
}

export const CapsuleCountdown: React.FC<CapsuleCountdownProps> = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(targetDate).getTime() - new Date().getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="text-center">
      <h3 className="text-xl text-yellow-300 mb-6">Time until unlock:</h3>
      <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
        <div className="bg-gradient-to-br from-blue-600 to-purple-700 p-4 rounded-lg border border-yellow-300/30">
          <div className="text-2xl md:text-3xl font-bold text-yellow-300 pulse">
            {timeLeft.days}
          </div>
          <div className="text-sm text-blue-100">Days</div>
        </div>
        <div className="bg-gradient-to-br from-blue-600 to-purple-700 p-4 rounded-lg border border-yellow-300/30">
          <div className="text-2xl md:text-3xl font-bold text-yellow-300 pulse">
            {timeLeft.hours}
          </div>
          <div className="text-sm text-blue-100">Hours</div>
        </div>
        <div className="bg-gradient-to-br from-blue-600 to-purple-700 p-4 rounded-lg border border-yellow-300/30">
          <div className="text-2xl md:text-3xl font-bold text-yellow-300 pulse">
            {timeLeft.minutes}
          </div>
          <div className="text-sm text-blue-100">Minutes</div>
        </div>
        <div className="bg-gradient-to-br from-blue-600 to-purple-700 p-4 rounded-lg border border-yellow-300/30">
          <div className="text-2xl md:text-3xl font-bold text-yellow-300 pulse">
            {timeLeft.seconds}
          </div>
          <div className="text-sm text-blue-100">Seconds</div>
        </div>
      </div>
    </div>
  );
};
