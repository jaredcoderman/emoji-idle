import * as Haptics from "expo-haptics";
import React from "react";
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PrestigeUpgradeButton } from "../components/PrestigeUpgradeButton";
import { useGameStore } from "../store/gameStore";

interface PrestigeShopScreenProps {
  visible: boolean;
  onClose: () => void;
}

export const PrestigeShopScreen: React.FC<PrestigeShopScreenProps> = ({
  visible,
  onClose,
}) => {
  const {
    prestigePoints,
    prestigeStats,
    prestigeUpgrades,
    canPrestige,
    getPrestigePoints,
    performPrestige,
  } = useGameStore();

  const handlePrestige = () => {
    if (canPrestige()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      performPrestige();
      onClose();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    if (timestamp === 0) return "Never";
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    return "Just now";
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>⭐ Prestige Shop</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onClose();
            }}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Prestige Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Prestige Points</Text>
              <Text style={styles.statValue}>
                {prestigePoints.toLocaleString()}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Total Prestiges</Text>
              <Text style={styles.statValue}>
                {prestigeStats.totalPrestiges}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Last Prestige</Text>
              <Text style={styles.statValue}>
                {formatTimeAgo(prestigeStats.lastPrestigeTime)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Lifetime Emojis</Text>
              <Text style={styles.statValue}>
                {prestigeStats.lifetimeEmojis.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.upgradesContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
          nestedScrollEnabled={true}
        >
          <Text style={styles.upgradesTitle}>Permanent Upgrades</Text>
          <Text style={styles.upgradesSubtitle}>
            These upgrades persist through prestiges and provide permanent
            bonuses
          </Text>

          <Text style={styles.debugText}>
            Found {prestigeUpgrades.length} upgrades
          </Text>

          {prestigeUpgrades.map((upgrade) => (
            <PrestigeUpgradeButton key={upgrade.id} upgrade={upgrade} />
          ))}
        </ScrollView>

        <View style={styles.prestigeContainer}>
          <TouchableOpacity
            style={[
              styles.prestigeButton,
              !canPrestige() && styles.prestigeDisabled,
            ]}
            onPress={handlePrestige}
            disabled={!canPrestige()}
          >
            <Text
              style={[
                styles.prestigeButtonText,
                !canPrestige() && styles.prestigeDisabledText,
              ]}
            >
              {canPrestige()
                ? `🌟 Prestige (+${getPrestigePoints()} points)`
                : "🔒 Need 1M total emojis to prestige"}
            </Text>
          </TouchableOpacity>
          <Text style={styles.prestigeDescription}>
            Prestiging resets your progress but gives you prestige points for
            permanent upgrades
          </Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fefefe",
    paddingTop: 0,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 20,
    paddingTop: 10,
    borderBottomWidth: 2,
    borderBottomColor: "#ff9800",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
  },
  closeButton: {
    backgroundColor: "#ff6b6b",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  closeText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  statsContainer: {
    padding: 16,
    backgroundColor: "#f8f9fa",
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 12,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statItem: {
    width: "48%",
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ff9800",
  },
  upgradesContainer: {
    flex: 1,
    paddingHorizontal: 0,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  upgradesTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginHorizontal: 16,
    marginBottom: 8,
  },
  upgradesSubtitle: {
    fontSize: 14,
    color: "#666",
    marginHorizontal: 16,
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: "#ff9800",
    marginHorizontal: 16,
    marginBottom: 16,
    fontStyle: "italic",
  },
  prestigeContainer: {
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  prestigeButton: {
    backgroundColor: "#ff9800",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  prestigeDisabled: {
    backgroundColor: "#ccc",
  },
  prestigeButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },
  prestigeDisabledText: {
    color: "#666",
  },
  prestigeDescription: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    lineHeight: 16,
  },
});
