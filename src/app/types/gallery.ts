export interface GalleryImage {
  id: string;
  url: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  date: string;
  camera?: string;
  size: string;
  views: number;
  isFavorite: boolean;
  albums: string[];
}

export type ViewMode = 'grid' | 'list';
export type GridMode = '2-column' | '3-column' | 'masonry';
export type SortOption = 'newest' | 'oldest' | 'most-viewed' | 'favorites';
export type ThemeMode = 'light' | 'dark';
