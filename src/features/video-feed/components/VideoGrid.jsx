import VideoCard from './VideoCard.jsx';
import { VideoCardSkeleton } from '../../../components/common/Skeleton/index.js';
import './VideoGrid.css';

function VideoGrid({
  videos,
  isLoading = false,
  isLoadingMore = false,
  skeletonCount = 8,
}) {
  if (isLoading) {
    return (
      <div className="video-grid">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <VideoCardSkeleton key={`skeleton-${idx}`} />
        ))}
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="video-grid__empty">
        <p>No videos found in this category.</p>
      </div>
    );
  }

  return (
    <>
      <div className="video-grid">
        {videos.map((video) => (
          <VideoCard key={video.feedKey || video.id} video={video} />
        ))}

        {/* Shimmer skeletons while fetching next batch */}
        {isLoadingMore &&
          Array.from({ length: 4 }).map((_, idx) => (
            <VideoCardSkeleton key={`skeleton-more-${idx}`} />
          ))}
      </div>
    </>
  );
}

export default VideoGrid;
