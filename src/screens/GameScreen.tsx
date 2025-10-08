import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Confetti } from "../components/Confetti";
import { DebugPanel } from "../components/DebugPanel";
import { EmojiButton } from "../components/EmojiButton";
import { Lootbox } from "../components/Lootbox";
import { ResetButton } from "../components/ResetButton";
import { UpgradeButton } from "../components/UpgradeButton";
import { useGameStore } from "../store/gameStore";
import { PrestigeShopScreen } from "./PrestigeShopScreen";

const { width } = Dimensions.get("window");

export const GameScreen: React.FC = () => {
  const {
    emojis,
    perSecond,
    totalEmojis,
    emojiTiers,
    currentTier,
    upgrades,
    prestigePoints,
    prestigeMultiplier,
    canPrestige,
    getPrestigePoints,
    lootbox,
    spawnLootbox,
    tick,
    saveGame,
    loadGame,
  } = useGameStore();

  const [showTierConfetti, setShowTierConfetti] = useState(false);
  const [previousTier, setPreviousTier] = useState(0);
  const [showPrestigeShop, setShowPrestigeShop] = useState(false);

  // Load game on mount
  useEffect(() => {
    loadGame();
  }, [loadGame]);

  // Auto-save every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      saveGame();
    }, 5000);
    return () => clearInterval(interval);
  }, [saveGame]);

  // Timer effect for per-second generation
  useEffect(() => {
    const interval = setInterval(() => {
      tick();
      spawnLootbox(); // Try to spawn lootbox every second
    }, 1000);
    return () => clearInterval(interval);
  }, [tick, spawnLootbox]);

  // Save when emojis change
  useEffect(() => {
    saveGame();
  }, [emojis, saveGame]);

  // Check for tier unlocks and show celebration
  useEffect(() => {
    if (currentTier > previousTier) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowTierConfetti(true);
    }
    setPreviousTier(currentTier);
  }, [currentTier, previousTier]);

  const currentEmoji = emojiTiers[currentTier]?.emoji || "🐱";
  const nextTier = emojiTiers[currentTier + 1];
  const progressToNextTier = nextTier
    ? (totalEmojis / nextTier.threshold) * 100
    : 100;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Confetti
          visible={showTierConfetti}
          onComplete={() => setShowTierConfetti(false)}
        />
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Emoji Idle</Text>
          <Text style={styles.subtitle}>Tap to collect emojis!</Text>
        </View>

        {/* Emoji Counter */}
        <View style={styles.counterContainer}>
          <Text style={styles.counter}>{emojis.toLocaleString()}</Text>
          <Text style={styles.perSecond}>
            +{perSecond.toLocaleString()}/sec
          </Text>
          {prestigeMultiplier > 1 && (
            <Text style={styles.prestigeMultiplier}>
              ⭐ {prestigeMultiplier.toFixed(1)}x multiplier
            </Text>
          )}
        </View>

        {/* Main Emoji Button */}
        <View style={styles.emojiContainer}>
          <EmojiButton />
        </View>

        {/* Tier Progress */}
        {nextTier && (
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>
              Next: {nextTier.emoji} ({nextTier.threshold.toLocaleString()})
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(progressToNextTier, 100)}%` },
                ]}
              />
            </View>
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>
            Total Emojis: {totalEmojis.toLocaleString()}
          </Text>
          <Text style={styles.statsText}>Current Tier: {currentTier + 1}</Text>
          <Text style={styles.statsText}>
            Prestige Points: {prestigePoints}
          </Text>
          {canPrestige() && (
            <Text style={styles.prestigeReadyText}>
              🌟 Ready to prestige! (+{getPrestigePoints()} points)
            </Text>
          )}
        </View>

        {/* Upgrades */}
        <View style={styles.upgradesContainer}>
          <Text style={styles.upgradesTitle}>Upgrades</Text>
          {upgrades.map((upgrade) => (
            <UpgradeButton key={upgrade.id} upgrade={upgrade} />
          ))}
        </View>

        {/* Prestige Shop Button */}
        <TouchableOpacity
          style={styles.prestigeShopButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowPrestigeShop(true);
          }}
        >
          <Text style={styles.prestigeShopButtonText}>
            ⭐ Prestige Shop ({prestigePoints} points)
          </Text>
        </TouchableOpacity>

        {/* Reset Button */}
        <ResetButton />

        {/* Spacer for bottom */}
        <View style={styles.spacer} />
      </ScrollView>

      {/* Debug Panel */}
      <DebugPanel />

      {/* Lootbox */}
      <Lootbox />

      {/* Prestige Shop Modal */}
      <PrestigeShopScreen
        visible={showPrestigeShop}
        onClose={() => setShowPrestigeShop(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fefefe",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  counterContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  counter: {
    fontSize: 36,
    fontWeight: "700",
    color: "#2e7d32",
    marginBottom: 8,
  },
  perSecond: {
    fontSize: 18,
    color: "#666",
    fontWeight: "500",
  },
  prestigeMultiplier: {
    fontSize: 14,
    color: "#ff9800",
    fontWeight: "600",
    marginTop: 4,
  },
  emojiContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  progressContainer: {
    marginHorizontal: 16,
    marginVertical: 20,
    padding: 16,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
  },
  progressText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    textAlign: "center",
  },
  progressBar: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4caf50",
    borderRadius: 4,
  },
  statsContainer: {
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 16,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
  },
  statsText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  prestigeReadyText: {
    fontSize: 14,
    color: "#ff9800",
    fontWeight: "600",
    marginTop: 4,
  },
  upgradesContainer: {
    marginTop: 20,
  },
  upgradesTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginHorizontal: 16,
    marginBottom: 12,
  },
  prestigeShopButton: {
    backgroundColor: "#ff9800",
    marginHorizontal: 16,
    marginVertical: 8,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  prestigeShopButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  spacer: {
    height: 50,
  },
});
