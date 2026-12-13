import { useState } from 'react';
import { Plus, Edit, Trash2, MapPin } from 'lucide-react';
import { campuses } from '@/lib/mock-data';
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
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Hub } from '@/lib/mock-data';

export default function AdminHubsPage() {
  const { hubs, addHub, updateHub, deleteHub } = useAdminStore();
  const [selectedCampus, setSelectedCampus] = useState<string>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Hub | null>(null);
  const [deleting, setDeleting] = useState<Hub | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [campusId, setCampusId] = useState(campuses[0]?.id || '');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');

  const filteredHubs = selectedCampus === 'all'
    ? hubs
    : hubs.filter(h => h.campus_id === selectedCampus);

  const getCampusName = (cId: string) => campuses.find(c => c.id === cId)?.name || 'Unknown';

  const openAdd = () => {
    setEditing(null);
    setName(''); setCampusId(campuses[0]?.id || ''); setLat(''); setLng('');
    setFormOpen(true);
  };

  const openEdit = (hub: Hub) => {
    setEditing(hub);
    setName(hub.name); setCampusId(hub.campus_id); setLat(String(hub.lat)); setLng(String(hub.lng));
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) { toast.error('Name is required'); return; }
    const latNum = parseFloat(lat); const lngNum = parseFloat(lng);
    if (isNaN(latNum) || isNaN(lngNum)) { toast.error('Valid coordinates required'); return; }

    if (editing) {
      updateHub(editing.id, { name, campus_id: campusId, lat: latNum, lng: lngNum });
      toast.success(`${name} updated`);
    } else {
      addHub({ name, campus_id: campusId, lat: latNum, lng: lngNum });
      toast.success(`${name} added`);
    }
    setFormOpen(false);
  };

  const handleDelete = () => {
    if (!deleting) return;
    deleteHub(deleting.id);
    toast.success(`${deleting.name} deleted`);
    setDeleting(null);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Hubs</h1>
          <p className="text-sm text-muted-foreground">Manage campus pickup places</p>
        </div>
        <Button className="gap-2" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Hub
        </Button>
      </div>

      {/* Campus Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setSelectedCampus('all')}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-semibold transition-colors',
            selectedCampus === 'all' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
          )}
        >
          All Campuses
        </button>
        {campuses.map(campus => (
          <button
            key={campus.id}
            onClick={() => setSelectedCampus(campus.id)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-semibold transition-colors',
              selectedCampus === campus.id ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            )}
          >
            {campus.slug.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hub Name</TableHead>
              <TableHead>Campus</TableHead>
              <TableHead>Active Queues</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredHubs.map(hub => (
              <TableRow key={hub.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', hub.active_queues > 0 ? 'bg-primary/15' : 'bg-muted')}>
                      <MapPin className={cn('w-4 h-4', hub.active_queues > 0 ? 'text-primary' : 'text-muted-foreground')} />
                    </div>
                    <span className="font-medium">{hub.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{getCampusName(hub.campus_id)}</TableCell>
                <TableCell>
                  {hub.active_queues > 0 ? (
                    <span className="text-primary font-semibold">{hub.active_queues} active</span>
                  ) : (
                    <span className="text-muted-foreground">None</span>
                  )}
                </TableCell>
                <TableCell>
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full font-semibold',
                    hub.active_queues > 0 ? 'bg-queue-open/20 text-queue-open' : 'bg-muted text-muted-foreground'
                  )}>
                    {hub.active_queues > 0 ? 'Active' : 'Idle'}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(hub)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setDeleting(hub)}>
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
            <DialogTitle className="font-display">{editing ? 'Edit Hub' : 'Add Hub'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. South Gate" />
            </div>
            <div className="grid gap-2">
              <Label>Campus</Label>
              <Select value={campusId} onValueChange={setCampusId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {campuses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Latitude</Label>
                <Input value={lat} onChange={e => setLat(e.target.value)} type="number" step="0.0001" />
              </div>
              <div className="grid gap-2">
                <Label>Longitude</Label>
                <Input value={lng} onChange={e => setLng(e.target.value)} type="number" step="0.0001" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Save Changes' : 'Add Hub'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting && deleting.active_queues > 0
                ? `⚠️ This hub has ${deleting.active_queues} active queue(s). Deleting it may affect ongoing rides.`
                : 'This action cannot be undone. This will permanently remove the hub.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
