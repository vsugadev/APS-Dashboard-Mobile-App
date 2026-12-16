import { Text, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { ModuleTile } from '../../components/ModuleTile';
import { Screen, Title } from '../../components/ui';
import { GROUP_ORDER, describe, modulesFor } from '../../modules/registry';
import { useTheme } from '../../theme';

export default function Modules() {
  const t = useTheme();
  const { user } = useAuth();
  if (!user) return null;
  const mods = modulesFor(user.role);
  return (
    <Screen>
      <Title subtitle={`${mods.length} modules available to you`}>Modules</Title>
      {GROUP_ORDER.map((g) => {
        const list = mods.filter((m) => m.group === g);
        if (!list.length) return null;
        return (
          <View key={g} style={{ gap: 10 }}>
            <Text style={{ color: t.muted, fontWeight: '700', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>{g}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {list.map((m) => <ModuleTile key={m.id} m={m} subtitle={describe(m, user.role)} />)}
            </View>
          </View>
        );
      })}
    </Screen>
  );
}
