import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import * as Speech from "expo-speech";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";

import Header from "@/components/Header";
import * as SecureStore from "expo-secure-store";
import { baseurl } from "../_layout";

export default function RoutePreview() {
  const { stops, driver, completedStops, routeId } = useLocalSearchParams();
  const routeStops = stops ? JSON.parse(stops as string) : [];
  const driverLocation = driver ? JSON.parse(driver as string) : null;
  const completedCount = Number(completedStops || 0);
  const [loading, setLoading] = useState(true);
  const [checkingRoute, setCheckingRoute] = useState(true);
  const [routeCoordinates, setRouteCoordinates] = useState<any[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [remainingDistance, setRemainingDistance] = useState(0);
  const [heading, setHeading] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [remainingDuration, setRemainingDuration] = useState(0);
  const [currentStopIndex, setCurrentStopIndex] = useState(completedCount);
  const [isNavigating, setIsNavigating] = useState(false);
  const [completedStopIndexes, setCompletedStopIndexes] = useState<number[]>(
    Array.from({ length: completedCount }, (_, index) => index),
  );
  const [steps, setSteps] = useState<any[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [currentInstruction, setCurrentInstruction] = useState("");
  const [isReRouting, setIsReRouting] = useState(false);
  const lastReRoute = useRef(0);

  const OFF_ROUTE_DISTANCE = 50; // meters

  const ARRIVAL_DISTANCE = 20; // meters

  const [speed, setSpeed] = useState(0);
  const [vehicle, setVehicle] = useState("bike");

  const [baselineDistance, setBaselineDistance] = useState(0);
  const [fuelSaved, setFuelSaved] = useState(0);
  const [fuelCostSaved, setFuelCostSaved] = useState(0);

  const fuelEfficiency = {
    bike: 45, // km/l
    "mini-truck": 12,
    truck: 5,
  };

  const fuelPrice = {
    bike: 100, // ₹/litre
    "mini-truck": 95,
    truck: 95,
  };

  const [currentLocation, setCurrentLocation] = useState({
    latitude: driverLocation?.latitude || 0,
    longitude: driverLocation?.longitude || 0,
  });

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") return;

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          distanceInterval: 5,
          timeInterval: 3000,
        },
        (location) => {
          setCurrentLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
          setSpeed(location.coords.speed ?? 0);
          setHeading(location.coords.heading ?? 0);
        },
      );
    })();

    return () => {
      subscription?.remove();
    };
  }, []);

  const distanceBetween = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const R = 6371000;

    const dLat = ((lat2 - lat1) * Math.PI) / 180;

    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  useEffect(() => {
    if (!isNavigating) return;

    mapRef.current?.animateCamera(
      {
        center: currentLocation,
        heading: heading,
        pitch: 45,
        zoom: 18,
      },
      { duration: 1000 },
    );
  }, [currentLocation, isNavigating]);

  const mapRef = useRef<MapView>(null);

  useFocusEffect(
    useCallback(() => {
      checkRoute();

      if (stops) {
        SecureStore.getItemAsync("navigation_active").then((value) => {
          if (value === "true") {
            setIsNavigating(true);
          }
        });
      }
    }, [routeId, stops]),
  );

  useEffect(() => {
    loadVehicle();
  }, []);

  useEffect(() => {
    if (!checkingRoute && vehicle && routeStops.length >= 1) {
      console.log("🔄 Stops changed - recalculating route...");
      loadRoute();
    }
  }, [checkingRoute, vehicle, stops]);

  const vehicleRestrictions = {
    bike: null,

    "mini-truck": {
      height: 2.7,
      width: 2.0,
      weight: 3.5,
    },

    truck: {
      height: 4.2,
      width: 2.6,
      weight: 16,
    },
  };

  useEffect(() => {
    if (currentStopIndex >= routeStops.length) return;

    const stop = routeStops[currentStopIndex];

    const d = distanceBetween(
      currentLocation.latitude,
      currentLocation.longitude,
      stop.latitude,
      stop.longitude,
    );

    if (d <= ARRIVAL_DISTANCE) {
      if (!completedStopIndexes.includes(currentStopIndex)) {
        Alert.alert(
          "Delivery Completed",
          `Stop ${currentStopIndex + 1} completed`,
        );

        setCompletedStopIndexes((prev) => [...prev, currentStopIndex]);

        if (currentStopIndex + 1 >= routeStops.length) {
          completeRoute();

          Alert.alert("Trip Completed", "All deliveries completed.", [
            {
              text: "OK",
              onPress: () => {
                router.replace("/(driver)/Dashboard");
              },
            },
          ]);

          setIsNavigating(false);

          Speech.stop();
          Speech.speak("Trip completed");
        }

        setCurrentStopIndex((prev) => prev + 1);
      }
    }
  }, [currentLocation, currentStopIndex, completedStopIndexes]);

  const checkRoute = async () => {
    try {
      if (!routeId) {
        setCheckingRoute(false);

        Alert.alert("No Active Route", "There is no active route available.", [
          {
            text: "OK",
            onPress: () => {
              router.replace("/(driver)/Dashboard");
            },
          },
        ]);

        return;
      }

      const driverData = await SecureStore.getItemAsync("driver");

      if (!driverData) {
        setCheckingRoute(false);

        Alert.alert("No Active Route", "There is no active route available.", [
          {
            text: "OK",
            onPress: () => {
              router.replace("/(driver)/Dashboard");
            },
          },
        ]);

        return;
      }

      const driver = JSON.parse(driverData);

      const response = await fetch(baseurl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          tag: "get-today-route",
          driver_id: String(driver.id),
        }).toString(),
      });

      const result = await response.json();

      console.log("Active route validation:", result);

      const activeRoute = result?.route;

      if (
        !response.ok ||
        !result.success ||
        !activeRoute ||
        String(activeRoute.id) !== String(routeId)
      ) {
        setCheckingRoute(false);

        Alert.alert("No Active Route", "This route is no longer active.", [
          {
            text: "OK",
            onPress: () => {
              router.replace("/(driver)/Dashboard");
            },
          },
        ]);

        return;
      }

      console.log("Active route confirmed:", activeRoute.id);

      setCheckingRoute(false);
    } catch (error) {
      console.log("Route validation error:", error);

      setCheckingRoute(false);

      Alert.alert("No Active Route", "Unable to find an active route.", [
        {
          text: "OK",
          onPress: () => {
            router.replace("/(driver)/Dashboard");
          },
        },
      ]);
    }
  };

  const loadVehicle = async () => {
    try {
      const driverData = await SecureStore.getItemAsync("driver");

      if (!driverData) {
        setVehicle("bike");
        return;
      }

      const driver = JSON.parse(driverData);

      const type = String(driver.vehicle_type || "bike").toLowerCase();

      setVehicle(type);
    } catch (error) {
      console.log("Vehicle load error:", error);
      setVehicle("bike");
    }
  };

  const ORS_API_KEY =
    "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImU4OTkxNTlkNjYxNjRjOGQ5ZGU3YzhhYjY5MGY3NzMxIiwiaCI6Im11cm11cjY0In0=";
    


  const calculateFuelSaving = async () => {
    try {
      if (!driverLocation || routeStops.length < 1) return;

      const originalStops = [driverLocation, ...routeStops];

      const coordinates = originalStops.map((item: any) => [
        Number(item.longitude),
        Number(item.latitude),
      ]);

      const restriction =
        vehicleRestrictions[vehicle as keyof typeof vehicleRestrictions];

      const body: any = {
        coordinates,
        instructions: false,
      };

      let profile = "driving-car";

      if (vehicle === "mini-truck" || vehicle === "truck") {
        profile = "driving-hgv";

        body.options = {
          profile_params: {
            restrictions: restriction,
          },
        };
      }

      const response = await fetch(
        `https://api.heigit.org/openrouteservice/v2/directions/${profile}/geojson`,
        {
          method: "POST",
          headers: {
            Authorization: ORS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );

      const json = await response.json();

      if (!response.ok || !json?.features?.[0]?.properties?.summary) {
        console.log("Fuel baseline route error:", json);
        return;
      }

      const originalDistance =
        Number(json.features[0].properties.summary.distance) || 0;

      setBaselineDistance(originalDistance);

      if (originalDistance > 0 && totalDistance > 0) {
        const distanceSavedMeters = Math.max(
          0,
          originalDistance - totalDistance,
        );

        const efficiency =
          fuelEfficiency[vehicle as keyof typeof fuelEfficiency] || 1;

        const price = fuelPrice[vehicle as keyof typeof fuelPrice] || 0;

        const savedLitres = distanceSavedMeters / 1000 / efficiency;

        setFuelSaved(savedLitres);
        setFuelCostSaved(savedLitres * price);
      }
    } catch (error) {
      console.log("Fuel saving calculation error:", error);
    }
  };

  const loadRoute = async () => {
    try {
      let startLocation = driverLocation;

      if (!startLocation) {
        console.log("Driver location missing from params. Getting GPS...");

        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          Alert.alert(
            "Location Required",
            "Please allow location permission to start the route.",
          );

          setLoading(false);
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.BestForNavigation,
        });

        startLocation = {
          id: "driver",
          name: "Current Location",
          address: "Driver",
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };

        console.log("GPS location obtained:", startLocation);

        setCurrentLocation({
          latitude: startLocation.latitude,
          longitude: startLocation.longitude,
        });
      }

      const remainingStops = routeStops.slice(completedCount);

      if (!remainingStops.length) {
        setRouteCoordinates([]);
        setRemainingDistance(0);
        setRemainingDuration(0);
        setLoading(false);
        return;
      }

      const allStops = [startLocation, ...remainingStops];

      const coordinates = allStops.map((item: any) => [
        Number(item.longitude),
        Number(item.latitude),
      ]);

      const restriction =
        vehicleRestrictions[vehicle as keyof typeof vehicleRestrictions];

      const body: any = {
        coordinates,
        instructions: true,
        instructions_format: "text",
        language: "en",
      };

      let profile = "driving-car";

      if (vehicle === "mini-truck" || vehicle === "truck") {
        profile = "driving-hgv";

        body.options = {
          profile_params: {
            restrictions: restriction,
          },
        };
      }

      const response = await fetch(
        `https://api.heigit.org/openrouteservice/v2/directions/${profile}/geojson`,
        {
          method: "POST",
          headers: {
            Authorization: ORS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );

      const json = await response.json();

      console.log("ORS response:", json);

      if (!response.ok) {
        Alert.alert("Navigation", "Unable to calculate route.");

        console.log("ORS error:", json);

        setLoading(false);
        return;
      }

      if (
        !json.features ||
        !json.features.length ||
        !json.features[0].geometry
      ) {
        Alert.alert("Navigation", "Route could not be calculated.");

        setLoading(false);
        return;
      }

      const geometry = json.features[0].geometry.coordinates;

      console.log("ORS geometry points:", geometry?.length);
      console.log("First ORS point:", geometry?.[0]);
      console.log("Last ORS point:", geometry?.[geometry.length - 1]);

      if (!geometry || geometry.length < 2) {
        console.log("❌ ORS returned insufficient route points");
        setRouteCoordinates([]);
        setLoading(false);
        Alert.alert("Navigation", "Route line could not be generated.");
        return;
      }

      const summary = json.features[0].properties.summary;

      const orsSteps = json.features[0].properties.segments?.[0]?.steps || [];

      setSteps(orsSteps);

      if (orsSteps.length > 0) {
        setCurrentInstruction(orsSteps[0].instruction);
      }

      const route = geometry
        .map((point: any) => ({
          latitude: Number(point[1]),
          longitude: Number(point[0]),
        }))
        .filter(
          (point: any) =>
            Number.isFinite(point.latitude) && Number.isFinite(point.longitude),
        );

      console.log("✅ Route coordinates:", route.length);
      console.log("First route coordinate:", route[0]);
      console.log("Last route coordinate:", route[route.length - 1]);

      if (route.length < 2) {
        console.log("❌ Not enough valid coordinates for Polyline");
        setRouteCoordinates([]);
        setLoading(false);
        return;
      }

      setRouteCoordinates(route);

      setTimeout(() => {
        mapRef.current?.fitToCoordinates(route, {
          edgePadding: {
            top: 80,
            right: 50,
            bottom: 420,
            left: 50,
          },
          animated: true,
        });
      }, 500);

      if (isNavigating) {
        mapRef.current?.animateCamera({
          center: currentLocation,
          heading,
          pitch: 45,
          zoom: 18,
        });
      } else {
        mapRef.current?.fitToCoordinates(route, {
          edgePadding: {
            top: 80,
            right: 50,
            bottom: 250,
            left: 50,
          },
          animated: true,
        });
      }

      const distanceMeters = Number(summary.distance) || 0;
      const distanceKm = distanceMeters / 1000;

      const averageSpeed = {
        bike: 35,
        "mini-truck": 28,
        truck: 22,
      };

      const speedKmh = averageSpeed[vehicle as keyof typeof averageSpeed] || 30;

      const etaMin = Math.ceil((distanceKm / speedKmh) * 60);

      setTotalDistance(distanceMeters);
      setRemainingDistance(distanceMeters);

      setTotalDuration(etaMin * 60);
      setRemainingDuration(etaMin * 60);

      console.log(
        `Route loaded: ${distanceKm.toFixed(2)} km, ${etaMin} min, ${speedKmh} km/h`,
      );

      setLoading(false);
    } catch (e) {
      console.log("Load route error:", e);

      Alert.alert("Navigation", "Unable to load route. Please try again.");

      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      !loading &&
      totalDistance > 0 &&
      routeStops.length >= 1 &&
      driverLocation
    ) {
      calculateFuelSaving();
    }
  }, [loading, totalDistance, vehicle]);

  const completeRoute = async () => {
    try {
      if (!routeId) {
        console.log("Route ID missing");
        return;
      }

      const response = await fetch(baseurl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          tag: "complete-route",
          route_id: String(routeId),
        }).toString(),
      });

      const result = await response.json();

      console.log("Complete route response:", result);

      if (!response.ok || !result.success) {
        console.log("Failed to update route as completed:", result.message);
      }
    } catch (error) {
      console.log("Complete route error:", error);
    }
  };

  const startNavigation = async () => {
    if (currentStopIndex >= routeStops.length) {
      Alert.alert(
        "Trip Completed",
        "All deliveries have already been completed.",
      );
      return;
    }

    setIsNavigating(true);
    await SecureStore.setItemAsync("navigation_active", "true");

    if (steps.length > 0) {
      Speech.stop();

      Speech.speak(steps[0].instruction, {
        language: "en-US",
        rate: 0.9,
      });
    }
  };

  const lastInstruction = useRef(-1);

  useEffect(() => {
    if (!isNavigating) return;
    if (!steps.length) return;

    const step = steps[currentStepIndex];

    if (!step) return;

    const pointIndex = step.way_points[1];

    if (pointIndex >= routeCoordinates.length) return;

    const nextPoint = routeCoordinates[pointIndex];

    const d = distanceBetween(
      currentLocation.latitude,
      currentLocation.longitude,
      nextPoint.latitude,
      nextPoint.longitude,
    );

    if (d < 30) {
      const nextIndex = currentStepIndex + 1;

      if (nextIndex < steps.length && lastInstruction.current !== nextIndex) {
        lastInstruction.current = nextIndex;

        setCurrentStepIndex(nextIndex);

        setCurrentInstruction(steps[nextIndex].instruction);

        Speech.stop();

        Speech.speak(steps[nextIndex].instruction, {
          language: "en-US",
          rate: 0.9,
        });
      }
    }
  }, [currentLocation]);

  const nearestDistanceToRoute = () => {
    let min = Infinity;

    for (const point of routeCoordinates) {
      const d = distanceBetween(
        currentLocation.latitude,
        currentLocation.longitude,
        point.latitude,
        point.longitude,
      );

      if (d < min) {
        min = d;
      }
    }

    return min;
  };

  const reCalculateRoute = async () => {
    if (isReRouting) return;
    try {
      setIsReRouting(true);

      Speech.stop();
      Speech.speak("Recalculating route");

      const remainingStops = routeStops.slice(currentStopIndex);

      if (!remainingStops.length) {
        setIsReRouting(false);
        return;
      }

      const allStops = [
        {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
        ...remainingStops,
      ];

      const coordinates = allStops.map((item: any) => [
        Number(item.longitude),
        Number(item.latitude),
      ]);

      const restriction =
        vehicleRestrictions[vehicle as keyof typeof vehicleRestrictions];

      const body: any = {
        coordinates,
        instructions: true,
        instructions_format: "text",
        language: "en",
      };

      let profile = "driving-car";

      if (vehicle === "mini-truck" || vehicle === "truck") {
        profile = "driving-hgv";

        body.options = {
          profile_params: {
            restrictions: restriction,
          },
        };
      }

      const response = await fetch(
        `https://api.heigit.org/openrouteservice/v2/directions/${profile}/geojson`,
        {
          method: "POST",
          headers: {
            Authorization: ORS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );

      const json = await response.json();

      if (!response.ok) {
        console.log(json);
        setIsReRouting(false);
        return;
      }

      const geometry = json.features[0].geometry.coordinates;

      const summary = json.features[0].properties.summary;

      const orsSteps = json.features[0].properties.segments[0].steps;

      const newRoute = geometry.map((point: any) => ({
        latitude: point[1],
        longitude: point[0],
      }));

      setRouteCoordinates(newRoute);
      setSteps(orsSteps);
      setCurrentStepIndex(0);

      if (orsSteps.length > 0) {
        setCurrentInstruction(orsSteps[0].instruction);

        Speech.stop();
        Speech.speak(orsSteps[0].instruction);
      }

      setTotalDistance(summary.distance);
      setRemainingDistance(summary.distance);

      setTotalDuration(summary.duration);
      setRemainingDuration(summary.duration);

      setTimeout(() => {
        if (isNavigating) {
          mapRef.current?.animateCamera({
            center: currentLocation,
            heading,
            pitch: 45,
            zoom: 18,
          });
        } else {
          mapRef.current?.fitToCoordinates(newRoute, {
            edgePadding: {
              top: 80,
              right: 50,
              bottom: 250,
              left: 50,
            },
            animated: true,
          });
        }
      }, 500);

      setIsReRouting(false);
    } catch (e) {
      console.log(e);
      setIsReRouting(false);
    }
  };

  useEffect(() => {
    if (!isNavigating) return;

    if (!routeCoordinates.length) return;

    const distance = nearestDistanceToRoute();

    if (
      distance > OFF_ROUTE_DISTANCE &&
      Date.now() - lastReRoute.current > 15000
    ) {
      lastReRoute.current = Date.now();

      reCalculateRoute();
    }
  }, [currentLocation]);

  useEffect(() => {
    if (!routeCoordinates.length) return;

    let nearestIndex = 0;
    let minDistance = Infinity;

    routeCoordinates.forEach((point, index) => {
      const d = distanceBetween(
        currentLocation.latitude,
        currentLocation.longitude,
        point.latitude,
        point.longitude,
      );

      if (d < minDistance) {
        minDistance = d;
        nearestIndex = index;
      }
    });

    let remaining = 0;

    for (let i = nearestIndex; i < routeCoordinates.length - 1; i++) {
      remaining += distanceBetween(
        routeCoordinates[i].latitude,
        routeCoordinates[i].longitude,
        routeCoordinates[i + 1].latitude,
        routeCoordinates[i + 1].longitude,
      );
    }

    setRemainingDistance(remaining);

    if (totalDistance > 0) {
      setRemainingDuration(totalDuration * (remaining / totalDistance));
    }
  }, [currentLocation, routeCoordinates]);

  const cancelRoute = () => {
    Alert.alert(
      "Cancel Route",
      "Are you sure you want to cancel this route?\n\nYour completed stops will be preserved in route history.",
      [
        {
          text: "No",
          style: "cancel",
        },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              Speech.stop();

              setIsNavigating(false);
              setSpeed(0);

              if (!routeId) {
                Alert.alert(
                  "Error",
                  "Route ID is missing. Cannot cancel the route.",
                );
                return;
              }

              const completed = completedStopIndexes.length;

              const response = await fetch(baseurl, {
                method: "POST",
                headers: {
                  "Content-Type": "application/x-www-form-urlencoded",
                },
                body: new URLSearchParams({
                  tag: "cancel-route",
                  route_id: String(routeId),
                  completed_stops: String(completed),
                }).toString(),
              });

              const result = await response.json();

              console.log("Cancel route response:", result);

              if (!response.ok || !result.success) {
                Alert.alert(
                  "Error",
                  result.message || "Unable to cancel the route.",
                );
                return;
              }

              await SecureStore.deleteItemAsync("route_id");

              await SecureStore.deleteItemAsync("optimizedRoute");

              Alert.alert(
                "Route Cancelled",
                "The route has been cancelled successfully.",
                [
                  {
                    text: "OK",
                    onPress: () => {
                      router.replace("/(driver)/Dashboard");
                    },
                  },
                ],
              );
            } catch (error) {
              console.log("Cancel route error:", error);

              Alert.alert(
                "Error",
                "Unable to cancel the route. Please check your internet connection.",
              );
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Header />
      <Text style={styles.title}>Route Preview</Text>
      {isNavigating && steps.length > 0 && (
        <View
          style={{
            backgroundColor: "#2F64D6",
            padding: 12,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontWeight: "700",
              fontSize: 16,
            }}
          >
            {currentInstruction}
          </Text>

          <Text
            style={{
              color: "#fff",
              marginTop: 4,
              fontSize: 13,
            }}
          >
            {Math.round(steps[currentStepIndex].distance)} m
          </Text>
        </View>
      )}

      {isReRouting && (
        <View
          style={{
            backgroundColor: "#F59E0B",
            padding: 10,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontWeight: "700",
              fontSize: 14,
            }}
          >
            🔄 Recalculating Route...
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2F64D6" />

          <Text style={styles.loadingText}>Checking active route...</Text>
        </View>
      ) : (
        <View
          style={{
            flex: 1,
          }}
        >
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFillObject}
            onMapReady={() => {
              console.log("🗺️ Map ready");

              if (routeCoordinates.length >= 2) {
                setTimeout(() => {
                  mapRef.current?.fitToCoordinates(routeCoordinates, {
                    edgePadding: {
                      top: 80,
                      right: 50,
                      bottom: 300,
                      left: 50,
                    },
                    animated: true,
                  });
                }, 300);
              }
            }}
          >
            <Marker
              coordinate={currentLocation}
              title="Driver"
              rotation={heading}
              flat
              anchor={{ x: 0.5, y: 0.5 }}
              image={
                vehicle === "bike"
                  ? require("../../assets/bike.png")
                  : vehicle === "mini-truck"
                    ? require("../../assets/mini-truck.png")
                    : require("../../assets/truck.png")
              }
            />

            {routeStops.map((stop: any, index: number) => (
              <Marker
                key={index}
                coordinate={{
                  latitude: stop.latitude,
                  longitude: stop.longitude,
                }}
                title={stop.name}
                pinColor={
                  completedStopIndexes.includes(index)
                    ? "green"
                    : index === currentStopIndex
                      ? "orange"
                      : "red"
                }
              />
            ))}

            {routeCoordinates.length >= 2 && (
              <Polyline
                coordinates={routeCoordinates}
                strokeColor="#2563EB"
                strokeWidth={6}
                lineCap="round"
                lineJoin="round"
                geodesic={true}
              />
            )}
          </MapView>
        </View>
      )}

      <View style={styles.bottomCard}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.heading}>
            {isNavigating ? "Navigation Started" : "Optimized Route Ready"}
          </Text>
          {isNavigating && currentStopIndex < routeStops.length && (
            <View
              style={{
                marginTop: 8,
                backgroundColor: "#EEF4FF",
                padding: 10,
                borderRadius: 8,
              }}
            >
              <Text
                style={{
                  fontWeight: "700",
                  color: "#2F64D6",
                  fontSize: 13,
                }}
              >
                Next Stop
              </Text>

              <Text style={{ fontSize: 13 }}>
                {routeStops[currentStopIndex].name}
              </Text>
            </View>
          )}

          <Text style={styles.subHeading}>
            {routeStops.length - Math.min(currentStopIndex, routeStops.length)}{" "}
            Remaining Stops
          </Text>

          <Text
            style={{
              marginTop: 4,
              fontWeight: "700",
              color: "#2F64D6",
              fontSize: 13,
            }}
          >
            🚚 Vehicle : {vehicle.replace("-", " ").toUpperCase()}
          </Text>

          <View style={styles.row}>
            <View style={styles.infoBox}>
              <Text style={styles.value}>
                {(remainingDistance / 1000).toFixed(1)}
                km
              </Text>

              <Text style={styles.label}>Distance</Text>
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.value}>
                {Math.ceil(remainingDuration / 60)}
                min
              </Text>

              <Text style={styles.label}>ETA</Text>
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.value}>
                {Math.max(0, routeStops.length - currentStopIndex)}
              </Text>

              <Text style={styles.label}>Stops</Text>
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.value}>
                {(speed * 3.6).toFixed(0)}
                km/h
              </Text>

              <Text style={styles.label}>Speed</Text>
            </View>
          </View>

          {/* Fuel Saving - Main RouteGuard Goal */}
          <View style={styles.fuelCard}>
            <View style={styles.fuelHeader}>
              <Feather name="zap" size={20} color="#15803D" />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={styles.fuelTitle}>Estimated Fuel Saved</Text>
                <Text style={styles.fuelSubtitle}>
                  RouteGuard optimized your route
                </Text>
              </View>
              <Text style={styles.fuelValue}>{fuelSaved.toFixed(2)} L</Text>
            </View>

            <View style={styles.fuelStatsRow}>
              <View>
                <Text style={styles.fuelStatValue}>
                  {fuelCostSaved.toFixed(0)}
                </Text>
                <Text style={styles.fuelStatLabel}>₹ Estimated Saving</Text>
              </View>

              <View>
                <Text style={styles.fuelStatValue}>
                  {baselineDistance > 0
                    ? Math.max(
                        0,
                        (baselineDistance - totalDistance) / 1000,
                      ).toFixed(1)
                    : "0.0"}{" "}
                  km
                </Text>
                <Text style={styles.fuelStatLabel}>Distance Reduced</Text>
              </View>

              <View>
                <Text style={styles.fuelStatValue}>
                  {fuelEfficiency[vehicle as keyof typeof fuelEfficiency] || 0}{" "}
                  km/L
                </Text>
                <Text style={styles.fuelStatLabel}>Efficiency</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.button,
              isNavigating && { backgroundColor: "#16A34A" },
            ]}
            onPress={startNavigation}
            disabled={isNavigating}
          >
            <Feather
              name={isNavigating ? "check-circle" : "navigation"}
              size={16}
              color="#fff"
            />

            <Text style={styles.buttonText}>
              {isNavigating ? "Navigation Active" : "Start Navigation"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={cancelRoute}>
            <Feather name="x-circle" size={16} color="#fff" />
            <Text style={styles.buttonText}>Cancel Route</Text>
          </TouchableOpacity>

          {/* Updated vehicle card with single row for height, width, weight */}
          <View style={styles.vehicleCard}>
            <Text style={styles.vehicleTitle}>
              🚚 {vehicle.replace("-", " ").toUpperCase()}
            </Text>

            {vehicle === "bike" ? (
              <>
                <Text style={styles.vehicleInfo}>Profile: Driving Car</Text>
                <Text style={styles.vehicleInfo}>✓ Fastest city roads</Text>
                <Text style={styles.vehicleInfo}>✓ No HGV restrictions</Text>
              </>
            ) : (
              <>
                <Text style={styles.vehicleInfo}>
                  Profile: Heavy Goods Vehicle
                </Text>
                <View style={styles.vehicleRow}>
                  <Text style={styles.vehicleInfo}>
                    Height: {vehicle === "mini-truck" ? "2.7" : "4.2"} m
                  </Text>
                  <Text style={styles.vehicleInfo}>
                    Width: {vehicle === "mini-truck" ? "2.0" : "2.6"} m
                  </Text>
                  <Text style={styles.vehicleInfo}>
                    Weight: {vehicle === "mini-truck" ? "3.5" : "16"} t
                  </Text>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F6F7FB",
  },

  loadingText: {
    marginTop: 10,
    color: "#6B7280",
    fontSize: 14,
  },
  vehicleCard: {
    marginTop: 8,
    backgroundColor: "#EEF4FF",
    borderRadius: 10,
    padding: 10,
  },

  vehicleTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2F64D6",
    marginBottom: 4,
  },

  vehicleInfo: {
    fontSize: 12,
    color: "#374151",
    marginTop: 2,
  },

  vehicleRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 4,
  },

  fuelCard: {
    marginTop: 10,
    backgroundColor: "#ECFDF5",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },

  fuelHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  fuelTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#166534",
  },

  fuelSubtitle: {
    fontSize: 11,
    color: "#4B7A5B",
    marginTop: 2,
  },

  fuelValue: {
    fontSize: 20,
    fontWeight: "900",
    color: "#15803D",
  },

  fuelStatsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "#BBF7D0",
  },

  fuelStatValue: {
    fontSize: 13,
    fontWeight: "800",
    color: "#166534",
  },

  fuelStatLabel: {
    fontSize: 10,
    color: "#52705B",
    marginTop: 2,
  },
  cancelButton: {
    height: 40,
    backgroundColor: "#DC2626",
    borderRadius: 12,
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 10,
  },

  mapContainer: {
    flex: 1,
  },

  bottomCard: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,

    backgroundColor: "#fff",

    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,

    padding: 16,

    elevation: 15,
    height: 200,
  },

  heading: {
    fontSize: 16,
    fontWeight: "700",
  },

  subHeading: {
    marginTop: 2,
    color: "#777",
    fontSize: 12,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },

  infoBox: {
    alignItems: "center",
    flex: 1,
  },

  value: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2F64D6",
  },

  label: {
    marginTop: 3,
    color: "#777",
    fontSize: 12,
  },

  button: {
    height: 40,
    backgroundColor: "#2F64D6",
    borderRadius: 12,
    marginTop: 14,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
    marginLeft: 8,
  },
});
