import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { spots } from '@/lib/mock-data';
import { hapticQRSpotClick } from '@/lib/haptics';
import { toast } from 'sonner';

export default function QRSpotRedirect() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (!slug) {
      navigate('/places', { replace: true });
      return;
    }

    // Trigger haptic feedback when reading the QR code
    hapticQRSpotClick();

    const spot = spots.find(s => s.qr_slug === slug);
    if (spot) {
      toast.success(`QR Scanned: ${spot.name}`, {
        description: `${spot.category} · Welcome to ${spot.name}!`,
      });
      navigate(`/place/${slug}?scanned=true`, { replace: true });
    } else {
      toast.error('Unknown spot', {
        description: 'Could not find a spot matching this QR code.',
      });
      navigate('/places', { replace: true });
    }
  }, [slug, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4 animate-pulse">
        <span className="text-3xl">📱</span>
      </div>
      <h2 className="text-xl font-bold font-display text-foreground">Scanning QR Flyer...</h2>
      <p className="text-xs text-muted-foreground mt-1">Connecting to campus spot</p>
    </div>
  );
}
