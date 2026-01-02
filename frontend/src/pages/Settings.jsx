import React from 'react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { User, Globe, Bell } from 'lucide-react';

export const Settings = () => {
  const { user, profile } = useAuth();

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6" data-testid="settings-page">
        <div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary mb-3">
            Settings
          </h1>
          <p className="text-slate-600">Manage your account preferences</p>
        </div>

        {/* Profile Section */}
        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
          <div className="flex items-center gap-3 mb-4">
            <User className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-heading font-semibold text-primary">Profile Information</h2>
          </div>
          <div className="space-y-3">
            <div>
              <span className="text-sm text-slate-500">Name</span>
              <div className="font-medium text-primary">{user?.name || 'N/A'}</div>
            </div>
            <div>
              <span className="text-sm text-slate-500">Phone</span>
              <div className="font-medium text-primary">{user?.phone || 'N/A'}</div>
            </div>
            <div>
              <span className="text-sm text-slate-500">Role</span>
              <div className="font-medium text-primary capitalize">{user?.role || 'N/A'}</div>
            </div>
            {profile && (
              <>
                <div>
                  <span className="text-sm text-slate-500">Location</span>
                  <div className="font-medium text-primary">
                    {profile.village_city || 'N/A'}
                    {profile.pin_code && ` - ${profile.pin_code}`}
                  </div>
                </div>
                <div>
                  <span className="text-sm text-slate-500">Occupation</span>
                  <div className="font-medium text-primary capitalize">
                    {profile.occupation || 'N/A'}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Language Section */}
        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
          <div className="flex items-center gap-3 mb-4">
            <Globe className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-heading font-semibold text-primary">Language</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-primary">Preferred Language</div>
              <div className="text-sm text-slate-500 mt-1">
                Current: {user?.language === 'hi' ? 'Hindi (हिंदी)' : 'English'}
              </div>
            </div>
            <Button variant="outline" disabled>
              Change
            </Button>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="bg-white dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-card">
          <div className="flex items-center gap-3 mb-4">
            <Bell className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-heading font-semibold text-primary">Notifications</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-primary">SMS Notifications</div>
                <div className="text-sm text-slate-500 mt-1">Receive updates via SMS</div>
              </div>
              <Button variant="outline" disabled>
                Enabled
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-primary">IVR Calls</div>
                <div className="text-sm text-slate-500 mt-1">Voice call reminders</div>
              </div>
              <Button variant="outline" disabled>
                Enabled
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
