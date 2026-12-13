import { Bell, Globe, Shield, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

export default function AdminSettingsPage() {
  return (
    <div className="p-6 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure admin preferences</p>
      </div>

      <div className="space-y-6">
        {/* Notifications */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <Bell className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-foreground">Notifications</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Queue alerts</p>
                <p className="text-xs text-muted-foreground">Get notified when queues fill up</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">No-show reports</p>
                <p className="text-xs text-muted-foreground">Alert when users get banned</p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        {/* Platform */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <Globe className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-foreground">Platform</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Maintenance mode</p>
                <p className="text-xs text-muted-foreground">Disable user access temporarily</p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Allow new registrations</p>
                <p className="text-xs text-muted-foreground">Let new users sign up</p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-foreground">Security</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Geofencing required</p>
                <p className="text-xs text-muted-foreground">Users must be at hub to join queues</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Auto-ban enforcement</p>
                <p className="text-xs text-muted-foreground">Automatically ban repeat no-shows</p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        {/* Database */}
        <div className="glass-card p-5 border-warning/30 bg-warning/5">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-5 h-5 text-warning" />
            <h2 className="font-display font-semibold text-warning">Database</h2>
          </div>
          <p className="text-sm text-warning/80 mb-4">
            Connect Lovable Cloud to enable persistent data storage, authentication, and real-time features.
          </p>
          <Button variant="outline" className="border-warning text-warning hover:bg-warning/10">
            Connect Cloud
          </Button>
        </div>
      </div>
    </div>
  );
}
