export function formatNumber(num) {
  if (num === undefined || num === null) return '0';
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return String(num);
}

export function formatViews(num) {
  if (num === undefined || num === null) return '0 views';
  return `${formatNumber(num)} ${num === 1 ? 'view' : 'views'}`;
}

export function formatSubscribers(num) {
  if (num === undefined || num === null) return '0 subscribers';
  return `${formatNumber(num)} subscribers`;
}
