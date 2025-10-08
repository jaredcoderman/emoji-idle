import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useGameStore } from "../store/gameStore";

export const DebugPanel: React.FC = () => {
  const {
    emojis,
    totalEmojis,
    prestigePoints,
    canPrestige,
    getPrestigePoints,
    setEmojis,
    setTotalEmojis,
    performPrestige,
    forceSpawnLootbox,
    lootbox,
  } = useGameStore();

  const [showPanel, setShowPanel] = useState(false);
  const [emojiInput, setEmojiInput] = useState("");
  const [totalInput, setTotalInput] = useState("");

  const handleSetEmojis = () => {
    const amount = parseInt(emojiInput);
    if (!isNaN(amount) && amount >= 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setEmojis(amount);
      setEmojiInput("");
    } else {
      Alert.alert("Invalid Input", "Please enter a valid number");
    }
  };

  const handleSetTotal = () => {
    const amount = parseInt(totalInput);
    if (!isNaN(amount) && amount >= 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setTotalEmojis(amount);
      setTotalInput("");
    } else {
      Alert.alert("Invalid Input", "Please enter a valid number");
    }
  };

  const handleQuickTest = (amount: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTotalEmojis(amount);
  };

  const handlePrestige = () => {
    if (canPrestige()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      performPrestige();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Cannot Prestige",
        "You need 1,000,000 total emojis to prestige"
      );
    }
  };

  const handleSpawnLootbox = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    forceSpawnLootbox();
  };

  if (!showPanel) {
    return (
      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setShowPanel(true);
        }}
      >
        <Text style={styles.toggleText}>🔧 Debug</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text style={styles.title}>Debug Panel</Text>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowPanel(false);
          }}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Stats</Text>
        <Text style={styles.statText}>Emojis: {emojis.toLocaleString()}</Text>
        <Text style={styles.statText}>
          Total: {totalEmojis.toLocaleString()}
        </Text>
        <Text style={styles.statText}>Prestige Points: {prestigePoints}</Text>
        <Text style={styles.statText}>
          Next Prestige:{" "}
          {canPrestige() ? `${getPrestigePoints()} points` : "Need 1M total"}
        </Text>
        <Text style={styles.statText}>
          Lootbox: {lootbox.visible ? "Visible" : "Hidden"}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Test Values</Text>
        <View style={styles.quickButtons}>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => handleQuickTest(100000)}
          >
            <Text style={styles.quickButtonText}>100K</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => handleQuickTest(500000)}
          >
            <Text style={styles.quickButtonText}>500K</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => handleQuickTest(1000000)}
          >
            <Text style={styles.quickButtonText}>1M</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickButton}
            onPress={() => handleQuickTest(5000000)}
          >
            <Text style={styles.quickButtonText}>5M</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Custom Values</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Set emojis"
            value={emojiInput}
            onChangeText={setEmojiInput}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleSetEmojis}
          >
            <Text style={styles.actionButtonText}>Set</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Set total emojis"
            value={totalInput}
            onChangeText={setTotalInput}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleSetTotal}
          >
            <Text style={styles.actionButtonText}>Set</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lootbox Testing</Text>
        <TouchableOpacity
          style={styles.lootboxButton}
          onPress={handleSpawnLootbox}
        >
          <Text style={styles.lootboxButtonText}>🎁 Spawn Lootbox</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.prestigeButton, !canPrestige() && styles.disabled]}
        onPress={handlePrestige}
        disabled={!canPrestige()}
      >
        <Text
          style={[
            styles.prestigeButtonText,
            !canPrestige() && styles.disabledText,
          ]}
        >
          {canPrestige()
            ? `Prestige (+${getPrestigePoints()})`
            : "Cannot Prestige"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  toggleButton: {
    position: "absolute",
    top: 50,
    right: 16,
    backgroundColor: "#333",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 1000,
  },
  toggleText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  panel: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.9)",
    zIndex: 1000,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    color: "white",
    fontSize: 24,
    fontWeight: "700",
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  statText: {
    color: "#ccc",
    fontSize: 14,
    marginBottom: 5,
  },
  quickButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickButton: {
    backgroundColor: "#4caf50",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  quickButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "#333",
    color: "white",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 10,
  },
  actionButton: {
    backgroundColor: "#2196f3",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  lootboxButton: {
    backgroundColor: "#ff6b35",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 16,
  },
  lootboxButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  prestigeButton: {
    backgroundColor: "#ff9800",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  disabled: {
    backgroundColor: "#666",
  },
  prestigeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  disabledText: {
    color: "#999",
  },
});
