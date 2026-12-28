import Header from "@/components/Header";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import * as Location from "expo-location";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { optimizeRoute } from "../../services/routeOptimizer";
import { baseurl } from "../_layout";

const GEOAPIFY_API_KEY = "f47a1481500c4d7db811db71619dd825";

export default function Route() {
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [stops, setStops] = useState<any[]>([]);
  const [driverLocation, setDriverLocation] = useState<any>(null);

  useEffect(() => {
    getCurrentLocation();
    loadExistingRoute();
  }, []);

  const loadExistingRoute = async () => {
    try {
      const driverData = await SecureStore.getItemAsync("driver");
      if (!driverData) {
        return;
      }
      const driver = JSON.parse(driverData);
      const response = await axios.post(
        baseurl,
        new URLSearchParams({
          tag: "get-today-route",
          driver_id: String(driver.id),
        }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      console.log("Existing route:", response.data);
      if (response.data.success && response.data.route) {
        const route = response.data.route;
        if (route.route_data) {
          const existingStops = JSON.parse(route.route_data);
          setStops(existingStops);
          await SecureStore.setItemAsync("route_id", String(route.id));
          await SecureStore.setItemAsync(
            "optimizedRoute",
            JSON.stringify(existingStops),
          );
        }
      }
    } catch (error) {
      console.error("Load existing route error:", error);
    }
  };

  
const searchAddress = async (text: string) => {
    setSearch(text);

    const query = text.trim();
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    if (
      !GEOAPIFY_API_KEY ||
      GEOAPIFY_API_KEY === "f47a1481500c4d7db811db71619dd825"
    ) {
      console.warn("Please add your Geoapify API key in GEOAPIFY_API_KEY.");
      setSuggestions([]);
      return;
    }

    try {
      const response = await axios.get(
        "https://api.geoapify.com/v1/geocode/autocomplete",
        {
          params: {
            text: query,
            format: "json",
            limit: 10,
            lang: "en",
            bias: "proximity:76.6394,12.2958",
            apiKey: GEOAPIFY_API_KEY,
          },
          timeout: 15000,
        },
      );

      console.log("GEOAPIFY STATUS:", response.status);
      console.log("GEOAPIFY RESULTS:", response.data.results || []);
      setSuggestions(response.data.results || []);
    } catch (error: any) {
      console.log(
        "GEOAPIFY ERROR:",
        error.response?.data || error.message,
      );
      setSuggestions([]);
    }
  };


  const getCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      alert("Location permission denied");
      return;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    setDriverLocation({
      id: "driver",
      name: "Current Location",
      address: "Driver",
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
  };

  const generateRoute = async () => {
    if (stops.length < 1) {
      alert("Add at least 1 delivery stops");
      return;
    }

    if (!driverLocation) {
      alert("Waiting for GPS...");
      return;
    }

    try {
      const driverData = await SecureStore.getItemAsync("driver");
      if (!driverData) {
        alert("Driver information not found.");
        router.replace("/Login");
        return;
      }
      const driver = JSON.parse(driverData);
      const vehicle = String(driver.vehicle_type || "").toLowerCase();
      if (
        vehicle !== "bike" &&
        vehicle !== "mini-truck" &&
        vehicle !== "truck"
      ) {
        alert("Please select a vehicle first.");
        router.push("/(driver)/VehicleSelection");
        return;
      }

      const optimized = await optimizeRoute(
        driverLocation,
        stops,
        vehicle as "bike" | "mini-truck" | "truck",
      );

      const response = await axios.post(
        baseurl,
        new URLSearchParams({
          tag: "create-route",
          driver_id: String(driver.id),
          total_stops: String(optimized.length),
          route_data: JSON.stringify(optimized),
          zone: "Mysuru",
        }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      console.log("Create route response:", response.data);
      if (!response.data.success) {
        alert(response.data.message || "Failed to save route");
        return;
      }

      await SecureStore.setItemAsync(
        "route_id",
        String(response.data.route_id),
      );

      await SecureStore.setItemAsync(
        "optimizedRoute",
        JSON.stringify(optimized),
      );

      router.push({
        pathname: "/(driver)/RoutePreview",
        params: {
          stops: JSON.stringify(optimized),
          driver: JSON.stringify(driverLocation),
          routeId: String(response.data.route_id),
        },
      });
    } catch (error) {
      console.error("Generate route error:", error);
      alert("Unable to generate route. Please try again.");
    }
  };

  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={{ marginLeft: 15 }}>
            <Text style={styles.title}>Add delivery stops</Text>
            <Text style={styles.subtitle}>
              Add every address — we&apos;ll order them for you
            </Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search address..."
            value={search}
            onChangeText={searchAddress}
          />

          {suggestions.map((item: any, index: number) => (
            <TouchableOpacity
              key={`${item.place_id || `${item.lat}-${item.lon}`}-${index}`}
              style={styles.suggestionItem}
              onPress={() => {
                const latitude = Number(item.lat);
                const longitude = Number(item.lon);
                const placeName =
                  item.name || item.address_line1 || item.formatted || "Selected place";

                if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
                  alert("Location coordinates are unavailable for this place.");
                  return;
                }

                setStops((prev) => [
                  ...prev,
                  {
                    id: Date.now().toString(),
                    name: placeName,
                    address: item.formatted || placeName,
                    latitude,
                    longitude,
                  },
                ]);

                setSearch("");
                setSuggestions([]);
              }}
            >
              <Feather name="map-pin" size={16} color="#2F64D6" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={{ fontWeight: "600", color: "#1F2937" }}>
                  {item.name || item.address_line1 || item.formatted}
                </Text>
                <Text style={{ color: "#7C8798", fontSize: 12, marginTop: 2 }}>
                  {item.formatted}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.row}>
          <Text style={styles.stopCount}>{stops.length} stops added</Text>
          <Text style={styles.trip}>One continuous trip</Text>
        </View>

        <FlatList
          data={stops}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <View style={styles.card}>
              <View style={styles.numberCircle}>
                <Text>{index + 1}</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text>{item.name}</Text>
                <Text>{item.address}</Text>
              </View>

              <TouchableOpacity
                onPress={() => setStops(stops.filter((x) => x.id !== item.id))}
              >
                <Feather name="x" size={18} />
              </TouchableOpacity>
            </View>
          )}
        />

        <View style={styles.infoCard}>
          <MaterialIcons name="info-outline" size={18} color="#2F64D6" />
          <Text style={styles.infoText}>
            Every stop is treated equally and delivered in one optimized trip.
          </Text>
        </View>

        <TouchableOpacity style={styles.routeButton} onPress={generateRoute}>
          <Feather name="navigation" size={18} color="#fff" />
          <Text style={styles.routeText}>Generate optimized route</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  searchContainer: {
    marginBottom: 15,
  },

  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 15,
    fontSize: 15,
  },

  suggestionBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 5,
    overflow: "hidden",
  },

  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1F2937",
    textAlign: "center",
  },

  subtitle: {
    color: "#7C8798",
    marginTop: 3,
    fontSize: 13,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 55,
    marginBottom: 18,
  },

  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
  },

  addButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#2F64D6",
    justifyContent: "center",
    alignItems: "center",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  stopCount: {
    fontWeight: "600",
    color: "#222",
  },

  trip: {
    color: "#2F64D6",
    fontSize: 13,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },

  numberCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  number: {
    color: "#2F64D6",
    fontWeight: "700",
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },

  address: {
    marginLeft: 5,
    color: "#777",
    fontSize: 13,
  },

  infoCard: {
    backgroundColor: "#EAF2FF",
    borderRadius: 14,
    flexDirection: "row",
    padding: 14,
    marginBottom: 18,
  },

  infoText: {
    flex: 1,
    marginLeft: 8,
    color: "#2F64D6",
    fontSize: 13,
  },

  routeButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#2F64D6",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  routeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },
});
