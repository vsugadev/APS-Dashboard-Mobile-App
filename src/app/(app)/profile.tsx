import { useAuth } from '../../auth/AuthContext';
import { PortalLinks } from '../../components/Portals';
import { Button, Card, RoleBadge, Row, Screen, Title } from '../../components/ui';
import { USE_MOCK } from '../../config';
import { ROLE_LABELS } from '../../types';
import Constants from 'expo-constants';

export default function Profile() {
  const { user, signOut } = useAuth();
  if (!user) return null;
  return (
    <Screen>
      <Title>Profile</Title>
      <Card>
        <RoleBadge role={user.role} />
        <Row title="Name" right={user.name} />
        <Row title="Email" right={user.email} />
        <Row title="Role" right={ROLE_LABELS[user.role]} />
        {user.schoolName ? <Row title="School" right={user.schoolName} /> : null}
        {user.className ? <Row title="Class" right={user.className} /> : null}
        <Row title="App version" right={`${Constants.expoConfig?.version ?? ''}${USE_MOCK ? ' (demo data)' : ''}`} />
      </Card>
      <PortalLinks />
      <Button label="Sign out" variant="outline" onPress={() => { void signOut(); }} />
    </Screen>
  );
}
