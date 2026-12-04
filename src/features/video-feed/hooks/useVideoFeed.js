import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../../../store/AppContext.jsx';
import { mockVideos } from '../../../services/mockData.js';

const PAGE_SIZE = 6;

export function useVideoFeed() {
  const { userVideos = [], mockVideos: appMockVideos = mockVideos } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const allVideos = useMemo(() => {
    return [...appMockVideos, ...userVideos];
  }, [appMockVideos, userVideos]);

  // Initial mount shimmer loading simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, []);

  // Category switch shimmer transition
  const handleSelectCategory = (category) => {
    if (category === selectedCategory) return;
    setIsLoading(true);
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
    setTimeout(() => {
      setIsLoading(false);
    }, 280);
  };

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'All') return allVideos;
    return allVideos.filter((v) => v.category === selectedCategory);
  }, [selectedCategory, allVideos]);

  // Generate continuous feed items when reaching end (infinite stream simulation)
  const infiniteVideosList = useMemo(() => {
    if (filteredVideos.length === 0) return [];
    if (visibleCount <= filteredVideos.length) {
      return filteredVideos.slice(0, visibleCount);
    }
    // Loop over videos to create seamless infinite scroll experience
    const result = [];
    let count = 0;
    let cycle = 0;
    while (count < visibleCount) {
      for (const v of filteredVideos) {
        if (count >= visibleCount) break;
        result.push(
          cycle === 0 ? v : { ...v, id: v.id, feedKey: `${v.id}_inf_${cycle}` }
        );
        count++;
      }
      cycle++;
      if (cycle > 8) break;
    }
    return result;
  }, [filteredVideos, visibleCount]);

  const loadMore = useCallback(() => {
    if (isLoadingMore || isLoading) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + PAGE_SIZE);
      setIsLoadingMore(false);
    }, 600);
  }, [isLoadingMore, isLoading]);

  return {
    videos: infiniteVideosList,
    selectedCategory,
    setSelectedCategory: handleSelectCategory,
    isLoading,
    isLoadingMore,
    hasMore: true,
    loadMore,
  };
}
