import type { ComponentProps } from 'react';

interface ButtonProps extends ComponentProps<'button'> {
  tone?: 'primary' | 'secondary';
}

export function Button({ tone = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`c-button c-button--${tone} ${className ?? ''}`}
      {...props}
    />
  );
}
