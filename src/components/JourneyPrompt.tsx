import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface JourneyPromptProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
}

export default function JourneyPrompt({ icon: Icon, label, active, onClick }: JourneyPromptProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-full whitespace-nowrap transition-colors",
        "border",
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-card text-foreground border-border hover:bg-accent"
      )}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm font-medium">{label}</span>
    </motion.button>
  );
}
