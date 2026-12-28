import React, { useEffect } from "react";
import { View, Text, StyleSheet, Animated, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const progress = new Animated.Value(0);

  useEffect(() => {
    Animated.timing(progress, {
      toValue: width * 0.18,
      duration: 2200,
      useNativeDriver: false,
    }).start();
    const timer = setTimeout(() => {
      router.replace("/Login");
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient colors={["#2F64D6", "#1E49A6"]} style={styles.container}>
      <View style={styles.centerContainer}>
        <View style={styles.iconContainer}>
          <Feather name="shield" size={52} color="#fff" />
        </View>
        <Text style={styles.title}>RouteGuard</Text>
        <Text style={styles.subtitle}>Smart routes. Safer deliveries.</Text>
      </View>

      <View style={styles.bottomContainer}>
        <View style={styles.progressBackground}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progress,
              },
            ]}
          />
        </View>

        <Text style={styles.loading}>Loading your deliveries...</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 90,
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  iconContainer: {
    width: 86,
    height: 86,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 28,
  },

  title: {
    color: "#fff",
    fontSize: 27,
    fontWeight: "700",
  },

  subtitle: {
    marginTop: 10,
    color: "rgba(255,255,255,0.85)",
    fontSize: 15,
    fontWeight: "500",
  },

  bottomContainer: {
    alignItems: "center",
  },

  progressBackground: {
    width: 96,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    overflow: "hidden",
  },

  progressFill: {
    height: 4,
    backgroundColor: "#fff",
    borderRadius: 20,
  },

  loading: {
    color: "rgba(255,255,255,0.8)",
    marginTop: 14,
    fontSize: 13,
  },
});
