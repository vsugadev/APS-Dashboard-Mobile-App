import { useState } from 'react';
import { View } from 'react-native';
import { ModuleTile } from '../../components/ModuleTile';
import { Card } from '../../components/ui';
import { modulesFor } from '../../modules/registry';
import { useAuth } from '../../auth/AuthContext';
import { RoleBadge, Screen, Title } from '../../components/ui';
import { AdminDashboard, LeadershipDashboard, ParentDashboard, StudentDashboard, TeacherDashboard } from '../../dashboards';

export default function Home() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  if (!user) return null;

  const first = user.name.split(' ')[0];
  const subtitle = [user.schoolName, user.className].filter(Boolean).join(' · ');

  let body;
  switch (user.role) {
    case 'admin': body = <AdminDashboard />; break;
    case 'hm':
    case 'vp': body = <LeadershipDashboard />; break;
    case 'teacher': body = <TeacherDashboard />; break;
    case 'student': body = <StudentDashboard />; break;
    case 'parent': body = <ParentDashboard />; break;
  }

  return (
    <Screen refreshing={false} onRefresh={() => setRefreshKey((k) => k + 1)}>
      <Title subtitle={subtitle}>{`Hello, ${first}`}</Title>
      <RoleBadge role={user.role} />
      <Card title="Quick access">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {modulesFor(user.role).slice(0, 6).map((m) => <ModuleTile key={m.id} m={m} compact />)}
        </View>
      </Card>
      {/* Changing the key remounts the dashboard, which reloads every section. */}
      <RefreshScope key={refreshKey}>{body}</RefreshScope>
    </Screen>
  );
}

function RefreshScope({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
