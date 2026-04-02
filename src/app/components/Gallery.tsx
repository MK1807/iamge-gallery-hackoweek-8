import { useState, useMemo } from 'react';
import { GalleryImage, ViewMode, GridMode, SortOption, ThemeMode } from '../types/gallery';
import { mockImages, categories } from '../data/mockData';
import { ImageCard } from './ImageCard';
import { ImageListItem } from './ImageListItem';
import { Lightbox } from './Lightbox';
import { LoadingSkeleton } from './LoadingSkeleton';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Grid3x3,
  List,
  SlidersHorizontal,
  Upload,
  Sun,
  Moon,
  ChevronRight,
  MoreVertical,
  Trash2,
  Edit,
  FolderPlus,
  Sparkles,
  CheckSquare,
  X,
} from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './ui/dropdown-menu';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './ui/breadcrumb';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { toast } from 'sonner';

export function Gallery() {
  const [images, setImages] = useState<GalleryImage[]>(mockImages);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [gridMode, setGridMode] = useState<GridMode>('3-column');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
  const [showCheckboxes, setShowCheckboxes] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [displayCount, setDisplayCount] = useState(9);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAlbumModal, setShowAlbumModal] = useState(false);

  // Filter and sort images
  const filteredImages = useMemo(() => {
    let filtered = [...images];

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter((img) => img.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (img) =>
          img.title.toLowerCase().includes(query) ||
          img.description.toLowerCase().includes(query) ||
          img.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      case 'most-viewed':
        filtered.sort((a, b) => b.views - a.views);
        break;
      case 'favorites':
        filtered.sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0));
        break;
    }

    return filtered;
  }, [images, selectedCategory, searchQuery, sortBy]);

  const displayedImages = filteredImages.slice(0, displayCount);

  const handleToggleFavorite = (id: string) => {
    setImages((prev) =>
      prev.map((img) =>
        img.id === id ? { ...img, isFavorite: !img.isFavorite } : img
      )
    );
    toast.success('Favorite updated');
  };

  const handleShare = (image: GalleryImage) => {
    // Create a temporary input element as fallback
    const textArea = document.createElement('textarea');
    textArea.value = window.location.href;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      textArea.remove();
      toast.success('Link copied to clipboard');
    } catch (err) {
      textArea.remove();
      toast.info('Share this image', {
        description: window.location.href
      });
    }
  };

  const handleDownload = (image: GalleryImage) => {
    toast.success('Download started');
  };

  const handleImageClick = (image: GalleryImage) => {
    const index = filteredImages.findIndex((img) => img.id === image.id);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleToggleSelect = (id: string) => {
    setSelectedImages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedImages.size === displayedImages.length) {
      setSelectedImages(new Set());
    } else {
      setSelectedImages(new Set(displayedImages.map((img) => img.id)));
    }
  };

  const handleBulkDelete = () => {
    setImages((prev) => prev.filter((img) => !selectedImages.has(img.id)));
    setSelectedImages(new Set());
    setShowCheckboxes(false);
    setShowDeleteModal(false);
    toast.success(`Deleted ${selectedImages.size} images`);
  };

  const handleUpload = () => {
    setShowUploadModal(true);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark');
  };

  const loadMore = () => {
    setDisplayCount((prev) => prev + 9);
  };

  if (hasError) {
    return <ErrorState onRetry={() => setHasError(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 transition-colors relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header - Floating Glass Navbar */}
      <header className="sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-6 py-6">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl"
          >
            {/* Breadcrumb */}
            <Breadcrumb className="mb-6">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/" className="text-white/60 hover:text-white transition-colors">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4 text-white/40" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/gallery" className="text-white/60 hover:text-white transition-colors">Gallery</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4 text-white/40" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-white font-medium">{selectedCategory}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
              <div className="flex-1 min-w-[300px] max-w-xl">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                  <Input
                    type="text"
                    placeholder="Search images..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 bg-white/5 border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl backdrop-blur-xl focus:bg-white/10 focus:border-blue-500/50 transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleUpload}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-600 transition-all flex items-center gap-2 shadow-lg shadow-blue-500/25"
                >
                  <Upload className="h-4 w-4" />
                  Upload
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleTheme}
                  className="h-10 w-10 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all"
                >
                  {theme === 'light' ? (
                    <Moon className="h-5 w-5" />
                  ) : (
                    <Sun className="h-5 w-5" />
                  )}
                </motion.button>
              </div>
            </div>

            {/* Category Filter - Floating Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/20 mb-6">
              {categories.map((category) => (
                <motion.button
                  key={category}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all font-medium ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-white/5 backdrop-blur-xl border border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {category}
                </motion.button>
              ))}
            </div>

            {/* View Controls - Glass Panel */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                {/* Sort */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2.5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white hover:bg-white/10 transition-all flex items-center gap-2"
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      {sortBy === 'newest'
                        ? 'Newest'
                        : sortBy === 'oldest'
                        ? 'Oldest'
                        : sortBy === 'most-viewed'
                        ? 'Most Viewed'
                        : 'Favorites'}
                    </motion.button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-slate-900/95 backdrop-blur-xl border-white/10 text-white">
                    <DropdownMenuItem onClick={() => setSortBy('newest')} className="hover:bg-white/10">
                      Newest First
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('oldest')} className="hover:bg-white/10">
                      Oldest First
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('most-viewed')} className="hover:bg-white/10">
                      Most Viewed
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('favorites')} className="hover:bg-white/10">
                      Favorites
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Grid Mode */}
                {viewMode === 'grid' && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2.5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-white hover:bg-white/10 transition-all flex items-center gap-2"
                      >
                        <Grid3x3 className="h-4 w-4" />
                        {gridMode === '2-column'
                          ? '2 Columns'
                          : gridMode === '3-column'
                          ? '3 Columns'
                          : 'Masonry'}
                      </motion.button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-slate-900/95 backdrop-blur-xl border-white/10 text-white">
                      <DropdownMenuItem onClick={() => setGridMode('2-column')} className="hover:bg-white/10">
                        2 Columns
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setGridMode('3-column')} className="hover:bg-white/10">
                        3 Columns
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setGridMode('masonry')} className="hover:bg-white/10">
                        Masonry Layout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* View Toggle */}
                <div className="flex rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 p-1">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setViewMode('grid')}
                    className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                      viewMode === 'grid'
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Grid3x3 className="h-4 w-4" />
                    Grid
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setViewMode('list')}
                    className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${
                      viewMode === 'list'
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <List className="h-4 w-4" />
                    List
                  </motion.button>
                </div>

                {/* Multi-select */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowCheckboxes(!showCheckboxes);
                    if (showCheckboxes) {
                      setSelectedImages(new Set());
                    }
                  }}
                  className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
                    showCheckboxes
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                      : 'bg-white/5 backdrop-blur-xl border border-white/10 text-white hover:bg-white/10'
                  }`}
                >
                  <CheckSquare className="h-4 w-4" />
                  {showCheckboxes ? 'Cancel' : 'Select'}
                </motion.button>

                {/* Bulk Actions */}
                {showCheckboxes && selectedImages.size > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <motion.button
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl flex items-center gap-2 shadow-lg shadow-blue-500/25"
                      >
                        <MoreVertical className="h-4 w-4" />
                        {selectedImages.size} Selected
                      </motion.button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-slate-900/95 backdrop-blur-xl border-white/10 text-white">
                      <DropdownMenuItem onClick={handleSelectAll} className="hover:bg-white/10">
                        {selectedImages.size === displayedImages.length
                          ? 'Deselect All'
                          : 'Select All'}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <DropdownMenuItem className="hover:bg-white/10" onClick={() => setShowAlbumModal(true)}>
                        <FolderPlus className="h-4 w-4 mr-2" />
                        Add to Album
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-white/10">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Tags
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <DropdownMenuItem
                        className="hover:bg-red-500/20 text-red-400"
                        onClick={() => setShowDeleteModal(true)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Selected
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 py-8 relative z-10">
        {isLoading ? (
          <LoadingSkeleton />
        ) : displayedImages.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {viewMode === 'grid' ? (
              gridMode === 'masonry' ? (
                <ResponsiveMasonry columnsCountBreakPoints={{ 350: 1, 750: 2, 900: 3 }}>
                  <Masonry gutter="24px">
                    <AnimatePresence>
                      {displayedImages.map((image) => (
                        <ImageCard
                          key={image.id}
                          image={image}
                          onImageClick={handleImageClick}
                          onToggleFavorite={handleToggleFavorite}
                          onShare={handleShare}
                          onDownload={handleDownload}
                          isSelected={selectedImages.has(image.id)}
                          onToggleSelect={handleToggleSelect}
                          showCheckbox={showCheckboxes}
                        />
                      ))}
                    </AnimatePresence>
                  </Masonry>
                </ResponsiveMasonry>
              ) : (
                <div
                  className={`grid gap-6 ${
                    gridMode === '2-column'
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  <AnimatePresence>
                    {displayedImages.map((image) => (
                      <ImageCard
                        key={image.id}
                        image={image}
                        onImageClick={handleImageClick}
                        onToggleFavorite={handleToggleFavorite}
                        onShare={handleShare}
                        onDownload={handleDownload}
                        isSelected={selectedImages.has(image.id)}
                        onToggleSelect={handleToggleSelect}
                        showCheckbox={showCheckboxes}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {displayedImages.map((image) => (
                    <ImageListItem
                      key={image.id}
                      image={image}
                      onImageClick={handleImageClick}
                      onToggleFavorite={handleToggleFavorite}
                      onShare={handleShare}
                      onDownload={handleDownload}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Load More - Floating Button */}
            {displayCount < filteredImages.length && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center mt-12"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={loadMore}
                  className="px-8 py-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl text-white hover:bg-white/10 transition-all flex items-center gap-2 shadow-2xl"
                >
                  <Sparkles className="h-5 w-5" />
                  Load More Images
                </motion.button>
              </motion.div>
            )}
          </>
        )}
      </main>

      {/* Lightbox */}
      <Lightbox
        images={filteredImages}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onToggleFavorite={handleToggleFavorite}
        onShare={handleShare}
        onDownload={handleDownload}
      />

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="bg-slate-900/95 backdrop-blur-xl border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Delete Images</DialogTitle>
            <DialogDescription className="text-white/70">
              Are you sure you want to delete {selectedImages.size} selected image{selectedImages.size > 1 ? 's' : ''}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)} className="bg-white/5 border-white/10 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button onClick={handleBulkDelete} className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Modal */}
      <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
        <DialogContent className="bg-slate-900/95 backdrop-blur-xl border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Upload Images</DialogTitle>
            <DialogDescription className="text-white/70">
              Drag and drop images here or click to browse
            </DialogDescription>
          </DialogHeader>
          <div className="border-2 border-dashed border-white/20 rounded-xl p-12 text-center hover:border-blue-500/50 transition-colors cursor-pointer">
            <Upload className="h-12 w-12 mx-auto mb-4 text-white/40" />
            <p className="text-white/70">Click to upload or drag and drop</p>
            <p className="text-sm text-white/40 mt-2">PNG, JPG, GIF up to 10MB</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUploadModal(false)} className="bg-white/5 border-white/10 text-white hover:bg-white/10">
              Cancel
            </Button>
            <Button onClick={() => { setShowUploadModal(false); toast.success('Upload complete!'); }} className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Album Modal */}
      <Dialog open={showAlbumModal} onOpenChange={setShowAlbumModal}>
        <DialogContent className="bg-slate-900/95 backdrop-blur-xl border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Add to Album</DialogTitle>
            <DialogDescription className="text-white/70">
              Select an album or create a new one
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Search albums..." className="bg-white/5 border-white/10 text-white placeholder:text-white/40" />
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {['Portfolio', 'Favorites', 'Nature', 'Architecture', 'Travel'].map((album) => (
                <button
                  key={album}
                  className="w-full p-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl text-left hover:bg-white/10 transition-all"
                  onClick={() => {
                    setShowAlbumModal(false);
                    toast.success(`Added to ${album}`);
                  }}
                >
                  {album}
                </button>
              ))}
            </div>
            <Button variant="outline" className="w-full bg-white/5 border-white/10 text-white hover:bg-white/10">
              <FolderPlus className="h-4 w-4 mr-2" />
              Create New Album
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}