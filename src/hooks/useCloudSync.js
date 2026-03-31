import { useEffect, useState } from 'react';
import {
  downloadCloudState,
  getSupabaseClient,
  isCloudConfigured,
  uploadCloudState,
} from '../lib/cloud';

export function useCloudSync({ appState, onApplyRemoteState }) {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const configured = isCloudConfigured();

  useEffect(() => {
    if (!configured) {
      return undefined;
    }

    const client = getSupabaseClient();

    client.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [configured]);

  const signIn = async (email) => {
    if (!configured) {
      setMessage('Cloud sync is not configured yet.');
      return;
    }

    if (!email.trim()) {
      setMessage('Enter your email address first.');
      return;
    }

    setIsBusy(true);

    try {
      const client = getSupabaseClient();
      const { error } = await client.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) {
        throw error;
      }

      setMessage('Magic link sent. Open it on this device to finish signing in.');
    } catch (error) {
      console.error('Failed to sign in:', error);
      setMessage('Unable to send the magic link right now.');
    } finally {
      setIsBusy(false);
    }
  };

  const signOut = async () => {
    if (!configured) {
      return;
    }

    setIsBusy(true);

    try {
      const client = getSupabaseClient();
      const { error } = await client.auth.signOut();

      if (error) {
        throw error;
      }

      setMessage('Signed out from cloud sync.');
      setLastSyncedAt(null);
    } catch (error) {
      console.error('Failed to sign out:', error);
      setMessage('Unable to sign out right now.');
    } finally {
      setIsBusy(false);
    }
  };

  const pushToCloud = async () => {
    if (!user) {
      setMessage('Sign in before syncing to the cloud.');
      return;
    }

    setIsBusy(true);

    try {
      const result = await uploadCloudState(user.id, appState);
      setLastSyncedAt(result.updated_at ?? new Date().toISOString());
      setMessage('Current device data uploaded to the cloud.');
    } catch (error) {
      console.error('Failed to upload cloud state:', error);
      setMessage('Upload failed. Check your Supabase table and policies.');
    } finally {
      setIsBusy(false);
    }
  };

  const pullFromCloud = async () => {
    if (!user) {
      setMessage('Sign in before pulling data from the cloud.');
      return;
    }

    setIsBusy(true);

    try {
      const result = await downloadCloudState(user.id);

      if (!result?.app_state) {
        setMessage('No cloud backup exists for this account yet.');
        return;
      }

      onApplyRemoteState(result.app_state);
      setLastSyncedAt(result.updated_at ?? null);
      setMessage('Cloud data downloaded onto this device.');
    } catch (error) {
      console.error('Failed to download cloud state:', error);
      setMessage('Download failed. Check your Supabase setup.');
    } finally {
      setIsBusy(false);
    }
  };

  return {
    isBusy,
    isConfigured: configured,
    lastSyncedAt,
    message,
    pullFromCloud,
    pushToCloud,
    signIn,
    signOut,
    user,
  };
}
