import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/auth';
import { useTheme } from '@/hooks/use-theme';
import { Button } from '@/components/ui/button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';

/** Shown after discovery when a token can see more than one Cloudflare account. */
export default function AccountSelectScreen() {
  const { accounts, permissions, selectAccount } = useAuth();
  const { colors } = useTheme();
  const { t } = useTranslation();

  const granted = permissions
    ? Object.entries(permissions)
      .filter(([, allowed]) => allowed === true)
      .map(([name]) => name)
    : [];

  const choose = (id: string) => {
    selectAccount(id);
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{t('accounts.select')}</Text>
        <Text style={[styles.hint, { color: colors.textSecondary }]}>{t('accounts.select_hint')}</Text>

        {accounts.map((account) => (
          <TouchableOpacity
            key={account.id}
            onPress={() => choose(account.id)}
            accessibilityRole="button"
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}
          >
            <Text style={[styles.name, { color: colors.text }]}>{account.name}</Text>
            <Text style={[styles.id, { color: colors.textTertiary }]}>
              {account.id.slice(0, 8)}…{account.id.slice(-4)}
            </Text>
            {granted.length > 0 && (
              <Text style={[styles.permissions, { color: colors.textSecondary }]}>
                {t('accounts.permissions')}: {granted.join(', ')}
              </Text>
            )}
          </TouchableOpacity>
        ))}

        {accounts.length === 0 && (
          <Text style={[styles.hint, { color: colors.error }]}>{t('common.error')}</Text>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button title={t('common.retry')} onPress={() => router.replace('/login')} size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.xl, gap: Spacing.sm },
  title: { fontSize: 24, fontWeight: '600', letterSpacing: -0.4 },
  hint: { fontSize: FontSize.md, lineHeight: 22 },
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  name: { fontSize: FontSize.lg, fontWeight: '600' },
  id: { fontSize: FontSize.sm },
  permissions: { fontSize: FontSize.sm, marginTop: Spacing.xs },
  footer: { padding: Spacing.xl },
});
