import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
} from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import { router } from "expo-router";
import Header from "@/components/Header";
import axios from "axios";
import { baseurl } from "../_layout";

type Vehicle = "bike" | "mini-truck" | "truck";

export default function VehicleSelection() {
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!selected) {
      Alert.alert("Selection Required", "Please select a vehicle type.");
      return;
    }

    if (!vehicleNumber.trim()) {
      Alert.alert("Vehicle Number Required", "Please enter vehicle number.");
      return;
    }

    try {
      setLoading(true);

      const driverData = await SecureStore.getItemAsync("driver");

      if (!driverData) {
        Alert.alert("Error", "Driver information not found.");
        return;
      }

      const driver = JSON.parse(driverData);

      const formattedVehicleNumber = vehicleNumber.trim().toUpperCase();

      const response = await axios.post(
        baseurl,
        new URLSearchParams({
          tag: "update-driver-vehicle",
          driver_id: String(driver.id),
          vehicle_type: selected,
          vehicle_number: formattedVehicleNumber,
        }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      if (response.data.success) {
        const updatedDriver = {
          ...driver,
          vehicle_type: selected,
          vehicle_number: formattedVehicleNumber,
        };

        await SecureStore.setItemAsync("driver", JSON.stringify(updatedDriver));

        Alert.alert("Success", "Vehicle details saved successfully.", [
          {
            text: "Continue",
            onPress: () => {
              router.replace("/(driver)/Dashboard");
            },
          },
        ]);
      } else {
        Alert.alert(
          "Error",
          response.data.message || "Failed to save vehicle details.",
        );
      }
    } catch (error) {
      console.error("Vehicle update error:", error);
      Alert.alert("Error", "Unable to save vehicle details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.safeArea}>
      <Header />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topSection}>
          <Text style={styles.title}>Select your vehicle</Text>

          <Text style={styles.subtitle}>
            Choose your vehicle type and enter its registration number.
          </Text>
        </View>

        <View style={styles.optionsContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.option,
              selected === "bike" && styles.optionSelected,
            ]}
            onPress={() => setSelected("bike")}
          >
            <View
              style={[
                styles.iconBox,
                selected === "bike" && styles.iconBoxSelected,
              ]}
            >
              <MaterialCommunityIcons
                name="motorbike"
                size={27}
                color={selected === "bike" ? "#2F64D6" : "#6B7280"}
              />
            </View>

            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Bike</Text>

              <Text style={styles.optionDesc}>
                Suitable for light parcels and faster city deliveries.
              </Text>
            </View>

            {selected === "bike" && (
              <Feather
                name="check-circle"
                size={22}
                color="#2F64D6"
                style={styles.checkmark}
              />
            )}
          </TouchableOpacity>

            <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.option,
              selected === "mini-truck" && styles.optionSelected,
            ]}
            onPress={() => setSelected("mini-truck")}
          >
            <View
              style={[
                styles.iconBox,
                selected === "mini-truck" && styles.iconBoxSelected,
              ]}
            >
              <Feather
                name="truck"
                size={27}
                color={selected === "mini-truck" ? "#2F64D6" : "#6B7280"}
              />
            </View>

            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Mini-Truck</Text>

              <Text style={styles.optionDesc}>
                Suitable for medium loads with vehicle restrictions.
              </Text>
            </View>

            {selected === "mini-truck" && (
              <Feather
                name="check-circle"
                size={22}
                color="#2F64D6"
                style={styles.checkmark}
              />
            )}
          </TouchableOpacity>

          {/* Truck */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.option,
              selected === "truck" && styles.optionSelected,
            ]}
            onPress={() => setSelected("truck")}
          >
            <View
              style={[
                styles.iconBox,
                selected === "truck" && styles.iconBoxSelected,
              ]}
            >
              <Feather
                name="truck"
                size={27}
                color={selected === "truck" ? "#2F64D6" : "#6B7280"}
              />
            </View>

            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Truck</Text>

              <Text style={styles.optionDesc}>
                Suitable for heavy loads with height, width and weight checks.
              </Text>
            </View>

            {selected === "truck" && (
              <Feather
                name="check-circle"
                size={22}
                color="#2F64D6"
                style={styles.checkmark}
              />
            )}
          </TouchableOpacity>
        </View>

          <View style={styles.vehicleNumberSection}>
          <Text style={styles.inputLabel}>Vehicle Number</Text>

          <View style={styles.inputContainer}>
            <Feather name="credit-card" size={20} color="#6B7280" />

            <TextInput
              style={styles.input}
              placeholder="Enter registration number"
              placeholderTextColor="#9CA3AF"
              value={vehicleNumber}
              onChangeText={setVehicleNumber}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={15}
            />
          </View>

          <Text style={styles.hint}>Example: KA09EF4521</Text>
        </View>

        {/* Continue */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.buttonWrapper, loading && styles.buttonLoading]}
          onPress={handleContinue}
          disabled={loading}
        >
          <LinearGradient
            colors={["#2F64D6", "#1E49A6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.continueButton}
          >
            <Text style={styles.continueText}>
              {loading ? "Saving..." : "Continue"}
            </Text>

            {!loading && <Feather name="arrow-right" size={20} color="#fff" />}
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.bottomText}>
          Vehicle information will be used for route planning.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  scrollView: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 30,
  },

  topSection: {
    marginBottom: 22,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 7,
  },

  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },

  /* Vehicle Cards */

  optionsContainer: {
    width: "100%",
  },

  option: {
    minHeight: 82,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    marginBottom: 12,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    position: "relative",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },

  optionSelected: {
    borderColor: "#2F64D6",
    backgroundColor: "#F3F6FF",
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  iconBoxSelected: {
    backgroundColor: "#E5EDFF",
  },

  optionContent: {
    flex: 1,
    paddingRight: 28,
  },

  optionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },

  optionDesc: {
    fontSize: 12.5,
    lineHeight: 17,
    color: "#6B7280",
  },

  checkmark: {
    position: "absolute",
    right: 12,
    top: 12,
  },

  vehicleNumberSection: {
    marginTop: 8,
    marginBottom: 22,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },

  inputContainer: {
    height: 54,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },

  input: {
    flex: 1,
    marginLeft: 11,
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    paddingVertical: 0,
    letterSpacing: 0.5,
  },

  hint: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 6,
  },

  /* Button */

  buttonWrapper: {
    borderRadius: 14,
    overflow: "hidden",

    shadowColor: "#2F64D6",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 7,
    elevation: 5,
  },

  buttonLoading: {
    opacity: 0.7,
  },

  continueButton: {
    height: 54,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  continueText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginRight: 8,
  },

  bottomText: {
    textAlign: "center",
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 14,
    lineHeight: 18,
  },
});
