import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import Header from "@/components/Header";
import { baseurl } from "../_layout";
import { useFocusEffect } from "@react-navigation/native";

type RouteHistory = {
  id: number;
  route_date: string;
  total_stops: number;
  completed_stops: number;
  pending_stops: number;
  progress: number;
  distance_km: number;
  zone: string;
  status: string;
  created_at?: string;
  updated_at?: string;
};

export default function History() {
  const [history, setHistory] = useState<RouteHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = async () => {
    try {
      const driverData = await SecureStore.getItemAsync("driver");

      if (!driverData) {
        setHistory([]);
        setLoading(false);
        return;
      }

      const driver = JSON.parse(driverData);
      const response = await fetch(baseurl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          tag: "get-route-history",
          driver_id: String(driver.id),
        }).toString(),
      });

      const result = await response.json();

      console.log("Route history response:", result);

      if (!response.ok || !result.success) {
        setHistory([]);
        return;
      }

      setHistory(result.history || []);
    } catch (error) {
      console.log("History loading error:", error);
      setHistory([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  const formatDate = (date: string) => {
    if (!date) return "-";
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      return date;
    }

    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    if (status === "completed") {
      return "#16A34A";
    }

    return "#DC2626";
  };

  const getStatusIcon = (status: string) => {
    if (status === "completed") {
      return "check-circle";
    }
    return "x-circle";
  };

  return (
    <View style={styles.container}>
      <Header />
      <View style={styles.headerSection}>
        <View>
          <Text style={styles.title}>Route History</Text>
          <Text style={styles.subtitle}>
            Your completed and cancelled routes
          </Text>
        </View>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
        >
          <Feather name="refresh-cw" size={18} color="#2F64D6" />
        </TouchableOpacity>
      </View>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2F64D6" />
          <Text style={styles.loadingText}>
            Loading route history...
          </Text>
        </View>
      ) : history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Feather
              name="clock"
              size={38}
              color="#2F64D6"
            />
          </View>
          <Text style={styles.emptyTitle}>
            No Route History
          </Text>
          <Text style={styles.emptyText}>
            Completed or cancelled routes will appear here.
          </Text>
          <TouchableOpacity
            style={styles.dashboardButton}
            onPress={() =>
              router.replace("/(driver)/Dashboard")
            }
          >
            <Text style={styles.dashboardButtonText}>
              Go to Dashboard
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
        >
          {history.map((route) => {
            const isCompleted =
              route.status === "completed";
            return (
              <View
                key={route.id}
                style={styles.card}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.routeTitleContainer}>
                    <View
                      style={[
                        styles.statusIcon,
                        {
                          backgroundColor:
                            isCompleted
                              ? "#DCFCE7"
                              : "#FEE2E2",
                        },
                      ]}
                    >
                      <Feather
                        name={getStatusIcon(route.status)}
                        size={20}
                        color={getStatusColor(
                          route.status
                        )}
                      />
                    </View>
                    <View>
                      <Text style={styles.routeTitle}>
                        Route #{route.id}
                      </Text>

                      <Text style={styles.date}>
                        {formatDate(route.route_date)}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          isCompleted
                            ? "#DCFCE7"
                            : "#FEE2E2",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color:
                            getStatusColor(
                              route.status
                            ),
                        },
                      ]}
                    >
                      {route.status
                        .toUpperCase()}
                    </Text>
                  </View>
                </View>
                {route.zone ? (
                  <View style={styles.zoneRow}>
                    <Feather
                      name="map-pin"
                      size={14}
                      color="#6B7280"
                    />

                    <Text style={styles.zoneText}>
                      {route.zone}
                    </Text>
                  </View>
                ) : null}

                 <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {route.total_stops}
                    </Text>
                    <Text style={styles.statLabel}>
                      Total Stops
                    </Text>
                  </View>

                  <View style={styles.statBox}>
                    <Text
                      style={[
                        styles.statValue,
                        { color: "#16A34A" },
                      ]}
                    >
                      {route.completed_stops}
                    </Text>
                    <Text style={styles.statLabel}>
                      Completed
                    </Text>
                  </View>

                  <View style={styles.statBox}>
                    <Text
                      style={[
                        styles.statValue,
                        { color: "#DC2626" },
                      ]}
                    >
                      {route.pending_stops}
                    </Text>

                    <Text style={styles.statLabel}>
                      Pending
                    </Text>
                  </View>
                </View>

                  <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>
                      Progress
                    </Text>

                    <Text style={styles.progressValue}>
                      {route.progress || 0}%
                    </Text>
                  </View>

                  <View style={styles.progressBackground}>
                    <View
                      style={[
                        styles.progressBar,
                        {
                          width: `${Math.min(
                            Number(route.progress) || 0,
                            100
                          )}%`,
                          backgroundColor:
                            isCompleted
                              ? "#16A34A"
                              : "#DC2626",
                        },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.bottomRow}>
                  <View style={styles.distanceContainer}>
                    <Feather
                      name="navigation"
                      size={15}
                      color="#2F64D6"
                    />

                    <Text style={styles.distanceText}>
                      {Number(
                        route.distance_km || 0
                      ).toFixed(1)}{" "}
                      km
                    </Text>
                  </View>

                  <Text style={styles.routeIdText}>
                    ID: {route.id}
                  </Text>
                </View>
              </View>
            );
          })}

          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },

  headerSection: {
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },

  title: {
    fontSize: 21,
    fontWeight: "800",
    color: "#111827",
  },

  subtitle: {
    marginTop: 3,
    fontSize: 12,
    color: "#6B7280",
  },

  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
  },

  scroll: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 14,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
    elevation: 3,
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  routeTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  routeTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },

  date: {
    marginTop: 3,
    fontSize: 12,
    color: "#6B7280",
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  zoneRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  zoneText: {
    marginLeft: 5,
    color: "#6B7280",
    fontSize: 12,
  },

  statsRow: {
    flexDirection: "row",
    marginTop: 15,
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    paddingVertical: 10,
  },

  statBox: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
  },

  statValue: {
    fontSize: 17,
    fontWeight: "800",
    color: "#2F64D6",
  },

  statLabel: {
    marginTop: 2,
    fontSize: 10,
    color: "#6B7280",
  },

  progressSection: {
    marginTop: 14,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  progressLabel: {
    fontSize: 11,
    color: "#6B7280",
  },

  progressValue: {
    fontSize: 11,
    fontWeight: "700",
    color: "#374151",
  },

  progressBackground: {
    height: 7,
    backgroundColor: "#E5E7EB",
    borderRadius: 5,
    overflow: "hidden",
  },

  progressBar: {
    height: 7,
    borderRadius: 5,
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 13,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },

  distanceContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  distanceText: {
    marginLeft: 5,
    fontSize: 12,
    fontWeight: "700",
    color: "#374151",
  },

  routeIdText: {
    fontSize: 11,
    color: "#9CA3AF",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 10,
    color: "#6B7280",
    fontSize: 14,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "#EEF4FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#111827",
  },

  emptyText: {
    textAlign: "center",
    marginTop: 7,
    color: "#6B7280",
    fontSize: 13,
  },

  dashboardButton: {
    marginTop: 20,
    backgroundColor: "#2F64D6",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
  },

  dashboardButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
});