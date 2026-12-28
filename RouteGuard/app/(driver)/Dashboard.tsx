import Header from "@/components/Header";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useCallback, useState } from "react";
import * as Location from "expo-location";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { baseurl } from "../_layout";

const vehicleMap = {
  bike: {
    icon: "motorbike",
    label: "Bike",
  },
  "mini-truck": {
    icon: "truck",
    label: "Mini-Truck",
  },
  truck: {
    icon: "truck",
    label: "Truck",
  },
} as const;

type VehicleType = keyof typeof vehicleMap;

const today = new Date();

const dateOptions: Intl.DateTimeFormatOptions = {
  weekday: "short",
  day: "numeric",
  month: "short",
};

const todayDate = today.toLocaleDateString("en-US", dateOptions);

export default function Dashboard() {
  const [driverName, setDriverName] = useState("Driver");
  const [vehicle, setVehicle] = useState<VehicleType | null>(null);
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    progress: 0,
    route: "0.0 km",
    zone: "No route",
    remainingStops: 0,
  });

  useFocusEffect(
    useCallback(() => {
      loadDriverData();
    }, []),
  );

  const loadTodayRoute = async (driverId: number) => {
    try {
      const response = await axios.post(
        baseurl,
        new URLSearchParams({
          tag: "get-today-route",
          driver_id: String(driverId),
        }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      console.log("Today's route:", response.data);

      if (response.data.success && response.data.route) {
        const route = response.data.route;
        setStats({
          total: Number(route.total_stops || 0),
          completed: Number(route.completed_stops || 0),
          pending: Number(route.pending_stops || 0),
          progress: Number(route.progress || 0),
          route: `${Number(route.distance_km || 0).toFixed(1)} km`,
          zone: route.zone || "Mysuru",
          remainingStops: Number(route.pending_stops || 0),
        });
      } else {
        setStats({
          total: 0,
          completed: 0,
          pending: 0,
          progress: 0,
          route: "0.0 km",
          zone: "No route",
          remainingStops: 0,
        });
      }
    } catch (error) {
      console.error("Today's route error:", error);
    }
  };

  const loadDriverData = async () => {
    try {
      setLoading(true);
      const driverData = await SecureStore.getItemAsync("driver");
      console.log("Dashboard driver data:", driverData);
      if (!driverData) {
        router.replace("/Login");
        return;
      }
      const parsed = JSON.parse(driverData);
      console.log("Dashboard parsed driver:", parsed);
      setDriverName(parsed.name || "Driver");
      const vehicleType = String(
        parsed.vehicle_type || "",
      ).toLowerCase() as VehicleType;

      if (
        vehicleType === "bike" ||
        vehicleType === "mini-truck" ||
        vehicleType === "truck"
      ) {
        setVehicle(vehicleType);
      } else {
        router.replace("/(driver)/VehicleSelection");
        return;
      }

      setVehicleNumber(parsed.vehicle_number || "");
      await loadTodayRoute(parsed.id);
    } catch (error) {
      console.error("Dashboard load error:", error);
      Alert.alert("Error", "Failed to load driver information.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddStops = () => {
    router.replace("/(driver)/Route");
  };

  const handleStartRoute = async () => {
  try {
    const driverData = await SecureStore.getItemAsync("driver");
    if (!driverData) {
      Alert.alert("Error", "Driver information not found.");
      router.replace("/Login");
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
      }
    );

    console.log("Start route response:", response.data);
    if (!response.data.success || !response.data.route) {
      Alert.alert(
        "No Route",
        "No active route found for today."
      );
      return;
    }

    const route = response.data.route;
    if (Number(route.pending_stops || 0) <= 0) {
      Alert.alert(
        "Route Completed",
        "Today's route has already been completed."
      );
      return;
    }

    if (!route.route_data) {
      Alert.alert(
        "Route Error",
        "Route data is not available."
      );
      return;
    }

    const routeStops = JSON.parse(route.route_data);

    const { status } =
      await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Location Required",
        "Please allow location permission to start the route."
      );
      return;
    }

    const location =
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

    const currentLocation = {
      id: "driver",
      name: "Current Location",
      address: "Driver",
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };

    await SecureStore.setItemAsync(
      "route_id",
      String(route.id)
    );

    await SecureStore.setItemAsync(
      "optimizedRoute",
      JSON.stringify(routeStops)
    );

  router.push({
  pathname: "/(driver)/RoutePreview",
  params: {
    routeId: String(route.id),
    stops: JSON.stringify(routeStops),
    driver: JSON.stringify(currentLocation),
    completedStops: String(route.completed_stops || 0),
  },
});

  } catch (error) {
    console.error(
      "Start route error:",
      error
    );

    Alert.alert(
      "Error",
      "Unable to resume today's route."
    );
  }
};

  const handleChangeVehicle = () => {
    router.replace("/(driver)/VehicleSelection");
  };

  if (loading) {
    return (
      <View style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  const vehicleInfo = vehicle ? vehicleMap[vehicle] : null;

  return (
    <View style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Header title="RouteGuard" showLogout gradient />

        <View style={styles.content}>
          <Text style={styles.greeting}>Good morning</Text>
          <Text style={styles.driverName}>{driverName}</Text>
          <View style={styles.vehicleRow}>
            {vehicleInfo && (
              <>
                <MaterialCommunityIcons
                  name={vehicleInfo.icon as any}
                  size={18}
                  color="#2F64D6"
                />
                <Text style={styles.vehicleLabel}>{vehicleInfo.label}</Text>
              </>
            )}

            {vehicleNumber ? (
              <Text style={styles.vehiclePlate}>
                {" · "}
                {vehicleNumber}
              </Text>
            ) : (
              <Text style={styles.vehiclePlate}>{" · "}No vehicle number</Text>
            )}

            <TouchableOpacity
              onPress={handleChangeVehicle}
              style={styles.editButton}
            >
              <Feather name="edit-2" size={14} color="#2F64D6" />
            </TouchableOpacity>
          </View>

          <Text style={styles.dateText}>Today&apos;s deliveries</Text>
          <Text style={styles.dateValue}>{todayDate}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total stops</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.pending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
          </View>

           <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progress</Text>
              <Text style={styles.progressPercent}>{stats.progress}%</Text>
            </View>

            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${stats.progress}%`,
                  },
                ]}
              />
            </View>
          </View>


          <View style={styles.routeContainer}>
            <Feather name="map-pin" size={20} color="#2F64D6" />
            <Text style={styles.routeText}>
              {stats.route} route · {stats.zone}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.addStopsCard}
              onPress={handleAddStops}
              activeOpacity={0.7}
            >
              <View style={styles.plusCircle}>
                <Feather name="plus" size={22} color="#2F64D6" />
              </View>
              <View style={styles.addStopsTextContainer}>
                <Text style={styles.addStopsCardText}>Add delivery stops</Text>
                <Text style={styles.addStopsCardSubtext}>
                  Enter today&apos;s addresses
                </Text>
              </View>
            </TouchableOpacity>

             <TouchableOpacity
              style={styles.startRouteCard}
              onPress={handleStartRoute}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#2F64D6", "#1E49A6"]}
                style={styles.startRouteCardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.startRouteCardTextContainer}>
                  <Text style={styles.startRouteCardText}>Start route</Text>
                  <Text style={styles.startRouteCardSubtext}>
                    {stats.remainingStops} stops remaining
                  </Text>
                </View>
                <Feather name="arrow-right" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    fontSize: 16,
    color: "#6B7280",
  },

  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },

  greeting: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 2,
  },

  driverName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },

  vehicleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  vehicleLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2F64D6",
    marginLeft: 6,
  },

  vehiclePlate: {
    fontSize: 14,
    color: "#6B7280",
    marginLeft: 4,
  },

  editButton: {
    marginLeft: 8,
    padding: 4,
  },

  dateText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginTop: 4,
  },

  dateValue: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 16,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  statNumber: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
  },

  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },

  progressContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  progressLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  progressPercent: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2F64D6",
  },

  progressBarTrack: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
  },

  progressBarFill: {
    height: "100%",
    backgroundColor: "#2F64D6",
    borderRadius: 4,
  },

  routeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  routeText: {
    fontSize: 14,
    color: "#6B7280",
    marginLeft: 8,
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "stretch",
    marginBottom: 16,
  },

  addStopsCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginRight: 8,
    minHeight: 100,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 3,
  },

  plusCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
  },

  addStopsTextContainer: {
    marginLeft: 12,
    flex: 1,
  },

  addStopsCardText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  addStopsCardSubtext: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 1,
  },

  startRouteCard: {
    flex: 1,
    marginLeft: 8,
    borderRadius: 16,
    overflow: "hidden",
    minHeight: 100,
    shadowColor: "#2F64D6",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },

  startRouteCardGradient: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },

  startRouteCardTextContainer: {
    flex: 1,
  },

  startRouteCardText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },

  startRouteCardSubtext: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.8,
    marginTop: 1,
  },
});
