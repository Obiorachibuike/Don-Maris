
'use client';

import { useRef, ReactNode } from 'react';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { cn } from '@/lib/utils';

type AnimatedSectionProps = {
  children: ReactNode;
  className?: string;
  delay?: string;
};

export function AnimatedSection({ children, className, delay = 'delay-0' }: AnimatedSectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  // threshold must be 0: with any higher ratio a section taller than
  // viewport/ration (e.g. the 11k-px product grid) can never trigger,
  // leaving it stuck at opacity-0 forever.
  const isIntersecting = useIntersectionObserver(ref, { threshold: 0, triggerOnce: true });

  return (
    <div
      ref={ref}
      className={cn(
        'transition-all duration-700 ease-out',
        isIntersecting ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8',
        delay,
        className
      )}
    >
      {children}
    </div>
  );
}
