import React, { useState } from "react";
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
import axios from "axios";
import { router } from "expo-router";
import { baseurl } from "../_layout";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!name || !mobile || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    if (name.length < 2) {
      Alert.alert("Error", "Name must be at least 2 characters");
      return;
    }
    if (mobile.length !== 10) {
      Alert.alert("Error", "Enter a valid 10-digit mobile number");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(
        baseurl,
        new URLSearchParams({
          tag: "driver-register", 
          name,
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
        Alert.alert(
          "Registration Successful",
          "Your account has been created. Please login."
        );
        router.replace("/Login"); // or router.push("/Login")
      } else {
        Alert.alert("Error", response.data.message || "Registration failed");
      }
    } catch (error) {
      Alert.alert("Error", "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginRedirect = () => {
    router.push("/Login");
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

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Register as a driver to join the fleet.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Full Name</Text>
          <View style={styles.inputContainer}>
            <Feather name="user" size={20} color="#6B7280" />
            <TextInput
              placeholder="Enter your full name"
              placeholderTextColor="#9CA3AF"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
          </View>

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
              placeholder="Enter password (min 6 characters)"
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

          <TouchableOpacity
            style={styles.loginContainer}
            onPress={handleLoginRedirect}
          >
            <Text style={styles.loginText}>
              Already have an account?{" "}
              <Text style={styles.loginLink}>Login</Text>
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleRegister}
            disabled={loading}
            style={styles.buttonWrapper}
          >
            <LinearGradient
              colors={["#2F64D6", "#1E49A6"]}
              style={[styles.registerButton, loading && styles.buttonDisabled]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.registerButtonText}>
                {loading ? "Registering..." : "Register"}
              </Text>
              {!loading && (
                <Feather name="user-plus" size={20} color="#fff" />
              )}
            </LinearGradient>
          </TouchableOpacity>


          <Text style={styles.terms}>
            By registering you agree to RouteGuard&apos;s{" "}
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
  loginContainer: {
    alignSelf: "center",
    marginVertical: 12,
  },
  loginText: {
    fontSize: 15,
    color: "#6B7280",
  },
  loginLink: {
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
  registerButton: {
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 20,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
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