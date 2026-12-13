import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Send, CheckCircle2 } from 'lucide-react';
import { useRideData } from '@/hooks/use-ride-data';
import { useReliabilityStore } from '@/stores/reliability-store';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface RiderRating {
  userId: string;
  name: string;
  rating: number;
}

export default function RideComplete() {
  const { queueId } = useParams();
  const navigate = useNavigate();
  const { queue, displayMembers, split } = useRideData(queueId || '');
  const { currentUserId } = useReliabilityStore();

  const otherMembers = displayMembers.filter(m => m.user_id !== currentUserId);

  const [ratings, setRatings] = useState<RiderRating[]>(
    otherMembers.map(m => ({ userId: m.user_id, name: m.name, rating: 0 }))
  );
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const setRating = (userId: string, rating: number) => {
    setRatings(prev => prev.map(r => r.userId === userId ? { ...r, rating } : r));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const allRated = ratings.every(r => r.rating > 0);

  if (!queue) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-5">
        <p className="text-muted-foreground">Ride not found</p>
        <Button variant="outline" onClick={() => navigate('/rides')}>
          <ArrowLeft className="w-4 h-4 mr-2" />Back to rides
        </Button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="w-12 h-12 text-primary" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="text-2xl font-bold text-foreground mb-2"
        >
          Thanks for rating!
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="text-muted-foreground mb-8 text-center"
        >
          Your feedback helps the community
        </motion.p>
        <Button onClick={() => navigate('/rides')} className="w-full max-w-xs h-12 font-semibold">
          Back to Rides
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 sm:pt-5 top-safe">
        <button onClick={() => navigate('/rides')} className="flex items-center gap-1 text-muted-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /><span className="text-sm">Skip</span>
        </button>
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-foreground">Rate your ride</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {queue.origin_name} → {queue.destination_name} • ₦{split.passengerShare}
          </p>
        </motion.div>
      </div>

      {/* Rider Rating Cards */}
      <div className="px-5 space-y-3">
        {ratings.map((rider, i) => (
          <motion.div
            key={rider.userId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-card rounded-2xl p-5"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-sm font-bold text-primary">
                {rider.name.charAt(0)}
              </div>
              <span className="font-medium text-foreground">{rider.name}</span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRating(rider.userId, star)}
                  className="p-1 transition-transform active:scale-90"
                >
                  <Star
                    className={cn(
                      'w-8 h-8 transition-colors',
                      star <= rider.rating
                        ? 'fill-warning text-warning'
                        : 'text-muted-foreground/30'
                    )}
                  />
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Optional Feedback */}
      <div className="px-5 mt-6">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 px-1">
          Anything to share? (optional)
        </p>
        <Textarea
          value={feedback}
          onChange={e => setFeedback(e.target.value)}
          placeholder="How was the trip?"
          className="bg-card border-border/50 rounded-xl resize-none"
          rows={3}
        />
      </div>

      {/* Submit */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-xl border-t border-border/30 bottom-safe">
        <div className="max-w-lg mx-auto">
          <Button
            onClick={handleSubmit}
            disabled={!allRated}
            className="w-full h-14 text-base font-semibold"
          >
            <Send className="w-5 h-5 mr-2" />
            Submit Ratings
          </Button>
        </div>
      </div>
    </div>
  );
}
