import Skeleton from 'components/Skeleton';

const SKELETON_COUNT = 12;

export default function ArtistListSkeleton() {
  return (
    <div className="flex gap-1 overflow-hidden pb-1 mask-fade-end" data-cy="ArtistList-skeleton">
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <div className="flex w-24 shrink-0 flex-col items-center gap-2 p-2" key={i}>
          <Skeleton className="h-16 w-16 rounded-full" />
          <Skeleton className="mb-5 h-3 w-16" />
        </div>
      ))}
    </div>
  );
}
