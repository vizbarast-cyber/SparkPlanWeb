import type { Activity } from "./types";

type BaseIdea = {
  title: string;
  environment: Activity["environment"];
  budget: Activity["budget"];
  category: Activity["category"];
  moods: string[];
  description: string;
  plan: string;
};

const themes: Activity["imageTheme"][] = ["coral", "midnight", "neon", "gold", "violet", "rose", "mint", "sky"];

const variants = [
  {
    label: "speed round",
    description: "Keep it fast, a little competitive, and end before the energy drops.",
    plan: "Set a 60-minute cap, add one tiny prize, take one photo, and decide the winner before heading home."
  },
  {
    label: "after dark",
    description: "Turn it into a night plan with brighter music, louder laughs, and a clear route.",
    plan: "Pick a safe spot, bring a charged phone, set a meetup point, and finish with food or drinks nearby."
  },
  {
    label: "rain plan",
    description: "Make it weather-proof without making it boring.",
    plan: "Choose the closest indoor backup, bring one comfort item, and keep the same challenge rules."
  },
  {
    label: "camera mission",
    description: "Add a photo or video challenge so the plan feels like a tiny adventure.",
    plan: "Choose five shots to capture, swap camera duty, and save the best one as the match memory."
  },
  {
    label: "prize mode",
    description: "Make it playful with stakes that are funny, cheap, and actually worth trying for.",
    plan: "Pick a prize before starting, track points honestly, and let the winner choose the next stop."
  }
] as const;

const baseIdeas: BaseIdea[] = [
  { title: "Basketball shootout", environment: "outdoor", budget: "free", category: "play", moods: ["active", "fun"], description: "Find a public court and run a best-of-five shooting battle.", plan: "Play HORSE, free throws, and one trick-shot round." },
  { title: "Volleyball rally", environment: "outdoor", budget: "free", category: "play", moods: ["active", "fun"], description: "Hit a beach, park, or sports court and see how long you can keep the ball alive.", plan: "Warm up, count rally records, then play first to 15." },
  { title: "Park route walk", environment: "outdoor", budget: "free", category: "wellness", moods: ["active", "chill"], description: "Pick a park and walk the long route, not the lazy shortcut.", plan: "Choose three landmarks and make each one a mini checkpoint." },
  { title: "Urban ruin photo walk", environment: "outdoor", budget: "free", category: "adventure", moods: ["active", "fun"], description: "Explore a legal public ruin, old wall, or industrial-looking spot for dramatic photos.", plan: "Stay outside restricted areas, shoot ten photos, and pick the most cinematic one." },
  { title: "Indoor climbing session", environment: "indoor", budget: "medium", category: "adventure", moods: ["active", "fun"], description: "Try bouldering routes and cheer each other through the sketchy holds.", plan: "Start easy, each pick one route for the other, and end with a victory snack." },
  { title: "Trampoline park battle", environment: "indoor", budget: "medium", category: "play", moods: ["active", "fun"], description: "Go bounce, dodge, race, and act like you have unlimited knees.", plan: "Try dodgeball, a flip attempt, and a timed obstacle run." },
  { title: "Skatepark skills", environment: "outdoor", budget: "free", category: "adventure", moods: ["active", "fun"], description: "Bring boards, scooters, skates, or just watch and learn a small trick.", plan: "Pick one beginner move, practice for 30 minutes, and film the cleanest try." },
  { title: "Bowling trash-talk night", environment: "indoor", budget: "medium", category: "play", moods: ["fun", "active"], description: "Classic bowling, but with team names and playful commentary.", plan: "Play two games, invent a celebration, and loser buys fries." },
  { title: "Pool table duel", environment: "indoor", budget: "low", category: "play", moods: ["fun", "chill"], description: "Grab a pool table and turn missed shots into comedy.", plan: "Play best of three with one ridiculous house rule." },
  { title: "Table tennis tournament", environment: "indoor", budget: "low", category: "play", moods: ["active", "fun"], description: "Fast rallies, quick rematches, and zero time to overthink.", plan: "First to 11, swap sides, then play a final with weak-hand serves." },
  { title: "Laser tag squad run", environment: "indoor", budget: "medium", category: "play", moods: ["active", "fun"], description: "Run around, hide badly, and get way too invested.", plan: "Play two rounds and compare strategy after each one." },
  { title: "Go-kart lap chase", environment: "indoor", budget: "medium", category: "adventure", moods: ["active", "fun"], description: "Race laps and talk like professional drivers for no reason.", plan: "Do one practice lap, one serious race, and one photo at the podium." },
  { title: "Mini golf chaos", environment: "indoor", budget: "low", category: "play", moods: ["fun", "chill"], description: "Low-pressure competition with plenty of weird obstacles.", plan: "Winner chooses dessert, loser chooses the playlist." },
  { title: "Axe throwing lesson", environment: "indoor", budget: "medium", category: "adventure", moods: ["active", "fun"], description: "Learn the stance, throw safely, and celebrate every stick.", plan: "Book a lane, follow the coach, and play a target score challenge." },
  { title: "Escape room sprint", environment: "indoor", budget: "medium", category: "adventure", moods: ["fun", "active"], description: "Solve clues under pressure and find out who becomes team captain.", plan: "Pick a room, assign clue roles, and debrief over food." },
  { title: "Karaoke power hour", environment: "indoor", budget: "low", category: "creative", moods: ["fun", "romantic"], description: "Sing badly, loudly, and with commitment.", plan: "Each person picks two songs and one duet." },
  { title: "Open mic scouting", environment: "indoor", budget: "low", category: "creative", moods: ["fun", "chill"], description: "Find local music or comedy and rate the best surprise performance.", plan: "Stay for at least five acts and pick a favorite." },
  { title: "Concert rail mission", environment: "indoor", budget: "medium", category: "date", moods: ["active", "fun"], description: "Catch live music and try to get close enough to feel the drums.", plan: "Arrive early, choose a spot, and swap favorite moments after the encore." },
  { title: "Street food crawl", environment: "outdoor", budget: "low", category: "date", moods: ["fun", "active"], description: "Try small bites from different spots instead of committing to one meal.", plan: "Pick three stands, split everything, and rank each bite." },
  { title: "Food truck roulette", environment: "outdoor", budget: "low", category: "date", moods: ["fun", "chill"], description: "Let the best-looking line choose dinner for you.", plan: "Each person chooses one truck and one wild-card snack." },
  { title: "Farmers market snack hunt", environment: "outdoor", budget: "low", category: "date", moods: ["active", "chill"], description: "Walk the stalls and build a snack bag from whatever looks alive.", plan: "Buy one salty, one sweet, and one thing neither of you has tried." },
  { title: "Thrift fit challenge", environment: "indoor", budget: "low", category: "creative", moods: ["fun", "active"], description: "Build outfits for each other on a tiny budget.", plan: "Set a price cap, try on the funniest find, and take mirror photos." },
  { title: "Record store hunt", environment: "indoor", budget: "low", category: "creative", moods: ["chill", "fun"], description: "Dig through music and choose a track that fits the day.", plan: "Each person picks one record cover and one song to queue later." },
  { title: "Bookstore dare picks", environment: "indoor", budget: "low", category: "creative", moods: ["chill", "fun"], description: "Pick weird books for each other and read the best paragraph aloud.", plan: "Find one beautiful cover, one chaotic title, and one book you would actually read." },
  { title: "Museum speed opinions", environment: "indoor", budget: "low", category: "creative", moods: ["chill", "fun"], description: "Move through exhibits quickly and say honest first reactions.", plan: "Choose five pieces, give each one a ten-second review, then revisit the favorite." },
  { title: "Gallery opening crawl", environment: "indoor", budget: "free", category: "creative", moods: ["chill", "fun"], description: "Find small art openings and pretend you are mysterious regulars.", plan: "Visit two spaces, pick favorite work, and talk to one artist if possible." },
  { title: "DIY pottery painting", environment: "indoor", budget: "medium", category: "creative", moods: ["chill", "romantic"], description: "Paint mugs or plates that do not need to be perfect.", plan: "Choose colors, swap pieces for one detail, and sign the bottom." },
  { title: "Craft night build-off", environment: "indoor", budget: "low", category: "creative", moods: ["fun", "chill"], description: "Use cheap supplies to build something ridiculous or surprisingly good.", plan: "Set a timer, reveal at the end, and give fake awards." },
  { title: "Paint swap canvas", environment: "indoor", budget: "low", category: "creative", moods: ["romantic", "fun"], description: "Start a canvas, swap every five minutes, and see what survives.", plan: "Pick a color palette and trade canvases six times." },
  { title: "Phone photography duel", environment: "outdoor", budget: "free", category: "creative", moods: ["active", "fun"], description: "Walk through the city and compete for the best shot.", plan: "Pick categories like reflection, motion, stranger color, and funniest frame." },
  { title: "Graffiti wall photo set", environment: "outdoor", budget: "free", category: "creative", moods: ["active", "fun"], description: "Find legal street art and make it a mini shoot.", plan: "Take portraits, detail shots, and one album-cover pose." },
  { title: "Bike trail chase", environment: "outdoor", budget: "free", category: "adventure", moods: ["active", "fun"], description: "Ride a loop with a destination instead of wandering randomly.", plan: "Pick a scenic stop, bring water, and race only on safe stretches." },
  { title: "Sunrise coffee walk", environment: "outdoor", budget: "low", category: "wellness", moods: ["chill", "romantic"], description: "Start early, grab coffee, and catch the city before it gets loud.", plan: "Choose a viewpoint, walk there slowly, and put phones away for ten minutes." },
  { title: "Night city steps challenge", environment: "outdoor", budget: "free", category: "wellness", moods: ["active", "fun"], description: "Hit a step goal while exploring streets you usually skip.", plan: "Set a step target, choose a safe route, and reward it with a snack." },
  { title: "Forest trail loop", environment: "outdoor", budget: "free", category: "adventure", moods: ["active", "chill"], description: "Get out of the city mood with trees, mud, and better air.", plan: "Pick a marked trail, bring water, and stop at the best view." },
  { title: "Geocache hunt", environment: "outdoor", budget: "free", category: "adventure", moods: ["active", "fun"], description: "Use a geocaching app and turn a walk into a treasure hunt.", plan: "Find one easy cache and one harder one, then leave a tiny note." },
  { title: "Disc golf round", environment: "outdoor", budget: "free", category: "play", moods: ["active", "fun"], description: "Throw discs through a park and enjoy being terrible at first.", plan: "Play nine baskets and give one bonus point for style." },
  { title: "Badminton park match", environment: "outdoor", budget: "free", category: "play", moods: ["active", "fun"], description: "Set up anywhere with space and keep rallies alive.", plan: "Play first to 21, then try doubles with strangers if the vibe is good." },
  { title: "Frisbee distance contest", environment: "outdoor", budget: "free", category: "play", moods: ["active", "fun"], description: "Throw, run, laugh, repeat.", plan: "Mark distance records and end with a catch streak challenge." },
  { title: "Picnic games pack", environment: "outdoor", budget: "low", category: "date", moods: ["fun", "chill"], description: "Bring snacks plus a ball, cards, or a small game.", plan: "Eat first, play three quick games, and stay until the light changes." },
  { title: "Beach swim and sprint", environment: "outdoor", budget: "free", category: "adventure", moods: ["active", "fun"], description: "Swim if it is safe, race short sprints, and dry off with snacks.", plan: "Check conditions, set boundaries, and keep the competition short." },
  { title: "River path scooter ride", environment: "outdoor", budget: "low", category: "adventure", moods: ["active", "fun"], description: "Rent scooters or use bikes and follow the water.", plan: "Choose a turnaround point and stop for one photo on each bridge." },
  { title: "Outdoor gym circuit", environment: "outdoor", budget: "free", category: "wellness", moods: ["active", "fun"], description: "Use public fitness equipment for a quick partner workout.", plan: "Do three rounds of simple moves and celebrate finishing, not perfection." },
  { title: "Roller skating loop", environment: "outdoor", budget: "low", category: "adventure", moods: ["active", "fun"], description: "Skate a smooth path and make falling part of the comedy.", plan: "Pick a flat route, wear protection, and record one smooth pass." },
  { title: "Ice skating laps", environment: "indoor", budget: "medium", category: "date", moods: ["active", "romantic"], description: "Hold hands, wobble, and get better by lap three.", plan: "Do a warmup lap, a speed lap, and a slow lap together." },
  { title: "Swimming pool challenge", environment: "indoor", budget: "low", category: "wellness", moods: ["active", "fun"], description: "Swim laps, race gently, and reset your mood.", plan: "Do ten easy lengths, one race, and a hot shower cooldown." },
  { title: "Sauna and cold plunge", environment: "indoor", budget: "medium", category: "wellness", moods: ["chill", "active"], description: "A hot-cold reset that feels intense in the best way.", plan: "Follow the venue rules, hydrate, and do one brave cold round." },
  { title: "Boxing bag class", environment: "indoor", budget: "medium", category: "wellness", moods: ["active", "fun"], description: "Punch out stress and leave with main-character energy.", plan: "Book a beginner class and compare favorite combos after." },
  { title: "Yoga flow reset", environment: "indoor", budget: "low", category: "wellness", moods: ["chill", "romantic"], description: "Stretch, breathe, and stop doom-scrolling for a minute.", plan: "Choose a beginner flow and finish with tea." },
  { title: "Home workout relay", environment: "indoor", budget: "free", category: "wellness", moods: ["active", "fun"], description: "Turn a living room workout into a silly relay.", plan: "Pick six moves, alternate rounds, and keep it under 30 minutes." },
  { title: "Blanket fort movie draft", environment: "indoor", budget: "free", category: "date", moods: ["chill", "romantic"], description: "Build a cozy setup, then draft movies like a sports team.", plan: "Each picks three movies, veto one, and watch the winner." },
  { title: "Horror movie reaction cam", environment: "indoor", budget: "free", category: "date", moods: ["fun", "chill"], description: "Watch something scary and capture the ridiculous reactions.", plan: "Choose a movie, set snack rules, and pause once for predictions." },
  { title: "Cooking battle", environment: "indoor", budget: "low", category: "creative", moods: ["fun", "active"], description: "Use the same ingredients and make two different plates.", plan: "Set a timer, plate dramatically, and rate taste, look, and chaos." },
  { title: "Sushi roll attempt", environment: "indoor", budget: "medium", category: "creative", moods: ["fun", "romantic"], description: "Make messy rolls and pretend they are restaurant specials.", plan: "Prep fillings, roll three styles, and name each one." },
  { title: "Pizza topping draft", environment: "indoor", budget: "low", category: "date", moods: ["fun", "chill"], description: "Draft toppings and build competing pizzas.", plan: "Each gets five topping picks and one secret wildcard." },
  { title: "Dessert lab", environment: "indoor", budget: "low", category: "creative", moods: ["fun", "romantic"], description: "Make cookies, brownies, or pancakes with one wild twist.", plan: "Pick a base recipe and add one surprise ingredient." },
  { title: "Mocktail mix-off", environment: "indoor", budget: "low", category: "creative", moods: ["fun", "chill"], description: "Mix drinks with fruit, soda, herbs, and dramatic names.", plan: "Make two rounds and rate flavor, look, and name." },
  { title: "Board game championship", environment: "indoor", budget: "free", category: "play", moods: ["fun", "chill"], description: "Play a fast board game and turn it into a tiny league.", plan: "Best of three, winner gets a handmade trophy note." },
  { title: "Card game ladder", environment: "indoor", budget: "free", category: "play", moods: ["fun", "chill"], description: "Play quick card games and climb a points ladder.", plan: "Choose three games and keep a shared scoreboard." },
  { title: "Puzzle race", environment: "indoor", budget: "low", category: "play", moods: ["chill", "fun"], description: "Race small puzzles or team up on one hard puzzle.", plan: "Set a timer and pause for snack breaks only." },
  { title: "Video game co-op quest", environment: "indoor", budget: "free", category: "play", moods: ["fun", "chill"], description: "Pick a co-op game and actually work together.", plan: "Choose one mission, swap roles halfway, and avoid blaming lag." },
  { title: "Dance tutorial attempt", environment: "indoor", budget: "free", category: "creative", moods: ["active", "fun"], description: "Learn a short dance badly until it becomes good enough.", plan: "Practice 20 minutes, film one take, and keep it private or post it." },
  { title: "Living room karaoke", environment: "indoor", budget: "free", category: "creative", moods: ["fun", "romantic"], description: "Queue songs and sing with full commitment.", plan: "Each picks two solos and one duet." },
  { title: "Style each other shoot", environment: "indoor", budget: "free", category: "creative", moods: ["fun", "romantic"], description: "Use clothes you already own and create a quick photo set.", plan: "Pick outfits, choose a background, and shoot ten frames each." },
  { title: "Room makeover sprint", environment: "indoor", budget: "free", category: "creative", moods: ["active", "chill"], description: "Rearrange one corner so it feels new.", plan: "Set a 45-minute timer and move only what you can put back." },
  { title: "Closet clean-out contest", environment: "indoor", budget: "free", category: "wellness", moods: ["active", "chill"], description: "Declutter with music and tiny rewards.", plan: "Fill one donation bag each and celebrate with a snack." },
  { title: "Language mini lesson", environment: "indoor", budget: "free", category: "creative", moods: ["chill", "fun"], description: "Learn phrases in a language you both like.", plan: "Pick ten phrases, quiz each other, and use them for the next hour." },
  { title: "Trip planning challenge", environment: "indoor", budget: "free", category: "adventure", moods: ["chill", "romantic"], description: "Plan a dream weekend with fake unlimited confidence and a real budget note.", plan: "Each builds one route, then combine the best parts." },
  { title: "Random bus stop adventure", environment: "outdoor", budget: "low", category: "adventure", moods: ["active", "fun"], description: "Take public transport to a stop you never choose.", plan: "Set a time limit, explore safely, and find one snack before returning." },
  { title: "Old town scavenger hunt", environment: "outdoor", budget: "free", category: "adventure", moods: ["active", "fun"], description: "Search for details: lions, dates, weird doors, hidden courtyards.", plan: "Make a list of ten objects and race to spot them." },
  { title: "Bridge-to-bridge walk", environment: "outdoor", budget: "free", category: "wellness", moods: ["active", "chill"], description: "Walk along the river from one bridge to another.", plan: "Pick the route, cross at both bridges, and stop for one view." },
  { title: "Architecture hunt", environment: "outdoor", budget: "free", category: "creative", moods: ["active", "chill"], description: "Find the coolest buildings, staircases, windows, and signs.", plan: "Photograph five details and pick the best street." },
  { title: "Public court pickup try", environment: "outdoor", budget: "free", category: "play", moods: ["active", "fun"], description: "Join or start a casual game if the court vibe is friendly.", plan: "Warm up first, ask politely, and play one short round." },
  { title: "Football penalty shootout", environment: "outdoor", budget: "free", category: "play", moods: ["active", "fun"], description: "Find a field and take turns as striker and keeper.", plan: "Ten penalties each, then one sudden-death round." },
  { title: "Tennis rally test", environment: "outdoor", budget: "low", category: "play", moods: ["active", "fun"], description: "Use a public court and see how many rallies survive.", plan: "Start close, count streaks, and play a short set if you get warm." },
  { title: "Kayak rental paddle", environment: "outdoor", budget: "medium", category: "adventure", moods: ["active", "romantic"], description: "Get on the water and see the city from a calmer angle.", plan: "Rent safely, wear life jackets, and paddle to one landmark." },
  { title: "Dog shelter volunteer walk", environment: "outdoor", budget: "free", category: "wellness", moods: ["active", "chill"], description: "Help a shelter if local rules allow volunteer walks.", plan: "Call ahead, follow staff rules, and make it about helping first." },
  { title: "Community cleanup walk", environment: "outdoor", budget: "free", category: "wellness", moods: ["active", "chill"], description: "Do something useful while walking outside.", plan: "Bring gloves, fill one bag, and reward yourselves after." },
  { title: "Plant shop jungle browse", environment: "indoor", budget: "low", category: "date", moods: ["chill", "romantic"], description: "Visit a plant shop and choose a tiny plant or just name favorites.", plan: "Pick the weirdest leaf, the best smell, and the plant you would adopt." },
  { title: "Aquarium or zoo loop", environment: "indoor", budget: "medium", category: "date", moods: ["active", "chill"], description: "Walk a full loop and learn something without making it homework.", plan: "Choose three favorites and one fun fact to remember." },
  { title: "Cooking class booking", environment: "indoor", budget: "medium", category: "creative", moods: ["fun", "romantic"], description: "Let someone else teach while you make food together.", plan: "Book a beginner class and recreate one trick later at home." },
  { title: "Dance floor night", environment: "indoor", budget: "medium", category: "date", moods: ["active", "romantic"], description: "Go somewhere with music and actually dance.", plan: "Arrive before it is packed, choose one drink, and dance for three songs minimum." },
  { title: "Comedy club night", environment: "indoor", budget: "medium", category: "date", moods: ["fun", "chill"], description: "Laugh together and steal one quote for the ride home.", plan: "Pick a show, sit where you are comfortable, and debrief the best bit." },
  { title: "Arcade token run", environment: "indoor", budget: "medium", category: "play", moods: ["active", "fun"], description: "Use a fixed token budget and chase the most satisfying games.", plan: "Play racing, basketball, rhythm, and one random machine." },
  { title: "VR arcade mission", environment: "indoor", budget: "medium", category: "adventure", moods: ["active", "fun"], description: "Try a VR game and enjoy looking ridiculous from the outside.", plan: "Pick a co-op mission and swap who leads." },
  { title: "Local sports match", environment: "outdoor", budget: "low", category: "date", moods: ["active", "fun"], description: "Watch a local team and get invested for one night.", plan: "Learn two player names, cheer loudly, and grab food after." }
];

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const activities: Activity[] = baseIdeas.flatMap((idea, ideaIndex) =>
  variants.map((variant, variantIndex) => ({
    id: `idea-${slug(`${idea.title}-${variant.label}`)}`,
    title: `${idea.title} - ${variant.label}`,
    description: `${idea.description} ${variant.description}`,
    environment: idea.environment,
    budget: idea.budget,
    category: idea.category,
    moods: idea.moods,
    imageTheme: themes[(ideaIndex + variantIndex) % themes.length],
    aiPlan: `${idea.plan} ${variant.plan}`
  }))
).slice(0, 400);
