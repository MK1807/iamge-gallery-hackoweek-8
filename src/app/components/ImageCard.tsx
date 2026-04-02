import { useState } from 'react';
import { GalleryImage } from '../types/gallery';
import { motion } from 'motion/react';
import { Heart, Share2, Download, CheckSquare, Square, Eye, FolderPlus } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface ImageCardProps {
  image: GalleryImage;
  onImageClick: (image: GalleryImage) => void;
  onToggleFavorite: (id: string) => void;
  onShare: (image: GalleryImage) => void;
  onDownload: (image: GalleryImage) => void;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  showCheckbox: boolean;
}

export function ImageCard({
  image,
  onImageClick,
  onToggleFavorite,
  onShare,
  onDownload,
  isSelected,
  onToggleSelect,
  showCheckbox
}: ImageCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group relative overflow-hidden rounded-2xl bg-white/5 dark:bg-white/5 backdrop-blur-xl border border-white/10 cursor-pointer shadow-2xl hover:shadow-blue-500/20 transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onImageClick(image)}
      whileHover={{ y: -8 }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <motion.img
          src={image.url}
          alt={image.title}
          className="w-full h-full object-cover"
          animate={{
            scale: isHovered ? 1.15 : 1,
          }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
        
        {/* Gradient Overlay */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0.5 }}
          transition={{ duration: 0.3 }}
        />

        {/* Checkbox */}
        {showCheckbox && (
          <div
            className="absolute top-4 left-4 z-10"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect(image.id);
            }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="bg-black/40 backdrop-blur-xl border border-white/20 rounded-xl p-2 cursor-pointer hover:bg-black/60 transition-colors"
            >
              {isSelected ? (
                <CheckSquare className="w-5 h-5 text-blue-400" />
              ) : (
                <Square className="w-5 h-5 text-white/70" />
              )}
            </motion.div>
          </div>
        )}

        {/* Action Buttons - Floating Glass */}
        <motion.div
          className="absolute top-4 right-4 flex flex-col gap-2 z-10"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : -10 }}
          transition={{ duration: 0.3, staggerChildren: 0.05 }}
        >
          {[
            { icon: Heart, active: image.isFavorite, onClick: () => onToggleFavorite(image.id), color: 'red' },
            { icon: Share2, onClick: () => onShare(image), color: 'blue' },
            { icon: Download, onClick: () => onDownload(image), color: 'green' },
            { icon: FolderPlus, onClick: () => {}, color: 'purple' },
          ].map((button, idx) => (
            <motion.button
              key={idx}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`h-10 w-10 rounded-xl bg-black/40 backdrop-blur-xl border border-white/20 flex items-center justify-center hover:bg-black/60 transition-all hover:scale-110 ${
                button.active ? 'bg-red-500/30 border-red-500/50' : ''
              }`}
              onClick={(e) => {
                e.stopPropagation();
                button.onClick();
              }}
            >
              <button.icon
                className={`h-4 w-4 ${
                  button.active && button.color === 'red' 
                    ? 'fill-red-400 text-red-400' 
                    : 'text-white/90'
                }`}
              />
            </motion.button>
          ))}
        </motion.div>

        {/* View Button - Center Floating */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center z-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
          transition={{ duration: 0.3 }}
        >
          <motion.button
            className="px-6 py-3 rounded-full bg-white/10 backdrop-blur-xl border border-white/30 text-white font-medium hover:bg-white/20 transition-all flex items-center gap-2 shadow-2xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onImageClick(image);
            }}
          >
            <Eye className="w-4 h-4" />
            View Image
          </motion.button>
        </motion.div>

        {/* Content Overlay - Glass Panel */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 p-5 z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="bg-black/40 backdrop-blur-xl border border-white/20 rounded-xl p-4">
            <h3 className="font-semibold text-white mb-2 text-lg">{image.title}</h3>
            <motion.p
              className="text-sm text-white/70 mb-3 line-clamp-2"
              initial={{ opacity: 0, height: 0 }}
              animate={{ 
                opacity: isHovered ? 1 : 0, 
                height: isHovered ? 'auto' : 0 
              }}
              transition={{ duration: 0.3 }}
            >
              {image.description}
            </motion.p>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="bg-blue-500/20 backdrop-blur-sm text-blue-300 border border-blue-500/30 rounded-lg">
                {image.category}
              </Badge>
              <span className="text-xs text-white/60 bg-white/10 backdrop-blur-sm px-2 py-1 rounded-lg border border-white/10">
                {image.views.toLocaleString()} views
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}