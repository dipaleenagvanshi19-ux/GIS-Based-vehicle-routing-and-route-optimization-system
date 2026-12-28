import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SecureStore from "expo-secure-store";

type HeaderProps = {
  title?: string;
  showBack?: boolean;
  showLogout?: boolean;
  gradient?: boolean;
};

export default function Header({
  title = "RouteGuard",
  showBack = false,
  showLogout = false,
  gradient = true,
}: HeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync("driver");
    await SecureStore.deleteItemAsync("vehicle");
    router.replace("/Login");
  };

  const content = (
    <View style={styles.header}>
      <View style={styles.left}>
        {showBack ? (
          <TouchableOpacity onPress={() => router.back()}>
            <Feather
              name="arrow-left"
              size={24}
              color={gradient ? "#fff" : "#111"}
            />
          </TouchableOpacity>
        ) : (
          <Feather
            name="shield"
            size={28}
            color={gradient ? "#fff" : "#2F64D6"}
          />
        )}

        <Text
          style={[
            styles.title,
            { color: gradient ? "#fff" : "#111" },
          ]}
        >
          {title}
        </Text>
      </View>

      <View>
        {showLogout && (
          <TouchableOpacity onPress={handleLogout}>
            <Feather
              name="log-out"
              size={24}
              color={gradient ? "#fff" : "#111"}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (gradient) {
    return (
      <>
        <StatusBar style="light" backgroundColor="#2F64D6" />
        <LinearGradient
          colors={["#2F64D6", "#1E49A6"]}
          style={styles.gradient}
        >
          {content}
        </LinearGradient>
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" backgroundColor="#fff" />
      <View style={styles.whiteHeader}>{content}</View>
    </>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  whiteHeader: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  header: {
    height: 100,
    paddingTop: 30,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginLeft: 12,
  },
});