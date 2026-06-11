import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import clsx from 'clsx';

interface Props {
  title: string;
  subtitle?: string;
  backTo: string;
  className?: string;
  trailing?: ReactNode;
}

export function PageHeader({ title, subtitle, backTo, className, trailing }: Props) {
  return (
    <div className={clsx('mb-1 flex items-center gap-3', className)}>
      <Link
        to={backTo}
        className="btn-ghost shrink-0 !rounded-2xl !p-2.5 -ml-1 text-ink-muted hover:text-ink-secondary"
        aria-label="返回"
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={2} />
      </Link>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-xl font-extrabold tracking-tight text-ink">{title}</h2>
        {subtitle && <p className="truncate text-xs font-medium text-ink-muted">{subtitle}</p>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </div>
  );
}
