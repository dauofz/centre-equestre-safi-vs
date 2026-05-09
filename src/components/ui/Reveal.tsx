import React from 'react';
import { motion } from 'motion/react';

export const Reveal = ({ children, delay = 0, width = "100%" }: { children: React.ReactNode; delay?: number; width?: "100%" | "fit-content"; key?: React.Key }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        duration: 1.2, 
        delay, 
        ease: [0.19, 1, 0.22, 1]
      }}
      style={{ width }}
      className="relative"
    >
      {children}
    </motion.div>
  );
};
