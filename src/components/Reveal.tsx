import React from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number;
  variant?: 'fade' | 'scale' | 'slide-left' | 'slide-right';
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  variant = 'fade',
  ...rest
}) => {
  const { ref, isRevealed } = useScrollReveal();

  let variantClass = 'reveal-on-scroll';
  if (variant === 'scale') variantClass = 'reveal-scale';
  else if (variant === 'slide-left') variantClass = 'reveal-slide-left';
  else if (variant === 'slide-right') variantClass = 'reveal-slide-right';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`${variantClass} ${isRevealed ? 'is-revealed' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
