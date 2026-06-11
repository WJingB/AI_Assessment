import { useRef, type ReactNode } from 'react';
import clsx from 'clsx';
import { useCutePageMotion, type CuteHoverTarget } from '@/hooks/useCutePageMotion';

interface Props {
  children: ReactNode;
  className?: string;
  hoverTargets?: CuteHoverTarget[];
}

export function PageShell({ children, className, hoverTargets }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useCutePageMotion(ref, { hoverTargets });

  return (
    <div ref={ref} className={clsx('space-y-6', className)}>
      {children}
    </div>
  );
}
