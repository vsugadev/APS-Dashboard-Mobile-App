import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { useAuth } from '../../auth/AuthContext';
import type { TabName } from '../../rbac/permissions';
import { useTheme } from '../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: TabName; title: string; icon: IconName; hidden?: boolean }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'classes', title: 'Classes', icon: 'school' },
  { name: 'children', title: 'My Children', icon: 'people-circle' },
  { name: 'modules', title: 'Modules', icon: 'apps' },
  { name: 'notifications', title: 'Alerts', icon: 'notifications' },
  { name: 'profile', title: 'Profile', icon: 'person-circle' },
  // Not in the tab bar; opened from the Modules screen.
  { name: 'people', title: 'People', icon: 'people', hidden: true },
  { name: 'reports', title: 'Reports', icon: 'bar-chart', hidden: true },
  { name: 'module/[id]', title: 'Module', icon: 'apps', hidden: true },
];

export default function AppTabs() {
  const t = useTheme();
  const { canSeeTab } = useAuth();
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.border },
      }}
    >
      {TABS.map((tab) => (
        // A tab the role may not use is removed from the bar AND its route is blocked.
        <Tabs.Protected key={tab.name} guard={canSeeTab(tab.name)}>
          <Tabs.Screen
            name={tab.name}
            options={{
              title: tab.title,
              href: tab.hidden ? null : undefined,
              tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} color={color as string} size={size} />,
            }}
          />
        </Tabs.Protected>
      ))}
    </Tabs>
  );
}
