export type SparkPreferences = {
  environment: "indoor" | "outdoor" | "any";
  budget: "free" | "low" | "medium" | "any";
  category: "date" | "play" | "creative" | "wellness" | "adventure" | "any";
  moods: string[];
};

export type Activity = {
  id: string;
  title: string;
  description: string;
  environment: "indoor" | "outdoor";
  budget: "free" | "low" | "medium";
  category: "date" | "play" | "creative" | "wellness" | "adventure";
  moods: string[];
  imageTheme: string;
  aiPlan: string;
};

export type SparkUser = {
  id: string;
  email: string;
  displayName: string;
  coupleId: string;
  spaceMode: "partner" | "group";
  premiumPlan: "free" | "monthly" | "lifetime";
  preferences: SparkPreferences;
};

export type CoupleProfile = {
  coupleId: string;
  code: string;
  users: string[];
  mode: "partner" | "group";
  maxMembers: number;
  premiumPlan: "free" | "monthly" | "lifetime";
  createdAt: number;
};

export type SwipeRecord = {
  id: string;
  userId: string;
  coupleId: string;
  activityId: string;
  liked: boolean;
  createdAt: number;
};

export type MatchRecord = {
  id: string;
  coupleId: string;
  activityId: string;
  createdAt: number;
};

export type ChatMessage = {
  id: string;
  coupleId: string;
  userId: string;
  displayName: string;
  text: string;
  createdAt: number;
};

export type SafetyReport = {
  id: string;
  coupleId: string;
  reporterId: string;
  targetUserId: string;
  targetType: "chat" | "ai" | "user";
  targetId: string;
  reason: string;
  details: string;
  status: "open" | "reviewed";
  createdAt: number;
};

export type ActivityCompletion = {
  id: string;
  coupleId: string;
  activityId: string;
  activityTitle: string;
  userId: string;
  doneOn: string;
  createdAt: number;
};

export type CoupleProfileDetails = {
  id: string;
  coupleId: string;
  spaceMode: "partner" | "group";
  maxMembers: number;
  datingStartedOn?: string;
  updatedAt: number;
};

export type CoupleMember = {
  id: string;
  coupleId: string;
  userId: string;
  displayName: string;
  email: string;
  role: "member" | "owner";
  joinedAt: number;
};
