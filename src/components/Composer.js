import { useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radii, spacing } from '../constants/theme';

export default function Composer({ disabled, onSend }) {
  const [value, setValue] = useState('');
  const canSend = value.trim().length > 0 && !disabled;

  function handleSend() {
    const message = value.trim();

    if (!message || disabled) {
      return;
    }

    setValue('');
    Keyboard.dismiss();
    onSend(message);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.inputShell}>
        <TextInput
          multiline
          editable={!disabled}
          keyboardAppearance="dark"
          placeholder="Ask ECHO anything"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          value={value}
          onChangeText={setValue}
          style={styles.input}
          textAlignVertical="top"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          disabled={!canSend}
          onPress={handleSend}
          style={({ pressed }) => [
            styles.sendButton,
            !canSend && styles.sendButtonDisabled,
            pressed && canSend && styles.sendButtonPressed,
          ]}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'rgba(5, 7, 18, 0.96)',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? spacing.lg : spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  inputShell: {
    alignItems: 'flex-end',
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: colors.accent,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
  },
  input: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    maxHeight: 120,
    minHeight: 40,
    paddingBottom: spacing.sm,
    paddingTop: Platform.OS === 'ios' ? spacing.sm : 0,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    borderColor: 'rgba(244, 250, 255, 0.28)',
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    shadowColor: colors.accent,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.38,
    shadowRadius: 12,
  },
  sendButtonDisabled: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    shadowOpacity: 0,
  },
  sendButtonPressed: {
    opacity: 0.82,
  },
  sendText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
  },
});
