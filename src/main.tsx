import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom/client";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  ListChecks,
  LogOut,
  MapPin,
  MessageCircle,
  Moon,
  ShieldAlert,
  Settings,
  RefreshCw,
  Send,
  Sparkles,
  Sun,
  UserRound,
  Users,
  X
} from "lucide-react";
import { activities } from "./activities";
import { firebaseReady } from "./firebase";
import {
  createAccount,
  createCouple,
  completeVerifiedAccountDeletion,
  blockUser,
  getSparkUser,
  generateActivityIdeas,
  joinCouple,
  markActivityDone,
  reportContent,
  requestAccountDeletion,
  saveDatingStart,
  savePreferences,
  sendChatMessage,
  signIn,
  signInWithGoogle,
  signOutSparkPlan,
  swipeActivity,
  watchAuth,
  watchChat,
  watchCompletions,
  watchCouple,
  watchCoupleMembers,
  watchCoupleProfile,
  watchMatches,
  watchSparkUser,
  watchSwipes
} from "./sparkStore";
import { hideAds, initializeAds } from "./monetization";
import type {
  Activity,
  ActivityCompletion,
  ChatMessage,
  CoupleMember,
  CoupleProfile,
  CoupleProfileDetails,
  MatchRecord,
  SparkPreferences,
  SparkUser,
  SwipeRecord
} from "./types";
import "./styles.css";

type MainTab = "deck" | "chat" | "map" | "calendar" | "profile" | "settings";
type ThemeMode = "dark" | "light";
type MapFilter = "events" | "parks";
type MapEvent = { title: string; venue: string; when: string; lat: number; lon: number; kind?: MapFilter };
type DeckCard = Activity & { sponsored?: boolean };

const moodOptions = ["romantic", "chill", "active", "fun"];
const APP_VERSION = "0.1.0";
const tabs: Array<{ id: MainTab; label: string; icon: React.ReactNode }> = [
  { id: "deck", label: "Deck", icon: <Heart size={18} /> },
  { id: "chat", label: "Chat", icon: <MessageCircle size={18} /> },
  { id: "map", label: "Map", icon: <MapPin size={18} /> },
  { id: "calendar", label: "Calendar", icon: <CalendarDays size={18} /> },
  { id: "profile", label: "Profile", icon: <UserRound size={18} /> },
  { id: "settings", label: "Settings", icon: <Settings size={18} /> }
];

function App() {
  const [authReady, setAuthReady] = useState(false);
  const [sparkUser, setSparkUser] = useState<SparkUser | null>(null);
  const [couple, setCouple] = useState<CoupleProfile | null>(null);
  const [coupleProfile, setCoupleProfile] = useState<CoupleProfileDetails | null>(null);
  const [swipes, setSwipes] = useState<SwipeRecord[]>([]);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [completions, setCompletions] = useState<ActivityCompletion[]>([]);
  const [coupleMembers, setCoupleMembers] = useState<CoupleMember[]>([]);
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [spaceMode, setSpaceMode] = useState<"partner" | "group">("partner");
  const [status, setStatus] = useState("");
  const [theme, setTheme] = useState<ThemeMode>(() => (localStorage.getItem("sparkplan-theme") as ThemeMode) || "dark");
  const [activeTab, setActiveTab] = useState<MainTab>("deck");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [latestMatch, setLatestMatch] = useState<Activity | null>(null);
  const [showMatchOverlay, setShowMatchOverlay] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragStartX, setDragStartX] = useState<number | null>(null);
  const [isAnimatingSwipe, setIsAnimatingSwipe] = useState(false);
  const [chatDraft, setChatDraft] = useState("");
  const [doneDate, setDoneDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [doneMonth, setDoneMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [selectedDoneActivityId, setSelectedDoneActivityId] = useState("");
  const [datingDate, setDatingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [datingMonth, setDatingMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [mapLocation, setMapLocation] = useState("Vilnius");
  const [mapRadius, setMapRadius] = useState(25);
  const [mapCenter, setMapCenter] = useState({ lat: 54.6872, lon: 25.2797 });
  const [mapFilter, setMapFilter] = useState<MapFilter>("events");
  const [nearbyEvents, setNearbyEvents] = useState<MapEvent[]>([]);
  const [expandedActivities, setExpandedActivities] = useState<Activity[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<"free" | "monthly" | "lifetime">("free");
  const [reportReason, setReportReason] = useState("Objectionable content");
  const [showDeckFilters, setShowDeckFilters] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("sparkplan-theme", theme);
  }, [theme]);

  useEffect(() => {
    return watchAuth(async user => {
      setAuthReady(true);
      setStatus("");
      if (!user) {
        setSparkUser(null);
        return;
      }
      setSparkUser(await getSparkUser(user));
    });
  }, []);

  useEffect(() => {
    if (!sparkUser?.id) return undefined;
    return watchSparkUser(sparkUser.id, user => setSparkUser(user));
  }, [sparkUser?.id]);

  useEffect(() => {
    if (!sparkUser?.coupleId) {
      setCouple(null);
      setCoupleProfile(null);
      setSwipes([]);
      setMatches([]);
      setChatMessages([]);
      setCompletions([]);
      setCoupleMembers([]);
      return undefined;
    }

    const stopCouple = watchCouple(sparkUser.coupleId, setCouple);
    const stopProfile = watchCoupleProfile(sparkUser.coupleId, setCoupleProfile);
    const stopSwipes = watchSwipes(sparkUser.coupleId, setSwipes);
    const stopMatches = watchMatches(sparkUser.coupleId, setMatches);
    const stopChat = watchChat(sparkUser.coupleId, setChatMessages);
    const stopCompletions = watchCompletions(sparkUser.coupleId, setCompletions);
    const stopMembers = watchCoupleMembers(sparkUser.coupleId, setCoupleMembers);
    return () => {
      stopCouple();
      stopProfile();
      stopSwipes();
      stopMatches();
      stopChat();
      stopCompletions();
      stopMembers();
    };
  }, [sparkUser?.coupleId]);

  useEffect(() => {
    if (coupleProfile?.datingStartedOn) {
      setDatingDate(coupleProfile.datingStartedOn);
      setDatingMonth(coupleProfile.datingStartedOn.slice(0, 7));
    }
  }, [coupleProfile?.datingStartedOn]);

  useEffect(() => {
    setSelectedPlan((couple?.premiumPlan ?? "free") as "free" | "monthly" | "lifetime");
  }, [couple?.premiumPlan]);

  useEffect(() => {
    const showAds = (couple?.premiumPlan ?? "free") === "free";
    initializeAds(showAds).catch(() => undefined);
    if (!showAds) hideAds().catch(() => undefined);
  }, [couple?.premiumPlan]);

  useEffect(() => {
    if (!sparkUser) return;
    completeVerifiedAccountDeletion(sparkUser).catch(() => undefined);
  }, [sparkUser?.id]);

  const preferences = sparkUser?.preferences ?? {
    environment: "any",
    budget: "any",
    category: "any",
    moods: ["chill"]
  } satisfies SparkPreferences;

  const allActivities = useMemo(() => mergeActivities([...activities, ...expandedActivities]), [expandedActivities]);

  const filteredDeck = useMemo(() => {
    return allActivities.filter(activity => {
      const matchesEnvironment = preferences.environment === "any" || activity.environment === preferences.environment;
      const matchesBudget = preferences.budget === "any" || activity.budget === preferences.budget;
      const matchesCategory = preferences.category === "any" || activity.category === preferences.category;
      const matchesMood = preferences.moods.length === 0 || preferences.moods.some(mood => activity.moods.includes(mood));
      return matchesEnvironment && matchesBudget && matchesCategory && matchesMood;
    });
  }, [allActivities, preferences]);

  const seenIds = useMemo(() => new Set(swipes.filter(item => item.userId === sparkUser?.id).map(item => item.activityId)), [sparkUser?.id, swipes]);
  const unSwipedDeck = filteredDeck.filter(activity => !seenIds.has(activity.id));
  const deck = unSwipedDeck.length > 0 ? unSwipedDeck : filteredDeck.length > 0 ? filteredDeck : allActivities;
  const isFreeTier = (couple?.premiumPlan ?? "free") === "free";
  const displayDeck = useMemo(() => withSponsoredCards(deck, isFreeTier), [deck, isFreeTier]);
  const current = displayDeck[currentIndex % Math.max(displayDeck.length, 1)];
  const matchedActivities = matches
    .map(match => allActivities.find(activity => activity.id === match.activityId))
    .filter((activity): activity is Activity => Boolean(activity));
  const selectedDoneActivity = allActivities.find(activity => activity.id === selectedDoneActivityId) ?? matchedActivities[0];
  const isGroup = (couple?.mode ?? sparkUser?.spaceMode) === "group";
  const mapItems = nearbyEvents.length ? nearbyEvents : makeMapItems(mapFilter, mapLocation, mapCenter, mapRadius);

  const deckFilters = (
    <div className="deck-filters-panel">
      <div className="deck-filters-header">
        <div>
          <h2>Filters</h2>
          <p>Budget, category, environment, mood.</p>
        </div>
        <button className="icon-button" title="Close filters" onClick={() => setShowDeckFilters(false)}><X size={18} /></button>
      </div>
      <button className="accent-button" onClick={handleExpandDeck}>
        <Sparkles size={17} /> Expand deck
      </button>
      <FilterGroup title="Environment" options={["indoor", "outdoor"]} value={preferences.environment} onChange={value => updatePreferences({ ...preferences, environment: value as SparkPreferences["environment"] })} />
      <FilterGroup title="Budget" options={["any", "free", "low", "medium"]} value={preferences.budget} onChange={value => updatePreferences({ ...preferences, budget: value as SparkPreferences["budget"] })} />
      <FilterGroup title="Category" options={["any", "date", "play", "creative", "wellness", "adventure"]} value={preferences.category} onChange={value => updatePreferences({ ...preferences, category: value as SparkPreferences["category"] })} />
      <div className="filter-block">
        <strong>Mood</strong>
        <div className="chip-row">
          {moodOptions.map(mood => (
            <button
              key={mood}
              className={preferences.moods.includes(mood) ? "chip active" : "chip"}
              onClick={() => {
                const moods = preferences.moods.includes(mood)
                  ? preferences.moods.filter(item => item !== mood)
                  : [...preferences.moods, mood];
                updatePreferences({ ...preferences, moods: moods.length ? moods : [mood] });
              }}
            >
              {mood}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-status">{deck.length} cards ready / {matches.length} matches</div>
    </div>
  );

  async function handleAuth(event: React.FormEvent) {
    event.preventDefault();
    setStatus(mode === "signup" ? "Creating your account..." : "Signing in...");
    try {
      if (mode === "signup") {
        await createAccount(email, password, displayName.trim() || email.split("@")[0]);
      } else {
        await signIn(email, password);
      }
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Authentication failed.");
    }
  }

  async function handleGoogleSignIn() {
    setStatus("Opening Google sign-in...");
    try {
      await signInWithGoogle();
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Google sign-in failed.");
    }
  }

  async function handleCreateCouple() {
    if (!sparkUser) return;
    setStatus("Creating your SparkPlan space...");
    try {
      const created = await createCouple(sparkUser, spaceMode);
      setCouple(created);
      setStatus(`Invite code copied: ${created.code}`);
      await navigator.clipboard.writeText(created.code).catch(() => undefined);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not create a space.");
    }
  }

  async function handleJoinCouple() {
    if (!sparkUser) return;
    setStatus("Joining space...");
    try {
      await joinCouple(sparkUser, joinCode);
      setStatus("You are in.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not join that space.");
    }
  }

  async function handleSwipe(liked: boolean) {
    if (!sparkUser || !current) return;
    if (current.sponsored) {
      setCurrentIndex(index => index + 1);
      setDragX(0);
      setIsAnimatingSwipe(false);
      setDragStartX(null);
      return;
    }
    try {
      const match = await swipeActivity(sparkUser, current.id, liked, swipes);
      if (match) {
        setLatestMatch(current);
        setShowMatchOverlay(true);
        window.setTimeout(() => setShowMatchOverlay(false), 2200);
      }
      setCurrentIndex(index => (displayDeck.length <= 1 ? 0 : index % (displayDeck.length - 1)));
      setDragX(0);
      setIsAnimatingSwipe(false);
      setDragStartX(null);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save that swipe.");
      setDragX(0);
      setIsAnimatingSwipe(false);
      setDragStartX(null);
    }
  }

  function animateSwipe(liked: boolean) {
    if (isAnimatingSwipe || !current) return;
    setIsAnimatingSwipe(true);
    setDragStartX(null);
    setDragX(liked ? window.innerWidth * 1.1 : -window.innerWidth * 1.1);
    window.setTimeout(() => {
      void handleSwipe(liked);
    }, 210);
  }

  function finishDrag() {
    if (dragX > 90) {
      animateSwipe(true);
    } else if (dragX < -90) {
      animateSwipe(false);
    } else {
      setDragX(0);
      setDragStartX(null);
    }
  }

  async function updatePreferences(next: SparkPreferences) {
    if (!sparkUser) return;
    setSparkUser({ ...sparkUser, preferences: next });
    await savePreferences(sparkUser, next);
  }

  async function handleSendChat(event: React.FormEvent) {
    event.preventDefault();
    if (!sparkUser) return;
    try {
      await sendChatMessage(sparkUser, chatDraft);
      setChatDraft("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not send message.");
    }
  }

  async function handleMarkDone() {
    if (!sparkUser || !selectedDoneActivity) {
      setStatus("Match an activity first.");
      return;
    }
    await markActivityDone(sparkUser, selectedDoneActivity, doneDate);
    setStatus("Plan marked done.");
  }

  async function handleSaveDatingStart() {
    if (!sparkUser) return;
    await saveDatingStart(sparkUser, datingDate);
    setStatus("Start date saved.");
  }

  async function handleExpandDeck() {
    setStatus("Expanding deck...");
    try {
      const generated = await generateActivityIdeas(allActivities);
      setExpandedActivities(previous => mergeActivities([...previous, ...generated]));
      setStatus(`Added ${generated.length} new ideas.`);
    } catch (error) {
      const generated = localExpandActivities(allActivities, 60);
      setExpandedActivities(previous => mergeActivities([...previous, ...generated]));
      setStatus(error instanceof Error ? `${error.message} Added ${generated.length} local ideas instead.` : `Added ${generated.length} local ideas.`);
    }
  }

  async function handleLoadMap() {
    setStatus("Loading map...");
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(mapLocation)}`;
      const response = await fetch(url, { headers: { "accept": "application/json" } });
      const results = await response.json();
      if (!Array.isArray(results) || !results[0]) {
        throw new Error("Location was not found.");
      }
      const lat = Number(results[0].lat);
      const lon = Number(results[0].lon);
      const center = { lat, lon };
      setMapCenter(center);
      setNearbyEvents(makeMapItems(mapFilter, mapLocation, center, mapRadius));
      setStatus("Map loaded.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Map could not load.");
    }
  }

  async function handleReportAi() {
    if (!sparkUser) return;
    try {
      await reportContent(sparkUser, {
        targetType: "ai",
        targetId: "deck-expansion",
        reason: reportReason,
        details: "Generated activity suggestion or AI expansion result."
      });
      setStatus("Report sent. Thanks for helping keep SparkPlan safe.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not send report.");
    }
  }

  if (!firebaseReady) {
    return <CenteredMessage title="Firebase key needed" text="Create SparkPlanWeb/.env from .env.example and add the Firebase web API key." />;
  }

  if (!authReady) {
    return <CenteredMessage title="SparkPlan" text="Loading your shared deck..." />;
  }

  if (!sparkUser) {
    return (
      <main className="auth-screen">
        <section className="auth-card">
          <LogoTitle title="Swipe into a plan you both want." />
          <div className="segmented">
            <button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>New</button>
            <button className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>Sign in</button>
          </div>
          <form className="stack" onSubmit={handleAuth}>
            {mode === "signup" && <Field label="Name" value={displayName} onChange={setDisplayName} placeholder="Your name" />}
            <Field label="Email" value={email} onChange={setEmail} placeholder="you@example.com" type="email" required />
            <Field label="Password" value={password} onChange={setPassword} type="password" required />
            <button className="primary" type="submit">{mode === "signup" ? "Create account" : "Sign in"}</button>
          </form>
          <div className="divider"><span>or</span></div>
          <button className="google-button" type="button" onClick={handleGoogleSignIn}>
            <span className="google-g">G</span>
            Continue with Google
          </button>
          {status && <p className="status">{status}</p>}
        </section>
      </main>
    );
  }

  if (!sparkUser.coupleId) {
    return (
      <main className="auth-screen">
        <section className="auth-card">
          <Header sparkUser={sparkUser} compact />
          <div className="segmented">
            <button className={spaceMode === "partner" ? "active" : ""} onClick={() => setSpaceMode("partner")}>Partner</button>
            <button className={spaceMode === "group" ? "active" : ""} onClick={() => setSpaceMode("group")}>Friend group</button>
          </div>
          <div className="choice-grid">
            <button className="choice" onClick={handleCreateCouple}>
              <Users size={22} />
              <span>{spaceMode === "group" ? "Create friend group" : "Create partner space"}</span>
              <small>{spaceMode === "group" ? "Groups can include up to 10 people." : "Private two-person account."}</small>
            </button>
            <div className="join-box">
              <Field label={spaceMode === "group" ? "Group invite code" : "Partner invite code"} value={joinCode} onChange={setJoinCode} placeholder="123456" inputMode="numeric" />
              <button className="primary" onClick={handleJoinCouple}>Join</button>
            </div>
          </div>
          {status && <p className="status">{status}</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="spark-shell">
      <Header sparkUser={sparkUser} />

      <section className="main-panel">
        <nav className="tabs">
          {tabs.map(tab => (
            <button key={tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)}>
              {tab.icon}<span>{tab.label}</span>
            </button>
          ))}
        </nav>

        {activeTab === "deck" && (
          <section className="deck-tab">
            <TabTitle
              title="Deck"
              action={<button className="small-button" onClick={() => setShowDeckFilters(value => !value)}><ListChecks size={17} /> Filters</button>}
            />
            {showDeckFilters && <div className="deck-filters-layer">{deckFilters}</div>}
            <div className="card-stage">
              {current ? (
                <article
                  className={`activity-card theme-${current.imageTheme}${current.sponsored ? " sponsored-card" : ""}${isAnimatingSwipe ? " swiping-out" : ""}`}
                  style={{ transform: `translateX(${dragX}px) rotate(${dragX / 18}deg)` }}
                  onPointerDown={event => !isAnimatingSwipe && setDragStartX(event.clientX)}
                  onPointerMove={event => dragStartX !== null && !isAnimatingSwipe && setDragX(event.clientX - dragStartX)}
                  onPointerUp={finishDrag}
                  onPointerCancel={finishDrag}
                >
                  <p className="eyebrow">{current.sponsored ? "Google ad / Sponsored" : `${current.environment} / ${current.budget} / ${current.category}`}</p>
                  <h1>{current.title}</h1>
                  <p>{current.description}</p>
                  <div className="tags">{current.moods.map(mood => <span key={mood}>{mood}</span>)}</div>
                </article>
              ) : (
                <article className="activity-card empty">
                  <h1>No cards match</h1>
                  <p>Change filters or refresh the deck to keep swiping.</p>
                </article>
              )}
            </div>
            <div className="decision-row">
              <button className="decision skip" onClick={() => animateSwipe(false)}><X size={22} /> Skip</button>
              <button className="decision refresh" onClick={() => setCurrentIndex(index => Math.max(0, index - 1))}><ChevronLeft size={20} /></button>
              <button className="decision refresh" onClick={() => setCurrentIndex(0)}><RefreshCw size={20} /> Refresh</button>
              <button className="decision refresh" onClick={() => setCurrentIndex(index => index + 1)}><ChevronRight size={20} /></button>
              <button className="decision like" onClick={() => animateSwipe(true)}><Heart size={22} /> Like</button>
            </div>
          </section>
        )}

        {activeTab === "chat" && (
          <section className="work-tab chat-tab">
            <TabTitle title="Space chat" action={<button className="small-button" onClick={() => setStatus("Chat is live synced.")}>Refresh</button>} />
            <div className="timeline-list chat-list">
              {chatMessages.length === 0 ? <p className="muted">No messages yet.</p> : chatMessages.map(message => (
                <div className={message.userId === sparkUser.id ? "chat-message mine" : "chat-message"} key={message.id}>
                  <div className="chat-avatar">{initials(message.userId === sparkUser.id ? sparkUser.displayName : message.displayName)}</div>
                  <div className="chat-bubble">
                    <div className="chat-meta">
                      <strong>{message.userId === sparkUser.id ? "You" : message.displayName}</strong>
                      <span>{formatMessageTime(message.createdAt)}</span>
                    </div>
                    <p>{message.text}</p>
                    {message.userId !== sparkUser.id && (
                      <div className="moderation-row">
                        <button type="button" onClick={() => {
                          reportContent(sparkUser, { targetType: "chat", targetId: message.id, targetUserId: message.userId, reason: "Objectionable content", details: message.text })
                            .then(() => setStatus("Message reported."))
                            .catch(error => setStatus(error instanceof Error ? error.message : "Could not report message."));
                        }}>Report</button>
                        <button type="button" onClick={() => {
                          blockUser(sparkUser, message.userId)
                            .then(() => setStatus(`${message.displayName || "User"} blocked.`))
                            .catch(error => setStatus(error instanceof Error ? error.message : "Could not block user."));
                        }}>Block</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <form className="send-row" onSubmit={handleSendChat}>
              <input value={chatDraft} onChange={event => setChatDraft(event.target.value)} placeholder="Write a message" />
              <button className="accent-button" type="submit"><Send size={17} /><span>Send</span></button>
            </form>
          </section>
        )}

        {activeTab === "map" && (
          <section className="work-tab">
            <TabTitle title={mapFilter === "parks" ? "Nearby parks" : "Nearby concerts and festivals"} />
            <div className="map-controls">
              <Field label="Search location" value={mapLocation} onChange={setMapLocation} placeholder="Vilnius" />
              <label>
                Radius {mapRadius} km
                <input type="range" min="5" max="150" step="5" value={mapRadius} onChange={event => setMapRadius(Number(event.target.value))} />
              </label>
              <button className="accent-button" onClick={handleLoadMap}>Load map</button>
            </div>
            <div className="map-filter-row">
              <button
                type="button"
                className={mapFilter === "events" ? "chip active" : "chip"}
                onClick={() => {
                  setMapFilter("events");
                  setNearbyEvents(makeMapItems("events", mapLocation, mapCenter, mapRadius));
                }}
              >
                Events
              </button>
              <button
                type="button"
                className={mapFilter === "parks" ? "chip active" : "chip"}
                onClick={() => {
                  setMapFilter("parks");
                  setNearbyEvents(makeMapItems("parks", mapLocation, mapCenter, mapRadius));
                }}
              >
                Parks
              </button>
            </div>
            <div className="map-grid">
              <OsmTileMap center={mapCenter} location={mapLocation} events={mapItems} />
              <div className="timeline-list event-list">
                {mapItems.map((event, index) => (
                  <div className="timeline-card" key={`${event.title}-${index}`}>
                    <strong><span className={event.kind === "parks" ? "event-number park" : "event-number"}>{index + 1}</span>{event.kind === "events" && index === 1 ? "FESTIVAL THIS WEEK / " : ""}{event.title}</strong>
                    <p>{event.when}<br />{event.venue}<br /><small>{event.lat.toFixed(4)}, {event.lon.toFixed(4)}</small></p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === "calendar" && (
          <section className="work-tab">
            <TabTitle title="Activity calendar" action={<div className="count-pill">{completions.length} done</div>} />
            <div className="calendar-layout">
              <div className="calendar-card">
                <CalendarPicker value={doneDate} month={doneMonth} onMonthChange={setDoneMonth} onChange={setDoneDate} highlightedDates={completions.map(item => item.doneOn)} />
                <select value={selectedDoneActivity?.id ?? ""} onChange={event => setSelectedDoneActivityId(event.target.value)}>
                  {matchedActivities.length === 0 ? <option value="">Match an activity first</option> : matchedActivities.map(activity => (
                    <option key={activity.id} value={activity.id}>{activity.title}</option>
                  ))}
                </select>
                <button className="accent-button mint" onClick={handleMarkDone}><ListChecks size={17} /> Mark done</button>
              </div>
              <div className="timeline-list">
                {completions.length === 0 ? <p className="muted">Completed plans will appear here.</p> : completions.map(item => (
                  <div className="timeline-card" key={item.id}>
                    <strong>{item.activityTitle}</strong>
                    <p>{new Date(item.doneOn).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === "profile" && (
          <section className="work-tab profile-tab">
            <TabTitle title="Space profile" action={<div className="count-pill">{isGroup ? `${couple?.users.length ?? 0} members` : daysTogether(coupleProfile?.datingStartedOn)}</div>} />
            {!isGroup && (
              <div className="profile-grid">
                <div className="calendar-card">
                  <strong>Started dating</strong>
                  <CalendarPicker value={datingDate} month={datingMonth} onMonthChange={setDatingMonth} onChange={setDatingDate} />
                  <button className="accent-button" onClick={handleSaveDatingStart}>Save start date</button>
                </div>
                <div className="profile-days">{daysTogether(coupleProfile?.datingStartedOn)}</div>
              </div>
            )}
            <div className="premium-card">
              <h3>Premium plan</h3>
              <p className="profile-id">Couple ID: {couple?.coupleId ?? sparkUser.coupleId}</p>
              <p className="profile-id">Invite code: {couple?.code ?? "------"}</p>
              <p>{premiumCopy(couple?.premiumPlan ?? "free")}</p>
              <p>SparkPlan is free for users. This tier is visible here only so you can adjust spaces manually in Firestore if you want sponsor-free test accounts.</p>
              <div className="chip-row">
                {(["free", "monthly", "lifetime"] as const).map(plan => (
                  <button className={selectedPlan === plan ? "chip active" : "chip"} key={plan} disabled>{plan}</button>
                ))}
              </div>
            </div>
            <div className="timeline-list members-list">
              {memberRows(couple?.users ?? [sparkUser.id], coupleMembers, sparkUser).map(member => (
                <div className="timeline-card" key={member.userId}>
                  <strong>{member.userId === sparkUser.id ? "You" : isGroup ? "Friend" : "Partner"}</strong>
                  <p>{member.displayName}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "settings" && (
          <section className="work-tab profile-tab">
            <TabTitle title="Settings" action={<div className="count-pill">v{APP_VERSION}</div>} />
            <div className="settings-grid">
              <div className="premium-card">
                <h3>Theme</h3>
                <p>Choose how SparkPlan looks on this device.</p>
                <div className="billing-actions">
                  <button className={theme === "dark" ? "billing-button active" : "billing-button"} onClick={() => setTheme("dark")}><Moon size={17} /> Dark</button>
                  <button className={theme === "light" ? "billing-button active" : "billing-button"} onClick={() => setTheme("light")}><Sun size={17} /> Light</button>
                </div>
              </div>
              <div className="premium-card">
                <h3>Account</h3>
                <p>Signed in as {sparkUser.email}. Deleting your account sends a verification email first.</p>
                <button className="danger-button" onClick={async () => {
                  try {
                    await requestAccountDeletion(sparkUser);
                    setStatus("Deletion email sent. Open the link in your email, then return to SparkPlan.");
                  } catch (error) {
                    setStatus(error instanceof Error ? error.message : "Could not start account deletion.");
                  }
                }}>Delete account</button>
                <button className="small-button wide" onClick={async () => {
                  try {
                    const deleted = await completeVerifiedAccountDeletion(sparkUser);
                    setStatus(deleted ? "Account deleted." : "Verify the email link first, then return here.");
                  } catch (error) {
                    setStatus(error instanceof Error ? error.message : "Sign in again before completing deletion.");
                  }
                }}>I verified, finish deletion</button>
              </div>
              <div className="premium-card">
                <h3>App</h3>
                <p>Current app version: {APP_VERSION}</p>
                <p>SparkPlan uses Firebase sign-in, private shared spaces, Google Play Billing on Android, and ads on the free tier.</p>
              </div>
              <div className="premium-card">
                <h3>Safety</h3>
                <p>Users must not post sexual, hateful, harassing, exploitative, illegal, or child-endangering content. Reports are reviewed so unsafe content and accounts can be removed.</p>
                <label>
                  Report reason
                  <select value={reportReason} onChange={event => setReportReason(event.target.value)}>
                    <option>Objectionable content</option>
                    <option>Harassment or bullying</option>
                    <option>Child safety concern</option>
                    <option>Hate or abuse</option>
                    <option>AI generated unsafe content</option>
                  </select>
                </label>
                <button className="accent-button" onClick={handleReportAi}><ShieldAlert size={17} /> Report AI or activity content</button>
              </div>
              <div className="premium-card">
                <h3>Terms</h3>
                <p>By using SparkPlan, users agree not to upload or send objectionable content, not to impersonate others, and not to use the app for illegal activity. SparkPlan is for adults and is not directed to children.</p>
                <div className="policy-links">
                  <a href="/privacy.html" target="_blank" rel="noreferrer">Privacy and safety</a>
                  <a href="/delete-account.html" target="_blank" rel="noreferrer">Account deletion</a>
                </div>
              </div>
            </div>
          </section>
        )}
      </section>

      <aside className="matches-panel">
        {latestMatch && (
          <section className="match-pop">
            <div><Flame size={20} /> It's a match</div>
            <h3>{latestMatch.title}</h3>
            <p>{latestMatch.aiPlan}</p>
          </section>
        )}
        <section className="panel compact">
          <h3>Match plan</h3>
          <p>{matchedActivities[0]?.aiPlan ?? "Match first, then lock the plan."}</p>
        </section>
        <section className="panel compact">
          <h3>Matches</h3>
          {matchedActivities.length === 0 ? <p className="muted">No shared likes yet.</p> : matchedActivities.map(activity => (
            <div className="match-row" key={activity.id}><Check size={17} /> {activity.title}</div>
          ))}
        </section>
      </aside>

      {showMatchOverlay && latestMatch && (
        <div className="match-overlay" onClick={() => setShowMatchOverlay(false)}>
          <div className="match-word">
            <span>IT'S A</span>
            <strong>MATCH!</strong>
            <em>MATCH! MATCH!</em>
          </div>
          <p>{latestMatch.title}</p>
        </div>
      )}

      {status && <p className="toast" onClick={() => setStatus("")}>{status}</p>}
    </main>
  );
}

function Header({ sparkUser, compact = false }: { sparkUser: SparkUser; compact?: boolean }) {
  return (
    <header className={compact ? "topbar compact-topbar" : "topbar"}>
      <LogoTitle title={sparkUser.displayName || "Ready"} subtitle="Private shared deck" />
      <div className="header-actions">
        <button className="icon-button" title="Sign out" onClick={signOutSparkPlan}><LogOut size={18} /></button>
      </div>
    </header>
  );
}

function LogoTitle({ title, subtitle = "SparkPlan" }: { title: string; subtitle?: string }) {
  return (
    <div className="brand-lockup">
      <span className="mark"><img src="/icons/icon-96.png?v=exact-user-icon" alt="" /></span>
      <div>
        <div className="wordmark" aria-label="SparkPlan">
          <span className="wordmark-spark">Spark</span><span className="wordmark-plan">Plan</span>
        </div>
        <p className="eyebrow">{subtitle}</p>
        <strong>{title}</strong>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, ...props }: { label: string; value: string; onChange: (value: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label>
      {label}
      <input value={value} onChange={event => onChange(event.target.value)} {...props} />
    </label>
  );
}

function FilterGroup({ title, options, value, onChange }: { title: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="filter-block">
      <strong>{title}</strong>
      <div className="chip-row">
        {options.map(option => <button key={option} className={value === option ? "chip active" : "chip"} onClick={() => onChange(option)}>{option}</button>)}
      </div>
    </div>
  );
}

function TabTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="tab-title">
      <h1>{title}</h1>
      {action}
    </div>
  );
}

function CenteredMessage({ title, text }: { title: string; text: string }) {
  return (
    <main className="auth-screen">
      <section className="auth-card">
        <LogoTitle title={title} />
        <p className="muted">{text}</p>
      </section>
    </main>
  );
}

function CalendarPicker({
  value,
  month,
  onMonthChange,
  onChange,
  highlightedDates = []
}: {
  value: string;
  month: string;
  onMonthChange: (month: string) => void;
  onChange: (date: string) => void;
  highlightedDates?: string[];
}) {
  const monthDate = new Date(`${month}-01T00:00:00`);
  const monthLabel = monthDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const firstDay = monthDate.getDay();
  const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
  const highlighted = new Set(highlightedDates);
  const cells = [
    ...Array.from({ length: firstDay }, (_, index) => ({ key: `blank-${index}`, date: "", day: "" })),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const date = `${month}-${String(day).padStart(2, "0")}`;
      return { key: date, date, day: String(day) };
    })
  ];

  function moveMonth(delta: number) {
    const next = new Date(monthDate);
    next.setMonth(next.getMonth() + delta);
    onMonthChange(formatMonth(next));
  }

  return (
    <div className="calendar-picker">
      <div className="calendar-header">
        <button type="button" className="icon-button" onClick={() => moveMonth(-1)}><ChevronLeft size={18} /></button>
        <strong>{monthLabel}</strong>
        <button type="button" className="icon-button" onClick={() => moveMonth(1)}><ChevronRight size={18} /></button>
      </div>
      <div className="calendar-weekdays">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <span key={day}>{day}</span>)}
      </div>
      <div className="calendar-days">
        {cells.map(cell => cell.date ? (
          <button
            type="button"
            key={cell.key}
            className={`${cell.date === value ? "selected" : ""}${highlighted.has(cell.date) ? " highlighted" : ""}`}
            onClick={() => onChange(cell.date)}
          >
            {cell.day}
          </button>
        ) : <span key={cell.key} />)}
      </div>
    </div>
  );
}

function OsmTileMap({ center, location, events }: { center: { lat: number; lon: number }; location: string; events: MapEvent[] }) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [viewCenter, setViewCenter] = useState(center);
  const [zoom, setZoom] = useState(13);
  const [selectedEvent, setSelectedEvent] = useState<MapEvent | null>(events[0] ?? null);
  const dragRef = useRef<{ x: number; y: number; tile: { x: number; y: number }; zoom: number } | null>(null);

  useEffect(() => {
    setViewCenter(center);
    setSelectedEvent(events[0] ?? null);
  }, [center.lat, center.lon, events]);

  const centerTile = latLonToTileFloat(viewCenter.lat, viewCenter.lon, zoom);
  const baseX = Math.floor(centerTile.x);
  const baseY = Math.floor(centerTile.y);
  const tiles = [];
  const tilePercent = 100 / 3;
  const tileCount = 2 ** zoom;
  for (let y = -2; y <= 2; y += 1) {
    for (let x = -2; x <= 2; x += 1) {
      const tileX = baseX + x;
      const tileY = baseY + y;
      if (tileY < 0 || tileY >= tileCount) continue;
      tiles.push({ x: mod(tileX, tileCount), y: tileY, keyX: tileX });
    }
  }

  function pinStyle(lat: number, lon: number) {
    const tile = latLonToTileFloat(lat, lon, zoom);
    return {
      left: `${clamp(50 + (tile.x - centerTile.x) * tilePercent, 6, 94)}%`,
      top: `${clamp(50 + (tile.y - centerTile.y) * tilePercent, 8, 96)}%`
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    dragRef.current = { x: event.clientX, y: event.clientY, tile: centerTile, zoom };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const rect = mapRef.current?.getBoundingClientRect();
    if (!drag || !rect) return;
    const tilePixels = rect.width / 3;
    const nextTile = {
      x: drag.tile.x - (event.clientX - drag.x) / tilePixels,
      y: drag.tile.y - (event.clientY - drag.y) / tilePixels
    };
    setViewCenter(tileFloatToLatLon(nextTile.x, nextTile.y, drag.zoom));
  }

  function stopDrag() {
    dragRef.current = null;
  }

  function changeZoom(nextZoom: number) {
    setZoom(clamp(nextZoom, 11, 16));
  }

  return (
    <div className="map-card" aria-label={`Map around ${location}`}>
      <div
        className="tile-map"
        ref={mapRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onWheel={event => {
          event.preventDefault();
          changeZoom(zoom + (event.deltaY < 0 ? 1 : -1));
        }}
      >
        {tiles.map(tile => (
          <img
            key={`${zoom}-${tile.keyX}-${tile.y}`}
            alt=""
            draggable={false}
            src={`https://tile.openstreetmap.org/${zoom}/${tile.x}/${tile.y}.png`}
            style={{
              left: `${50 + (tile.keyX - centerTile.x) * tilePercent}%`,
              top: `${50 + (tile.y - centerTile.y) * tilePercent}%`
            }}
          />
        ))}
        <button className="map-pin center-pin" type="button" style={pinStyle(center.lat, center.lon)}><span>0</span></button>
        {events.map((event, index) => (
          <button
            className={`${selectedEvent?.title === event.title ? "map-pin event-pin selected" : "map-pin event-pin"}${event.kind === "parks" ? " park-pin" : ""}`}
            type="button"
            key={`${event.title}-${event.lat}-${event.lon}`}
            style={pinStyle(event.lat, event.lon)}
            onClick={click => {
              click.stopPropagation();
              setSelectedEvent(event);
            }}
            title={event.title}
          >
            <span>{index + 1}</span>
          </button>
        ))}
        <div className="map-zoom">
          <button type="button" onClick={() => changeZoom(zoom + 1)}>+</button>
          <button type="button" onClick={() => changeZoom(zoom - 1)}>-</button>
        </div>
        <div className="map-label">
          <strong>{selectedEvent?.title ?? location}</strong>
          <small>{selectedEvent ? `${selectedEvent.when} / ${selectedEvent.venue}` : `${viewCenter.lat.toFixed(4)}, ${viewCenter.lon.toFixed(4)}`}</small>
        </div>
      </div>
    </div>
  );
}

function latLonToTileFloat(lat: number, lon: number, zoom: number) {
  const latRad = (lat * Math.PI) / 180;
  const scale = 2 ** zoom;
  return {
    x: ((lon + 180) / 360) * scale,
    y: ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * scale
  };
}

function tileFloatToLatLon(x: number, y: number, zoom: number) {
  const scale = 2 ** zoom;
  const lon = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lon };
}

function daysTogether(date?: string) {
  if (!date) return "0 days";
  const start = new Date(`${date}T00:00:00`);
  const days = Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
  return `${days.toLocaleString()} days`;
}

function premiumCopy(plan: string) {
  if (plan === "monthly") return "Monthly premium is active. Sponsor interruptions are removed and AI expansion can be enabled.";
  if (plan === "lifetime") return "Lifetime premium is active. Sponsor interruptions are removed and AI expansion can be enabled.";
  return "Free tier. Sponsor placements stay on, and you can manually switch premiumPlan in Firestore.";
}

function memberRows(userIds: string[], members: CoupleMember[], currentUser: SparkUser) {
  return userIds.map(userId => {
    const member = members.find(item => item.userId === userId);
    return {
      userId,
      displayName: userId === currentUser.id
        ? currentUser.displayName || currentUser.email || "You"
        : member?.displayName || "Partner"
    };
  });
}

function mergeActivities(items: Activity[]) {
  const seen = new Set<string>();
  return items.filter(item => {
    const id = item.id || item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function withSponsoredCards(items: Activity[], showAds: boolean): DeckCard[] {
  if (!showAds || items.length === 0) return items;
  const adCard: DeckCard = {
    id: "google-sponsored-activity",
    title: "Sponsored date idea",
    description: "A Google ad appears here for free-tier users. Premium removes sponsored cards from the swipe deck.",
    environment: "indoor",
    budget: "free",
    category: "date",
    moods: ["sponsored", "free tier"],
    imageTheme: "gold",
    aiPlan: "Sponsored placement",
    sponsored: true
  };
  const result: DeckCard[] = [];
  items.forEach((item, index) => {
    result.push(item);
    if ((index + 1) % 6 === 0) {
      result.push({ ...adCard, id: `${adCard.id}-${index}` });
    }
  });
  return result;
}

function localExpandActivities(existing: Activity[], count: number) {
  const bases = [
    ["Rooftop sunset walk", "Find a high view, bring warm drinks, and pick one question each."],
    ["Dessert-first date", "Start with dessert, then choose the rest of the night by coin flip."],
    ["Thrift store challenge", "Set a tiny budget and pick one outfit or object for each other."],
    ["Board game rematch", "Choose a fast game, add a playful prize, and keep score."],
    ["Photo booth mission", "Find a booth or phone tripod spot and make a tiny memory set."],
    ["Market snack crawl", "Try three small bites and rate each one together."],
    ["Rainy window cafe", "Pick a cozy cafe, sit by the window, and plan one future trip."],
    ["Mini golf wager", "Play one round and let the winner choose the next snack."]
  ] as const;
  const existingTitles = new Set(existing.map(item => item.title.toLowerCase()));
  const generated: Activity[] = [];
  for (let i = 0; generated.length < count; i += 1) {
    const base = bases[i % bases.length];
    const title = `${base[0]} ${Math.floor(i / bases.length) + 1}`;
    if (existingTitles.has(title.toLowerCase())) continue;
    generated.push({
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      title,
      description: "A fresh SparkPlan activity idea built for quick matching.",
      environment: i % 3 === 0 ? "outdoor" : "indoor",
      budget: i % 4 === 0 ? "free" : i % 4 === 1 ? "low" : "medium",
      category: ["date", "play", "creative", "wellness", "adventure"][i % 5] as Activity["category"],
      moods: [moodOptions[i % moodOptions.length], moodOptions[(i + 1) % moodOptions.length]],
      imageTheme: ["coral", "midnight", "neon", "gold", "violet", "rose", "mint", "sky"][i % 8],
      aiPlan: base[1]
    });
  }
  return generated;
}

function makeMapItems(filter: MapFilter, location: string, center = { lat: 54.6872, lon: 25.2797 }, radiusKm = 25): MapEvent[] {
  return filter === "parks" ? makeLocalParks(location, center, radiusKm) : makeLocalEvents(location, center, radiusKm);
}

function makeLocalEvents(location: string, center = { lat: 54.6872, lon: 25.2797 }, radiusKm = 25): MapEvent[] {
  const latKm = 1 / 111;
  const lonKm = 1 / (111 * Math.cos((center.lat * Math.PI) / 180));
  const spread = Math.max(2, Math.min(radiusKm * 0.28, 12));
  return [
    { title: "Friday live music", venue: `${location} center`, when: "Fri, 20:00", lat: center.lat + spread * 0.28 * latKm, lon: center.lon + spread * 0.34 * lonKm, kind: "events" },
    { title: "Weekend festival watch", venue: `${location} old town`, when: "Sat, 16:00", lat: center.lat - spread * 0.2 * latKm, lon: center.lon - spread * 0.42 * lonKm, kind: "events" },
    { title: "Late cinema night", venue: `${location} cinema district`, when: "Tonight, 21:30", lat: center.lat - spread * 0.48 * latKm, lon: center.lon + spread * 0.46 * lonKm, kind: "events" }
  ];
}

function makeLocalParks(location: string, center = { lat: 54.6872, lon: 25.2797 }, radiusKm = 25): MapEvent[] {
  const latKm = 1 / 111;
  const lonKm = 1 / (111 * Math.cos((center.lat * Math.PI) / 180));
  const spread = Math.max(2, Math.min(radiusKm * 0.22, 10));
  return [
    { title: "Big green park loop", venue: `${location} park area`, when: "Best for walks, frisbee, and picnic games", lat: center.lat + spread * 0.36 * latKm, lon: center.lon - spread * 0.18 * lonKm, kind: "parks" },
    { title: "Riverside park path", venue: `${location} riverside`, when: "Best for scooters, bikes, and golden-hour walks", lat: center.lat - spread * 0.24 * latKm, lon: center.lon + spread * 0.44 * lonKm, kind: "parks" },
    { title: "Quiet sports field", venue: `${location} outdoor recreation zone`, when: "Best for basketball, football, volleyball, and badminton", lat: center.lat + spread * 0.08 * latKm, lon: center.lon + spread * 0.62 * lonKm, kind: "parks" },
    { title: "Forest edge trail", venue: `${location} trail entrance`, when: "Best for fresh-air walks and geocache hunts", lat: center.lat - spread * 0.5 * latKm, lon: center.lon - spread * 0.36 * lonKm, kind: "parks" },
    { title: "Open picnic lawn", venue: `${location} public lawn`, when: "Best for snacks, cards, photos, and slow Sundays", lat: center.lat + spread * 0.54 * latKm, lon: center.lon + spread * 0.18 * lonKm, kind: "parks" }
  ];
}

function formatMessageTime(timestamp: number) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatMonth(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  return parts.slice(0, 2).map(part => part[0]?.toUpperCase()).join("");
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function mod(value: number, base: number) {
  return ((value % base) + base) % base;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
