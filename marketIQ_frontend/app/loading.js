import { LoadingState } from '@/components/ui/Spinner';

export default function Loading() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <LoadingState message="Loading MarketIQ..." />
    </div>
  );
}
