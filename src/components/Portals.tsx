import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { PORTALS } from '../config';
import { Button, Card } from './ui';

/** Buttons that open the existing APS Dashboard / Parent Portal websites in the in-app browser. */
export function PortalLinks() {
  const { can } = useAuth();
  const links = [
    can('portal.dashboard.open') && PORTALS.dashboard,
    can('portal.parent.open') && PORTALS.parent,
  ].filter(Boolean) as { title: string; url: string }[];
  if (!links.length) return null;
  return (
    <Card title="Portals">
      <View style={{ gap: 10 }}>
        {links.map((p, i) => (
          <Button
            key={p.title}
            label={`Open ${p.title}`}
            variant={i === 0 ? 'primary' : 'outline'}
            onPress={() => { void WebBrowser.openBrowserAsync(p.url); }}
          />
        ))}
      </View>
    </Card>
  );
}
