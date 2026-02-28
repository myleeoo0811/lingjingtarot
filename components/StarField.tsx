
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const StarField: React.FC = () => {
  const stars = useMemo(() => {
    return Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      duration: Math.random() * 3 + 2,
    }));
  }, []);

  const meteors = useMemo(() => {
    return Array.from({ length: 3 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 50,
      delay: Math.random() * 10,
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0d0221] via-[#1a0b3a] to-[#0d0221]"></div>
      
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute bg-white rounded-full opacity-60"
          initial={{ opacity: 0.2, scale: 0.8 }}
          animate={{
            opacity: [0.2, 0.8, 0.2],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: star.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            boxShadow: '0 0 5px rgba(255,255,255,0.5)',
          }}
        />
      ))}

      {meteors.map((meteor) => (
        <motion.div
          key={meteor.id}
          className="absolute h-[2px] w-[100px] bg-gradient-to-r from-transparent via-gold-200 to-white"
          initial={{ x: '-10%', y: `${meteor.y}%`, opacity: 0, rotate: -35 }}
          animate={{
            x: ['0%', '150%'],
            y: [`${meteor.y}%`, `${meteor.y + 40}%`],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 1.5,
            delay: meteor.delay,
            repeat: Infinity,
            repeatDelay: Math.random() * 15 + 5,
            ease: "linear",
          }}
          style={{
            background: 'linear-gradient(to right, transparent, rgba(212, 175, 55, 0.8), white)',
            filter: 'blur(1px)',
          }}
        />
      ))}

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(138,43,226,0.1)_0%,transparent_70%)]"></div>
    </div>
  );
};

export default StarField;
