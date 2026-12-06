import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChatBubble from '../components/ChatBubble';
import Composer from '../components/Composer';
import TypingIndicator from '../components/TypingIndicator';
import { APP_NAME, INTRO_MESSAGE, QUICK_PROMPTS } from '../constants/chat';
import { colors, radii, spacing } from '../constants/theme';
import { requestChatCompletion } from '../services/chatApi';
import { createMessage, serializeMessages } from '../utils/messages';

export default function ChatScreen() {
  const [messages, setMessages] = useState([INTRO_MESSAGE]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef(null);

  async function handleSend(content) {
    const userMessage = createMessage('user', content);
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setError('');
    setIsSending(true);

    try {
      const assistantMessage = await requestChatCompletion(serializeMessages(nextMessages));
      setMessages((currentMessages) => [
        ...currentMessages,
        createMessage('assistant', assistantMessage.content),
      ]);
    } catch (requestError) {
      setError(requestError.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSending(false);
    }
  }

  function resetChat() {
    setMessages([INTRO_MESSAGE]);
    setError('');
  }

  function scrollToEnd() {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }

  const hasConversation = messages.some((message) => !message.isIntro);

  return (
    <SafeAreaView edges={['top', 'right', 'bottom', 'left']} style={styles.safeArea}>
      <View pointerEvents="none" style={styles.backdrop}>
        <View style={styles.topPlane} />
        <View style={styles.cyanBeam} />
        <View style={styles.magentaBeam} />
        <View style={styles.gridLineOne} />
        <View style={styles.gridLineTwo} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.header}>
          <View style={styles.titleGroup}>
            <View style={styles.brandMark}>
              <Text style={styles.brandGlyph}>AI</Text>
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.kicker}>Personal AI assistant</Text>
              <Text style={styles.title}>{APP_NAME}</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start a new chat"
            onPress={resetChat}
            style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
          >
            <Text style={styles.clearIcon}>+</Text>
            <Text style={styles.clearText}>New</Text>
          </Pressable>
        </View>

        <View style={styles.signalBar}>
          <View style={styles.signalPill}>
            <View style={styles.statusDot} />
            <Text style={styles.signalText}>Online</Text>
          </View>
          <View style={[styles.signalPill, styles.signalPillAlt]}>
            <Text style={styles.signalTextAlt}>Groq powered</Text>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ChatBubble message={item} />}
          contentContainerStyle={styles.messageList}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={
            <>
              {!hasConversation && (
                <View style={styles.promptWrap}>
                  {QUICK_PROMPTS.map((prompt, index) => (
                    <Pressable
                      key={prompt}
                      accessibilityRole="button"
                      disabled={isSending}
                      onPress={() => handleSend(prompt)}
                      style={({ pressed }) => [
                        styles.promptChip,
                        pressed && !isSending && styles.pressed,
                      ]}
                    >
                      <View
                        style={[
                          styles.promptAccent,
                          index % 2 === 1 && styles.promptAccentAlt,
                        ]}
                      />
                      <Text style={styles.promptText}>{prompt}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
              {isSending ? <TypingIndicator /> : null}
            </>
          }
          onContentSizeChange={scrollToEnd}
          onLayout={scrollToEnd}
        />

        <Composer disabled={isSending} onSend={handleSend} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  topPlane: {
    backgroundColor: colors.backgroundElevated,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    height: 210,
    left: -48,
    opacity: 0.96,
    position: 'absolute',
    right: -48,
    top: -72,
    transform: [{ rotate: '-5deg' }],
  },
  cyanBeam: {
    backgroundColor: colors.accent,
    height: 2,
    left: -36,
    opacity: 0.62,
    position: 'absolute',
    right: -36,
    top: 96,
    transform: [{ rotate: '-5deg' }],
  },
  magentaBeam: {
    backgroundColor: colors.accentAlt,
    height: 2,
    left: -20,
    opacity: 0.42,
    position: 'absolute',
    right: 88,
    top: 124,
    transform: [{ rotate: '-5deg' }],
  },
  gridLineOne: {
    backgroundColor: colors.border,
    height: 1,
    left: spacing.lg,
    opacity: 0.5,
    position: 'absolute',
    right: spacing.lg,
    top: 184,
  },
  gridLineTwo: {
    backgroundColor: colors.border,
    bottom: 96,
    left: spacing.lg,
    opacity: 0.28,
    position: 'absolute',
    top: 220,
    width: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  titleGroup: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    minWidth: 0,
  },
  brandMark: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    marginRight: spacing.md,
    shadowColor: colors.accent,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    width: 48,
  },
  brandGlyph: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
  },
  brandCopy: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    color: colors.accentLime,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    marginTop: 2,
  },
  clearButton: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderColor: 'rgba(255, 61, 215, 0.36)',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  clearIcon: {
    color: colors.accentAlt,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 22,
  },
  clearText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  signalBar: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  signalPill: {
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderColor: colors.borderStrong,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 30,
    paddingHorizontal: spacing.md,
  },
  signalPillAlt: {
    backgroundColor: colors.accentAltSoft,
    borderColor: 'rgba(255, 61, 215, 0.34)',
  },
  statusDot: {
    backgroundColor: colors.accentLime,
    borderRadius: radii.pill,
    height: 7,
    shadowColor: colors.accentLime,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 8,
    width: 7,
  },
  signalText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  signalTextAlt: {
    color: colors.accentAlt,
    fontSize: 12,
    fontWeight: '800',
  },
  errorBanner: {
    backgroundColor: colors.errorSoft,
    borderColor: 'rgba(255, 138, 138, 0.34)',
    borderRadius: radii.md,
    borderWidth: 1,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  errorText: {
    color: colors.error,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  messageList: {
    paddingBottom: spacing.xl,
    paddingTop: spacing.lg,
  },
  promptWrap: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  promptChip: {
    alignItems: 'center',
    backgroundColor: 'rgba(13, 20, 40, 0.88)',
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 58,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    shadowColor: colors.accentViolet,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
  },
  promptAccent: {
    backgroundColor: colors.accent,
    borderRadius: radii.pill,
    height: 28,
    width: 3,
  },
  promptAccentAlt: {
    backgroundColor: colors.accentAlt,
  },
  promptText: {
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  pressed: {
    opacity: 0.72,
  },
});
