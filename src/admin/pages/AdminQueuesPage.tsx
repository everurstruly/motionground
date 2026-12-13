import { useState } from 'react';
import { Search, Eye, Ban, CheckCircle2, XCircle } from 'lucide-react';
import { useAdminStore } from '@/stores/admin-store';
import { calculateSplit, getQueueVehicle, getVehicleLabel, getVehicleMaxSeats } from '@/lib/mock-data';
import { usePreferencesStore } from '@/stores/preferences-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { RideQueue } from '@/lib/mock-data';

export default function AdminQueuesPage() {
  const { queues, cancelQueue } = useAdminStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewing, setViewing] = useState<RideQueue | null>(null);
  const [cancelling, setCancelling] = useState<RideQueue | null>(null);

  const filteredQueues = queues.filter(q => {
    const matchesSearch = q.destination_name.toLowerCase().includes(search.toLowerCase()) ||
      q.captain_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statuses = ['all', 'OPEN', 'FULL', 'LOCKED', 'DEPARTED', 'EXPIRED', 'CANCELLED'];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-queue-open/20 text-queue-open';
      case 'FULL': return 'bg-queue-full/20 text-queue-full';
      case 'LOCKED': return 'bg-queue-locked/20 text-queue-locked';
      case 'DEPARTED': return 'bg-queue-departed/20 text-queue-departed';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleCancel = () => {
    if (!cancelling) return;
    cancelQueue(cancelling.id);
    toast.success('Queue cancelled');
    setCancelling(null);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-foreground">Queues</h1>
        <p className="text-sm text-muted-foreground">Monitor all ride queues</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by destination or captain..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 w-[280px]" />
        </div>
        <div className="flex gap-1 flex-wrap">
          {statuses.map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold transition-colors',
                statusFilter === status ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              {status === 'all' ? 'All' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Route</TableHead>
              <TableHead>Captain</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Riders</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredQueues.map(queue => {
              const vehicle = getQueueVehicle(queue);
              const maxSeats = getVehicleMaxSeats(vehicle, queue.max_seats);
              return (
                <TableRow key={queue.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{queue.origin_name}</p>
                      <p className="text-xs text-muted-foreground">→ {queue.destination_name}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-captain-badge/20 flex items-center justify-center text-xs font-bold text-captain-badge">
                        {queue.captain_name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{queue.captain_name}</p>
                        <p className="text-[10px] text-muted-foreground">★ {queue.captain_reliability}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                      {getVehicleLabel(vehicle, usePreferencesStore.getState().vehicleNaming)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-display font-bold">{queue.members.length}</span>
                    <span className="text-muted-foreground">/{maxSeats}</span>
                  </TableCell>
                  <TableCell>
                    <span className={cn('text-[10px] font-bold uppercase px-2 py-0.5 rounded-full', getStatusStyle(queue.status))}>{queue.status}</span>
                  </TableCell>
                  <TableCell className="font-semibold">₦{queue.total_cost}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setViewing(queue)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      {queue.status !== 'CANCELLED' && queue.status !== 'DEPARTED' && (
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setCancelling(queue)}>
                          <Ban className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Queue Details</DialogTitle>
          </DialogHeader>
          {viewing && (() => {
            const vehicle = getQueueVehicle(viewing);
            const split = calculateSplit(viewing.total_cost, vehicle, viewing.members.length, viewing.max_seats);
            return (
              <div className="space-y-4">
                {/* Route */}
                <div className="glass-card p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-foreground">{viewing.origin_name}</p>
                    <span className={cn('text-[10px] font-bold uppercase px-2 py-0.5 rounded-full', getStatusStyle(viewing.status))}>{viewing.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">→ {viewing.destination_name}</p>
                  <p className="text-xs text-muted-foreground">Created: {new Date(viewing.created_at).toLocaleString()}</p>
                </div>

                {/* Captain */}
                <div className="glass-card p-4">
                  <p className="text-xs text-muted-foreground mb-2">Captain</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-captain-badge/20 flex items-center justify-center text-sm font-bold text-captain-badge">
                      {viewing.captain_name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{viewing.captain_name}</p>
                      <p className="text-xs text-muted-foreground">★ {viewing.captain_reliability} · {getVehicleLabel(vehicle, usePreferencesStore.getState().vehicleNaming)}</p>
                    </div>
                  </div>
                </div>

                {/* Members */}
                <div className="glass-card p-4">
                  <p className="text-xs text-muted-foreground mb-2">Riders ({viewing.members.length}/{split.maxSeats})</p>
                  <div className="space-y-2">
                    {viewing.members.map(m => (
                      <div key={m.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                            {m.name.charAt(0)}
                          </div>
                          <span className="text-sm text-foreground">{m.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {m.arrival_confirmed ? (
                            <CheckCircle2 className="w-4 h-4 text-queue-open" />
                          ) : (
                            <XCircle className="w-4 h-4 text-muted-foreground" />
                          )}
                          <span className="text-[10px] text-muted-foreground">{m.arrival_confirmed ? 'Arrived' : 'Pending'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cost */}
                <div className="glass-card p-4">
                  <p className="text-xs text-muted-foreground mb-2">Cost Breakdown</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Total</span>
                    <span className="text-right font-semibold text-foreground">₦{viewing.total_cost}</span>
                    <span className="text-muted-foreground">Captain pays</span>
                    <span className="text-right text-foreground">₦{split.captainShare}</span>
                    <span className="text-muted-foreground">Each rider</span>
                    <span className="text-right text-foreground">₦{split.passengerShare}</span>
                  </div>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirm */}
      <AlertDialog open={!!cancelling} onOpenChange={(open) => !open && setCancelling(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this queue?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelling && `${cancelling.origin_name} → ${cancelling.destination_name} (${cancelling.members.length} riders). All riders will be notified.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Active</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancel} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Cancel Queue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
