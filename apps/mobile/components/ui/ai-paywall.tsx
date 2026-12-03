import { StyleSheet, View, Text, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';
import * as aiSub from '@/services/ai-subscription';
import { Spacing, FontSize, Radius, CF } from '@/constants/theme';

interface AiQuotaSheetProps {
  visible: boolean;
  onClose: () => void;
  /** kept for call sites that distinguish hitting the limit from browsing */
  reason?: 'quota' | 'browse';
  onSubscribed?: () => void;
}

/**
 * CloudflarePilot does not sell an AI subscription. The upstream component was
 * a purchase sheet with reward-ad top-ups; this build replaces it with a plain
 * quota notice so the same call sites keep working without billing or ads.
 */
export function AiPaywall({ visible, onClose, reason = 'browse' }: AiQuotaSheetProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { quota } = aiSub.useAiQuota();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('common.dismiss')}
          >
            <Icon name="close" size={22} color={colors.textSecondary} />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={[styles.badge, { backgroundColor: CF.orange + '18' }]}>
              <Icon name="sparkles" size={30} color={CF.orange} />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>{t('ai_plan.title')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {reason === 'quota' ? t('ai_plan.subtitle_quota') : t('ai_plan.subtitle')}
            </Text>

            {quota && (
              <View style={[styles.quotaBar, { backgroundColor: colors.surfaceSecondary }]}>
                <Text style={[styles.quotaText, { color: colors.textSecondary }]}>
                  {t('ai_plan.usage', { used: quota.used, limit: quota.limit })}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.cta, { backgroundColor: CF.orange }]}
              onPress={onClose}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <Text style={styles.ctaText}>{t('common.dismiss')}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    maxHeight: '90%',
  },
  closeBtn: { position: 'absolute', right: Spacing.lg, top: Spacing.lg, zIndex: 2, padding: 4 },
  badge: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: { fontSize: FontSize.xxl, fontWeight: '600', textAlign: 'center' },
  subtitle: {
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  quotaBar: {
    alignSelf: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    marginTop: Spacing.md,
  },
  quotaText: { fontSize: FontSize.xs, fontWeight: '600' },
  cta: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: Radius.full,
    marginTop: Spacing.xl,
  },
  ctaText: { color: '#FFF', fontSize: FontSize.md, fontWeight: '600' },
});
