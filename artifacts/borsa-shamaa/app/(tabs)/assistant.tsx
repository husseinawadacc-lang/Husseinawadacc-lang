import { fetch } from "expo/fetch";
import { Feather } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

let msgCounter = 0;
function genId(): string {
  msgCounter++;
  return `msg-${Date.now()}-${msgCounter}-${Math.random().toString(36).slice(2, 9)}`;
}

function getApiBase(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return "";
}

const SUGGESTED_QUESTIONS = [
  "ما هي أفضل أسهم البنوك الآن؟",
  "اشرح لي مؤشر RSI",
  "كيف أقرأ إشارات الشراء والبيع؟",
  "ما هو الفرق بين EGX30 و EGX70؟",
];

function TypingIndicator({ colors }: { colors: ReturnType<typeof useColors> }) {
  return (
    <View style={[styles.bubbleRow, { justifyContent: "flex-start" }]}>
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <Text style={styles.avatarText}>ش</Text>
      </View>
      <View
        style={[styles.bubble, styles.assistantBubble, { backgroundColor: colors.card }]}
      >
        <Text style={[styles.dotsText, { color: colors.mutedForeground }]}>
          يكتب...
        </Text>
      </View>
    </View>
  );
}

function MessageBubble({
  message,
  colors,
}: {
  message: Message;
  colors: ReturnType<typeof useColors>;
}) {
  const isUser = message.role === "user";
  return (
    <View
      style={[
        styles.bubbleRow,
        { justifyContent: isUser ? "flex-end" : "flex-start" },
      ]}
    >
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>ش</Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: colors.primary }]
            : [styles.assistantBubble, { backgroundColor: colors.card }],
          { maxWidth: "78%" },
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            { color: isUser ? "#000" : colors.foreground },
          ]}
        >
          {message.content}
        </Text>
      </View>
      {isUser && (
        <View style={[styles.avatar, { backgroundColor: colors.muted }]}>
          <Feather name="user" size={16} color={colors.mutedForeground} />
        </View>
      )}
    </View>
  );
}

export default function AssistantScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const inputRef = useRef<TextInput>(null);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    setInputText("");

    const currentMessages = [...messages];
    const userMsg: Message = { id: genId(), role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);
    setShowTyping(true);

    try {
      const base = getApiBase();
      const chatHistory = [
        ...currentMessages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: trimmed },
      ];

      const response = await fetch(`${base}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({ messages: chatHistory }),
      });

      if (!response.ok) throw new Error("Failed to get response");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let fullContent = "";
      let buffer = "";
      let assistantAdded = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              fullContent += parsed.content;
              if (!assistantAdded) {
                setShowTyping(false);
                setMessages((prev) => [
                  ...prev,
                  { id: genId(), role: "assistant", content: fullContent },
                ]);
                assistantAdded = true;
              } else {
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    ...updated[updated.length - 1],
                    content: fullContent,
                  };
                  return updated;
                });
              }
            }
          } catch {}
        }
      }
    } catch {
      setShowTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: genId(),
          role: "assistant",
          content: "عذراً، حدث خطأ. حاول مرة أخرى.",
        },
      ]);
    } finally {
      setIsStreaming(false);
      setShowTyping(false);
    }
  }

  const reversedMessages = [...messages].reverse();

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={[styles.headerAvatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.headerAvatarText}>ش</Text>
        </View>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            شيماء AI
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            مساعدك في البورصة المصرية
          </Text>
        </View>
        <View style={[styles.onlineDot, { backgroundColor: "#2ECC71" }]} />
      </View>

      {messages.length === 0 && (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.emptyAvatarText}>ش</Text>
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            أهلاً! أنا شيماء AI
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            اسألني عن أي سهم في البورصة المصرية أو استراتيجيات الاستثمار
          </Text>
          <View style={styles.suggestionsGrid}>
            {SUGGESTED_QUESTIONS.map((q) => (
              <Pressable
                key={q}
                style={[styles.suggestionChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => sendMessage(q)}
              >
                <Text style={[styles.suggestionText, { color: colors.foreground }]}>
                  {q}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <FlatList
        data={reversedMessages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble message={item} colors={colors} />
        )}
        inverted={messages.length > 0}
        ListHeaderComponent={showTyping ? <TypingIndicator colors={colors} /> : null}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        style={{ flex: 1 }}
      />

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 8,
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              color: colors.foreground,
              borderColor: colors.border,
            },
          ]}
          placeholder="اسأل عن البورصة..."
          placeholderTextColor={colors.mutedForeground}
          value={inputText}
          onChangeText={setInputText}
          multiline
          textAlign="right"
          blurOnSubmit={false}
          onSubmitEditing={() => {
            sendMessage(inputText);
            inputRef.current?.focus();
          }}
          editable={!isStreaming}
        />
        <Pressable
          style={[
            styles.sendButton,
            {
              backgroundColor:
                inputText.trim() && !isStreaming ? colors.primary : colors.muted,
            },
          ]}
          onPress={() => {
            sendMessage(inputText);
            inputRef.current?.focus();
          }}
          disabled={!inputText.trim() || isStreaming}
        >
          <Feather
            name="send"
            size={18}
            color={inputText.trim() && !isStreaming ? "#000" : colors.mutedForeground}
            style={{ transform: [{ scaleX: -1 }] }}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  headerAvatarText: { fontSize: 18, fontWeight: "700", color: "#000" },
  headerTitle: { fontSize: 16, fontWeight: "700", textAlign: "right" },
  headerSub: { fontSize: 12, textAlign: "right" },
  onlineDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  emptyContainer: {
    position: "absolute",
    top: 120,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 24,
    zIndex: 1,
  },
  emptyAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyAvatarText: { fontSize: 32, fontWeight: "700", color: "#000" },
  emptyTitle: { fontSize: 20, fontWeight: "700", marginBottom: 8, textAlign: "center" },
  emptySubtitle: { fontSize: 14, textAlign: "center", lineHeight: 22, marginBottom: 24 },
  suggestionsGrid: { width: "100%", gap: 10 },
  suggestionChip: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  suggestionText: { fontSize: 14, textAlign: "right" },
  listContent: { padding: 12 },
  bubbleRow: {
    flexDirection: "row-reverse",
    marginVertical: 4,
    alignItems: "flex-end",
    gap: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: { fontSize: 14, fontWeight: "700", color: "#000" },
  bubble: { borderRadius: 16, padding: 12 },
  userBubble: { borderBottomRightRadius: 4 },
  assistantBubble: { borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, lineHeight: 22, textAlign: "right" },
  dotsText: { fontSize: 14 },
  inputContainer: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 120,
    textAlign: "right",
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
