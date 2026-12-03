import { StyleSheet, View, Text, ScrollView, Linking } from 'react-native';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Icon, IconName } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';
import { Card } from '@/components/ui/card';
import { SectionHeader } from '@/components/ui/section-header';
import { Banner, Group, ListRow } from '@/components/ui/kit';
import { Spacing, FontSize } from '@/constants/theme';
import { CURRENT_VERSION } from '@/services/version-check';

interface LinkItem {
  icon: IconName;
  label: string;
  value: string;
  url: string;
}

const REPOSITORY = 'https://github.com/habibbrox2/CloudflarePilot';

const PROJECT_LINKS: LinkItem[] = [
  { icon: 'code', label: 'Repository', value: 'habibbrox2/CloudflarePilot', url: REPOSITORY },
  { icon: 'info', label: 'Issues', value: 'Report a problem', url: `${REPOSITORY}/issues/new` },
  {
    icon: 'shield',
    label: 'Privacy',
    value: 'How data is handled',
    url: `${REPOSITORY}/blob/main/docs/legal/privacy-policy.md`,
  },
];

const APP_LINKS: LinkItem[] = [
  { icon: 'code', label: 'Source code', value: 'github.com/habibbrox2/CloudflarePilot', url: REPOSITORY },
  { icon: 'info', label: 'License', value: 'MIT', url: 'https://opensource.org/licenses/MIT' },
  {
    icon: 'shield',
    label: 'Third-party notices',
    value: 'Dependency licenses',
    url: `${REPOSITORY}/blob/main/THIRD_PARTY_NOTICES.md`,
  },
];

export default function AboutScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const open = (url: string) => Linking.openURL(url).catch(() => {});

  return (
    <>
      <Stack.Screen options={{ title: t('about.title'), headerShown: true }} />
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* The app */}
        <Card style={styles.centerCard}>
          <View style={[styles.logo, { backgroundColor: colors.surfaceSecondary }]}>
            <Icon name="cloudflare" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>CloudflarePilot</Text>
          <Text style={[styles.appVersion, { color: colors.textTertiary }]}>v{CURRENT_VERSION}</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>{t('about.app_tagline')}</Text>
        </Card>

        {/* Project links */}
        <SectionHeader title={t('about.project')} />
        <Group>
          {PROJECT_LINKS.map((link) => (
            <ListRow
              key={link.url}
              icon={link.icon}
              title={link.label}
              subtitle={link.value}
              onPress={() => open(link.url)}
            />
          ))}
        </Group>

        {/* Licensing */}
        <SectionHeader title="Licensing" />
        <Group>
          {APP_LINKS.map((link) => (
            <ListRow
              key={link.url}
              icon={link.icon}
              title={link.label}
              subtitle={link.value}
              onPress={() => open(link.url)}
            />
          ))}
        </Group>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Banner tone="warning" message={t('about.disclaimer')} />
        </View>

        <Text style={[styles.copyright, { color: colors.textTertiary }]}>
          © 2026 CloudflarePilot contributors · MIT License
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

  centerCard: { alignItems: 'center', gap: 4, paddingVertical: Spacing.xl },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  appName: { fontSize: FontSize.xl, fontWeight: '500', letterSpacing: -0.2 },
  appVersion: { fontSize: FontSize.sm },
  body: { fontSize: FontSize.sm, lineHeight: 19, textAlign: 'center', marginTop: Spacing.sm },

  disclaimer: { marginTop: Spacing.xl },
  copyright: { textAlign: 'center', fontSize: FontSize.xs, marginTop: Spacing.lg },
});
