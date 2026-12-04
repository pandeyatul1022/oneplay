import Skeleton from './Skeleton.jsx';
import './VideoCardSkeleton.css';

export function VideoCardSkeleton() {
  return (
    <div className="video-card-skeleton">
      {/* 16:9 Thumbnail skeleton */}
      <div className="video-card-skeleton__thumbnail">
        <Skeleton width="100%" height="100%" borderRadius="var(--radius-lg)" />
      </div>

      {/* Info Row: Avatar + Title & Meta lines */}
      <div className="video-card-skeleton__body">
        <div className="video-card-skeleton__avatar">
          <Skeleton width="36px" height="36px" borderRadius="50%" />
        </div>

        <div className="video-card-skeleton__content">
          <Skeleton width="88%" height="15px" borderRadius="4px" className="mb-2" />
          <Skeleton width="62%" height="14px" borderRadius="4px" className="mb-2" />
          <Skeleton width="45%" height="12px" borderRadius="4px" className="mb-1" />
          <Skeleton width="38%" height="11px" borderRadius="4px" />
        </div>
      </div>
    </div>
  );
}

export function WatchPageSkeleton() {
  return (
    <div className="watch-skeleton animate-fadeIn">
      <div className="watch-skeleton__main">
        {/* Video Player Box Skeleton */}
        <div className="watch-skeleton__player">
          <Skeleton width="100%" height="100%" borderRadius="var(--radius-lg)" />
        </div>

        {/* Video Title Skeleton */}
        <div className="watch-skeleton__title">
          <Skeleton width="75%" height="24px" borderRadius="6px" />
        </div>

        {/* Channel & Actions Row Skeleton */}
        <div className="watch-skeleton__bar">
          <div className="watch-skeleton__channel">
            <Skeleton width="42px" height="42px" borderRadius="50%" />
            <div className="watch-skeleton__channel-text">
              <Skeleton width="130px" height="15px" borderRadius="4px" />
              <Skeleton width="80px" height="12px" borderRadius="4px" style={{ marginTop: 6 }} />
            </div>
            <Skeleton width="105px" height="38px" borderRadius="20px" style={{ marginLeft: 16 }} />
          </div>

          <div className="watch-skeleton__actions">
            <Skeleton width="120px" height="38px" borderRadius="20px" />
            <Skeleton width="85px" height="38px" borderRadius="20px" />
            <Skeleton width="85px" height="38px" borderRadius="20px" />
            <Skeleton width="110px" height="38px" borderRadius="20px" />
          </div>
        </div>

        {/* Description Box Skeleton */}
        <div className="watch-skeleton__desc">
          <Skeleton width="100%" height="90px" borderRadius="var(--radius-lg)" />
        </div>
      </div>

      {/* Up Next Sidebar Skeleton */}
      <aside className="watch-skeleton__sidebar">
        <Skeleton width="120px" height="18px" borderRadius="4px" style={{ marginBottom: 16 }} />
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="watch-skeleton__sidebar-item">
            <div className="watch-skeleton__sidebar-thumb">
              <Skeleton width="100%" height="100%" borderRadius="8px" />
            </div>
            <div className="watch-skeleton__sidebar-info">
              <Skeleton width="92%" height="13px" borderRadius="4px" style={{ marginBottom: 6 }} />
              <Skeleton width="70%" height="13px" borderRadius="4px" style={{ marginBottom: 6 }} />
              <Skeleton width="50%" height="11px" borderRadius="4px" style={{ marginBottom: 4 }} />
              <Skeleton width="40%" height="10px" borderRadius="4px" />
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}

export default VideoCardSkeleton;

