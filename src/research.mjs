const day = 86400000;
const median = values => {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return (sorted[middle] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2;
};
export function outliers(rows, asOf = new Date()) {
  const videos = [...new Map(rows.filter(row => row && typeof row.url === 'string' &&
    typeof row.channel === 'string' && Number.isSafeInteger(row.views) && row.views >= 0 &&
    Number.isFinite(Date.parse(row.publishedAt)) && Date.parse(row.publishedAt) <= +asOf)
    .map(row => [row.url, row])).values()].map(row => ({
    ...row, ageDays: Math.max(1, (+asOf - Date.parse(row.publishedAt)) / day),
  }));
  return videos.map(video => {
    const peers = videos.filter(peer => peer.url !== video.url && peer.channel === video.channel &&
      peer.format === video.format && peer.ageDays / video.ageDays >= 0.5 && peer.ageDays / video.ageDays <= 2);
    const baseline = peers.length >= 4 ? median(peers.map(peer => peer.views)) : null;
    const pace = peers.length >= 4 ? median(peers.map(peer => peer.views / peer.ageDays)) : null;
    return {...video, peers: peers.length, medianViews: baseline,
      multiple: baseline > 0 ? video.views / baseline : null,
      paceMultiple: pace > 0 ? (video.views / video.ageDays) / pace : null};
  }).sort((a, b) => (b.paceMultiple ?? -1) - (a.paceMultiple ?? -1));
}

export const formats = {
  short: {width: 1080, height: 1920, min: 25, max: 35},
  documentary: {width: 1920, height: 1080, min: 300, max: 720},
};

export const workflows = {
  'Trend Explorer': 'Group time-stamped observations by topic and geography. Cite signals and label data gaps.',
  'Viral Video Research': 'Compare comparable-age uploads of the same format within each channel. Report medians and outliers.',
  'Idea Generator': 'Propose topics across history, engineering, odd events, everyday life, flight, science and technology. Score novelty, visual potential and evidence individually.',
  'Script Studio': 'Write an English script with a concrete first-three-second hook, a visual payoff, and source references for factual claims.',
  'Thumbnail Studio': 'Suggest three title and cover pairs. Explain the implied promise, subject visibility at phone size, and search terms.',
  Analytics: 'Analyze supplied views, impression CTR, average view duration and retention checkpoints. Keep sample windows and denominators visible.',
  'Export Center': 'Prepare platform-specific titles, description, tags, keywords, pinned comment and release copy.',
};

export function performance(rows) {
  return rows.filter(row=>row && typeof row.title === 'string' &&
    Number.isSafeInteger(row.views) && row.views >= 0).map(row=>{
    const impressionsValid = Number.isSafeInteger(row.impressions) && row.impressions > 0 &&
      Number.isSafeInteger(row.impressionClicks) && row.impressionClicks >= 0 && row.impressionClicks <= row.impressions;
    const average = row.views > 0 && Number.isFinite(row.watchSeconds) && row.watchSeconds >= 0
      ? row.watchSeconds / row.views : null;
    return {title:row.title, views:row.views, window:typeof row.window === 'string' ? row.window : null,
      ctr:impressionsValid ? row.impressionClicks / row.impressions : null, averageViewSeconds:average,
      averageViewedFraction:average !== null && Number.isFinite(row.durationSeconds) && row.durationSeconds > 0
        ? average / row.durationSeconds : null};
  });
}
