import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../constants/theme';

export default function ChatBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.row, isUser ? styles.userRow : styles.assistantRow]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>AI</Text>
        </View>
      )}

      <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
        <Text style={[styles.messageText, isUser ? styles.userText : styles.assistantText]}>
          {message.content}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  assistantRow: {
    justifyContent: 'flex-start',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    borderWidth: 1,
    height: 34,
    justifyContent: 'center',
    marginTop: spacing.xs,
    shadowColor: colors.accent,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    width: 34,
  },
  avatarText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  bubble: {
    borderRadius: radii.lg,
    borderWidth: 1,
    maxWidth: '82%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    shadowOffset: { height: 10, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
  },
  assistantBubble: {
    backgroundColor: colors.assistantBubble,
    borderColor: colors.border,
    borderTopLeftRadius: radii.sm,
    shadowColor: colors.accent,
  },
  userBubble: {
    backgroundColor: colors.userBubble,
    borderColor: 'rgba(255, 61, 215, 0.34)',
    borderTopRightRadius: radii.sm,
    shadowColor: colors.accentViolet,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 23,
  },
  assistantText: {
    color: colors.text,
  },
  userText: {
    color: colors.text,
    fontWeight: '600',
  },
});
