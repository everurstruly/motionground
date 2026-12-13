import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera, Check } from 'lucide-react';
import { hubs } from '@/lib/mock-data';
import { useHubStore } from '@/stores/hub-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const AVATAR_OPTIONS = ['😎', '🧑‍🎓', '👩‍💻', '🧑‍🔬', '🦁', '🌟', '🔥', '🎯'];

export default function ProfileEdit() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { selectedHubId, setSelectedHub } = useHubStore();

  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('😎');

  const handleSave = () => {
    toast({ title: 'Profile updated', description: 'Your changes have been saved.' });
    navigate('/profile');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 sm:pt-5 top-safe flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" /><span className="text-sm">Back</span>
        </button>
        <Button onClick={handleSave} size="sm" className="font-semibold">
          <Check className="w-4 h-4 mr-1" />Save
        </Button>
      </div>

      <div className="px-5">
        <motion.h1
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold text-foreground mb-6"
        >
          Edit Profile
        </motion.h1>

        {/* Avatar Picker */}
        <div className="mb-8">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">Avatar</p>
          <div className="flex items-center gap-3">
            <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center text-4xl relative">
              {selectedAvatar}
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                <Camera className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 flex-1">
              {AVATAR_OPTIONS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => setSelectedAvatar(emoji)}
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center text-xl transition-all',
                    selectedAvatar === emoji
                      ? 'bg-primary/20 ring-2 ring-primary scale-110'
                      : 'bg-muted hover:bg-muted/80'
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Name */}
        <div className="mb-8">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">Display Name</p>
          <Input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Enter your name"
            className="bg-card border-border/50 h-12 rounded-xl"
          />
        </div>

        {/* Hub Selector */}
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">Default Hub</p>
          <div className="bg-card rounded-2xl overflow-hidden">
            {hubs.map((hub, i) => (
              <button
                key={hub.id}
                onClick={() => setSelectedHub(hub.id)}
                className={cn(
                  'w-full flex items-center justify-between p-4 transition-colors',
                  i !== 0 && 'border-t border-border/30',
                  selectedHubId === hub.id && 'bg-primary/5'
                )}
              >
                <span className={cn(
                  'font-medium',
                  selectedHubId === hub.id ? 'text-foreground' : 'text-muted-foreground'
                )}>
                  {hub.name}
                </span>
                {selectedHubId === hub.id && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
