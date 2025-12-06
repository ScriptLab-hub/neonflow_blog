import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, MotionValue } from 'framer-motion';
import { cn } from '../../lib/utils';

interface ParallaxSectionProps {
  children: React.ReactNode;
  className?: string;
  offset?: number; // Distance in pixels to move (negative = moves up/faster, positive = moves down/slower)
  damping?: number;
}

export const ParallaxSection: React.FC<ParallaxSectionProps> = ({ 
  children, 
  className, 
  offset = 50,
  damping = 15
}) => {
  const ref = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  const springScroll = useSpring(scrollYProgress, { stiffness: 100, damping });
  const y = useTransform(springScroll, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <motion.div style={{ y }} className="w-full">
        {children}
      </motion.div>
    </div>
  );
};
