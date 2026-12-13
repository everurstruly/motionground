import { motion } from 'framer-motion';
import { Frown, Meh, Smile, SmilePlus, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type ReviewAttribute } from '@/lib/review-attributes';

interface AttributeSliderProps {
  attribute: ReviewAttribute;
  value: number | null;
  onChange: (value: number) => void;
}

const SENTIMENT_ICONS = [Frown, Meh, Smile, SmilePlus, Heart];
const SENTIMENT_COLORS = [
  'text-destructive bg-destructive/15',
  'text-orange-500 bg-orange-500/15',
  'text-yellow-500 bg-yellow-500/15',
  'text-green-500 bg-green-500/15',
  'text-primary bg-primary/15',
];

const tapTransition = { type: "spring" as const, stiffness: 400, damping: 17 };

export default function AttributeSlider({ attribute, value, onChange }: AttributeSliderProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm font-medium text-foreground">{attribute.label}</span>
      <div className="flex gap-1.5">
        {SENTIMENT_ICONS.map((Icon, i) => {
          const score = i + 1;
          const isSelected = value === score;

          return (
            <motion.button
              key={score}
              onClick={() => onChange(score)}
              whileTap={{ scale: 0.85 }}
              whileHover={{ scale: 1.1 }}
              transition={tapTransition}
              className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150",
                isSelected
                  ? cn(SENTIMENT_COLORS[i], "ring-2 ring-offset-1 ring-offset-background ring-current")
                  : "text-muted-foreground/50 hover:text-muted-foreground bg-transparent"
              )}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isSelected ? 2.2 : 1.8} />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
