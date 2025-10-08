import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

export type Upgrade = {
  id: number;
  name: string;
  cost: number;
  increase: number;
  owned: number;
};

export type EmojiTier = {
  emoji: string;
  threshold: number;
  unlocked: boolean;
};

export type PrestigeUpgrade = {
  id: number;
  name: string;
  description: string;
  cost: number;
  owned: number;
  effect: number;
};

export type PrestigeStats = {
  totalPrestiges: number;
  totalPrestigePoints: number;
  lastPrestigeTime: number;
  lifetimeEmojis: number;
};

export type LootboxReward = {
  type: "emojis" | "upgrade" | "prestige";
  amount?: number;
  upgradeId?: number;
  message: string;
};

export type Lootbox = {
  visible: boolean;
  reward: LootboxReward | null;
  spawnTime: number;
};

type GameState = {
  emojis: number;
  perTap: number;
  perSecond: number;
  totalEmojis: number;
  currentTier: number;
  emojiTiers: EmojiTier[];
  upgrades: Upgrade[];

  // Prestige System
  prestigePoints: number;
  prestigeMultiplier: number;
  prestigeUpgrades: PrestigeUpgrade[];
  prestigeStats: PrestigeStats;

  // Lootbox System
  lootbox: Lootbox;

  addEmoji: (n?: number) => void;
  tick: () => void;
  buyUpgrade: (id: number) => boolean;
  unlockTier: (tier: number) => void;
  saveGame: () => Promise<void>;
  loadGame: () => Promise<void>;
  resetGame: () => void;

  // Prestige Functions
  canPrestige: () => boolean;
  getPrestigePoints: () => number;
  performPrestige: () => boolean;
  buyPrestigeUpgrade: (id: number) => boolean;

  // Debug Functions
  setEmojis: (amount: number) => void;
  setTotalEmojis: (amount: number) => void;

  // Lootbox Functions
  spawnLootbox: () => void;
  forceSpawnLootbox: () => void;
  claimLootbox: () => void;
  hideLootbox: () => void;
  generateLootboxReward: () => LootboxReward;
};

const defaultUpgrades: Upgrade[] = [
  { id: 1, name: "Smiley Farm", cost: 50, increase: 1, owned: 0 },
  { id: 2, name: "Heart Factory", cost: 200, increase: 5, owned: 0 },
  { id: 3, name: "Star Generator", cost: 1000, increase: 25, owned: 0 },
  { id: 4, name: "Rainbow Machine", cost: 5000, increase: 125, owned: 0 },
  { id: 5, name: "Unicorn Paradise", cost: 25000, increase: 625, owned: 0 },
];

const defaultEmojiTiers: EmojiTier[] = [
  { emoji: "🐱", threshold: 0, unlocked: true },
  { emoji: "🐶", threshold: 1000, unlocked: false },
  { emoji: "🐉", threshold: 10000, unlocked: false },
  { emoji: "🦄", threshold: 100000, unlocked: false },
  { emoji: "🌟", threshold: 1000000, unlocked: false },
  { emoji: "🚀", threshold: 10000000, unlocked: false },
];

const defaultPrestigeUpgrades: PrestigeUpgrade[] = [
  {
    id: 1,
    name: "Emoji Mastery",
    description: "+10% emoji generation",
    cost: 1,
    owned: 0,
    effect: 0.1,
  },
  {
    id: 2,
    name: "Tap Power",
    description: "+25% tap multiplier",
    cost: 2,
    owned: 0,
    effect: 0.25,
  },
  {
    id: 3,
    name: "Idle Boost",
    description: "+50% idle generation",
    cost: 5,
    owned: 0,
    effect: 0.5,
  },
  {
    id: 4,
    name: "Upgrade Efficiency",
    description: "-10% upgrade costs",
    cost: 8,
    owned: 0,
    effect: 0.1,
  },
  {
    id: 5,
    name: "Prestige Multiplier",
    description: "+100% prestige points",
    cost: 15,
    owned: 0,
    effect: 1.0,
  },
  {
    id: 6,
    name: "Emoji Magnet",
    description: "+200% emoji generation",
    cost: 25,
    owned: 0,
    effect: 2.0,
  },
  {
    id: 7,
    name: "Time Warp",
    description: "+500% idle generation",
    cost: 50,
    owned: 0,
    effect: 5.0,
  },
  {
    id: 8,
    name: "Infinity Boost",
    description: "+1000% all generation",
    cost: 100,
    owned: 0,
    effect: 10.0,
  },
];

const defaultPrestigeStats: PrestigeStats = {
  totalPrestiges: 0,
  totalPrestigePoints: 0,
  lastPrestigeTime: 0,
  lifetimeEmojis: 0,
};

const defaultLootbox: Lootbox = {
  visible: false,
  reward: null,
  spawnTime: 0,
};

export const useGameStore = create<GameState>((set, get) => ({
  emojis: 0,
  perTap: 1,
  perSecond: 0,
  totalEmojis: 0,
  currentTier: 0,
  emojiTiers: defaultEmojiTiers,
  upgrades: defaultUpgrades,

  // Prestige System
  prestigePoints: 0,
  prestigeMultiplier: 1,
  prestigeUpgrades: defaultPrestigeUpgrades,
  prestigeStats: defaultPrestigeStats,

  // Lootbox System
  lootbox: defaultLootbox,

  addEmoji: (n = get().perTap) => {
    const state = get();
    const multiplier = state.prestigeMultiplier;
    const boostedAmount = Math.floor(n * multiplier);
    const newEmojis = state.emojis + boostedAmount;
    const newTotal = state.totalEmojis + boostedAmount;

    set({
      emojis: newEmojis,
      totalEmojis: newTotal,
    });

    // Check for tier unlocks
    get().checkTierUnlocks();
  },

  tick: () => {
    const state = get();
    const multiplier = state.prestigeMultiplier;
    const boostedAmount = Math.floor(state.perSecond * multiplier);
    const newEmojis = state.emojis + boostedAmount;
    const newTotal = state.totalEmojis + boostedAmount;

    set({
      emojis: newEmojis,
      totalEmojis: newTotal,
    });

    // Check for tier unlocks
    get().checkTierUnlocks();
  },

  buyUpgrade: (id: number) => {
    const state = get();
    const upgrade = state.upgrades.find((u) => u.id === id);

    if (!upgrade || state.emojis < upgrade.cost) {
      return false;
    }

    const newEmojis = state.emojis - upgrade.cost;
    const newPerSecond = state.perSecond + upgrade.increase;
    const newOwned = upgrade.owned + 1;
    const newCost = Math.floor(upgrade.cost * 1.15); // 15% cost increase

    const updatedUpgrades = state.upgrades.map((u) =>
      u.id === id ? { ...u, cost: newCost, owned: newOwned } : u
    );

    set({
      emojis: newEmojis,
      perSecond: newPerSecond,
      upgrades: updatedUpgrades,
    });

    return true;
  },

  unlockTier: (tier: number) => {
    const state = get();
    const updatedTiers = state.emojiTiers.map((t, index) =>
      index === tier ? { ...t, unlocked: true } : t
    );

    set({
      emojiTiers: updatedTiers,
      currentTier: tier,
    });
  },

  checkTierUnlocks: () => {
    const state = get();
    const { totalEmojis, emojiTiers } = state;

    emojiTiers.forEach((tier, index) => {
      if (!tier.unlocked && totalEmojis >= tier.threshold) {
        get().unlockTier(index);
      }
    });
  },

  saveGame: async () => {
    try {
      const state = get();
      const gameData = {
        emojis: state.emojis,
        perTap: state.perTap,
        perSecond: state.perSecond,
        totalEmojis: state.totalEmojis,
        currentTier: state.currentTier,
        emojiTiers: state.emojiTiers,
        upgrades: state.upgrades,
        prestigePoints: state.prestigePoints,
        prestigeMultiplier: state.prestigeMultiplier,
        prestigeUpgrades: state.prestigeUpgrades,
        prestigeStats: state.prestigeStats,
        lootbox: state.lootbox,
      };
      await AsyncStorage.setItem("emojiIdleGame", JSON.stringify(gameData));
    } catch (error) {
      console.error("Failed to save game:", error);
    }
  },

  loadGame: async () => {
    try {
      const savedData = await AsyncStorage.getItem("emojiIdleGame");
      if (savedData) {
        const gameData = JSON.parse(savedData);
        set(gameData);
      }
    } catch (error) {
      console.error("Failed to load game:", error);
    }
  },

  resetGame: () => {
    set({
      emojis: 0,
      perTap: 1,
      perSecond: 0,
      totalEmojis: 0,
      currentTier: 0,
      emojiTiers: defaultEmojiTiers,
      upgrades: defaultUpgrades,
      prestigePoints: 0,
      prestigeMultiplier: 1,
      prestigeUpgrades: defaultPrestigeUpgrades,
      prestigeStats: defaultPrestigeStats,
    });
  },

  // Prestige Functions
  canPrestige: () => {
    const state = get();
    return state.totalEmojis >= 1000000; // 1M emojis required to prestige
  },

  getPrestigePoints: () => {
    const state = get();
    const basePoints = Math.floor(Math.sqrt(state.totalEmojis / 1000000));
    const prestigeMultiplier =
      state.prestigeUpgrades.find((u) => u.id === 5)?.owned || 0;
    const multiplier =
      1 +
      (prestigeMultiplier *
        state.prestigeUpgrades.find((u) => u.id === 5)?.effect || 0);
    return Math.floor(basePoints * multiplier);
  },

  performPrestige: () => {
    const state = get();
    if (!get().canPrestige()) return false;

    const prestigePoints = get().getPrestigePoints();
    const now = Date.now();

    set({
      emojis: 0,
      perTap: 1,
      perSecond: 0,
      totalEmojis: 0,
      currentTier: 0,
      emojiTiers: defaultEmojiTiers,
      upgrades: defaultUpgrades,
      prestigePoints: state.prestigePoints + prestigePoints,
      prestigeStats: {
        ...state.prestigeStats,
        totalPrestiges: state.prestigeStats.totalPrestiges + 1,
        totalPrestigePoints:
          state.prestigeStats.totalPrestigePoints + prestigePoints,
        lastPrestigeTime: now,
        lifetimeEmojis: state.prestigeStats.lifetimeEmojis + state.totalEmojis,
      },
    });

    // Recalculate prestige multiplier
    get().recalculatePrestigeMultiplier();
    return true;
  },

  buyPrestigeUpgrade: (id: number) => {
    const state = get();
    const upgrade = state.prestigeUpgrades.find((u) => u.id === id);

    if (!upgrade || state.prestigePoints < upgrade.cost) {
      return false;
    }

    const newPrestigePoints = state.prestigePoints - upgrade.cost;
    const newOwned = upgrade.owned + 1;
    const newCost = Math.floor(upgrade.cost * 1.5); // 50% cost increase

    const updatedUpgrades = state.prestigeUpgrades.map((u) =>
      u.id === id ? { ...u, cost: newCost, owned: newOwned } : u
    );

    set({
      prestigePoints: newPrestigePoints,
      prestigeUpgrades: updatedUpgrades,
    });

    // Recalculate prestige multiplier after purchase
    get().recalculatePrestigeMultiplier();
    return true;
  },

  recalculatePrestigeMultiplier: () => {
    const state = get();
    let multiplier = 1;

    // Apply all prestige upgrade effects
    state.prestigeUpgrades.forEach((upgrade) => {
      if (upgrade.owned > 0) {
        switch (upgrade.id) {
          case 1: // Emoji Mastery - affects all generation
          case 6: // Emoji Magnet - affects all generation
          case 8: // Infinity Boost - affects all generation
            multiplier += upgrade.effect * upgrade.owned;
            break;
          case 3: // Idle Boost - affects idle only
          case 7: // Time Warp - affects idle only
            // These will be handled in the tick function
            break;
        }
      }
    });

    set({ prestigeMultiplier: multiplier });
  },

  // Debug Functions
  setEmojis: (amount: number) => {
    set({ emojis: amount });
  },

  setTotalEmojis: (amount: number) => {
    set({ totalEmojis: amount });
  },

  // Lootbox Functions
  spawnLootbox: () => {
    const state = get();
    if (state.lootbox.visible) return; // Don't spawn if already visible

    // Random chance to spawn (1% chance every tick)
    if (Math.random() < 0.01) {
      const reward = get().generateLootboxReward();
      set({
        lootbox: {
          visible: true,
          reward: reward,
          spawnTime: Date.now(),
        },
      });
    }
  },

  forceSpawnLootbox: () => {
    const state = get();

    // Hide existing lootbox if visible
    if (state.lootbox.visible) {
      get().hideLootbox();
      // Small delay to let hide animation complete
      setTimeout(() => {
        const reward = get().generateLootboxReward();
        set({
          lootbox: {
            visible: true,
            reward: reward,
            spawnTime: Date.now(),
          },
        });
      }, 300);
    } else {
      // Force spawn a new lootbox immediately
      const reward = get().generateLootboxReward();
      set({
        lootbox: {
          visible: true,
          reward: reward,
          spawnTime: Date.now(),
        },
      });
    }
  },

  generateLootboxReward: (): LootboxReward => {
    const state = get();
    const { emojis, upgrades, prestigePoints, totalEmojis } = state;

    // Determine reward type based on player progress
    const rewardTypes = [];

    // Always include emoji rewards
    rewardTypes.push("emojis");

    // Add upgrade rewards if player has some upgrades
    const ownedUpgrades = upgrades.filter((u) => u.owned > 0);
    if (ownedUpgrades.length > 0) {
      rewardTypes.push("upgrade");
    }

    // Add prestige rewards if player has prestige points or can prestige
    if (prestigePoints > 0 || totalEmojis >= 1000000) {
      rewardTypes.push("prestige");
    }

    // Randomly select reward type
    const selectedType =
      rewardTypes[Math.floor(Math.random() * rewardTypes.length)];

    switch (selectedType) {
      case "emojis":
        const emojiMultiplier = Math.floor(Math.random() * 10) + 1; // 1-10x current emojis
        const emojiAmount = Math.max(emojis * emojiMultiplier, 100); // At least 100
        return {
          type: "emojis",
          amount: emojiAmount,
          message: `💰 +${emojiAmount.toLocaleString()} emojis!`,
        };

      case "upgrade":
        const availableUpgrades = upgrades.filter((u) => u.owned > 0);
        const randomUpgrade =
          availableUpgrades[
            Math.floor(Math.random() * availableUpgrades.length)
          ];
        const upgradeAmount = Math.floor(Math.random() * 3) + 1; // 1-3 free upgrades
        return {
          type: "upgrade",
          upgradeId: randomUpgrade.id,
          amount: upgradeAmount,
          message: `🎁 +${upgradeAmount} ${randomUpgrade.name}!`,
        };

      case "prestige":
        const prestigeAmount = Math.floor(Math.random() * 5) + 1; // 1-5 prestige points
        return {
          type: "prestige",
          amount: prestigeAmount,
          message: `⭐ +${prestigeAmount} prestige points!`,
        };

      default:
        return {
          type: "emojis",
          amount: 100,
          message: "💰 +100 emojis!",
        };
    }
  },

  claimLootbox: () => {
    const state = get();
    const { lootbox } = state;

    if (!lootbox.visible || !lootbox.reward) return;

    const reward = lootbox.reward;

    switch (reward.type) {
      case "emojis":
        set({
          emojis: state.emojis + (reward.amount || 0),
          totalEmojis: state.totalEmojis + (reward.amount || 0),
        });
        break;

      case "upgrade":
        if (reward.upgradeId && reward.amount) {
          const upgrade = state.upgrades.find((u) => u.id === reward.upgradeId);
          if (upgrade) {
            const newPerSecond =
              state.perSecond + upgrade.increase * reward.amount;
            const newOwned = upgrade.owned + reward.amount;

            const updatedUpgrades = state.upgrades.map((u) =>
              u.id === reward.upgradeId ? { ...u, owned: newOwned } : u
            );

            set({
              perSecond: newPerSecond,
              upgrades: updatedUpgrades,
            });
          }
        }
        break;

      case "prestige":
        set({
          prestigePoints: state.prestigePoints + (reward.amount || 0),
        });
        break;
    }

    // Hide the lootbox
    get().hideLootbox();
  },

  hideLootbox: () => {
    set({
      lootbox: {
        visible: false,
        reward: null,
        spawnTime: 0,
      },
    });
  },
}));
