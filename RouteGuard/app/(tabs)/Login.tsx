import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import axios from "axios";
import { router } from "expo-router";
import { baseurl } from "../_layout";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
  const checkLogin = async () => {
    try {
      const driver = await SecureStore.getItemAsync("driver");
      if (driver) {
        router.replace("/(driver)/Dashboard");
      }
    } catch (error) {
        Alert.alert("Error", "Failed to check login status");
    }
  };
  checkLogin();
}, []);

  const handleLogin = async () => {
    if (!mobile || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    if (mobile.length !== 10) {
      Alert.alert("Error", "Enter a valid 10-digit mobile number");
      return;
    }
    try {
      setLoading(true);
      const response = await axios.post(
        baseurl,
        new URLSearchParams({
          tag: "driver-login",
          mobile,
          password,
        }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      if (response.data.success) {
        await SecureStore.setItemAsync(
          "driver",
          JSON.stringify(response.data.driver)
        );
        Alert.alert("Success", "Login Successful");
        router.replace("/(driver)/Dashboard");
      } else {
        Alert.alert("Error", response.data.message || "Invalid credentials");
      }
    } catch (error) {
      Alert.alert("Error", "Network error. Please try again.");
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    router.push("/Register");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <View style={styles.header}>
          <LinearGradient
            colors={["#2F64D6", "#1E49A6"]}
            style={styles.logoWrapper}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Feather name="shield" size={32} color="#fff" />
          </LinearGradient>
          <Text style={styles.appName}>RouteGuard</Text>
        </View>

        <Text style={styles.title}>Welcome back, driver</Text>
        <Text style={styles.subtitle}>
          Sign in to access your fleet dashboard.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Mobile Number</Text>
          <View style={styles.inputContainer}>
            <Feather name="smartphone" size={20} color="#6B7280" />
            <Text style={styles.countryCode}>+91</Text>
            <TextInput
              placeholder="Enter mobile number"
              placeholderTextColor="#9CA3AF"
              keyboardType="number-pad"
              value={mobile}
              onChangeText={setMobile}
              style={styles.input}
              maxLength={10}
            />
          </View>


          <Text style={styles.label}>Password</Text>
          <View style={styles.inputContainer}>
            <Feather name="lock" size={20} color="#6B7280" />
            <TextInput
              placeholder="Enter password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              style={styles.input}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Feather
                name={showPassword ? "eye-off" : "eye"}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.registerContainer} onPress={handleRegister}>
            <Text style={styles.registerText}>
              Don&apos;t have an account? <Text style={styles.registerLink}>Register</Text>
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            style={styles.buttonWrapper}
          >
            <LinearGradient
              colors={["#2F64D6", "#1E49A6"]}
              style={[styles.loginButton, loading && styles.buttonDisabled]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.loginButtonText}>
                {loading ? "Logging in..." : "Login"}
              </Text>
              {!loading && (
                <Feather name="arrow-right" size={20} color="#fff" />
              )}
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.terms}>
            By continuing you agree to RouteGuard&apos;s{" "}
            <Text style={styles.link}>Terms</Text> &{" "}
            <Text style={styles.link}>Privacy Policy</Text>.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 30,
  },
  logoWrapper: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#2F64D6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  appName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginLeft: 14,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 32,
    lineHeight: 22,
  },
  form: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  inputContainer: {
    height: 56,
    borderRadius: 14,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  countryCode: {
    marginHorizontal: 10,
    fontSize: 16,
    fontWeight: "500",
    color: "#111827",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#111827",
    paddingVertical: 0,
  },
  registerContainer: {
    alignSelf: "center",
    marginVertical: 12,
  },
  registerText: {
    fontSize: 15,
    color: "#6B7280",
  },
  registerLink: {
    color: "#2F64D6",
    fontWeight: "700",
  },
  buttonWrapper: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#2F64D6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  loginButton: {
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 20,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 17,
    marginRight: 8,
  },
  terms: {
    marginTop: 24,
    color: "#6B7280",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
  },
  link: {
    color: "#2F64D6",
    fontWeight: "600",
  },
});