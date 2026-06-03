import {
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User
} from "firebase/auth";
import {
  arrayRemove,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import { auth, db } from "./firebase";
import type { Activity, ActivityCompletion, ChatMessage, CoupleMember, CoupleProfile, CoupleProfileDetails, MatchRecord, SparkPreferences, SparkUser, SwipeRecord } from "./types";

const defaultPreferences: SparkPreferences = {
  environment: "any",
  budget: "any",
  category: "any",
  moods: ["chill"]
};

function createId() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "");
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

export function watchAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function createAccount(email: string, password: string, displayName: string) {
  const credentials = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credentials.user, { displayName });
  const sparkUser: SparkUser = {
    id: credentials.user.uid,
    email,
    displayName,
    coupleId: "",
    spaceMode: "partner",
    premiumPlan: "free",
    preferences: defaultPreferences
  };
  await setDoc(doc(db, "users", credentials.user.uid), sparkUser);
  return sparkUser;
}

export async function signIn(email: string, password: string) {
  await signInWithEmailAndPassword(auth, email, password);
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

    if (code.includes("unauthorized-domain")) {
      throw new Error(`Firebase Google sign-in is not enabled for ${window.location.hostname}. Add this host in Firebase Authentication > Settings > Authorized domains.`);
    }

    if (code.includes("popup") || code.includes("cancelled") || code.includes("operation-not-supported")) {
      await signInWithRedirect(auth, provider);
      return;
    }

    throw error;
  }
}

export async function signOutSparkPlan() {
  await signOut(auth);
}

export async function getSparkUser(user: User) {
  const snapshot = await getDoc(doc(db, "users", user.uid));
  if (snapshot.exists()) {
    return snapshot.data() as SparkUser;
  }

  const created: SparkUser = {
    id: user.uid,
    email: user.email ?? "",
    displayName: user.displayName ?? "SparkPlan user",
    coupleId: "",
    spaceMode: "partner",
    premiumPlan: "free",
    preferences: defaultPreferences
  };
  await setDoc(doc(db, "users", user.uid), created);
  return created;
}

export function watchSparkUser(userId: string, callback: (user: SparkUser | null) => void) {
  return onSnapshot(doc(db, "users", userId), snapshot => {
    callback(snapshot.exists() ? (snapshot.data() as SparkUser) : null);
  });
}

export function watchCouple(coupleId: string, callback: (couple: CoupleProfile | null) => void) {
  return onSnapshot(doc(db, "couples", coupleId), snapshot => {
    callback(snapshot.exists() ? (snapshot.data() as CoupleProfile) : null);
  });
}

export function watchSwipes(coupleId: string, callback: (swipes: SwipeRecord[]) => void) {
  return onSnapshot(query(collection(db, "swipes"), where("coupleId", "==", coupleId)), snapshot => {
    callback(snapshot.docs.map(item => item.data() as SwipeRecord));
  });
}

export function watchMatches(coupleId: string, callback: (matches: MatchRecord[]) => void) {
  return onSnapshot(query(collection(db, "matches"), where("coupleId", "==", coupleId)), snapshot => {
    callback(snapshot.docs.map(item => item.data() as MatchRecord).sort((a, b) => b.createdAt - a.createdAt));
  });
}

export function watchChat(coupleId: string, callback: (messages: ChatMessage[]) => void) {
  return onSnapshot(query(collection(db, "chatMessages"), where("coupleId", "==", coupleId)), snapshot => {
    callback(snapshot.docs.map(item => item.data() as ChatMessage).sort((a, b) => a.createdAt - b.createdAt));
  });
}

export function watchCompletions(coupleId: string, callback: (items: ActivityCompletion[]) => void) {
  return onSnapshot(query(collection(db, "activityCompletions"), where("coupleId", "==", coupleId)), snapshot => {
    callback(snapshot.docs.map(item => item.data() as ActivityCompletion).sort((a, b) => b.createdAt - a.createdAt));
  });
}

export function watchCoupleProfile(coupleId: string, callback: (profile: CoupleProfileDetails | null) => void) {
  return onSnapshot(doc(db, "coupleProfiles", coupleId), snapshot => {
    callback(snapshot.exists() ? (snapshot.data() as CoupleProfileDetails) : null);
  });
}

export function watchCoupleMembers(coupleId: string, callback: (members: CoupleMember[]) => void) {
  return onSnapshot(query(collection(db, "coupleMembers"), where("coupleId", "==", coupleId)), snapshot => {
    callback(snapshot.docs.map(item => item.data() as CoupleMember).sort((a, b) => a.joinedAt - b.joinedAt));
  });
}

export async function createCouple(user: SparkUser, mode: "partner" | "group" = "partner") {
  const code = await generateCoupleCode();
  const coupleId = createId();
  const profile: CoupleProfile = {
    coupleId,
    code,
    users: [user.id],
    mode,
    maxMembers: mode === "group" ? 10 : 2,
    premiumPlan: "free",
    createdAt: Date.now()
  };
  await setDoc(doc(db, "couples", coupleId), profile);
  await setDoc(doc(db, "coupleProfiles", coupleId), {
    id: coupleId,
    coupleId,
    spaceMode: mode,
    maxMembers: profile.maxMembers,
    updatedAt: Date.now()
  });
  await saveCoupleMember(user, coupleId, "owner");
  await updateDoc(doc(db, "users", user.id), { coupleId, spaceMode: mode });
  return profile;
}

export async function joinCouple(user: SparkUser, code: string) {
  const clean = code.trim().replace(/\D/g, "");
  const matches = await getDocs(query(collection(db, "couples"), where("code", "==", clean), limit(1)));
  const couple = matches.docs[0]?.data() as CoupleProfile | undefined;

  if (!couple) {
    throw new Error("That couple code was not found.");
  }

  if (!couple.users.includes(user.id) && couple.users.length >= couple.maxMembers) {
    throw new Error("That SparkPlan space is already full.");
  }

  const users = Array.from(new Set([...couple.users, user.id]));
  await updateDoc(doc(db, "couples", couple.coupleId), { users });
  await saveCoupleMember(user, couple.coupleId, "member");
  await updateDoc(doc(db, "users", user.id), { coupleId: couple.coupleId, spaceMode: couple.mode });
  return { ...couple, users };
}

async function saveCoupleMember(user: SparkUser, coupleId: string, role: "member" | "owner") {
  const member: CoupleMember = {
    id: `${coupleId}_${user.id}`,
    coupleId,
    userId: user.id,
    displayName: user.displayName || "SparkPlan user",
    email: user.email,
    role,
    joinedAt: Date.now()
  };
  await setDoc(doc(db, "coupleMembers", member.id), member, { merge: true });
}

export async function swipeActivity(user: SparkUser, activityId: string, liked: boolean, swipes: SwipeRecord[]) {
  if (!user.coupleId) {
    throw new Error("Create or join a couple first.");
  }

  const record: SwipeRecord = {
    id: `${user.id}_${activityId}`,
    userId: user.id,
    coupleId: user.coupleId,
    activityId,
    liked,
    createdAt: Date.now()
  };
  await setDoc(doc(db, "swipes", record.id), record);

  const partnerLiked = swipes.some(item => item.activityId === activityId && item.userId !== user.id && item.liked);
  if (liked && partnerLiked) {
    const match: MatchRecord = {
      id: `${user.coupleId}_${activityId}`,
      coupleId: user.coupleId,
      activityId,
      createdAt: Date.now()
    };
    await setDoc(doc(db, "matches", match.id), match);
    return match;
  }

  return null;
}

export async function savePreferences(user: SparkUser, preferences: SparkPreferences) {
  await updateDoc(doc(db, "users", user.id), { preferences });
}

export async function sendChatMessage(user: SparkUser, text: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("Type a message first.");
  }

  if (!user.coupleId) {
    throw new Error("Create or join a space first.");
  }

  const id = createId();
  const message: ChatMessage = {
    id,
    coupleId: user.coupleId,
    userId: user.id,
    displayName: user.displayName || "SparkPlan user",
    text: trimmed,
    createdAt: Date.now()
  };
  await setDoc(doc(db, "chatMessages", id), message);
}

export async function reportContent(user: SparkUser, target: { targetType: "chat" | "ai" | "user"; targetId: string; targetUserId?: string; reason: string; details?: string }) {
  if (!user.coupleId) {
    throw new Error("Create or join a space first.");
  }

  const id = createId();
  await setDoc(doc(db, "safetyReports", id), {
    id,
    coupleId: user.coupleId,
    reporterId: user.id,
    targetUserId: target.targetUserId ?? "",
    targetType: target.targetType,
    targetId: target.targetId,
    reason: target.reason,
    details: target.details ?? "",
    status: "open",
    createdAt: Date.now()
  });
}

export async function blockUser(user: SparkUser, blockedUserId: string) {
  if (!user.coupleId || !blockedUserId || blockedUserId === user.id) {
    throw new Error("Choose another user to block.");
  }

  await setDoc(doc(db, "userBlocks", `${user.id}_${blockedUserId}`), {
    id: `${user.id}_${blockedUserId}`,
    coupleId: user.coupleId,
    blockerId: user.id,
    blockedUserId,
    createdAt: Date.now()
  });
}

export async function markActivityDone(user: SparkUser, activity: Activity, doneOn: string) {
  if (!user.coupleId) {
    throw new Error("Create or join a space first.");
  }

  const id = createId();
  const completion: ActivityCompletion = {
    id,
    coupleId: user.coupleId,
    activityId: activity.id,
    activityTitle: activity.title,
    userId: user.id,
    doneOn,
    createdAt: Date.now()
  };
  await setDoc(doc(db, "activityCompletions", id), completion);
}

export async function saveDatingStart(user: SparkUser, date: string) {
  if (!user.coupleId) {
    throw new Error("Create or join a space first.");
  }

  await setDoc(doc(db, "coupleProfiles", user.coupleId), {
    id: user.coupleId,
    coupleId: user.coupleId,
    spaceMode: user.spaceMode,
    maxMembers: user.spaceMode === "group" ? 10 : 2,
    datingStartedOn: date,
    updatedAt: Date.now(),
    serverUpdatedAt: serverTimestamp()
  }, { merge: true });
}

export async function requestAccountDeletion(user: SparkUser) {
  const current = auth.currentUser;
  if (!current || current.uid !== user.id) {
    throw new Error("Sign in again before requesting account deletion.");
  }

  await setDoc(doc(db, "accountDeletionRequests", user.id), {
    userId: user.id,
    email: user.email,
    requestedAt: Date.now(),
    verified: false,
    status: "pending"
  }, { merge: true });
  await sendEmailVerification(current);
}

export async function completeVerifiedAccountDeletion(user: SparkUser) {
  const current = auth.currentUser;
  if (!current || current.uid !== user.id) {
    return false;
  }

  await current.reload();
  if (!current.emailVerified) {
    return false;
  }

  const requestRef = doc(db, "accountDeletionRequests", user.id);
  const request = await getDoc(requestRef);
  if (!request.exists()) {
    return false;
  }

  await deleteUserOwnedRows(user);
  if (user.coupleId) {
    await updateDoc(doc(db, "couples", user.coupleId), { users: arrayRemove(user.id) }).catch(() => undefined);
  }
  await deleteDoc(doc(db, "users", user.id)).catch(() => undefined);
  await deleteDoc(requestRef).catch(() => undefined);
  await deleteUser(current);
  return true;
}

async function deleteUserOwnedRows(user: SparkUser) {
  const ownedQueries = [
    query(collection(db, "chatMessages"), where("userId", "==", user.id)),
    query(collection(db, "swipes"), where("userId", "==", user.id)),
    query(collection(db, "activityCompletions"), where("userId", "==", user.id)),
    query(collection(db, "coupleMembers"), where("userId", "==", user.id)),
    query(collection(db, "safetyReports"), where("reporterId", "==", user.id)),
    query(collection(db, "userBlocks"), where("blockerId", "==", user.id))
  ];

  for (const ownedQuery of ownedQueries) {
    const snapshot = await getDocs(ownedQuery);
    await Promise.all(snapshot.docs.map(item => deleteDoc(item.ref).catch(() => undefined)));
  }
}

export async function generateActivityIdeas(existing: Activity[]) {
  const url = import.meta.env.VITE_GEMINI_EXPAND_FUNCTION_URL;
  if (!url) {
    throw new Error("Gemini expansion function URL is not configured.");
  }

  const token = await auth.currentUser?.getIdToken();
  if (!token) {
    throw new Error("Sign in before expanding the deck.");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      existingTitles: existing.map(activity => activity.title),
      count: 60
    })
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error || "Gemini could not expand the deck.");
  }

  return body.activities as Activity[];
}

async function generateCoupleCode() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const existing = await getDocs(query(collection(db, "couples"), where("code", "==", code), limit(1)));
    if (existing.empty) {
      return code;
    }
  }

  throw new Error("Could not create a unique couple code. Try again.");
}
