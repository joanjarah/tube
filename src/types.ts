export interface VideoFormat {
  qualityLabel: string; // e.g. "1080p", "720p", "360p", "Audio MP3"
  container: string; // "mp4", "mp3"
  fps?: number;
  hasVideo: boolean;
  hasAudio: boolean;
  size?: string; // friendly size label e.g., "14.5 MB"
  id: string; // unique identifier
}

export interface VideoInfo {
  id: string;
  url: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  duration: number; // in seconds
  author: string;
  views: string;
  publishDate?: string;
  formats: VideoFormat[];
}

export interface TrendingVideo {
  id: string;
  title: string;
  artist: string;
  thumbnailUrl: string;
  duration: string;
  views: string;
  youtubeUrl: string;
  category: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  url: string;
  downloadedAt: string;
  format: string;
}
