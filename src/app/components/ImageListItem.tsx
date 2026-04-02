import { useState } from 'react';
import { GalleryImage } from '../types/gallery';
import { motion } from 'motion/react';
import { Heart, Share2, Download, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface ImageListItemProps {
  image: GalleryImage;
  onImageClick: (image: GalleryImage) => void;
  onToggleFavorite: (id: string) => void;
  onShare: (image: GalleryImage) => void;
  onDownload: (image: GalleryImage) => void;
}

export function ImageListItem({
  image,
  onImageClick,
  onToggleFavorite,
  onShare,
  onDownload,
}: ImageListItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 cursor-pointer shadow-2xl hover:shadow-blue-500/20 transition-all"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onImageClick(image)}
      whileHover={{ y: -4 }}
    >
      <div className="flex gap-6 p-6">
        {/* Thumbnail */}
        <div className="relative w-64 h-40 flex-shrink-0 overflow-hidden rounded-xl">
          <motion.img
            src={image.url}
            alt={image.title}
            className="w-full h-full object-cover"
            animate={{
              scale: isHovered ? 1.1 : 1,
            }}
            transition={{ duration: 0.4 }}
          />
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
          />
          
          {/* View Button Overlay */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
          >
            <motion.button
              className="px-4 py-2 bg-white/10 backdrop-blur-xl border border-white/30 rounded-lg text-white text-sm font-medium hover:bg-white/20 transition-all flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Eye className="w-4 h-4" />
              View
            </motion.button>
          </motion.div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-xl text-white mb-2">{image.title}</h3>
                <p className="text-sm text-white/70 line-clamp-2">
                  {image.description}
                </p>
              </div>

              {/* Action Buttons */}
              <motion.div
                className="flex gap-2 flex-shrink-0"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -10 }}
              >
                {[
                  { icon: Heart, onClick: () => onToggleFavorite(image.id), active: image.isFavorite },
                  { icon: Share2, onClick: () => onShare(image) },
                  { icon: Download, onClick: () => onDownload(image) },
                ].map((button, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={`h-10 w-10 rounded-xl flex items-center justify-center transition-all ${
                      button.active
                        ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                        : 'bg-white/5 backdrop-blur-xl border border-white/10 text-white hover:bg-white/10'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      button.onClick();
                    }}
                  >
                    <button.icon
                      className={`h-4 w-4 ${
                        button.active ? 'fill-red-400' : ''
                      }`}
                    />
                  </motion.button>
                ))}
              </motion.div>
            </div>

            {/* Tags */}
            <div className="flex gap-2 flex-wrap mt-3">
              <Badge variant="secondary" className="bg-blue-500/20 backdrop-blur-sm text-blue-300 border border-blue-500/30 rounded-lg">
                {image.category}
              </Badge>
              {image.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs bg-white/5 border-white/10 text-white/70 rounded-lg">
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Meta Info */}
          <div className="flex items-center gap-4 text-xs text-white/60 mt-4">
            <span className="bg-white/5 px-3 py-1.5 rounded-lg">{new Date(image.date).toLocaleDateString()}</span>
            {image.camera && <span className="bg-white/5 px-3 py-1.5 rounded-lg">{image.camera}</span>}
            <span className="bg-white/5 px-3 py-1.5 rounded-lg">{image.size}</span>
            <span className="bg-white/5 px-3 py-1.5 rounded-lg">{image.views.toLocaleString()} views</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}