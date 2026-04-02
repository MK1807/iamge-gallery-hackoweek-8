import { useEffect, useCallback, useState, useRef } from 'react';
import { GalleryImage } from '../types/gallery';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
  Play,
  Pause,
  RotateCw,
  Download,
  Share2,
  Heart,
  Info,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { toast } from 'sonner';

interface LightboxProps {
  images: GalleryImage[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onShare: (image: GalleryImage) => void;
  onDownload: (image: GalleryImage) => void;
}

export function Lightbox({
  images,
  currentIndex,
  isOpen,
  onClose,
  onToggleFavorite,
  onShare,
  onDownload,
}: LightboxProps) {
  const [index, setIndex] = useState(currentIndex);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const currentImage = images[index];

  useEffect(() => {
    setIndex(currentIndex);
    setZoom(1);
    setRotation(0);
  }, [currentIndex, isOpen]);

  const handlePrevious = useCallback(() => {
    setIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
    setZoom(1);
    setRotation(0);
  }, [images.length]);

  const handleNext = useCallback(() => {
    setIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
    setZoom(1);
    setRotation(0);
  }, [images.length]);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.5, 1));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const toggleSlideshow = () => {
    if (isPlaying) {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
        playIntervalRef.current = null;
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      playIntervalRef.current = setInterval(() => {
        handleNext();
      }, 3000);
    }
  };

  useEffect(() => {
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          handlePrevious();
          break;
        case 'ArrowRight':
          handleNext();
          break;
        case '+':
        case '=':
          handleZoomIn();
          break;
        case '-':
          handleZoomOut();
          break;
        case 'i':
        case 'I':
          setShowInfo((prev) => !prev);
          break;
      }
    },
    [isOpen, onClose, handlePrevious, handleNext]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setDragStart(null);
  };

  const handleDoubleClick = () => {
    if (zoom === 1) {
      setZoom(2);
    } else {
      setZoom(1);
    }
  };

  if (!isOpen || !currentImage) return null;

  return (
    <AnimatePresence>
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-slate-950/98 backdrop-blur-3xl"
        onClick={onClose}
      >
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        </div>

        {/* Close Button - Floating Glass */}
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute top-6 right-6 z-50 h-12 w-12 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all shadow-2xl"
          onClick={onClose}
        >
          <X className="h-6 w-6" />
        </motion.button>

        {/* Image Counter - Floating Glass */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute top-6 left-6 z-50 bg-black/40 backdrop-blur-2xl border border-white/10 text-white px-5 py-3 rounded-2xl text-sm font-medium shadow-2xl"
        >
          {index + 1} / {images.length}
        </motion.div>

        {/* Navigation Arrows - Floating Glass */}
        <motion.button
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          whileHover={{ scale: 1.1, x: -5 }}
          whileTap={{ scale: 0.9 }}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-50 h-14 w-14 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all shadow-2xl"
          onClick={(e) => {
            e.stopPropagation();
            handlePrevious();
          }}
        >
          <ChevronLeft className="h-8 w-8" />
        </motion.button>

        <motion.button
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          whileHover={{ scale: 1.1, x: 5 }}
          whileTap={{ scale: 0.9 }}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-50 h-14 w-14 rounded-2xl bg-white/5 backdrop-blur-2xl border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all shadow-2xl"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
        >
          <ChevronRight className="h-8 w-8" />
        </motion.button>

        {/* Toolbar - Floating Glass Panel */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute top-24 left-1/2 -translate-x-1/2 z-50 flex gap-2 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {[
            { icon: ZoomOut, onClick: handleZoomOut, disabled: zoom <= 1, label: 'Zoom Out' },
            { icon: ZoomIn, onClick: handleZoomIn, disabled: zoom >= 3, label: 'Zoom In' },
            { icon: RotateCw, onClick: handleRotate, label: 'Rotate' },
            { icon: Maximize, onClick: handleFullscreen, label: 'Fullscreen' },
            { icon: isPlaying ? Pause : Play, onClick: toggleSlideshow, label: isPlaying ? 'Pause' : 'Play' },
            { icon: Info, onClick: () => setShowInfo(!showInfo), active: showInfo, label: 'Info' },
          ].map((button, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all ${
                button.active
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                  : 'bg-white/5 backdrop-blur-xl border border-white/10 text-white hover:bg-white/10'
              } ${button.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
              onClick={button.onClick}
              disabled={button.disabled}
              title={button.label}
            >
              <button.icon className="h-5 w-5" />
            </motion.button>
          ))}
          
          <div className="w-px bg-white/20 mx-1" />
          
          {[
            { icon: Heart, onClick: () => onToggleFavorite(currentImage.id), active: currentImage.isFavorite, color: 'red' },
            { icon: Share2, onClick: () => onShare(currentImage) },
            { icon: Download, onClick: () => onDownload(currentImage) },
          ].map((button, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all ${
                button.active && button.color === 'red'
                  ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                  : 'bg-white/5 backdrop-blur-xl border border-white/10 text-white hover:bg-white/10'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                button.onClick();
              }}
            >
              <button.icon
                className={`h-5 w-5 ${
                  button.active && button.color === 'red' ? 'fill-red-400' : ''
                }`}
              />
            </motion.button>
          ))}
        </motion.div>

        {/* Main Image */}
        <div
          className="absolute inset-0 flex items-center justify-center p-32"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onDoubleClick={handleDoubleClick}
        >
          <motion.img
            key={index}
            src={currentImage.url}
            alt={currentImage.title}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{
              opacity: 1,
              scale: zoom,
              rotate: rotation,
            }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
            style={{
              cursor: zoom > 1 ? 'grab' : 'zoom-in',
            }}
          />
        </div>

        {/* Image Info - Floating Glass Panel */}
        <AnimatePresence>
          {showInfo && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-32 left-0 right-0 z-50 px-8 pointer-events-none"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="max-w-4xl mx-auto bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl pointer-events-auto">
                <h2 className="text-3xl font-semibold text-white mb-3">{currentImage.title}</h2>
                <p className="text-neutral-300 text-lg mb-4">{currentImage.description}</p>
                <div className="flex items-center gap-4 text-sm text-neutral-400 flex-wrap">
                  <Badge variant="secondary" className="bg-blue-500/20 backdrop-blur-sm text-blue-300 border border-blue-500/30 rounded-lg px-3 py-1">
                    {currentImage.category}
                  </Badge>
                  <span className="bg-white/5 px-3 py-1 rounded-lg">{new Date(currentImage.date).toLocaleDateString()}</span>
                  {currentImage.camera && <span className="bg-white/5 px-3 py-1 rounded-lg">{currentImage.camera}</span>}
                  <span className="bg-white/5 px-3 py-1 rounded-lg">{currentImage.size}</span>
                  <span className="bg-white/5 px-3 py-1 rounded-lg">{currentImage.views.toLocaleString()} views</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Thumbnail Strip - Floating Glass */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-6 left-0 right-0 z-50 px-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="max-w-7xl mx-auto bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-3 shadow-2xl">
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
              {images.map((img, idx) => (
                <motion.button
                  key={img.id}
                  className={`relative flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden transition-all ${
                    idx === index
                      ? 'ring-2 ring-blue-500 shadow-lg shadow-blue-500/50'
                      : 'opacity-50 hover:opacity-100 hover:ring-2 hover:ring-white/30'
                  }`}
                  onClick={() => {
                    setIndex(idx);
                    setZoom(1);
                    setRotation(0);
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                  {idx === index && (
                    <motion.div
                      layoutId="active-thumb"
                      className="absolute inset-0 border-2 border-blue-500 rounded-xl"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}