import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  Platform,
  KeyboardAvoidingView,
  View,
  Text,
  FlatList,
  TextInput,
  Button,
} from "react-native";
import { Session } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import dayjs from "dayjs";

// Redux
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMessagesThunk,
  sendMessageThunk,
  liveInsertMessage,
  liveUpdateMessage,
  liveDeleteMessage,
} from "../../redux/messages/messagesSlice";

export default function MessagePage() {
  const dispatch = useDispatch();

  // Redux state
  const messages = useSelector((state: any) => state.messages.items);

  // Local state
  const [session, setSession] = useState<Session | null>(null);
  const [input, setInput] = useState("");

  // === ON LOAD ===
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        setSession(session);
      })
      .catch((err) => console.error("Error get session:", err));

    // Load awal dari database
    dispatch(fetchMessagesThunk());

    // Live update dari Supabase
    const channel = supabase
      .channel("messages-channel")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "message" },
        (payload) => dispatch(liveInsertMessage(payload.new))
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "message" },
        (payload) => dispatch(liveUpdateMessage(payload.new))
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "message" },
        (payload) => dispatch(liveDeleteMessage(payload.old.id))
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // === SEND MESSAGE ===
  const sendMessage = () => {
    if (!input.trim()) return;

    dispatch(
      sendMessageThunk({
        user_id: session?.user.id,
        message: input,
        email: session?.user.email,
      })
    );

    setInput("");
  };

  // === RENDER BUBBLE ===
  const renderMessage = ({ item }: any) => {
    const isMe = item.user_id === session?.user.id;

    return (
      <View
        style={{
          alignSelf: isMe ? "flex-end" : "flex-start",
          backgroundColor: isMe ? "#DCF8C6" : "#ECECEC",
          padding: 10,
          marginVertical: 4,
          borderRadius: 10,
          maxWidth: "75%",
        }}
      >
        <Text className="text-[14px]">{item.email}</Text>
        <Text className="text-[16px]">{item.message}</Text>
        <Text className="text-[10px] text-neutral-500 mt-1 text-right">
          {dayjs(item.created_at).format("HH:mm")}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
    >
      <SafeAreaView style={{ flex: 1, padding: 16 }}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          inverted
          renderItem={renderMessage}
          contentContainerStyle={{ paddingVertical: 10 }}
        />

        {/* INPUT */}
        <View className="flex-row items-center border-t border-neutral-200 py-2">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Type a message..."
            className="flex-1 border border-neutral-300 rounded-2xl px-3 py-2 mr-2"
          />
          <Button title="Send" onPress={sendMessage} />
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
