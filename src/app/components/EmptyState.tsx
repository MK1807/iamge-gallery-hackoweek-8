import { ImageOff } from 'lucide-react';
import { motion } from 'motion/react';

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export function EmptyState({
  title = 'No images found',
  description = 'Try adjusting your search or filters',
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 px-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', bounce: 0.5 }}
        className="w-32 h-32 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center mb-8 shadow-2xl"
      >
        <ImageOff className="w-16 h-16 text-white/40" />
      </motion.div>
      <motion.h3
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-2xl font-semibold text-white mb-3"
      >
        {title}
      </motion.h3>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-white/60 text-center max-w-md"
      >
        {description}
      </motion.p>
    </motion.div>
  );
}