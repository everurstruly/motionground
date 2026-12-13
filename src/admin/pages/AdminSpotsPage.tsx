import { useState } from 'react';
import { Plus, Search, Edit, Trash2, QrCode } from 'lucide-react';
import { useAdminStore } from '@/stores/admin-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import type { Spot } from '@/lib/mock-data';
import { hapticQRSpotClick } from '@/lib/haptics';

const CATEGORIES = ['Food', 'Services', 'Retail', 'Entertainment'];

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function AdminSpotsPage() {
  const { spots, hubs, addSpot, updateSpot, deleteSpot } = useAdminStore();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Spot | null>(null);
  const [deleting, setDeleting] = useState<Spot | null>(null);
  const [qrSpot, setQrSpot] = useState<Spot | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Food');
  const [qrSlug, setQrSlug] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [hubId, setHubId] = useState('');

  const filteredSpots = spots.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setName(''); setCategory('Food'); setQrSlug(''); setPriceRange(''); setTagsStr(''); setHubId(hubs[0]?.id || '');
    setFormOpen(true);
  };

  const openEdit = (spot: Spot) => {
    setEditing(spot);
    setName(spot.name); setCategory(spot.category); setQrSlug(spot.qr_slug);
    setPriceRange(spot.price_range); setTagsStr(spot.tags.join(', ')); setHubId(spot.hub_id);
    setFormOpen(true);
  };

  const handleSave = () => {
    const tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean);
    const slug = qrSlug || slugify(name);
    if (!name.trim()) { toast.error('Name is required'); return; }

    if (editing) {
      updateSpot(editing.id, { name, category, qr_slug: slug, price_range: priceRange, tags, hub_id: hubId });
      toast.success(`${name} updated`);
    } else {
      addSpot({ name, category, qr_slug: slug, price_range: priceRange, tags, hub_id: hubId, top_products: [] });
      toast.success(`${name} added`);
    }
    setFormOpen(false);
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteSpot(deleting.id);
    toast.success(`${deleting.name} deleted`);
    setDeleting(null);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Spots</h1>
          <p className="text-sm text-muted-foreground">Manage campus businesses</p>
        </div>
        <Button className="gap-2" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Spot
        </Button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search spots..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>QR Slug</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Reviews</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSpots.map(spot => (
              <TableRow key={spot.id}>
                <TableCell className="font-medium">{spot.name}</TableCell>
                <TableCell>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{spot.category}</span>
                </TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">/{spot.qr_slug}</TableCell>
                <TableCell className="text-captain-badge font-semibold">{spot.rating}</TableCell>
                <TableCell className="text-muted-foreground">{spot.review_count}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => {
                      hapticQRSpotClick();
                      setQrSpot(spot);
                    }}>
                      <QrCode className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(spot)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleting(spot)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? 'Edit Spot' : 'Add Spot'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Name</Label>
              <Input value={name} onChange={e => { setName(e.target.value); if (!editing) setQrSlug(slugify(e.target.value)); }} />
            </div>
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>QR Slug</Label>
              <Input value={qrSlug} onChange={e => setQrSlug(e.target.value)} className="font-mono text-sm" />
            </div>
            <div className="grid gap-2">
              <Label>Hub</Label>
              <Select value={hubId} onValueChange={setHubId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {hubs.map(h => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Price Range</Label>
              <Input value={priceRange} onChange={e => setPriceRange(e.target.value)} placeholder="₦200 – ₦1,500" />
            </div>
            <div className="grid gap-2">
              <Label>Tags (comma-separated)</Label>
              <Input value={tagsStr} onChange={e => setTagsStr(e.target.value)} placeholder="Fast service, Large portions" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Save Changes' : 'Add Spot'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. This will permanently remove the spot.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* QR Dialog */}
      <Dialog open={!!qrSpot} onOpenChange={(open) => !open && setQrSpot(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">QR Flyer — {qrSpot?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="bg-foreground p-4 rounded-xl">
              <QRCodeSVG
                value={`${window.location.origin}/spot/${qrSpot?.qr_slug}`}
                size={180}
                bgColor="hsl(0, 0%, 96%)"
                fgColor="hsl(220, 20%, 7%)"
              />
            </div>
            <div className="text-center">
              <p className="font-display font-bold text-lg text-foreground">{qrSpot?.name}</p>
              <p className="text-xs text-muted-foreground">Scan to view menu & pay</p>
              <p className="text-[10px] text-primary mt-1 font-semibold">motiongrounds.app</p>
            </div>
          </div>
          <Button variant="outline" className="w-full">Download Flyer</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
