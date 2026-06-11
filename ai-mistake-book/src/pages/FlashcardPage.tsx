import { useSearchParams, useNavigate } from 'react-router-dom';
import { FlashcardReview } from '@/components/FlashcardReview';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';

export function FlashcardPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get('focus');

  return (
    <PageShell className="pb-2">
      <div className="app-enter">
        <PageHeader title="闪卡复习" subtitle="碎片化巩固核心考点" backTo="/" />
      </div>
      <div className="app-enter">
        <FlashcardReview
          focusId={focusId}
          showHeading={false}
          exitOnComplete
          onExit={() => {
            if (focusId) {
              navigate(`/mistake/${focusId}`);
              return;
            }
            navigate(-1);
          }}
        />
      </div>
    </PageShell>
  );
}
