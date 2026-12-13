import { useState } from 'react';
import { Download, Copy, Check, ExternalLink } from 'lucide-react';
import { spots } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { QRCodeSVG } from 'qrcode.react';
import { useToast } from '@/hooks/use-toast';
import { hapticQRSpotClick } from '@/lib/haptics';
import { useNavigate } from 'react-router-dom';

export default function AdminQRGeneratorPage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selectedSpot, setSelectedSpot] = useState<string>('');
  const [customUrl, setCustomUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const spot = spots.find(s => s.id === selectedSpot);
  const qrUrl = spot
    ? `${window.location.origin}/spot/${spot.qr_slug}`
    : customUrl || '';

  const copyUrl = () => {
    navigator.clipboard.writeText(qrUrl);
    setCopied(true);
    toast({ title: 'URL copied!' });
    setTimeout(() => setCopied(false), 2000);
  };

  const testQRScan = () => {
    hapticQRSpotClick();
    if (spot) {
      navigate(`/spot/${spot.qr_slug}`);
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-foreground">QR Generator</h1>
        <p className="text-sm text-muted-foreground">Generate printable QR codes for spots</p>
      </div>

      <div className="glass-card p-6 space-y-6">
        {/* Spot Selector */}
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">
            Select a Spot
          </label>
          <Select value={selectedSpot} onValueChange={setSelectedSpot}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a spot..." />
            </SelectTrigger>
            <SelectContent>
              {spots.map(s => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name} ({s.category})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="text-center text-xs text-muted-foreground">— or —</div>

        {/* Custom URL */}
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">
            Custom URL
          </label>
          <Input
            placeholder="https://..."
            value={customUrl}
            onChange={(e) => {
              setCustomUrl(e.target.value);
              setSelectedSpot('');
            }}
          />
        </div>

        {/* QR Preview */}
        {qrUrl && (
          <div className="pt-6 border-t border-border">
            <div className="flex flex-col items-center gap-4" id="qr-flyer">
              <div className="bg-foreground p-6 rounded-2xl">
                <QRCodeSVG
                  value={qrUrl}
                  size={200}
                  bgColor="hsl(0, 0%, 96%)"
                  fgColor="hsl(220, 20%, 7%)"
                  level="H"
                />
              </div>
              {spot && (
                <div className="text-center">
                  <p className="font-display font-bold text-xl text-foreground">{spot.name}</p>
                  <p className="text-sm text-muted-foreground">Scan to view menu & pay</p>
                  <p className="text-xs text-primary mt-2 font-semibold">motiongrounds.app</p>
                </div>
              )}
            </div>

            {/* URL Display */}
            <div className="mt-6 flex items-center gap-2 bg-muted/30 rounded-lg p-3">
              <code className="flex-1 text-xs text-muted-foreground truncate">{qrUrl}</code>
              <Button variant="ghost" size="sm" onClick={copyUrl}>
                {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>

            {/* Download & Test */}
            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <Button className="flex-1 gap-2">
                <Download className="w-4 h-4" />
                Download PNG
              </Button>
              <Button variant="outline" className="flex-1 gap-2">
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
              {spot && (
                <Button variant="secondary" onClick={testQRScan} className="flex-1 gap-2">
                  <ExternalLink className="w-4 h-4 text-primary" />
                  Test Scan & Haptic
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
