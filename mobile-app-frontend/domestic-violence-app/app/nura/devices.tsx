// Settings · Signed-in devices
// Nura stays signed in on a phone until someone signs out (decision 2), so if a phone is lost or
// taken, it can be signed out from another device here. It stops working at once.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useAuth } from '@/nura/auth/AuthProvider';
import { Notice, OFFLINE_NOTICE, TabScreen } from '@/nura/components';
import { Button, Content, ListGroup, ListRow, Muted, TopBar } from '@/nura/components/ui';
import { back, startFresh } from '@/nura/navigation';
import { ApiError, endSession, listSessions, type SessionResponse } from '@/services/api';

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'unknown';

export default function DevicesScreen() {
  const { signOut } = useAuth();
  const [sessions, setSessions] = useState<SessionResponse[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [confirm, setConfirm] = useState<number | null>(null);
  // Bumped to load the list again, e.g. after signing a device out
  const [version, setVersion] = useState(0);
  const load = () => setVersion((v) => v + 1);

  useEffect(() => {
    let alive = true;
    listSessions()
      .then((list) => {
        if (!alive) return;
        setSessions(list);
        setOffline(false);
      })
      .catch((error) => {
        if (!alive) return;
        if (error instanceof ApiError && error.status === 401) startFresh('signIn');
        else setOffline(true);
      });
    return () => {
      alive = false;
    };
  }, [version]);

  const end = async (s: SessionResponse) => {
    if (s.current) {
      await signOut();
      return startFresh('signIn');
    }
    try {
      await endSession(s.session_id);
      setConfirm(null);
      load();
    } catch {
      setOffline(true);
    }
  };

  return (
    <TabScreen tab="Settings">
      <TopBar title="Signed-in devices" onBack={back} pill />
      <Content>
        <Muted className="text-[13px] leading-5">
          Nura stays signed in on each of these until it is signed out. If you lose a phone, or someone else has it, sign it out
          here.
        </Muted>
        {offline && <Notice {...OFFLINE_NOTICE} />}
        {sessions === null && !offline && <Muted>Loading…</Muted>}
        {sessions && (
          <ListGroup>
            {sessions.map((s) => (
              <View key={s.session_id}>
                <ListRow
                  leading={{ icon: s.device_name?.includes('Web') ? 'computer' : 'smartphone' }}
                  title={`${s.device_name ?? 'Unknown device'}${s.current ? ' (this one)' : ''}`}
                  sub={`Last used ${when(s.last_used_at)}`}
                  onPress={() => setConfirm(confirm === s.session_id ? null : s.session_id)}
                />
                {confirm === s.session_id && (
                  <View className="gap-2 px-3.5 pb-3.5">
                    <Text className="font-manrope text-[13px] text-nura-on-surface">
                      {s.current ? 'Sign out on this phone?' : 'Sign this device out? Nura stops working on it at once.'}
                    </Text>
                    <Button variant="secondary" onPress={() => end(s)}>
                      Sign out
                    </Button>
                  </View>
                )}
              </View>
            ))}
          </ListGroup>
        )}
      </Content>
    </TabScreen>
  );
}
