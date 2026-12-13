import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description?: string;
  backLabel?: string;
  backPath?: string;
}

export default function EmptyState({ emoji = '🔍', title, description, backLabel = 'Go back', backPath = '/rides' }: EmptyStateProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-5xl mb-4">
        {emoji}
      </motion.div>
      <h1 className="text-xl font-bold text-foreground mb-2">{title}</h1>
      {description && <p className="text-sm text-muted-foreground mb-6">{description}</p>}
      <Button variant="outline" onClick={() => navigate(backPath)}>
        <ArrowLeft className="w-4 h-4 mr-2" />{backLabel}
      </Button>
    </div>
  );
}
