import { bridgeMystery } from './bridgeMystery';
import { FOREST_99_DAYS_MISSIONS } from './forest99DaysMissions';

export type JuniorTrackId =
  | 'blocks_7_10'
  | 'roblox_10_14'
  | 'arcade_12_16'
  | 'tycoon_13_16'
  | 'multiplayer_13_16'
  | 'ai_boss_14_16'
  | 'forest_99_days';

export interface RobloxSimulatorConfig {
  platformColor: 'indigo' | 'emerald' | 'amber' | 'cyan' | 'rose';
  jumpPower: number; // 50 (normal) to 115 (super jump)
  walkSpeed: number; // 16 (normal) to 40 (turbo sprint)
  lavaDamageEnabled: boolean;
  vanishingBridgeEnabled: boolean;
  coinsGoal: number;
  gravityScale: number; // 0.5 (moon) to 1.2 (normal)
}

export interface VideoTutorialSlide {
  stepNumber: number;
  durationSec: number;
  titlePl: string;
  titleEn: string;
  narrationPl: string;
  narrationEn: string;
  robloxStudioPath: string;
  highlightCode: string;
}

export interface KidGlossaryTerm {
  term: string;
  meaningPl: string;
  meaningEn: string;
}

export interface JuniorMission {
  id: string;
  trackId: JuniorTrackId;
  practice?: "coins" | "guard" | "bridge";
  order: number;
  ageBadgePl: string;
  ageBadgeEn: string;
  titlePl: string;
  titleEn: string;
  subtitlePl: string;
  subtitleEn: string;
  xpReward: number;
  durationMinutes: number;
  storyIntroPl: string;
  storyIntroEn: string;
  kidAnalogyPl: string;
  kidAnalogyEn: string;
  kidGlossary: KidGlossaryTerm[];
  commonMistakeKidPl: string;
  commonMistakeKidEn: string;
  parentTipPl: string;
  parentTipEn: string;
  goalDescriptionPl: string;
  goalDescriptionEn: string;
  starterLuauCode: string;
  solutionLuauCode: string;
  defaultSimConfig: RobloxSimulatorConfig;
  targetSimCheck: (config: RobloxSimulatorConfig, code: string) => {
    passed: boolean;
    hintPl: string;
    hintEn: string;
  };
  videoSlides: VideoTutorialSlide[];
  studioScript?: string;
  robloxStudioStepsPl: string[];
  robloxStudioStepsEn: string[];
  quiz: {
    questionPl: string;
    questionEn: string;
    optionsPl: string[];
    optionsEn: string[];
    correctIndex: number;
    explanationPl: string;
    explanationEn: string;
  };
}

export const JUNIOR_TRACKS: {
  id: JuniorTrackId;
  badgeCode: string;
  ageRangePl: string;
  ageRangeEn: string;
  titlePl: string;
  titleEn: string;
  descPl: string;
  descEn: string;
  accentClass: string;
}[] = [
  {
    id: 'blocks_7_10',
    badgeCode: 'KLOCKI 7-10',
    ageRangePl: 'Wiek 7–10 lat · Poziom 1 (Start od Zera)',
    ageRangeEn: 'Ages 7–10 · Level 1 (Complete Beginners)',
    titlePl: 'Wizualne Klocki Logiczne i Pierwsza Gra Obby',
    titleEn: 'Visual Logic Blocks & First Obby Game',
    descPl:
      'Zero trudnych słów! Ustawiaj kolorowe klocki komend (skok, szybkość, kolor, trampolina) i zobacz na żywo, jak komputer zamienia je w działającą grę.',
    descEn:
      'Zero complex jargon! Snap colorful command blocks (jump, speed, color, trampoline) and watch how the computer turns them into a working game live.',
    accentClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15',
  },
  {
    id: 'roblox_10_14',
    badgeCode: 'ROBLOX 10-14',
    ageRangePl: 'Wiek 10–14 lat · Poziom 2 (Roblox Studio)',
    ageRangeEn: 'Ages 10–14 · Level 2 (Roblox Studio)',
    titlePl: 'Tworzenie Gier w Roblox Studio (Język Luau)',
    titleEn: 'Roblox Studio Game Dev (Luau Scripting)',
    descPl:
      'Zbuduj własny tor przeszkód Obby: świecącą lawę, znikające mosty, tablicę wyników Leaderstats oraz magiczne portale teleportacji.',
    descEn:
      'Build your own Obby obstacle course: glowing lava traps, vanishing bridges, Leaderstats scoreboards, and magic teleport portals.',
    accentClass: 'text-amber-300 border-amber-500/40 bg-amber-500/15',
  },
  {
    id: 'arcade_12_16',
    badgeCode: 'FIZYKA 11-15',
    ageRangePl: 'Wiek 11–15 lat · Poziom 3 (Fizyka & Power-Upy)',
    ageRangeEn: 'Ages 11–15 · Level 3 (Physics & Power-Ups)',
    titlePl: 'Fizyka Gier, Kosmiczna Grawitacja i Power-Upy',
    titleEn: 'Game Physics, Space Gravity & Power-Ups',
    descPl:
      'Zaprogramuj księżycową grawitację, mikstury turbo-szybkości, wykrywanie kolizji (Hitboxy) oraz pętle gry zmieniające dzień i noc.',
    descEn:
      'Program moon gravity, turbo-speed potions, hitbox collision detection, and game loops cycling day and night.',
    accentClass: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/15',
  },
  {
    id: 'tycoon_13_16',
    badgeCode: 'TYCOON 12-16',
    ageRangePl: 'Wiek 12–16 lat · Poziom 4 (Własny Tycoon)',
    ageRangeEn: 'Ages 12–16 · Level 4 (Custom Tycoon Game)',
    titlePl: 'Budowa Gry Tycoon, Sklep w Grze i Publikacja',
    titleEn: 'Building a Tycoon Game, In-Game Shop & Publishing',
    descPl:
      'Stwórz własną fabrykę monet Tycoon, przyciski kupowania ulepszeń, efekty cząsteczkowe i opublikuj bezpiecznie swoją grę dla znajomych!',
    descEn:
      'Create your own Tycoon coin factory, upgrade shop buttons, particle effects, and safely publish your game for friends!',
    accentClass: 'text-rose-300 border-rose-500/40 bg-rose-500/15',
  },
  {
    id: 'multiplayer_13_16',
    badgeCode: 'MULTIPLAYER 12-16',
    ageRangePl: 'Wiek 12–16 lat · Poziom 5 (Multiplayer & DataStore)',
    ageRangeEn: 'Ages 12–16 · Level 5 (Multiplayer & DataStore)',
    titlePl: 'Gry Wieloosobowe, Zapisywanie Postępów i Systemy Drużyn',
    titleEn: 'Multiplayer Games, Saving DataStore Progress & Teams',
    descPl:
      'Naucz się zapisywać monety gracza w chmurze Roblox (DataStoreService), tworzyć bezpieczną komunikację Klient–Serwer (RemoteEvents) oraz drużyny graczy!',
    descEn:
      'Learn how to save player coins in the Roblox cloud (DataStoreService), build secure Client–Server communication (RemoteEvents), and create player teams!',
    accentClass: 'text-indigo-300 border-indigo-500/40 bg-indigo-500/15',
  },
  {
    id: 'ai_boss_14_16',
    badgeCode: 'NPC & GUI 13-16',
    ageRangePl: 'Wiek 13–16 lat · Poziom 6 (NPC, Boss & GUI)',
    ageRangeEn: 'Ages 13–16 · Level 6 (NPCs, Bosses & Custom GUI)',
    titlePl: 'Inteligentne Postacie NPC, Walka z Bossem i Interfejs Ekranu GUI',
    titleEn: 'Smart NPC Characters, Boss Encounters & Screen GUI',
    descPl:
      'Zaprogramuj strażnika NPC szukającego drogi (PathfindingService), ekranowe przyciski ScreenGui, ekwipunek (Tools) oraz finałową arenę Bossa!',
    descEn:
      'Program pathfinding NPC guards (PathfindingService), custom ScreenGui HUD buttons, player Tools, and a final Boss Arena!',
    accentClass: 'text-purple-300 border-purple-500/40 bg-purple-500/15',
  },
  {
    id: 'forest_99_days',
    badgeCode: '99 DNI W LESIE',
    ageRangePl: 'Wiek 9–16 lat · Nowy Moduł: Przetrwać 99 Dni w Lesie',
    ageRangeEn: 'Ages 9–16 · New Module: Survive 99 Days in the Forest',
    titlePl: 'Przetrwać 99 Dni w Lesie (Survival, Ognisko, Nocny Potwór AI i Ratunek)',
    titleEn: 'Survive 99 Days in the Forest (Campfire, Night Monster AI & Rescue)',
    descPl:
      'Zbuduj własny hit survivalowy w stylu „99 Nights in the Forest”: rozpalaj ognisko z kręgiem ochronnego światła PointLight, ścinaj drzewa siekierą (ProximityPrompt), programuj cykl 99 dni i nocy, leśnego potwora bojącego się światła, ratowanie obozowiczów i ewakuację helikopterem!',
    descEn:
      'Build your own survival hit inspired by "99 Nights in the Forest": maintain a campfire with a protective PointLight radius, chop trees (ProximityPrompt), script the 99-day/night cycle, a light-fearing forest monster AI, camper rescues, and Day 99 helicopter extraction!',
    accentClass: 'text-amber-300 border-amber-500/50 bg-amber-500/20',
  },
];

const coinStoreScript = `local Players = game:GetService("Players")
local store = game:GetService("DataStoreService"):GetDataStore("JuniorPracticeCoinsV1")
local balances = {}

local coin = Instance.new("Part")
coin.Name = "PracticeCoin"
coin.Anchored = true
coin.Position = Vector3.new(0, 4, 0)
coin.Parent = workspace
local prompt = Instance.new("ProximityPrompt")
prompt.ActionText = "+1"
prompt.Parent = coin

local function load(player)
    local ok, amount = pcall(function()
        return store:GetAsync(tostring(player.UserId))
    end)
    if not ok then warn(amount) return end
    if player.Parent ~= Players then return end
    balances[player] = amount or 0
    print(player.Name, balances[player])
end

prompt.Triggered:Connect(function(player)
    if balances[player] == nil then return end
    balances[player] += 1
    print(player.Name, balances[player])
end)

local function save(player)
    local amount = balances[player]
    if amount == nil then return end
    local ok, err = pcall(function()
        store:SetAsync(tostring(player.UserId), amount)
    end)
    if not ok then warn(err) end
end
Players.PlayerAdded:Connect(load)
for _, player in Players:GetPlayers() do task.spawn(load, player) end
Players.PlayerRemoving:Connect(function(player)
    save(player)
    balances[player] = nil
end)
game:BindToClose(function()
    for player in balances do save(player) end
end)`;

const guardPathScript = `local service = game:GetService("PathfindingService")
local guard = workspace:WaitForChild("GuardNPC")
local humanoid = guard:WaitForChild("Humanoid")
local root = guard:WaitForChild("HumanoidRootPart")
local goal = workspace:WaitForChild("Goal")
local path = service:CreatePath()
local ok, err = pcall(function()
    path:ComputeAsync(root.Position, goal.Position)
end)
if not ok or path.Status ~= Enum.PathStatus.Success then
    warn(err or "No path")
    return
end
for _, waypoint in path:GetWaypoints() do
    if waypoint.Action == Enum.PathWaypointAction.Jump then
        humanoid.Jump = true
    end
    humanoid:MoveTo(waypoint.Position)
    if not humanoid.MoveToFinished:Wait() then break end
end`;

export const JUNIOR_ROBLOX_MISSIONS: JuniorMission[] = [
  // =========================================================================
  // TRACK 1: 7-10 LAT (WIZUALNE KLOCKI LOGICZNE I PIERWSZA GRA OBBY)
  // =========================================================================
  {
    id: 'jr-blocks-1',
    trackId: 'blocks_7_10',
    order: 1,
    ageBadgePl: '7–10 lat · Klocki',
    ageBadgeEn: 'Ages 7–10 · Blocks',
    titlePl: "Superbuty skoczka",
    titleEn: "Super jump boots",
    subtitlePl:
      'Dowiedz się, czym jest parametr JumpPower (Siła Skoku) i pomóż bohaterowi wskoczyć na wysoką platformę.',
    subtitleEn:
      'Learn what JumpPower is and help your hero jump onto the high platform.',
    xpReward: 50,
    durationMinutes: 10,
    storyIntroPl:
      'Twój bohater utknął przed wysoką skarpą w świecie Obby! Zwykły skok (50) jest za niski. Zwiększ moc butów skoczka za pomocą kolorowego klocka do minimum 85, a potem wskocz na górę i zdobądź puchar!',
    storyIntroEn:
      'Your hero is stuck in front of a tall cliff in the Obby world! The normal jump (50) is too weak. Boost the jump power to at least 85 using blocks or code, then jump to the trophy!',
    kidAnalogyPl:
      'Wyobraź sobie sprężyny w butach! Liczba 50 to zwykłe trampki, w których podskoczysz tylko trochę. Gdy zmienisz liczbę na 95, zakładasz kosmiczne buty ze sprężynami i wylatujesz dwa razy wyżej!',
    kidAnalogyEn:
      'Imagine springs inside your shoes! The number 50 is regular sneakers. When you change the number to 95, you put on cosmic spring-boots and jump twice as high!',
    kidGlossary: [
      {
        term: 'Humanoid',
        meaningPl: 'Serce i mięśnie Twojej postaci w grze — steruje jej skakaniem, bieganiem i życiem.',
        meaningEn: 'The heart and muscles of your game character — controls jumping, running, and health.',
      },
      {
        term: 'JumpPower',
        meaningPl: 'Siła Skoku — liczba mówiąca grze, jak mocno postać wybija się w górę.',
        meaningEn: 'Jump Power — a number telling the game how high the character leaps.',
      },
      {
        term: 'Zmienna (Variable)',
        meaningPl: 'Magiczne pudełko z nazwą (np. JumpPower), do którego wkładamy liczbę.',
        meaningEn: 'A labeled magic box (like JumpPower) where we store a number.',
      },
    ],
    commonMistakeKidPl:
      'Jeśli wpiszesz zbyt małą liczbę (np. 20), postać ledwo oderwie stopy od ziemi. Jeśli wpiszesz 95 — bez trudu wskoczysz na wyższą półkę!',
    commonMistakeKidEn:
      'If you type a tiny number (like 20), your character barely leaves the ground. Set it to 95 to easily reach the upper ledge!',
    parentTipPl:
      'Dziecko poznaje tutaj pojęcie właściwości obiektu (Object Property) oraz przypisywania wartości liczbowej (humanoid.JumpPower = 95).',
    parentTipEn:
      'Your child learns about Object Properties and assigning numeric values (humanoid.JumpPower = 95).',
    goalDescriptionPl:
      'Ustaw Siłę Skoku (JumpPower) na minimum 85 (kliknij klocek 95 lub 115) i doskocz do pucharu w grze!',
    goalDescriptionEn:
      'Set JumpPower to at least 85 (click block 95 or 115) and jump to the trophy in the game!',
    starterLuauCode: `-- Misja 1: Zwiększ siłę skoku bohatera (JumpPower)
local player = game.Players.LocalPlayer
local humanoid = player.Character.Humanoid

-- Zmień liczbę 50 na 95, żeby założyć Super-Buty:
humanoid.JumpPower = 50
humanoid.WalkSpeed = 20
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")`,
    solutionLuauCode: `-- Misja 1: Rozwiązanie z Super-Skokiem!
local player = game.Players.LocalPlayer
local humanoid = player.Character.Humanoid

humanoid.JumpPower = 95
humanoid.WalkSpeed = 24
workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 50,
      walkSpeed: 20,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.jumpPower >= 85,
      hintPl:
        'Kliknij zielony/niebieski klocek „Wysokość Skoku (JumpPower)” z liczbą 95 lub 115 (albo wpisz humanoid.JumpPower = 95).',
      hintEn:
        'Click the "JumpPower" block with 95 or 115 (or write humanoid.JumpPower = 95 in the code).',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Jak komputer wie, jak wysoko skacze postać?',
        titleEn: 'How does the computer know how high a character jumps?',
        narrationPl:
          'W każdej grze (jak Roblox czy Minecraft) postać ma w pamięci specjalną szufladkę zwaną zmienną: JumpPower. Im większa liczba w szufladce, tym wyżej lecisz!',
        narrationEn:
          'In every game (like Roblox or Minecraft), the character has a special memory box called JumpPower. The bigger the number, the higher you fly!',
        robloxStudioPath: 'StarterPlayer -> StarterCharacterScripts -> LocalScript',
        highlightCode: 'humanoid.JumpPower = 95',
      },
      {
        stepNumber: 2,
        durationSec: 30,
        titlePl: 'Testowanie Super-Skoku na żywo',
        titleEn: 'Testing Super-Jump Live',
        narrationPl:
          'Kliknij przycisk 95 w klocku Wysokość Skoku i naciśnij SPACJĘ lub przycisk SKOK pod ekranem gry. Zobacz, jak bohater bez problemu wskakuje na wysoką platformę!',
        narrationEn:
          'Click 95 in the JumpPower block and press SPACE or the JUMP button below the game screen. Watch your hero easily reach the high platform!',
        robloxStudioPath: 'Workspace -> Character -> Humanoid',
        highlightCode: 'humanoid.JumpPower = 95\nhumanoid.WalkSpeed = 24',
      },
    ],
    studioScript: `local humanoid = script.Parent:WaitForChild("Humanoid")
humanoid.UseJumpPower = true
humanoid.JumpPower = 95`,
    robloxStudioStepsPl: [
      "Wybierz Baseplate. W Explorer otwórz StarterPlayer → StarterCharacterScripts.",
      "Dodaj LocalScript i zastąp jego treść kodem poniżej. UseJumpPower włącza sterowanie siłą skoku.",
      "Włącz Play i skocz. Zatrzymaj grę, zamień 95 na 55 i porównaj wysokości."
    ],
    robloxStudioStepsEn: [
      "Open Baseplate and find StarterPlayer \u2192 StarterCharacterScripts in Explorer.",
      "Add a LocalScript and replace its contents with the script below. UseJumpPower enables power-based jumps.",
      "Press Play and jump. Stop, change 95 to 55 and compare the heights."
    ],
    quiz: {
      questionPl:
        'Która właściwość w Robloxie odpowiada za to, jak wysoko skacze nasza postać?',
      questionEn:
        'Which property in Roblox controls how high your character jumps?',
      optionsPl: [
        'humanoid.WalkSpeed (Szybkość Chodzenia)',
        'humanoid.JumpPower (Siła Skoku)',
        'workspace.BrickColor (Kolor Klocka)',
        'part.Transparency (Przezroczystość)',
      ],
      optionsEn: [
        'humanoid.WalkSpeed',
        'humanoid.JumpPower',
        'workspace.BrickColor',
        'part.Transparency',
      ],
      correctIndex: 1,
      explanationPl:
        'Brawo! JumpPower określa siłę wybicia w górę, a WalkSpeed decyduje o szybkości biegania.',
      explanationEn:
        'Great job! JumpPower sets the upward jump force, whereas WalkSpeed controls running speed.',
    },
  },
  {
    id: 'jr-blocks-2',
    trackId: 'blocks_7_10',
    order: 2,
    ageBadgePl: '7–10 lat · Klocki',
    ageBadgeEn: 'Ages 7–10 · Blocks',
    titlePl: "Wyścig po złote monety",
    titleEn: "Race for gold coins",
    subtitlePl:
      'Włącz super-szybki bieg bohatera i rozmieść 5 złotych monet na planszy.',
    subtitleEn:
      'Speed up your hero and place 5 golden coins across the stage.',
    xpReward: 60,
    durationMinutes: 12,
    storyIntroPl:
      'Zwykły spacer w Robloxie ma prędkość 16. Jeśli zmienisz WalkSpeed na 28 lub 36, Twój bohater włączy Turbo-Sprint jak Sonic! Dodatkowo ustaw cel 5 złotych monet do zebrania po drodze.',
    storyIntroEn:
      'A normal walk in Roblox has speed 16. If you change WalkSpeed to 28 or 36, your hero activates Turbo Sprint! Also set a goal of 5 golden coins to collect along the way.',
    kidAnalogyPl:
      'Pomyśl o przerzutkach w rowerze albo przycisku „Nitro” w wyścigach! WalkSpeed = 16 to pierwszy bieg, a WalkSpeed = 36 to piąty bieg z dopalaczem!',
    kidAnalogyEn:
      'Think of bicycle gears or a "Nitro" boost button in a racing game! WalkSpeed = 16 is first gear, and WalkSpeed = 36 is turbo boost!',
    kidGlossary: [
      {
        term: 'WalkSpeed',
        meaningPl: 'Prędkość Biegu postaci — domyślnie wynosi 16 kroków na sekundę.',
        meaningEn: 'Character running speed — default is 16 studs per second.',
      },
      {
        term: 'CoinsGoal',
        meaningPl: 'Liczba złotych monet, które pojawiają się na platformach do zebrania.',
        meaningEn: 'The number of golden coins spawned on the platforms to collect.',
      },
      {
        term: 'Testowanie (Playtest)',
        meaningPl: 'Uruchomienie gry przez jej twórcę, aby sprawdzić, czy da się przeskoczyć wszystkie przeszkody.',
        meaningEn: 'Running your own game to check if all jumps and coins work properly.',
      },
    ],
    commonMistakeKidPl:
      'Pamiętaj o ustawieniu OBU rzeczy: kliknij klocek Szybkości Biegu (28 lub 36) ORAZ klocek Monety (5 szt.).',
    commonMistakeKidEn:
      'Remember to set BOTH: click the WalkSpeed block (28 or 36) AND the Coins block (5 coins).',
    parentTipPl:
      'Dziecko uczy się jednoczesnej modyfikacji dwóch parametrów gry (prędkości ruchu oraz liczby obiektów na scenie) i obserwuje ich wpływ na rozgrywkę.',
    parentTipEn:
      'Your child learns to configure two independent game parameters simultaneously (movement velocity and object count).',
    goalDescriptionPl:
      'Ustaw Szybkość Biegu (WalkSpeed) na minimum 28 oraz Liczbę Monet (CoinsGoal) na 5.',
    goalDescriptionEn:
      'Set WalkSpeed to at least 28 and CoinsGoal to 5.',
    starterLuauCode: `-- Misja 2: Włącz Turbo-Sprint i ustaw 5 złotych monet!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.WalkSpeed = 16
humanoid.JumpPower = 85
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Misja 2: Turbo-Sprint (WalkSpeed = 32) i 5 monet!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.WalkSpeed = 32
humanoid.JumpPower = 90
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'emerald',
      jumpPower: 85,
      walkSpeed: 16,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.walkSpeed >= 28 && config.coinsGoal >= 5,
      hintPl:
        'Kliknij klocek „Szybkość Biegu (WalkSpeed)” na 28 lub 36 oraz klocek „Monety: 5 szt.”.',
      hintEn:
        'Set the WalkSpeed block to 28 or 36 and the Coins block to 5.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Jak działa WalkSpeed (Prędkość Biegu)?',
        titleEn: 'How does WalkSpeed work?',
        narrationPl:
          'Liczba 16 to zwykły spacer. Gdy zmienisz ją na 32, postać biegnie dwa razy szybciej! W grach typu Speed Run gracze zdobywają coraz większy WalkSpeed za zebrane monety.',
        narrationEn:
          'The number 16 is a normal walk. When you change it to 32, your character runs twice as fast! In Speed Run games, players earn higher WalkSpeed by collecting coins.',
        robloxStudioPath: 'StarterPlayer -> StarterPlayerScripts -> SprintScript',
        highlightCode: 'humanoid.WalkSpeed = 32',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Licznik Monet na ekranie',
        titleEn: 'On-screen Coin Counter',
        narrationPl:
          'Ustaw CoinsGoal = 5, a na platformach pojawi się 5 błyszczących złotych monet. Zbierz je wszystkie po drodze do pucharu!',
        narrationEn:
          'Set CoinsGoal = 5 and 5 shiny gold coins will appear on the platforms. Collect them all on your way to the trophy!',
        robloxStudioPath: 'Workspace -> CoinsFolder',
        highlightCode: 'workspace.GameRules.CoinsGoal = 5',
      },
    ],
    studioScript: `local Players = game:GetService("Players")
local CoinsGoal = 5
local count = 0

for _, coin in workspace:WaitForChild("Coins"):GetChildren() do
    if not coin:IsA("BasePart") then continue end
    local collected = false
    coin.Touched:Connect(function(hit)
        if collected or not Players:GetPlayerFromCharacter(hit.Parent) then return end
        collected = true
        count += 1
        coin:Destroy()
        print(count, "/", CoinsGoal)
        if count == CoinsGoal then print("🏆") end
    end)
end`,
    robloxStudioStepsPl: [
      "Otwórz Baseplate. W StarterPlayer ustaw CharacterWalkSpeed na 32. W Workspace utwórz Folder o nazwie Coins.",
      "Dodaj do Coins pięć klocków Part. Rozstaw je nad podłożem w zasięgu postaci. Włącz Anchored i CanTouch, wyłącz CanCollide.",
      "W ServerScriptService dodaj Script i wklej poniższy kod. CoinsGoal to cel tej gry, a nie wbudowana właściwość Studio.",
      "Włącz Play w trybie solo. Dotknij klocków i sprawdź w Output licznik od 1 do 5. Każda moneta znika po zebraniu."
    ],
    robloxStudioStepsEn: [
      "Open Baseplate. Set CharacterWalkSpeed in StarterPlayer to 32. Create a Folder named Coins in Workspace.",
      "Add five Parts inside Coins within walking reach. Enable Anchored and CanTouch, disable CanCollide.",
      "Add a Script in ServerScriptService and paste this code. CoinsGoal is our game target, not a built-in Studio property.",
      "Press Play in solo mode. Touch each part and check Output for counts from 1 to 5. Each coin disappears once collected."
    ],
    quiz: {
      questionPl:
        'Jaka jest domyślna prędkość chodzenia (WalkSpeed) każdej nowej postaci w grze Roblox?',
      questionEn:
        'What is the default WalkSpeed of every new character in Roblox?',
      optionsPl: ['100', '16', '0 (postać stoi w miejscu)', '500'],
      optionsEn: ['100', '16', '0 (character cannot move)', '500'],
      correctIndex: 1,
      explanationPl:
        'Dokładnie tak! W Roblox Studio każda postać startuje z WalkSpeed równym 16 oraz JumpPower równym 50.',
      explanationEn:
        'Spot on! In Roblox Studio every character starts with a WalkSpeed of 16 and JumpPower of 50.',
    },
  },
  {
    id: 'jr-blocks-3',
    trackId: 'blocks_7_10',
    order: 3,
    ageBadgePl: '7–10 lat · Klocki',
    ageBadgeEn: 'Ages 7–10 · Blocks',
    titlePl: "Pomaluj swój świat",
    titleEn: "Paint your world",
    subtitlePl:
      'Pokoloruj platformy swojego toru przeszkód na złoty lub karmazynowy kolor i zakotwicz je w powietrzu.',
    subtitleEn:
      'Paint your obstacle course platforms gold or crimson rose and anchor them in mid-air.',
    xpReward: 60,
    durationMinutes: 10,
    storyIntroPl:
      'Każdy klocek (Part) w Robloxie można pomalować jednym poleceniem: BrickColor! Wybierz w klockach kolor Złoty Pomarańcz albo Karmazynowy Róż, żeby Twój tor przeszkód świecił w ciemności.',
    storyIntroEn:
      'Every block (Part) in Roblox can be painted with a single command: BrickColor! Pick Golden Orange or Crimson Rose so your obstacle course glows in the dark.',
    kidAnalogyPl:
      'To zupełnie jak wybieranie koloru klocka LEGO z pudełka! A opcja Anchored = true działa jak niewidzialny klej, dzięki któremu chmurki i mosty wiszą w powietrzu i nie spadają na ziemię.',
    kidAnalogyEn:
      'It is just like picking a LEGO brick color from your box! And Anchored = true works like invisible glue that keeps floating platforms in the air so they do not fall.',
    kidGlossary: [
      {
        term: 'Part (Klocek)',
        meaningPl: 'Podstawowy klocek konstrukcyjny w Roblox Studio, z którego buduje się ściany, mosty i pojazdy.',
        meaningEn: 'The basic building block in Roblox Studio used to construct walls, bridges, and vehicles.',
      },
      {
        term: 'BrickColor',
        meaningPl: 'Kolor klocka w Robloxie, np. "Bright yellow" (złoty) albo "Bright red" (czerwony).',
        meaningEn: 'The color of a Roblox block, such as "Bright yellow" or "Bright red".',
      },
      {
        term: 'Anchored (Zakotwiczony)',
        meaningPl: 'Gdy ustawisz true (prawda), klocek jest przyklejony w powietrzu i nie spada w dół.',
        meaningEn: 'When set to true, the block stays fixed in mid-air and does not fall down.',
      },
    ],
    commonMistakeKidPl:
      'Gdy w prawdziwym Roblox Studio zbudujesz most w powietrzu i zapomnisz kliknąć „Anchor”, po włączeniu gry cały most runie na ziemię!',
    commonMistakeKidEn:
      'If you build a bridge in the air in Roblox Studio and forget to click "Anchor", the whole bridge will fall to the ground when the game starts!',
    parentTipPl:
      'Dziecko poznaje typy tekstowe (String — nazwy kolorów w cudzysłowie) oraz wartości logiczne prawda/fałsz (Boolean: Anchored = true).',
    parentTipEn:
      'Your child learns about text strings (color names in quotes) and boolean true/false flags (Anchored = true).',
    goalDescriptionPl:
      'Zmień kolor platform (BrickColor) na Złoty (amber) lub Karmazynowy Róż (rose).',
    goalDescriptionEn:
      'Change the platform color (BrickColor) to Golden Orange (amber) or Crimson Rose (rose).',
    starterLuauCode: `-- Misja 3: Zmień kolor platform w swoim świecie!
local part = workspace.ObbyPart

-- Wpisz "Bright yellow" (złoty) albo "Bright red" (karmazynowy):
part.BrickColor = BrickColor.new("Bright blue")
part.Material = Enum.Material.Neon
part.Anchored = true`,
    solutionLuauCode: `-- Misja 3: Złote świecące platformy!
local part = workspace.ObbyPart

part.BrickColor = BrickColor.new("Bright yellow")
part.Material = Enum.Material.Neon
part.Anchored = true`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 90,
      walkSpeed: 26,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.platformColor === 'amber' || config.platformColor === 'rose',
      hintPl:
        'Kliknij złoty (pomarańczowy) lub różowo-czerwony kwadracik w klocku „Kolor Platform (BrickColor)”.',
      hintEn:
        'Click the golden orange or crimson rose color swatch in the "BrickColor" block.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Czym jest Part i BrickColor w Robloxie?',
        titleEn: 'What are Part and BrickColor in Roblox?',
        narrationPl:
          'Wszystkie budynki, mosty i schody w Robloxie buduje się z klocków zwanych Part. Polecenie BrickColor.new("Bright yellow") natychmiast przemalowuje klocek na złoto!',
        narrationEn:
          'All buildings, bridges, and stairs in Roblox are built from blocks called Parts. The command BrickColor.new("Bright yellow") immediately paints the block gold!',
        robloxStudioPath: 'Workspace -> ObbyPart -> Script',
        highlightCode: 'part.BrickColor = BrickColor.new("Bright yellow")',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Świecący materiał Neon i Anchored = true',
        titleEn: 'Glowing Neon Material & Anchored = true',
        narrationPl:
          'Dodając part.Material = Enum.Material.Neon sprawiasz, że klocek świeci w ciemności! Pamiętaj też o Anchored = true, aby platforma nie spadła w przepaść.',
        narrationEn:
          'Adding part.Material = Enum.Material.Neon makes the block glow in the dark! Also remember Anchored = true so the platform stays suspended in mid-air.',
        robloxStudioPath: 'Workspace -> ObbyPart -> Properties',
        highlightCode: 'part.Material = Enum.Material.Neon\npart.Anchored = true',
      },
    ],
    robloxStudioStepsPl: [
      'Kliknij przycisk „Part” na górnym pasku Roblox Studio, aby postawić nowy klocek.',
      'Kliknij ikonę kotwicy „Anchor” na górnym pasku, żeby klocek nie spadł na ziemię.',
      'Dodaj do klocka Script i wpisz: script.Parent.BrickColor = BrickColor.new("Bright yellow").',
    ],
    robloxStudioStepsEn: [
      'Click the "Part" button on the top toolbar of Roblox Studio to place a new block.',
      'Click the "Anchor" icon on the top toolbar so the block stays fixed in the air.',
      'Add a Script to the block and write: script.Parent.BrickColor = BrickColor.new("Bright yellow").',
    ],
    quiz: {
      questionPl:
        'Co się stanie z klockiem (Part) wiszącym w powietrzu w Robloxie, jeśli NIE włączymy mu kotwicy (Anchored = true)?',
      questionEn:
        'What happens to a Part floating in the air in Roblox if we do NOT enable Anchored = true?',
      optionsPl: [
        'Klocek zamieni się w złotą monetę',
        'Grawitacja ściągnie klocek w dół i spadnie on na ziemię po starcie gry',
        'Klocek zmieni kolor na zielony',
        'Postać zacznie latać',
      ],
      optionsEn: [
        'The block turns into a gold coin',
        'Gravity pulls the block down and it falls to the ground when the game starts',
        'The block turns green',
        'The character starts flying',
      ],
      correctIndex: 1,
      explanationPl:
        'Świetnie! Anchored = true („zakotwiczony”) przykleja klocek w powietrzu, dzięki czemu platformy w Obby nie spadają w przepaść.',
      explanationEn:
        'Awesome! Anchored = true pins the block in mid-air so Obby platforms do not fall into the void.',
    },
  },
  {
    id: 'jr-blocks-4',
    trackId: 'blocks_7_10',
    order: 4,
    ageBadgePl: '7–10 lat · Klocki',
    ageBadgeEn: 'Ages 7–10 · Blocks',
    titlePl: "Magiczna trampolina",
    titleEn: "Magic trampoline",
    subtitlePl:
      'Zbuduj najmocniejszą trampolinę w grze (JumpPower 115) i poznaj działanie bazy startowej SpawnLocation!',
    subtitleEn:
      'Build the strongest trampoline in the game (JumpPower 115) and learn how the SpawnLocation checkpoint works!',
    xpReward: 70,
    durationMinutes: 12,
    storyIntroPl:
      'Na końcu pierwszego poziomu czeka najwyższa wieża! Aby na nią wskoczyć jednym susem, ustaw maksymalną moc trampoliny (JumpPower = 115) oraz szmaragdowy kolor platform (Bright green).',
    storyIntroEn:
      'At the end of Level 1 stands the tallest tower! To leap onto it in one bound, set maximum trampoline power (JumpPower = 115) and emerald green platforms (Bright green).',
    kidAnalogyPl:
      'SpawnLocation to Twój „Dom / Baza Startowa” w grze — takie bezpieczne łóżko jak w Minecrafcie! Gdy zaczynasz grę albo spadniesz z trasy, zawsze pojawiasz się właśnie na płytce SPAWN.',
    kidAnalogyEn:
      'SpawnLocation is your "Home Base" in the game — just like a bed in Minecraft! Whenever you start the game or fall off, you always appear on the SPAWN pad.',
    kidGlossary: [
      {
        term: 'SpawnLocation',
        meaningPl: 'Specjalna płytka startowa, na której pojawia się (odradza) gracz po wejściu do gry.',
        meaningEn: 'The special starting pad where players appear (respawn) when joining the game.',
      },
      {
        term: 'Checkpoint',
        meaningPl: 'Punkt zapisu na trasie Obby — żeby po upadku nie trzeba było zaczynać od samego początku!',
        meaningEn: 'A save point along the Obby course so you do not have to restart from the very beginning.',
      },
      {
        term: 'Trampolina (JumpPad)',
        meaningPl: 'Klocek, który daje postaci ogromną siłę wybicia (np. JumpPower = 115).',
        meaningEn: 'A block that gives your character a super high bounce (e.g. JumpPower = 115).',
      },
    ],
    commonMistakeKidPl:
      'Upewnij się, że wybrałeś najwyższą wartość skoku (115) oraz zielony kolor platform (Szmaragdowa Zieleń).',
    commonMistakeKidEn:
      'Make sure you select the highest jump value (115) and the green platform color (Emerald Green).',
    parentTipPl:
      'Dziecko utrwala umiejętność łączenia wielu warunków zadania (skok >= 110 oraz kolor = zielony) przed przejściem do pisania kodu Luau.',
    parentTipEn:
      'Your child practices combining multiple goal conditions (jump >= 110 and color = green) before advancing to Luau scripting.',
    goalDescriptionPl:
      'Ustaw maksymalną Siłę Skoku (JumpPower = 115) oraz Szmaragdową Zieleń platform (emerald / Bright green).',
    goalDescriptionEn:
      'Set maximum JumpPower (115) and Emerald Green platforms (emerald / Bright green).',
    starterLuauCode: `-- Misja 4: Magiczna Trampolina i Szmaragdowy Checkpoint!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- Zmień JumpPower na 115, a kolor na "Bright green":
humanoid.JumpPower = 75
humanoid.WalkSpeed = 24
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")`,
    solutionLuauCode: `-- Misja 4: Maksymalne wybicie Trampoliny (115)!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.JumpPower = 115
humanoid.WalkSpeed = 28
workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 75,
      walkSpeed: 24,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.jumpPower >= 110 && config.platformColor === 'emerald',
      hintPl:
        'Kliknij klocek „Wysokość Skoku: 115” oraz zielony kolor (Szmaragdowa Zieleń) w klocku „Kolor Platform”.',
      hintEn:
        'Click "JumpPower: 115" and the green swatch (Emerald Green) in the "Platform Color" block.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Jak działa płytka SpawnLocation (Punkt Startowy)?',
        titleEn: 'How does the SpawnLocation pad work?',
        narrationPl:
          'Widzisz napis SPAWN na pierwszej platformie? To obiekt SpawnLocation. W Roblox Studio możesz postawić kilka takich płytek w różnych kolorach jako kolejne Checkpointy!',
        narrationEn:
          'See the word SPAWN on the first platform? That is a SpawnLocation object. In Roblox Studio you can place multiple pads in different colors as Checkpoints!',
        robloxStudioPath: 'Workspace -> SpawnLocation',
        highlightCode: 'workspace.SpawnLocation.Neutral = true',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Trampolina z JumpPower = 115',
        titleEn: 'Trampoline with JumpPower = 115',
        narrationPl:
          'Gdy ustawisz JumpPower = 115 i zielony kolor platform, Twój bohater jednym skokiem potrafi przeskoczyć nawet największą przepaść!',
        narrationEn:
          'When you set JumpPower = 115 and green platforms, your hero can clear even the widest gap in a single leap!',
        robloxStudioPath: 'Workspace -> TrampolinePart -> Script',
        highlightCode: 'humanoid.JumpPower = 115\npart.BrickColor = BrickColor.new("Bright green")',
      },
    ],
    studioScript: `script.Parent.Touched:Connect(function(hit)
    local humanoid = hit.Parent:FindFirstChildOfClass("Humanoid")
    if humanoid then
        humanoid.UseJumpPower = true
        humanoid.JumpPower = 115
    end
end)`,
    robloxStudioStepsPl: [
      "Wstaw do Workspace zielony Part. Włącz Anchored i CanTouch.",
      "Dodaj wewnątrz klocka Script. Kod poniżej sprawdza, czy klocka dotknęła postać.",
      "Włącz Play. Skocz przed wejściem na klocek i po dotknięciu go. Porównaj skoki."
    ],
    robloxStudioStepsEn: [
      "Insert a green Part in Workspace. Enable Anchored and CanTouch.",
      "Insert a Script inside the part. The code below checks for a character on contact.",
      "Press Play. Compare your jumps before and after touching the part."
    ],
    quiz: {
      questionPl:
        'Jak nazywa się w Roblox Studio specjalna płytka, na której gracz pojawia się po rozpoczęciu gry lub po upadku?',
      questionEn:
        'What is the special pad in Roblox Studio called where players appear when starting or respawning?',
      optionsPl: ['SpawnLocation', 'LavaBlock', 'BrickColor', 'Camera'],
      optionsEn: ['SpawnLocation', 'LavaBlock', 'BrickColor', 'Camera'],
      correctIndex: 0,
      explanationPl:
        'Tak jest! SpawnLocation to oficjalna nazwa płytki startowej i checkpointu w Roblox Studio.',
      explanationEn:
        'That is right! SpawnLocation is the official name of the starting and respawn pad in Roblox Studio.',
    },
  },

  // =========================================================================
  // TRACK 2: 10-14 LAT (ROBLOX STUDIO & JĘZYK LUAU)
  // =========================================================================
  {
    id: 'jr-roblox-1',
    trackId: 'roblox_10_14',
    order: 5,
    ageBadgePl: '10–14 lat · Roblox Luau',
    ageBadgeEn: 'Ages 10–14 · Roblox Luau',
    titlePl: 'Misja 5: Pułapka z Lawy w Obby — Zdarzenie .Touched i Humanoid.Health',
    titleEn: 'Mission 5: Obby Lava Trap — .Touched Event & Humanoid.Health',
    subtitlePl:
      'Napisz swój pierwszy prawdziwy skrypt w języku Luau: gdy gracz dotknie świecącej lawy, wraca na start!',
    subtitleEn:
      'Write your first real Luau event script: when a player touches the glowing lava, they respawn at the start!',
    xpReward: 80,
    durationMinutes: 15,
    storyIntroPl:
      'Prawdziwe Obby w Robloxie musi mieć wyzwania! Na dnie przepaści płynie świecąca lawa. Podłącz czujnik dotyku lava.Touched:Connect(onLavaTouched) i ustaw życie humanoid.Health = 0, aby dotknięcie lawy przenosiło gracza z powrotem na start.',
    storyIntroEn:
      'A real Roblox Obby needs hazards! Glowing lava flows at the bottom of the pit. Connect the touch sensor lava.Touched:Connect(onLavaTouched) and set humanoid.Health = 0 so touching the lava resets the player to the start.',
    kidAnalogyPl:
      'Zdarzenie .Touched działa jak dzwonek do drzwi! Dzwonek cały czas czeka w spokoju. Dopiero gdy ktoś naciśnie przycisk (czyli stopa gracza dotknie lawy), dzwonek dzwoni i uruchamia naszą funkcję!',
    kidAnalogyEn:
      'The .Touched event works just like a doorbell! It waits quietly until someone presses it (when the player’s foot touches the lava), and then it rings and runs our function!',
    kidGlossary: [
      {
        term: 'Zdarzenie (.Touched)',
        meaningPl: 'Czujnik dotyku na klocku — uruchamia kod w ułamku sekundy, gdy coś dotknie klocka.',
        meaningEn: 'A touch sensor on a block — triggers code the instant something touches the block.',
      },
      {
        term: 'Funkcja (local function)',
        meaningPl: 'Zestaw instrukcji (przepis), który komputer wykonuje po wywołaniu, np. po dotknięciu lawy.',
        meaningEn: 'A recipe of instructions that the computer executes when triggered.',
      },
      {
        term: 'Warunek (if humanoid then)',
        meaningPl: 'Pytanie „Jeżeli to żywy gracz, to wtedy...” — sprawdza, czy lawy dotknęła postać, a nie np. inny klocek.',
        meaningEn: 'An "If this is a living player, then..." check verifying a character touched the lava.',
      },
    ],
    commonMistakeKidPl:
      'W kodzie startowym wpisane jest humanoid.Health = 100 (pełne zdrowie), więc lawa nikogo nie parzy! Zmień 100 na 0 albo kliknij przycisk „Lawa: WŁ.”.',
    commonMistakeKidEn:
      'In the starter code humanoid.Health is set to 100 (full health), so the lava is harmless! Change 100 to 0 or click "Lava: ON".',
    parentTipPl:
      'Młody programista poznaje programowanie sterowane zdarzeniami (Event-Driven Programming: .Touched:Connect) oraz instrukcję warunkową if...then...end w języku Luau.',
    parentTipEn:
      'Your young coder learns Event-Driven Programming (.Touched:Connect) and conditional if...then...end statements in Luau.',
    goalDescriptionPl:
      'Aktywuj skrypt Lawy (wpisz humanoid.Health = 0 w kodzie Luau lub włącz przełącznik „Lawa: WŁ.”) i przeskocz nad lawą do pucharu!',
    goalDescriptionEn:
      'Activate the Lava script (set humanoid.Health = 0 in Luau or toggle "Lava: ON") and jump over the lava to the trophy!',
    starterLuauCode: `-- Misja 5: Zaprogramuj świecącą lawę w języku Luau!
local lava = workspace.LavaBlock

local function onLavaTouched(hit)
  local humanoid = hit.Parent:FindFirstChild("Humanoid")
  if humanoid then
    -- Zmień 100 na 0, aby lawa resetowała gracza na start:
    humanoid.Health = 100
  end
end

lava.Touched:Connect(onLavaTouched)`,
    solutionLuauCode: `-- Misja 5: Działający skrypt Lawy w Roblox Luau!
local lava = workspace.LavaBlock

local function onLavaTouched(hit)
  local humanoid = hit.Parent:FindFirstChild("Humanoid")
  if humanoid then
    humanoid.Health = 0
  end
end

lava.Touched:Connect(onLavaTouched)`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 90,
      walkSpeed: 24,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config, code) => ({
      passed: config.lavaDamageEnabled || /Health\s*=\s*0/.test(withoutLuauComments(code)),
      hintPl:
        'Zmień humanoid.Health = 100 na humanoid.Health = 0 w edytorze Luau (albo włącz klocek „🔥 Lawa: WŁ.”).',
      hintEn:
        'Change humanoid.Health = 100 to humanoid.Health = 0 in the Luau editor (or toggle the "🔥 Lava: ON" block).',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak działa czujnik dotyku .Touched w Roblox Luau?',
        titleEn: 'How does the .Touched sensor work in Roblox Luau?',
        narrationPl:
          'Kiedy stopa Twojej postaci dotknie klocka lawy, klocek wysyła sygnał Touched („Ktoś mnie dotknął!”) i przekazuje dotkniętą część ciała jako zmienną hit.',
        narrationEn:
          'When your character’s foot touches the lava block, the block fires the Touched signal ("Someone touched me!") and passes the touching body part as the hit variable.',
        robloxStudioPath: 'Workspace -> LavaBlock -> Script',
        highlightCode: 'lava.Touched:Connect(onLavaTouched)',
      },
      {
        stepNumber: 2,
        durationSec: 35,
        titlePl: 'Sprawdzanie FindFirstChild("Humanoid")',
        titleEn: 'Checking FindFirstChild("Humanoid")',
        narrationPl:
          'Sprawdzamy hit.Parent:FindFirstChild("Humanoid"), żeby upewnić się, że lawy dotknął gracz (a nie np. ściana), i ustawiamy jego punkty życia humanoid.Health = 0.',
        narrationEn:
          'We check hit.Parent:FindFirstChild("Humanoid") to make sure a player touched the lava (not a wall), and set humanoid.Health = 0.',
        robloxStudioPath: 'Workspace -> LavaBlock -> Script',
        highlightCode:
          'local humanoid = hit.Parent:FindFirstChild("Humanoid")\nif humanoid then\n  humanoid.Health = 0\nend',
      },
    ],
    robloxStudioStepsPl: [
      'Stwórz czerwony klocek na dnie przepaści, nazwij go „LavaBlock” i ustaw jego materiał (Material) na Neon.',
      'Kliknij plusik (+) przy LavaBlock i dodaj Script.',
      'Wklej funkcję onLavaTouched z warunkiem if humanoid then humanoid.Health = 0 end.',
      'Przetestuj w grze: gdy przeskoczysz nad lawą — wygrywasz, a gdy jej dotkniesz — postać wraca na start!',
    ],
    robloxStudioStepsEn: [
      'Create a red block at the bottom of the pit, name it "LavaBlock", and set its Material to Neon.',
      'Click (+) next to LavaBlock and add a Script.',
      'Paste the onLavaTouched function with if humanoid then humanoid.Health = 0 end.',
      'Test in game: jump over the lava to win, or touch it to respawn at the start!',
    ],
    quiz: {
      questionPl:
        'Po co w skrypcie lawy piszemy linijkę `local humanoid = hit.Parent:FindFirstChild("Humanoid")`?',
      questionEn:
        'Why do we write `local humanoid = hit.Parent:FindFirstChild("Humanoid")` in a lava script?',
      optionsPl: [
        'Aby zmienić kolor nieba na czerwony',
        'Aby sprawdzić, czy obiekt, który dotknął lawy, to postać gracza posiadająca życie (Humanoid)',
        'Aby skasować klocek lawy z mapy',
        'Aby wyłączyć dźwięk w grze',
      ],
      optionsEn: [
        'To change the sky color to red',
        'To verify that the object touching the lava is a player character with health (Humanoid)',
        'To delete the lava block from the map',
        'To mute game audio',
      ],
      correctIndex: 1,
      explanationPl:
        'Brawo! Tylko postacie graczy i potworki NPC mają w sobie obiekt Humanoid — dzięki temu skrypt działa bezbłędnie.',
      explanationEn:
        'Bravo! Only player characters and NPCs contain a Humanoid object, preventing script errors.',
    },
  },
  {
    id: 'jr-roblox-2',
    trackId: 'roblox_10_14',
    order: 6,
    ageBadgePl: '10–14 lat · Roblox Luau',
    ageBadgeEn: 'Ages 10–14 · Roblox Luau',
    titlePl: 'Misja 6: Znikający Most nad Lawą — Transparency, CanCollide i task.wait()',
    titleEn: 'Mission 6: Vanishing Bridge over Lava — Transparency, CanCollide & task.wait()',
    subtitlePl:
      'Zaprogramuj magiczny most, który po nadepnięciu znika na chwilę i znów się pojawia!',
    subtitleEn:
      'Program a magic bridge that vanishes for a moment and reappears!',
    xpReward: 90,
    durationMinutes: 15,
    storyIntroPl:
      'W najlepszych grach Obby środkowy most znika chwilę po tym, jak na niego wskoczysz! W języku Luau używamy dwóch właściwości naraz: Transparency = 1 (staje się niewidzialny) oraz CanCollide = false (wyłącza twardą podłogę), a czas odmierza stoper task.wait(1.5).',
    storyIntroEn:
      'In the best Obby games, the middle bridge disappears right after you jump on it! In Luau we use two properties together: Transparency = 1 (invisible) and CanCollide = false (turns off solid floor), timed with task.wait(1.5).',
    kidAnalogyPl:
      'Wyobraź sobie szybę z hologramu! Transparency = 1 sprawia, że most staje się przezroczysty jak powietrze, ale dopiero CanCollide = false sprawia, że most przestaje być twardy i można przez niego spaść!',
    kidAnalogyEn:
      'Imagine a hologram glass bridge! Transparency = 1 makes it see-through like air, and CanCollide = false turns off the solid floor so characters can fall through!',
    kidGlossary: [
      {
        term: 'Transparency (0 do 1)',
        meaningPl: 'Przezroczystość klocka: 0 oznacza w pełni widoczny, 0.5 to półprzezroczysta szyba, a 1 to całkowicie niewidzialny.',
        meaningEn: 'Block transparency: 0 is fully visible, 0.5 is see-through glass, and 1 is completely invisible.',
      },
      {
        term: 'CanCollide (true / false)',
        meaningPl: 'Czy obiekt jest twardy? Gdy false, gracz przenika przez klocek jak duch przez ścianę!',
        meaningEn: 'Is the block solid? When false, players pass right through it like a ghost!',
      },
      {
        term: 'task.wait(sekundy)',
        meaningPl: 'Stoper w kodzie — każe skryptowi zaczekać podaną liczbę sekund przed wykonaniem kolejnej linijki.',
        meaningEn: 'A code timer — pauses the script for the given number of seconds before running the next line.',
      },
    ],
    commonMistakeKidPl:
      'Jeśli zmienisz tylko Transparency = 1, a zapomnisz o CanCollide = false, most będzie niewidzialny, ale gracz nadal będzie po nim biegł w powietrzu!',
    commonMistakeKidEn:
      'If you only set Transparency = 1 and forget CanCollide = false, the bridge will be invisible, but players will still walk on mid-air!',
    parentTipPl:
      'Dziecko uczy się sterowania sekwencją czasową (asynchroniczne odliczanie task.wait) oraz różnicy między warstwą wizualną (Transparency) a fizyczną bryłą kolizji (CanCollide).',
    parentTipEn:
      'Your child learns sequential timing (task.wait) and the difference between visual rendering (Transparency) and physical collision meshes (CanCollide).',
    goalDescriptionPl:
      'Włącz Znikający Most (ustaw bridge.CanCollide = false w kodzie lub kliknij klocek „🌉 Most: Miga”) i przeskocz po nim w odpowiednim momencie!',
    goalDescriptionEn:
      'Enable the Vanishing Bridge (set bridge.CanCollide = false in code or click "🌉 Bridge: Blinking") and cross it with the right timing!',
    starterLuauCode: `-- Misja 6: Znikający Most nad Lawą!
local bridge = workspace.VanishingBridge

local function onBridgeStep()
  task.wait(0.6)
  -- Zmień Transparency na 1 oraz CanCollide na false:
  bridge.Transparency = 0
  bridge.CanCollide = true
  task.wait(1.5)
  bridge.Transparency = 0
  bridge.CanCollide = true
end

bridge.Touched:Connect(onBridgeStep)`,
    solutionLuauCode: `-- Misja 6: Znikający Most z task.wait()!
local bridge = workspace.VanishingBridge

local function onBridgeStep()
  task.wait(0.6)
  bridge.Transparency = 1
  bridge.CanCollide = false
  task.wait(1.5)
  bridge.Transparency = 0
  bridge.CanCollide = true
end

bridge.Touched:Connect(onBridgeStep)`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 90,
      walkSpeed: 26,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 4,
      gravityScale: 1,
    },
    targetSimCheck: (config, code) => ({
      passed:
        config.vanishingBridgeEnabled ||
        /CanCollide\s*=\s*false/.test(withoutLuauComments(code)),
      hintPl:
        'Wpisz bridge.CanCollide = false (oraz bridge.Transparency = 1) w kodzie Luau albo włącz klocek „🌉 Most: Miga”.',
      hintEn:
        'Set bridge.CanCollide = false (and bridge.Transparency = 1) in Luau or turn on the "🌉 Bridge: Blinking" block.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Transparency vs CanCollide — dlaczego potrzebujemy obu?',
        titleEn: 'Transparency vs CanCollide — why do we need both?',
        narrationPl:
          'Jeśli ustawisz tylko Transparency = 1, most stanie się niewidzialny jak szyba, ale gracz nadal będzie po nim chodził! Dopiero CanCollide = false wyłącza twardą podłogę.',
        narrationEn:
          'If you only set Transparency = 1, the bridge becomes invisible like glass, but players can still walk on it! Setting CanCollide = false turns off solid collision.',
        robloxStudioPath: 'Workspace -> VanishingBridge -> Script',
        highlightCode: 'bridge.Transparency = 1\nbridge.CanCollide = false',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Odliczanie czasu za pomocą task.wait(1.5)',
        titleEn: 'Timing with task.wait(1.5)',
        narrationPl:
          'Polecenie task.wait(1.5) zatrzymuje skrypt na 1,5 sekundy, po czym przywracamy Transparency = 0 i CanCollide = true, żeby most znów się pojawił.',
        narrationEn:
          'The task.wait(1.5) command pauses the script for 1.5 seconds before restoring Transparency = 0 and CanCollide = true so the bridge reappears.',
        robloxStudioPath: 'Workspace -> VanishingBridge -> Script',
        highlightCode: 'task.wait(1.5)\nbridge.Transparency = 0\nbridge.CanCollide = true',
      },
    ],
    robloxStudioStepsPl: [
      'Dodaj klocek mostu nad lawą i nazwij go „VanishingBridge” (pamiętaj o włączeniu Anchor!).',
      'W skrypcie mostu po zdarzeniu Touched odczekaj task.wait(0.6), a potem ustaw Transparency = 1 i CanCollide = false.',
      'Odczekaj task.wait(1.5) i przywróć Transparency = 0 oraz CanCollide = true.',
    ],
    robloxStudioStepsEn: [
      'Place a bridge part above the lava and name it "VanishingBridge" (remember to enable Anchor!).',
      'In the bridge script, after Touched, wait task.wait(0.6) and then set Transparency = 1 and CanCollide = false.',
      'Wait task.wait(1.5) and restore Transparency = 0 and CanCollide = true.',
    ],
    quiz: {
      questionPl:
        'Co stanie się z klockiem w Robloxie, gdy ustawisz mu `Transparency = 1`, ale zostawisz `CanCollide = true`?',
      questionEn:
        'What happens to a block in Roblox if you set `Transparency = 1` but leave `CanCollide = true`?',
      optionsPl: [
        'Klocek będzie całkowicie niewidzialny, ale postać nadal będzie mogła na nim stać jak na niewidzialnej szybie',
        'Postać od razu spadnie w dół przez klocek',
        'Gra się wyłączy',
        'Klocek zamieni się w lawę',
      ],
      optionsEn: [
        'The block becomes completely invisible, but characters can still stand on it like invisible glass',
        'The character falls right through the block',
        'The game closes',
        'The block turns into lava',
      ],
      correctIndex: 0,
      explanationPl:
        'Dokładnie! Transparency odpowiada tylko za widoczność, a CanCollide decyduje o tym, czy przez obiekt da się przenikać.',
      explanationEn:
        'Exactly! Transparency only controls visibility, while CanCollide controls whether objects can pass through.',
    },
  },
  {
    id: 'jr-roblox-3',
    trackId: 'roblox_10_14',
    order: 7,
    ageBadgePl: '10–14 lat · Roblox Luau',
    ageBadgeEn: 'Ages 10–14 · Roblox Luau',
    titlePl: 'Misja 7: Tablica Wyników Graczy (leaderstats) — Licznik Złotych Monet',
    titleEn: 'Mission 7: Player Scoreboard (leaderstats) — Golden Coin Counter',
    subtitlePl:
      'Stwórz oficjalną tablicę wyników Roblox `leaderstats`, na której każdy gracz widzi swoje zebrane złoto!',
    subtitleEn:
      'Create the official Roblox `leaderstats` scoreboard where every player sees their collected gold!',
    xpReward: 95,
    durationMinutes: 15,
    storyIntroPl:
      'Zastanawiałeś się kiedyś, jak gry w Robloxie wyświetlają tabelkę z monetami i poziomem w prawym górnym rogu ekranu? Wystarczy stworzyć folder o magicznej nazwie "leaderstats" i ustawić cel 5 złotych monet!',
    storyIntroEn:
      'Ever wondered how Roblox games show the scoreboard with coins and levels in the top-right corner? You just create a Folder with the magic name "leaderstats" and set a 5-coin goal!',
    kidAnalogyPl:
      'Folder „leaderstats” to jak szkolna tablica wyników na zawodach sportowych! Gdy nazwiesz folder dokładnie „leaderstats” (małymi literami), Roblox sam automatycznie rysuje tabelkę punktów dla wszystkich graczy na serwerze!',
    kidAnalogyEn:
      'The "leaderstats" folder is like a stadium scoreboard! When you name a Folder exactly "leaderstats" (all lowercase), Roblox automatically draws a live leaderboard for every player on the server!',
    kidGlossary: [
      {
        term: 'leaderstats',
        meaningPl: 'Specjalna nazwa folderu w Robloxie, który automatycznie tworzy tablicę wyników w rogu ekranu.',
        meaningEn: 'A special folder name in Roblox that automatically generates the top-right player leaderboard.',
      },
      {
        term: 'Instance.new("IntValue")',
        meaningPl: 'Tworzy w pamięci nowy licznik liczb całkowitych (np. liczby zebranych monet: 0, 1, 2, 3...).',
        meaningEn: 'Creates a new whole-number counter in memory (e.g. collected coins: 0, 1, 2, 3...).',
      },
      {
        term: 'coins.Value = coins.Value + 1',
        meaningPl: 'Dodaje 1 punkt do obecnego wyniku gracza za każdym razem, gdy podniesie monetę.',
        meaningEn: 'Adds 1 point to the player’s current score each time they pick up a coin.',
      },
    ],
    commonMistakeKidPl:
      'W Roblox Studio nazwa folderu MUSI być napisana małymi literami: "leaderstats". Jeśli napiszesz "LeaderStats", tablica się nie pojawi!',
    commonMistakeKidEn:
      'In Roblox Studio the folder name MUST be all lowercase: "leaderstats". If you write "LeaderStats", the scoreboard will not appear!',
    parentTipPl:
      'Dziecko poznaje dynamiczne tworzenie obiektów w kodzie (Instance.new) oraz inkrementację zmiennych stanu (coins.Value = coins.Value + 1).',
    parentTipEn:
      'Your child learns dynamic object instantiation (Instance.new) and state variable incrementation (coins.Value = coins.Value + 1).',
    goalDescriptionPl:
      'Ustaw w tablicy wyników cel 5 złotych monet (CoinsGoal = 5) i złoty kolor platform (Bright yellow / amber), a potem zbierz monety na trasie!',
    goalDescriptionEn:
      'Set the scoreboard goal to 5 gold coins (CoinsGoal = 5) and gold platforms (Bright yellow / amber), then collect the coins on the course!',
    starterLuauCode: `-- Misja 7: Tablica wyników "leaderstats" i 5 Złotych Monet!
local leaderstats = Instance.new("Folder")
leaderstats.Name = "leaderstats"

local coins = Instance.new("IntValue")
coins.Name = "Coins"
coins.Parent = leaderstats

-- Zmień CoinsGoal na 5 oraz kolor na "Bright yellow":
workspace.GameRules.CoinsGoal = 3
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")`,
    solutionLuauCode: `-- Misja 7: Pełna Tablica Wyników leaderstats z 5 monetami!
local leaderstats = Instance.new("Folder")
leaderstats.Name = "leaderstats"

local coins = Instance.new("IntValue")
coins.Name = "Coins"
coins.Parent = leaderstats

workspace.GameRules.CoinsGoal = 5
workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.coinsGoal >= 5 && config.platformColor === 'amber',
      hintPl:
        'Ustaw CoinsGoal = 5 (klocek „🪙 Monety: 5 szt.”) oraz Złoty kolor platform („Bright yellow”).',
      hintEn:
        'Set CoinsGoal = 5 ("🪙 Coins: 5") and Golden Orange platform color ("Bright yellow").',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Magiczny folder "leaderstats" w Roblox Studio',
        titleEn: 'The magic "leaderstats" folder in Roblox Studio',
        narrationPl:
          'Kiedy gracz wchodzi do gry (Players.PlayerAdded), tworzymy dla niego Folder o nazwie "leaderstats". Roblox rozpoznaje tę nazwę i od razu wyświetla tabelę wyników!',
        narrationEn:
          'When a player joins (Players.PlayerAdded), we create a Folder named "leaderstats". Roblox recognizes this exact name and immediately displays the leaderboard!',
        robloxStudioPath: 'ServerScriptService -> LeaderstatsScript',
        highlightCode: 'local leaderstats = Instance.new("Folder")\nleaderstats.Name = "leaderstats"',
      },
      {
        stepNumber: 2,
        durationSec: 30,
        titlePl: 'Dodawanie monet po dotknięciu (coins.Value += 1)',
        titleEn: 'Adding coins on touch (coins.Value += 1)',
        narrationPl:
          'Wewnątrz folderu leaderstats umieszczamy licznik IntValue o nazwie "Coins". Gdy gracz dotknie monety na mapie, zwiększamy coins.Value o 1!',
        narrationEn:
          'Inside leaderstats we place an IntValue counter named "Coins". When a player touches a coin on the map, we increase coins.Value by 1!',
        robloxStudioPath: 'Workspace -> GoldCoin -> CoinScript',
        highlightCode: 'coins.Value = coins.Value + 1\ncoinPart:Destroy()',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio rozwiń folder ServerScriptService i dodaj nowy Script o nazwie „Leaderstats”.',
      'Wpisz zdarzenie game.Players.PlayerAdded:Connect(function(player) ... end).',
      'Stwórz wewnątrz obiekt Instance.new("Folder") z Name = "leaderstats" oraz Instance.new("IntValue") z Name = "Coins".',
      'Uruchom grę — w prawym górnym rogu ekranu zobaczysz profesjonalną tablicę wyników ze swoim nickiem i liczbą monet!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, expand ServerScriptService and add a new Script named "Leaderstats".',
      'Write the event game.Players.PlayerAdded:Connect(function(player) ... end).',
      'Inside, create Instance.new("Folder") with Name = "leaderstats" and Instance.new("IntValue") with Name = "Coins".',
      'Press Play — in the top-right corner you will see an official leaderboard with your username and coin count!',
    ],
    quiz: {
      questionPl:
        'Jak dokładnie musi nazywać się folder przypisany do gracza w Roblox Studio, aby gra automatycznie wyświetliła tablicę wyników w rogu ekranu?',
      questionEn:
        'What exact name must a Folder inside the player have in Roblox Studio for the game to automatically show the top-right scoreboard?',
      optionsPl: ['"leaderstats" (małymi literami)', '"TabelaWynikow"', '"MojePunkty"', '"Humanoid"'],
      optionsEn: ['"leaderstats" (all lowercase)', '"ScoreBoard"', '"MyPoints"', '"Humanoid"'],
      correctIndex: 0,
      explanationPl:
        'Super! Roblox automatycznie szuka folderu o dokładnej nazwie "leaderstats" pisanej małymi literami.',
      explanationEn:
        'Spot on! Roblox specifically looks for a folder named "leaderstats" in all lowercase letters.',
    },
  },
  {
    id: 'jr-roblox-4',
    trackId: 'roblox_10_14',
    order: 8,
    ageBadgePl: '10–14 lat · Roblox Luau',
    ageBadgeEn: 'Ages 10–14 · Roblox Luau',
    titlePl: 'Misja 8: Magiczny Portal Teleportacji (CFrame i Błyskawiczny Skok)',
    titleEn: 'Mission 8: Magic Teleportation Portal (CFrame & Warp Jump)',
    subtitlePl:
      'Poznaj współrzędne 3D (X, Y, Z) oraz właściwość CFrame, która błyskawicznie teleportuje postać na wysoką wieżę!',
    subtitleEn:
      'Discover 3D coordinates (X, Y, Z) and the CFrame property that teleports your character to a high tower!',
    xpReward: 100,
    durationMinutes: 15,
    storyIntroPl:
      'Każdy obiekt w świecie 3D ma swój adres złożony z 3 liczb: X (lewo-prawo), Y (wysokość góra-dół) oraz Z (przód-tył). W Robloxie za pozycję odpowiada CFrame! Skonfiguruj neonowo-błękitny portal (Cyan) z mocą wybicia 115 i szybkością 36!',
    storyIntroEn:
      'Every object in a 3D world has an address made of 3 numbers: X (left-right), Y (height up-down), and Z (front-back). In Roblox, CFrame controls position! Configure a Neon Cyan portal with JumpPower 115 and WalkSpeed 36!',
    kidAnalogyPl:
      'Wyobraź sobie teleport z komendy /tp w Minecrafcie! Zamiast iść pieszo przez całą mapę, podajesz trzy współrzędne (X, Y, Z), a CFrame w ułamku sekundy przenosi Twoją postać w nowe miejsce!',
    kidAnalogyEn:
      'Imagine the /tp teleport command in Minecraft! Instead of walking across the map, you give three coordinates (X, Y, Z) and CFrame warps your character there instantly!',
    kidGlossary: [
      {
        term: 'Współrzędne X, Y, Z',
        meaningPl: 'Adres w świecie 3D: X i Z to położenie na podłodze, a środkowa liczba Y to wysokość nad ziemią!',
        meaningEn: 'A 3D world address: X and Z are floor position, and the middle number Y is height above ground!',
      },
      {
        term: 'CFrame',
        meaningPl: 'Pozycja i obrót obiektu w świecie 3D Robloxa — zmiana CFrame natychmiast teleportuje postać.',
        meaningEn: 'The 3D position and rotation of an object in Roblox — changing CFrame teleports the character.',
      },
      {
        term: 'HumanoidRootPart',
        meaningPl: 'Główny, niewidzialny środek ciężkości postaci gracza, który przesuwamy podczas teleportacji.',
        meaningEn: 'The main invisible center part of a player character that we move during teleportation.',
      },
    ],
    commonMistakeKidPl:
      'Podczas teleportacji na docelowy klocek zawsze dodajemy trochę wysokości (+ Vector3.new(0, 5, 0)), żeby postać stanęła NA klocku, a nie utknęła w jego środku!',
    commonMistakeKidEn:
      'When teleporting to a target pad, we always add a little height (+ Vector3.new(0, 5, 0)) so the character lands ON TOP of the pad instead of getting stuck inside it!',
    parentTipPl:
      'Dziecko poznaje trójwymiarowy układ współrzędnych kartezjańskich (X, Y, Z) oraz wektory przesunięcia w przestrzeni 3D.',
    parentTipEn:
      'Your child learns the 3D Cartesian coordinate system (X, Y, Z) and spatial translation vectors.',
    goalDescriptionPl:
      'Skonfiguruj Portal Teleportacji: ustaw kolor Neonowy Błękit (Cyan), Siłę Skoku 115 oraz Szybkość Biegu 36.',
    goalDescriptionEn:
      'Configure the Teleport Portal: set Neon Cyan color, JumpPower 115, and WalkSpeed 36.',
    starterLuauCode: `-- Misja 8: Magiczny Portal Teleportacji (CFrame)
local portal = workspace.TeleportPad
local destination = workspace.TowerGoal

-- Zmień kolor portalu na "Cyan", JumpPower na 115 i WalkSpeed na 36:
portal.BrickColor = BrickColor.new("Bright blue")
humanoid.JumpPower = 75
humanoid.WalkSpeed = 20`,
    solutionLuauCode: `-- Misja 8: Aktywny Portal Teleportacji CFrame!
local portal = workspace.TeleportPad
local destination = workspace.TowerGoal

portal.BrickColor = BrickColor.new("Cyan")
humanoid.JumpPower = 115
humanoid.WalkSpeed = 36`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 75,
      walkSpeed: 20,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 4,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'cyan' &&
        config.jumpPower >= 110 &&
        config.walkSpeed >= 32,
      hintPl:
        'Ustaw kolor platform na Neonowy Błękit (pierwszy kwadracik Cyan), Skok (JumpPower) na 115 oraz Bieg (WalkSpeed) na 36.',
      hintEn:
        'Set platform color to Neon Cyan (first swatch), JumpPower to 115, and WalkSpeed to 36.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak działa teleportacja przez CFrame?',
        titleEn: 'How does CFrame teleportation work?',
        narrationPl:
          'Każda postać ma w sobie główną część HumanoidRootPart. Gdy przypiszemy jej CFrame klocka docelowego: rootPart.CFrame = destination.CFrame + Vector3.new(0, 5, 0), gracz przenosi się tam w ułamku sekundy!',
        narrationEn:
          'Every character has a HumanoidRootPart. Setting rootPart.CFrame = destination.CFrame + Vector3.new(0, 5, 0) teleports the player there in a split second!',
        robloxStudioPath: 'Workspace -> TeleportPad -> TeleportScript',
        highlightCode: 'rootPart.CFrame = destination.CFrame + Vector3.new(0, 5, 0)',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Dlaczego dodajemy Vector3.new(0, 5, 0)?',
        titleEn: 'Why do we add Vector3.new(0, 5, 0)?',
        narrationPl:
          'Środkowa liczba (Y = 5) oznacza 5 kroków w górę! Dzięki temu po teleportacji lądujesz bezpiecznie nad podłogą wieży.',
        narrationEn:
          'The middle number (Y = 5) means 5 studs up! That way you land safely above the tower floor after teleporting.',
        robloxStudioPath: 'Workspace -> TowerGoal',
        highlightCode: 'Vector3.new(0, 5, 0) -- X=0, Y=5 (w górę!), Z=0',
      },
    ],
    robloxStudioStepsPl: [
      'Postaw dwa klocki daleko od siebie: niebieski nazwij „TeleportPad”, a złoty na wysokiej wieży nazwij „TowerGoal”.',
      'W skrypcie TeleportPad po dotknięciu znajdź: local root = hit.Parent:FindFirstChild("HumanoidRootPart").',
      'Wpisz: if root then root.CFrame = workspace.TowerGoal.CFrame + Vector3.new(0, 5, 0) end — masz działający portal!',
    ],
    robloxStudioStepsEn: [
      'Place two blocks far apart: name the blue one "TeleportPad" and the golden one on a high tower "TowerGoal".',
      'In TeleportPad’s script on touch, find: local root = hit.Parent:FindFirstChild("HumanoidRootPart").',
      'Write: if root then root.CFrame = workspace.TowerGoal.CFrame + Vector3.new(0, 5, 0) end — your portal works!',
    ],
    quiz: {
      questionPl:
        'Która z trzech współrzędnych w `Vector3.new(X, Y, Z)` w Roblox Studio odpowiada za WYSOKOŚĆ (góra / dół)?',
      questionEn:
        'Which of the three coordinates in `Vector3.new(X, Y, Z)` in Roblox Studio controls HEIGHT (up / down)?',
      optionsPl: [
        'Środkowa współrzędna Y (np. Vector3.new(0, 5, 0))',
        'Pierwsza współrzędna X',
        'Ostatnia współrzędna Z',
        'Żadna — w Robloxie nie ma wysokości',
      ],
      optionsEn: [
        'The middle coordinate Y (e.g. Vector3.new(0, 5, 0))',
        'The first coordinate X',
        'The last coordinate Z',
        'None of them',
      ],
      correctIndex: 0,
      explanationPl:
        'Brawo! W Roblox Studio oś Y zawsze wskazuje pionowo w górę (wysokość), a osie X oraz Z określają kierunki na płaskiej mapie.',
      explanationEn:
        'Awesome! In Roblox Studio the Y axis always points vertically up (height), while X and Z are horizontal directions.',
    },
  },

  // =========================================================================
  // TRACK 3: 11-15 LAT (FIZYKA GIER, KOSMICZNA GRAWITACJA I POWER-UPY)
  // =========================================================================
  {
    id: 'jr-arcade-1',
    trackId: 'arcade_12_16',
    order: 9,
    ageBadgePl: '11–15 lat · Fizyka Gier',
    ageBadgeEn: 'Ages 11–15 · Game Physics',
    titlePl: 'Misja 9: Kosmiczna Grawitacja Księżycowa (GravityScale = 0.65)',
    titleEn: 'Mission 9: Moon Gravity Physics (GravityScale = 0.65)',
    subtitlePl:
      'Zmniejsz przyciąganie grawitacyjne jak na Księżycu i zobacz, jak silnik fizyczny oblicza lot postaci!',
    subtitleEn:
      'Lower gravitational pull like on the Moon and see how the physics engine calculates character flight!',
    xpReward: 105,
    durationMinutes: 15,
    storyIntroPl:
      'Na Ziemi po podskoku szybko wracamy na podłogę, bo ciągnie nas grawitacja. A co jeśli przeniesiemy naszą grę Obby na Księżyc? Zmniejsz grawitację do poziomu księżycowego (GravityScale = 0.65) i zobacz, jak długo Twoja postać szybuje w powietrzu!',
    storyIntroEn:
      'On Earth, gravity pulls us quickly back to the floor after a jump. What if we move our Obby game to the Moon? Lower gravity to moon levels (GravityScale = 0.65) and feel how long your hero floats in mid-air!',
    kidAnalogyPl:
      'Grawitacja w grze to niewidzialny magnes pod podłogą! Gdy magnes działa z pełną mocą (1.0x), szybko opadasz. Gdy osłabisz magnes do 0.65x, szybujesz powoli i miękko jak astronauta na Księżycu!',
    kidAnalogyEn:
      'Gravity in a game is like an invisible magnet under the floor! At full power (1.0x) you fall fast. When you dial the magnet down to 0.65x, you float gently like an astronaut on the Moon!',
    kidGlossary: [
      {
        term: 'Grawitacja (workspace.Gravity)',
        meaningPl: 'Siła przyciągająca wszystkie postacie i przedmioty w dół (w Robloxie domyślnie wynosi 196.2).',
        meaningEn: 'The force pulling all characters and objects downward (default in Roblox is 196.2).',
      },
      {
        term: 'Prędkość pionowa (vy)',
        meaningPl: 'Liczba mówiąca silnikowi gry, jak szybko postać leci w górę (podczas skoku) lub opada w dół.',
        meaningEn: 'A number telling the game engine how fast the character is rising or falling.',
      },
      {
        term: '60 FPS (Klatek na sekundę)',
        meaningPl: 'Silnik gry przelicza pozycję gracza 60 razy w ciągu każdej sekundy, dzięki czemu ruch jest płynny.',
        meaningEn: 'The game engine recalculates player position 60 times every second for smooth motion.',
      },
    ],
    commonMistakeKidPl:
      'Jeśli w prawdziwym Roblox Studio ustawisz workspace.Gravity = 0, postać po podskoku poleci w kosmos i nigdy nie wróci na ziemię!',
    commonMistakeKidEn:
      'If you set workspace.Gravity = 0 in Roblox Studio, jumping will launch your character into outer space forever!',
    parentTipPl:
      'Uczeń poznaje podstawy fizyki symulacyjnej w grach: wektor prędkości pionowej oraz stałe przyspieszenie grawitacyjne dodawane w każdej klatce animacji.',
    parentTipEn:
      'Your student learns simulation physics fundamentals: vertical velocity vectors and gravitational acceleration applied per frame.',
    goalDescriptionPl:
      'Włącz Kosmiczną Grawitację Księżycową (GravityScale = 0.65 lub klocek „🪐 Kosmos: 0.65x”) i przeskocz nad lawą!',
    goalDescriptionEn:
      'Enable Moon Gravity (GravityScale = 0.65 or click "🪐 Space: 0.65x") and soar across the lava!',
    starterLuauCode: `-- Misja 9: Włącz Kosmiczną Grawitację Księżycową!
-- Zmień GravityScale z 1.0 na 0.65:
workspace.GravityScale = 1.0
humanoid.JumpPower = 95
workspace.LavaBlock.CanTouch = true`,
    solutionLuauCode: `-- Misja 9: Lot Astronauty na Księżycu (0.65x)!
workspace.GravityScale = 0.65
humanoid.JumpPower = 95
workspace.LavaBlock.CanTouch = true`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 26,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 4,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed: config.gravityScale <= 0.75,
      hintPl:
        'Kliknij klocek „🪐 Kosmos: 0.65x” (lub wpisz workspace.GravityScale = 0.65 w edytorze Luau).',
      hintEn:
        'Click the "🪐 Space: 0.65x" block (or write workspace.GravityScale = 0.65 in the Luau editor).',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak działa fizyka grawitacji w silnikach gier?',
        titleEn: 'How does gravity physics work in game engines?',
        narrationPl:
          'W każdej klatce gry (60 razy na sekundę) silnik dodaje do prędkości pionowej gracza przyspieszenie grawitacyjne. Gdy zmniejszysz grawitację do 0.65, postać szybuje w powietrzu jak na Księżycu!',
        narrationEn:
          'On every game frame (60 times per second), the engine adds gravitational acceleration to vertical velocity. Lowering gravity to 0.65 makes your hero float like on the Moon!',
        robloxStudioPath: 'Workspace -> Properties -> Gravity (domyślnie 196.2)',
        highlightCode: 'workspace.Gravity = 120 -- Księżycowa grawitacja\nworkspace.GravityScale = 0.65',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Dłuższy lot = łatwiejsze przeskakiwanie szerokich przepaści',
        titleEn: 'Longer flight = clearing wider gaps with ease',
        narrationPl:
          'Włącz 0.65x i wykonaj skok w symulatorze! Zauważ, jak łagodnie postać opada na kolejne platformy.',
        narrationEn:
          'Enable 0.65x and jump in the simulator! Notice how gently your character glides onto the next platform.',
        robloxStudioPath: 'ServerScriptService -> SpaceGravityScript',
        highlightCode: 'workspace.GravityScale = 0.65',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio kliknij główny obiekt Workspace na samej górze okna Explorer.',
      'W oknie Properties znajdź pole Gravity (domyślnie wpisana jest tam liczba 196.2).',
      'Zmień ją na 80 lub 100 i kliknij Play — cała Twoja gra ma teraz księżycową grawitację!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, click the main Workspace object at the top of Explorer.',
      'In the Properties window, find Gravity (default is 196.2).',
      'Change it to 80 or 100 and press Play — your entire game now has Moon gravity!',
    ],
    quiz: {
      questionPl:
        'Która właściwość obiektu `workspace` w Roblox Studio pozwala zmienić przyciąganie grawitacyjne na całej mapie?',
      questionEn:
        'Which property of the `workspace` object in Roblox Studio lets you change gravity across the entire map?',
      optionsPl: ['workspace.Gravity', 'workspace.BrickColor', 'humanoid.Health', 'part.CanCollide'],
      optionsEn: ['workspace.Gravity', 'workspace.BrickColor', 'humanoid.Health', 'part.CanCollide'],
      correctIndex: 0,
      explanationPl:
        'Świetnie! Właściwość workspace.Gravity (domyślnie 196.2) kontroluje siłę przyciągania dla całego świata gry.',
      explanationEn:
        'Great! workspace.Gravity (default 196.2) controls the gravitational force for the entire game world.',
    },
  },
  {
    id: 'jr-arcade-2',
    trackId: 'arcade_12_16',
    order: 10,
    ageBadgePl: '11–15 lat · Power-Upy',
    ageBadgeEn: 'Ages 11–15 · Power-Ups',
    titlePl: 'Misja 10: Mikstura Turbo-Szybkości i Czasowy Power-Up (Speed Coil)',
    titleEn: 'Mission 10: Turbo Speed Potion & Timed Power-Up (Speed Coil)',
    subtitlePl:
      'Stwórz zielony pad przyspieszający (Speed Pad), który daje graczowi maksymalną prędkość 36!',
    subtitleEn:
      'Create an emerald Speed Pad that grants the player maximum running speed (36)!',
    xpReward: 110,
    durationMinutes: 15,
    storyIntroPl:
      'W wielu grach Roblox po wejściu na świecący zielony klocek (Speed Pad) albo wypiciu mikstury postać dostaje czasowy dopalacz szybkości! Zaprogramuj szmaragdowy Speed Pad, który zwiększa WalkSpeed do 36, a po chwili przywraca normalny bieg.',
    storyIntroEn:
      'In many Roblox games, stepping on a glowing green Speed Pad or drinking a potion gives a timed speed boost! Program an emerald Speed Pad that boosts WalkSpeed to 36.',
    kidAnalogyPl:
      'To jak gwiazdka lub grzybek przyspieszenia w Mario Kart! Najeżdżasz na świecące zielone pole na torze -> dostajesz Turbo-Prędkość 36 na kilka sekund, żeby przeskoczyć ruchomy most!',
    kidAnalogyEn:
      'It is just like a turbo boost pad in Mario Kart! You step on the glowing green pad on the track and get Turbo Speed 36 for several seconds to clear the blinking bridge!',
    kidGlossary: [
      {
        term: 'Power-Up (Wzmocnienie)',
        meaningPl: 'Bonus w grze, który daje postaci specjalną moc (np. super szybkość lub wysoki skok) na określony czas.',
        meaningEn: 'An in-game bonus granting special powers (like turbo speed or high jump) for a limited time.',
      },
      {
        term: 'Debounce (Blokada spamu)',
        meaningPl: 'Zmienna true/false pilnująca, żeby bonus nie uruchomił się 50 razy w jednej sekundzie.',
        meaningEn: 'A true/false guard variable preventing a touch event from firing 50 times in a single second.',
      },
      {
        term: 'Reset stanu',
        meaningPl: 'Przywrócenie domyślnej prędkości (humanoid.WalkSpeed = 16), gdy czas działania mikstury dobiegnie końca.',
        meaningEn: 'Restoring default speed (humanoid.WalkSpeed = 16) once the potion timer expires.',
      },
    ],
    commonMistakeKidPl:
      'Pamiętaj, żeby ustawić zarówno prędkość WalkSpeed na 36, jak i zielony kolor Speed Pada (Bright green / Szmaragdowa Zieleń).',
    commonMistakeKidEn:
      'Remember to set both WalkSpeed to 36 and the green Speed Pad color (Bright green / Emerald Green).',
    parentTipPl:
      'Uczeń poznaje wzorzec czasowej zmiany stanu obiektu (Temporary State Mutation): zmiana wartości -> task.wait(5) -> przywrócenie wartości początkowej.',
    parentTipEn:
      'Your student learns the Temporary State Mutation pattern: boost property -> task.wait(5) -> restore baseline property.',
    goalDescriptionPl:
      'Aktywuj Miksturę Szybkości: ustaw Szybkość Biegu (WalkSpeed) na 36 oraz Szmaragdową Zieleń platform (Bright green).',
    goalDescriptionEn:
      'Activate the Speed Potion: set WalkSpeed to 36 and Emerald Green platforms (Bright green).',
    starterLuauCode: `-- Misja 10: Zielony Speed Pad (Power-Up Szybkości)!
local speedPad = workspace.SpeedPad

-- Zmień kolor na "Bright green", a WalkSpeed na 36:
speedPad.BrickColor = BrickColor.new("Bright blue")
humanoid.WalkSpeed = 16
humanoid.JumpPower = 95`,
    solutionLuauCode: `-- Misja 10: Aktywny Speed Pad (WalkSpeed = 36)!
local speedPad = workspace.SpeedPad

speedPad.BrickColor = BrickColor.new("Bright green")
humanoid.WalkSpeed = 36
humanoid.JumpPower = 95`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 16,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: true,
      coinsGoal: 4,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.walkSpeed >= 34 && config.platformColor === 'emerald',
      hintPl:
        'Ustaw klocek „Szybkość Biegu (WalkSpeed)” na 36 oraz zielony kolor platform (Szmaragdowa Zieleń).',
      hintEn:
        'Set the WalkSpeed block to 36 and select the Emerald Green platform color.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak zaprogramować czasowy Power-Up w Roblox Luau?',
        titleEn: 'How to code a timed Power-Up in Roblox Luau?',
        narrationPl:
          'Kiedy gracz dotknie Speed Pada, najpierw ustawiamy humanoid.WalkSpeed = 36, następnie czekamy 5 sekund za pomocą task.wait(5), a na końcu przywracamy humanoid.WalkSpeed = 16!',
        narrationEn:
          'When a player steps on the Speed Pad, we set humanoid.WalkSpeed = 36, wait 5 seconds with task.wait(5), and then restore humanoid.WalkSpeed = 16!',
        robloxStudioPath: 'Workspace -> SpeedPad -> BoostScript',
        highlightCode: 'humanoid.WalkSpeed = 36\ntask.wait(5)\nhumanoid.WalkSpeed = 16',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Przebiegnij przez migający most z pełną prędkością!',
        titleEn: 'Dash across the blinking bridge at full speed!',
        narrationPl:
          'Dzięki WalkSpeed = 36 Twoja postać przebiega przez znikający most dwa razy szybciej i zdąży przed jego zniknięciem!',
        narrationEn:
          'With WalkSpeed = 36 your character dashes across the vanishing bridge twice as fast before it disappears!',
        robloxStudioPath: 'Workspace -> VanishingBridge',
        highlightCode: 'speedPad.BrickColor = BrickColor.new("Bright green")',
      },
    ],
    robloxStudioStepsPl: [
      'Postaw przed trudnym skokiem zielony, płaski klocek i nazwij go „SpeedPad”.',
      'W skrypcie SpeedPad po dotknięciu ustaw: humanoid.WalkSpeed = 36.',
      'Dodaj poniżej task.wait(5) oraz humanoid.WalkSpeed = 16, aby bonus trwał dokładnie 5 sekund!',
    ],
    robloxStudioStepsEn: [
      'Place a flat green block before a tough jump and name it "SpeedPad".',
      'In SpeedPad’s touch script, set: humanoid.WalkSpeed = 36.',
      'Add task.wait(5) followed by humanoid.WalkSpeed = 16 so the boost lasts exactly 5 seconds!',
    ],
    quiz: {
      questionPl:
        'Co zrobi poniższy skrypt w Robloxie?\n`humanoid.WalkSpeed = 36`\n`task.wait(5)`\n`humanoid.WalkSpeed = 16`',
      questionEn:
        'What does the following Roblox script do?\n`humanoid.WalkSpeed = 36`\n`task.wait(5)`\n`humanoid.WalkSpeed = 16`',
      optionsPl: [
        'Przyspieszy bieg gracza do 36 na 5 sekund, a potem przywróci zwykłą prędkość 16',
        'Wyłączy grę po 5 sekundach',
        'Zmieni wysokość skoku na 16',
        'Sprawi, że postać zniknie na 36 sekund',
      ],
      optionsEn: [
        'Boosts player running speed to 36 for 5 seconds, then restores normal speed 16',
        'Closes the game after 5 seconds',
        'Changes jump power to 16',
        'Makes the character invisible for 36 seconds',
      ],
      correctIndex: 0,
      explanationPl:
        'Celująco! Właśnie tak działają wszystkie czasowe mikstury i power-upy w grach!',
      explanationEn:
        'Spot on! That is exactly how timed potions and power-ups work in games!',
    },
  },
  {
    id: 'jr-arcade-3',
    trackId: 'arcade_12_16',
    order: 11,
    ageBadgePl: '11–15 lat · Hitboxy & Kolizje',
    ageBadgeEn: 'Ages 11–15 · Hitboxes & Collisions',
    titlePl: 'Misja 11: Detekcja Kolizji, Hitboxy i Łowca 5 Diamentów',
    titleEn: 'Mission 11: Collision Detection, Hitboxes & 5-Diamond Hunter',
    subtitlePl:
      'Dowiedz się, jak silnik gry oblicza odległość między graczem a monetą (Hitbox) i zbierz pełny zestaw 5 skarbów!',
    subtitleEn:
      'Learn how a game engine calculates distance between the player and a coin (Hitbox) and collect all 5 treasures!',
    xpReward: 115,
    durationMinutes: 15,
    storyIntroPl:
      'Skąd komputer wie, że Twoja postać dotknęła monety albo pucharu? Wokół każdego obiektu w grze znajduje się niewidzialna ramka zwana Hitboxem! Gdy odległość między środkiem gracza a środkiem monety jest mniejsza niż promień Hitboxa, moneta trafia do Twojego plecaka!',
    storyIntroEn:
      'How does the computer know your character touched a coin or trophy? Every object in a game has an invisible boundary called a Hitbox! When the distance between player and coin is smaller than the Hitbox radius, you collect the coin!',
    kidAnalogyPl:
      'Hitbox to taka niewidzialna bańka mydlana wokół Twojej postaci i wokół każdej monety! Kiedy dwie bańki się zetkną — BACH! Gra zalicza zebranie monety i odtwarza dźwięk sukcesu!',
    kidAnalogyEn:
      'A Hitbox is like an invisible soap bubble around your character and around each coin! The moment the two bubbles touch — POP! The game counts the coin and plays a victory sound!',
    kidGlossary: [
      {
        term: 'Hitbox (Strefa Kolizji)',
        meaningPl: 'Niewidzialny kształt wokół postaci lub przedmiotu używany przez grę do wykrywania zderzeń.',
        meaningEn: 'An invisible shape around a character or item used by the game to detect collisions.',
      },
      {
        term: 'Magnitude (Odległość)',
        meaningPl: 'W Roblox Luau: (pozycjaA - pozycjaB).Magnitude oblicza dokładną odległość między dwoma obiektami.',
        meaningEn: 'In Roblox Luau: (posA - posB).Magnitude calculates the exact distance between two objects.',
      },
      {
        term: 'coin:Destroy()',
        meaningPl: 'Usuwa zebraną monetę z mapy, żeby ten sam gracz nie mógł podnieść jej sto razy z rzędu.',
        meaningEn: 'Removes the collected coin from the map so a player cannot pick it up a hundred times.',
      },
    ],
    commonMistakeKidPl:
      'Gdybyśmy po zebraniu monety nie wywołali coin:Destroy() (albo nie oznaczyli jej jako zebranej), gracz stojący w miejscu nabijałby tysiąc monet na sekundę!',
    commonMistakeKidEn:
      'If we did not call coin:Destroy() after collecting a coin, a player standing still would farm thousands of coins per second!',
    parentTipPl:
      'Uczeń poznaje geometrię obliczeniową w grach: obliczanie dystansu euklidesowego (twierdzenie Pitagorasa / wektor .Magnitude) do detekcji kolizji sferycznych.',
    parentTipEn:
      'Your student learns computational geometry in games: calculating Euclidean distance (.Magnitude) for radial collision detection.',
    goalDescriptionPl:
      'Włącz pełne wyzwanie Hitboxów: ustaw 5 monet (CoinsGoal = 5), włącz Pułapkę z Lawy (Lava = WŁ.) oraz skok minimum 95!',
    goalDescriptionEn:
      'Enable the full Hitbox challenge: set 5 coins (CoinsGoal = 5), turn Lava ON, and set JumpPower >= 95!',
    starterLuauCode: `-- Misja 11: Detekcja Kolizji (Hitbox) i 5 Skarbów!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- Ustaw CoinsGoal = 5, JumpPower = 95 oraz LavaBlock.CanTouch = true:
workspace.GameRules.CoinsGoal = 3
humanoid.JumpPower = 75
workspace.LavaBlock.CanTouch = false`,
    solutionLuauCode: `-- Misja 11: Aktywne Hitboxy dla 5 Skarbów i Lawy!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.GameRules.CoinsGoal = 5
humanoid.JumpPower = 95
workspace.LavaBlock.CanTouch = true`,
    defaultSimConfig: {
      platformColor: 'amber',
      jumpPower: 75,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed:
        config.coinsGoal >= 5 &&
        config.lavaDamageEnabled &&
        config.jumpPower >= 90,
      hintPl:
        'Ustaw Monety na 5 szt., włącz Lawę („🔥 Lawa: WŁ.”) oraz ustaw Wysokość Skoku na 95 lub 115.',
      hintEn:
        'Set Coins to 5, turn Lava ON ("🔥 Lava: ON"), and set JumpPower to 95 or 115.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Czym jest Hitbox i jak komputer mierzy odległość?',
        titleEn: 'What is a Hitbox and how does the computer measure distance?',
        narrationPl:
          'W naszym symulatorze 2D oraz w Robloxie komputer w każdej klatce sprawdza odległość między środkiem postaci a środkiem monety. Gdy dystans jest mniejszy niż 22 piksele (lub 4 study w Robloxie) — następuje kolizja!',
        narrationEn:
          'In our 2D simulator and in Roblox, every frame the computer checks the distance between the character and the coin. When the distance is less than the radius — collision detected!',
        robloxStudioPath: 'Workspace -> GoldCoin -> HitboxScript',
        highlightCode: 'local distance = (playerPos - coinPos).Magnitude\nif distance < 4 then collectCoin() end',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Usuwanie podniesionego przedmiotu: coin:Destroy()',
        titleEn: 'Removing a collected item: coin:Destroy()',
        narrationPl:
          'Po dodaniu punktu do tablicy wyników wywołujemy coin:Destroy(), dzięki czemu zebrana moneta znika z planszy z dźwiękiem sukcesu!',
        narrationEn:
          'After adding a point to the scoreboard, we call coin:Destroy() so the collected coin vanishes with a chime!',
        robloxStudioPath: 'Workspace -> GoldCoin -> HitboxScript',
        highlightCode: 'leaderstats.Coins.Value += 1\ncoin:Destroy()',
      },
    ],
    robloxStudioStepsPl: [
      'Stwórz żółty cylinder w Roblox Studio, nazwij go „GoldCoin” i wyłącz mu CanCollide = false (żeby gracz nie potykał się o monetę!).',
      'W skrypcie monety podłącz zdarzenie coin.Touched:Connect(function(hit) ... end).',
      'Po sprawdzeniu gracza dodaj 1 do leaderstats.Coins.Value i wywołaj coin:Destroy().',
    ],
    robloxStudioStepsEn: [
      'Create a yellow cylinder in Roblox Studio, name it "GoldCoin", and set CanCollide = false (so players do not trip over the coin!).',
      'In the coin script, connect coin.Touched:Connect(function(hit) ... end).',
      'After verifying the player, add 1 to leaderstats.Coins.Value and call coin:Destroy().',
    ],
    quiz: {
      questionPl:
        'Dlaczego dla monet i diamentów do zbierania w Roblox Studio warto ustawić `CanCollide = false` (przy włączonym `Anchored = true`)?',
      questionEn:
        'Why should collectible coins and diamonds in Roblox Studio have `CanCollide = false` (while `Anchored = true`)?',
      optionsPl: [
        'Aby gracz przebiegał płynnie przez monetę podczas jej zbierania, zamiast odbijać się od niej jak od ściany',
        'Aby moneta stała się niewidzialna',
        'Aby moneta zadawała obrażenia jak lawa',
        'Aby wyłączyć grawitację na mapie',
      ],
      optionsEn: [
        'So the player runs smoothly through the coin when collecting it instead of bumping into it like a wall',
        'To make the coin invisible',
        'To make the coin deal damage like lava',
        'To disable gravity on the map',
      ],
      correctIndex: 0,
      explanationPl:
        'Dokładnie tak! Gdy CanCollide = false, zdarzenie .Touched nadal działa idealnie, ale moneta nie blokuje biegu postaci!',
      explanationEn:
        'Exactly! With CanCollide = false, the .Touched sensor still fires, but the coin never blocks the player’s movement!',
    },
  },
  {
    id: 'jr-arcade-4',
    trackId: 'arcade_12_16',
    order: 12,
    ageBadgePl: '11–15 lat · Pętle Gry',
    ageBadgeEn: 'Ages 11–15 · Game Loops',
    titlePl: 'Misja 12: Pętla Gry `while task.wait() do` — Cykl Dnia, Nocy i Mistrza Arcade',
    titleEn: 'Mission 12: Game Loop `while task.wait() do` — Day/Night Cycle & Arcade Master',
    subtitlePl:
      'Poznaj nieskończoną pętlę gry, która bez przerwy porusza mostami i przesuwa słońce na niebie!',
    subtitleEn:
      'Master the infinite game loop that continuously animates bridges and moves the sun across the sky!',
    xpReward: 120,
    durationMinutes: 15,
    storyIntroPl:
      'Jak sprawić, żeby coś w grze powtarzało się w kółko bez końca — na przykład migający most albo zmiana dnia w noc? Służy do tego pętla `while task.wait(1) do ... end`! Włącz pełny tryb Arcade: Księżycową Grawitację (0.65x), Migający Most oraz Pułapkę z Lawy!',
    storyIntroEn:
      'How do you make something in a game repeat forever — like a blinking bridge or a day-to-night cycle? With a `while task.wait(1) do ... end` loop! Enable full Arcade mode: Moon Gravity (0.65x), Blinking Bridge, and Lava Trap!',
    kidAnalogyPl:
      'Pętla `while` to jak refren ulubionej piosenki ustawiony na „Powtarzaj w kółko (Repeat)”! Komputer wykonuje polecenia od góry do dołu, czeka chwilę na `task.wait()` i zaczyna od nowa!',
    kidAnalogyEn:
      'A `while` loop is like putting your favorite song on "Repeat"! The computer runs the instructions from top to bottom, pauses briefly at `task.wait()`, and starts all over again!',
    kidGlossary: [
      {
        term: 'Pętla (while ... do)',
        meaningPl: 'Instrukcja, która powtarza wpisany w środku kod w kółko, dopóki gra jest włączona.',
        meaningEn: 'A loop instruction that repeats the code inside over and over while the game is running.',
      },
      {
        term: 'Lighting.ClockTime',
        meaningPl: 'Godzina na zegarze świata w Robloxie (np. 14 to słoneczne południe, a 0 to północ z gwiazdami!).',
        meaningEn: 'The time of day in Roblox Lighting (14 is sunny afternoon, 0 is starry midnight!).',
      },
      {
        term: 'Zawieszenie gry (Freeze)',
        meaningPl: 'Błąd powstający, gdy w pętli `while true do` zapomnisz wpisać `task.wait()` — komputer próbuje wtedy wykonać pętlę milion razy w sekundzie!',
        meaningEn: 'A crash caused when you write `while true do` without `task.wait()` — the computer tries to run it a million times per second!',
      },
    ],
    commonMistakeKidPl:
      'Złota zasada każdego twórcy gier Roblox: NIGDY nie pisz pętli `while true do` bez `task.wait()` w środku, bo Roblox Studio zawiesi się z przegrzania!',
    commonMistakeKidEn:
      'The golden rule of every Roblox creator: NEVER write a `while true do` loop without `task.wait()` inside, or Roblox Studio will freeze!',
    parentTipPl:
      'Uczeń poznaje pętle nieskończone (while loop) oraz kluczową koncepcję oddawania czasu procesora (yielding via task.wait) zapobiegającą zablokowaniu wątku głównego.',
    parentTipEn:
      'Your student learns infinite loops (while) and cooperative thread yielding (task.wait) to prevent main-thread lockups.',
    goalDescriptionPl:
      'Uruchom pełną pętlę Arcade: włącz Kosmiczną Grawitację (0.65x), Znikający Most (Miga) oraz Pułapkę z Lawy (WŁ.).',
    goalDescriptionEn:
      'Run the full Arcade loop: enable Moon Gravity (0.65x), Vanishing Bridge (Blinking), and Lava Trap (ON).',
    starterLuauCode: `-- Misja 12: Pętla Gry while task.wait() do!
-- Włącz grawitację 0.65, lawę (true) oraz znikający most (false = miga):
workspace.GravityScale = 1.0
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.CanCollide = true`,
    solutionLuauCode: `-- Misja 12: Pełna Pętla Kosmicznego Arcade!
workspace.GravityScale = 0.65
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.CanCollide = false`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 4,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.gravityScale <= 0.75 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled,
      hintPl:
        'Włącz trzy przełączniki: „🪐 Kosmos: 0.65x”, „🌉 Most: Miga” oraz „🔥 Lawa: WŁ.”.',
      hintEn:
        'Turn on all three toggles: "🪐 Space: 0.65x", "🌉 Bridge: Blinking", and "🔥 Lava: ON".',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak działa pętla while task.wait(0.1) do?',
        titleEn: 'How does the while task.wait(0.1) do loop work?',
        narrationPl:
          'Pętla while powtarza kod w nieskończoność. Dzięki temu możesz stworzyć cykl dnia i nocy: co ułamek sekundy przesuwamy zegar świata game.Lighting.ClockTime o 0.05 godziny do przodu!',
        narrationEn:
          'A while loop repeats code indefinitely. You can build a day/night cycle by advancing game.Lighting.ClockTime by 0.05 hours every fraction of a second!',
        robloxStudioPath: 'ServerScriptService -> DayNightLoopScript',
        highlightCode: 'while task.wait(0.1) do\n  game.Lighting.ClockTime += 0.05\nend',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Dlaczego task.wait() w pętli jest obowiązkowe?',
        titleEn: 'Why is task.wait() mandatory inside a loop?',
        narrationPl:
          'task.wait() daje komputerowi chwilę oddechu na narysowanie klatki obrazu i ruch gracza. Bez niego pętla zablokowałaby całą grę!',
        narrationEn:
          'task.wait() gives the computer breathing room to render the screen and move the player. Without it, the loop would freeze the game!',
        robloxStudioPath: 'Workspace -> VanishingBridge -> LoopScript',
        highlightCode: 'while task.wait(1.8) do\n  bridge.CanCollide = not bridge.CanCollide\nend',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio dodaj nowy Script w ServerScriptService i nazwij go „DayNightCycle”.',
      'Wpisz: while task.wait(0.1) do game.Lighting.ClockTime = game.Lighting.ClockTime + 0.02 end.',
      'Kliknij Play — zobaczysz na żywo, jak słońce zachodzi, pojawia się księżyc i gwiazdy, a potem znów wstaje dzień!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, add a new Script in ServerScriptService named "DayNightCycle".',
      'Write: while task.wait(0.1) do game.Lighting.ClockTime = game.Lighting.ClockTime + 0.02 end.',
      'Press Play — watch live as the sun sets, the moon and stars appear, and sunrise returns!',
    ],
    quiz: {
      questionPl:
        'Co się stanie w Roblox Studio, jeśli napiszesz pętlę `while true do` i ZAPOMNISZ wstawić w jej środku `task.wait()`?',
      questionEn:
        'What happens in Roblox Studio if you write a `while true do` loop and FORGET to put `task.wait()` inside it?',
      optionsPl: [
        'Gra zawiesi się (zamarznie), ponieważ komputer spróbuje wykonać pętlę nieskończenie wiele razy bez żadnej przerwy',
        'Postać dostanie darmowe monety',
        'Włączy się muzyka',
        'Nic się nie stanie',
      ],
      optionsEn: [
        'The game will freeze because the computer tries to run the loop infinitely without pausing',
        'The character gets free coins',
        'Music starts playing',
        'Nothing happens',
      ],
      correctIndex: 0,
      explanationPl:
        'Brawo! Pamiętanie o task.wait() wewnątrz pętli while to jedna z najważniejszych umiejętności programisty Roblox!',
      explanationEn:
        'Bravo! Always including task.wait() inside a while loop is one of the most important skills of a Roblox programmer!',
    },
  },

  // =========================================================================
  // TRACK 4: 12-16 LAT (BUDOWA GRY TYCOON, SKLEP W GRZE I PUBLIKACJA)
  // =========================================================================
  {
    id: 'jr-tycoon-1',
    trackId: 'tycoon_13_16',
    order: 13,
    ageBadgePl: '12–16 lat · Tycoon Dev',
    ageBadgeEn: 'Ages 12–16 · Tycoon Dev',
    titlePl: 'Misja 13: Fabryka Monet Tycoon — Maszyna Dropper i Taśmociąg (Instance.new)',
    titleEn: 'Mission 13: Tycoon Coin Factory — Dropper Machine & Conveyor (Instance.new)',
    subtitlePl:
      'Dowiedz się, jak działają najpopularniejsze gry typu Tycoon w Robloxie i uruchom produkcję 5 złotych sztabek!',
    subtitleEn:
      'Learn how top Roblox Tycoon games work and start producing 5 golden bars!',
    xpReward: 125,
    durationMinutes: 15,
    storyIntroPl:
      'Gry typu „Tycoon” (budowanie własnej bazy, fabryki lub pizzerii) to absolutne hity Robloxa! Sercem każdego Tycoona jest maszyna zwana Dropperem, która co sekundę tworzy w kodzie nową sztabkę złota za pomocą `Instance.new("Part")` i zrzuca ją na ruchomy taśmociąg!',
    storyIntroEn:
      'Tycoon games (building your own base, factory, or pizzeria) are massive hits on Roblox! The heart of every Tycoon is a Dropper machine that spawns a new gold bar every second using `Instance.new("Part")` onto a moving conveyor belt!',
    kidAnalogyPl:
      'Polecenie `Instance.new("Part")` działa jak drukarka 3D albo automat z zabawkami! Za każdym razem, gdy pętla wywoła tę linijkę, w świecie gry „drukuje się” zupełnie nowy, świecący klocek złota!',
    kidAnalogyEn:
      'The `Instance.new("Part")` command works like a 3D printer! Every time the loop runs that line, a brand-new glowing gold block is printed right into the game world!',
    kidGlossary: [
      {
        term: 'Dropper (Podajnik)',
        meaningPl: 'Maszyna w grach Tycoon, która co kilka sekund tworzy nowe klocki/sztabki zarabiające pieniądze.',
        meaningEn: 'A machine in Tycoon games that spawns new cash-earning blocks every few seconds.',
      },
      {
        term: 'Instance.new("Part")',
        meaningPl: 'Polecenie języka Luau tworzące nowy klocek bezpośrednio z poziomu kodu podczas działania gry.',
        meaningEn: 'A Luau command that creates a brand-new Part dynamically from code while the game runs.',
      },
      {
        term: 'Collector (Kolektor)',
        meaningPl: 'Klocek na końcu taśmociągu, który po dotknięciu przez sztabkę zamienia ją na gotówkę gracza i niszczy klocek (:Destroy()).',
        meaningEn: 'A part at the end of the conveyor that turns touching bars into player cash and destroys the part.',
      },
    ],
    commonMistakeKidPl:
      'Gdy tworzysz klocek w kodzie przez `local bar = Instance.new("Part")`, musisz podać mu rodzica: `bar.Parent = workspace` — inaczej sztabka powstanie w pamięci, ale nikt jej nie zobaczy na mapie!',
    commonMistakeKidEn:
      'When spawning a block via `local bar = Instance.new("Part")`, you must set `bar.Parent = workspace` — otherwise it exists in memory but never appears on the map!',
    parentTipPl:
      'Młody twórca poznaje wzorzec Fabryki Obiektów (Object Factory Pattern) oraz zarządzanie cyklem życia obiektów w pamięci (tworzenie Instance.new -> przetworzenie -> zwolnienie pamięci :Destroy()).',
    parentTipEn:
      'Your young creator learns the Object Factory Pattern and memory lifecycle management (Instance.new -> process -> :Destroy()).',
    goalDescriptionPl:
      'Uruchom Fabrykę Złota Tycoon: ustaw produkcję 5 złotych monet (CoinsGoal = 5) oraz złoty kolor linii produkcyjnej (Bright yellow / amber).',
    goalDescriptionEn:
      'Start the Tycoon Gold Factory: set production to 5 gold coins (CoinsGoal = 5) and Golden Orange color (Bright yellow / amber).',
    starterLuauCode: `-- Misja 13: Fabryka Złota Tycoon (Dropper)!
local bar = Instance.new("Part")
bar.Parent = workspace

-- Ustaw kolor sztabek na "Bright yellow" oraz produkcję CoinsGoal = 5:
bar.BrickColor = BrickColor.new("Bright blue")
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Misja 13: Działający Dropper Złotych Sztabek Tycoon!
local bar = Instance.new("Part")
bar.Parent = workspace

bar.BrickColor = BrickColor.new("Bright yellow")
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.coinsGoal >= 5 && config.platformColor === 'amber',
      hintPl:
        'Ustaw produkcję na 5 monet („🪙 Monety: 5 szt.”) oraz Złoty kolor platform („Bright yellow”).',
      hintEn:
        'Set production to 5 coins ("🪙 Coins: 5") and Golden Orange platform color ("Bright yellow").',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak maszyna Dropper drukuje złote sztabki w Tycoonie?',
        titleEn: 'How does a Dropper machine spawn gold bars in a Tycoon?',
        narrationPl:
          'W pętli co 2 sekundy tworzymy nową sztabkę: local bar = Instance.new("Part"), ustawiamy jej pozycję pod rurą maszyny (bar.Position = dropper.Position) i wkładamy ją do świata gry: bar.Parent = workspace!',
        narrationEn:
          'Inside a 2-second loop we spawn a new bar: local bar = Instance.new("Part"), position it under the dropper spout, and parent it to workspace!',
        robloxStudioPath: 'Workspace -> TycoonDropper -> DropperScript',
        highlightCode: 'local bar = Instance.new("Part")\nbar.BrickColor = BrickColor.new("Bright yellow")\nbar.Parent = workspace',
      },
      {
        stepNumber: 2,
        durationSec: 30,
        titlePl: 'Jak działa ruchomy taśmociąg (Conveyor Belt)?',
        titleEn: 'How does a moving Conveyor Belt work?',
        narrationPl:
          'Taśmociąg to zwykły zakotwiczony klocek (Anchored = true), któremu ustawiamy prędkość powierzchni: conveyor.AssemblyLinearVelocity = Vector3.new(15, 0, 0). Wszystkie sztabki na nim same jadą do przodu!',
        narrationEn:
          'A conveyor is a regular anchored Part with surface velocity: conveyor.AssemblyLinearVelocity = Vector3.new(15, 0, 0). Any gold bar landing on it automatically slides forward!',
        robloxStudioPath: 'Workspace -> ConveyorBelt',
        highlightCode: 'conveyor.Anchored = true\nconveyor.AssemblyLinearVelocity = Vector3.new(15, 0, 0)',
      },
    ],
    robloxStudioStepsPl: [
      'Zbuduj klocek wiszący w powietrzu i nazwij go „Dropper”, a pod nim długi płaski klocek „Conveyor”.',
      'W skrypcie Droppera napisz pętlę while task.wait(2) do, która tworzy Instance.new("Part") z Parent = workspace.',
      'Na końcu taśmociągu postaw klocek „Collector”, który po dotknięciu przez sztabkę dodaje +10$ do leaderstats.Cash i wywołuje hit:Destroy()!',
    ],
    robloxStudioStepsEn: [
      'Build a floating block named "Dropper" and a long flat block underneath named "Conveyor".',
      'In the Dropper script, write a while task.wait(2) do loop that spawns Instance.new("Part") with Parent = workspace.',
      'At the end of the conveyor, place a "Collector" block that adds +10$ to leaderstats.Cash and calls hit:Destroy()!',
    ],
    quiz: {
      questionPl:
        'Którą linijkę trzeba koniecznie dopisać po `local klocek = Instance.new("Part")`, aby nowy klocek pojawił się na mapie w świecie gry?',
      questionEn:
        'Which line MUST you add after `local part = Instance.new("Part")` so the new block actually appears on the game map?',
      optionsPl: [
        'klocek.Parent = workspace',
        'klocek.Transparency = 1',
        'klocek:Destroy()',
        'humanoid.Health = 0',
      ],
      optionsEn: [
        'part.Parent = workspace',
        'part.Transparency = 1',
        'part:Destroy()',
        'humanoid.Health = 0',
      ],
      correctIndex: 0,
      explanationPl:
        'Brawo! Dopiero przypisanie Parent = workspace umieszcza nowo utworzony obiekt na scenie 3D.',
      explanationEn:
        'Great job! Assigning Parent = workspace places the newly created object into the 3D scene.',
    },
  },
  {
    id: 'jr-tycoon-2',
    trackId: 'tycoon_13_16',
    order: 14,
    ageBadgePl: '12–16 lat · Sklep w Grze',
    ageBadgeEn: 'Ages 12–16 · In-Game Shop',
    titlePl: 'Misja 14: Przycisk Kupowania Ulepszeń w Sklepie (`if coins >= cena then`)',
    titleEn: 'Mission 14: Upgrade Shop Buy Button (`if coins >= price then`)',
    subtitlePl:
      'Zaprogramuj przycisk w sklepie gry, który sprawdza, czy gracz ma wystarczająco monet na zakup Super-Butów i Turbo-Biegu!',
    subtitleEn:
      'Program an in-game shop button that checks if a player has enough coins to buy Super-Boots and Turbo-Run!',
    xpReward: 130,
    durationMinutes: 15,
    storyIntroPl:
      'W każdej grze Tycoon i RPG gracz może wydać zebrane monety w sklepie na ulepszenia! Jak komputer sprawdza, czy stać Cię na zakup? Za pomocą porównania: `if coins.Value >= 5 then` (jeśli masz 5 lub więcej monet -> odejmij cenę i daj graczowi ulepszenie!).',
    storyIntroEn:
      'In every Tycoon and RPG game, players spend collected coins on shop upgrades! How does the computer check if you can afford an item? With a comparison: `if coins.Value >= 5 then` (if you have 5 or more coins -> deduct the price and grant the upgrade!).',
    kidAnalogyPl:
      'To jak kupowanie lodów w sklepiku! Kasjer patrzy do Twojej skarbonki: jeśli masz 5 złotych lub więcej (`>= 5`), dostajesz lody! Jeśli masz mniej (`else`), kasjer mówi życzliwie: „Zbierz jeszcze trochę monet!”.',
    kidAnalogyEn:
      'It is just like buying ice cream at a shop! The cashier checks your piggy bank: if you have 5 coins or more (`>= 5`), you get the upgrade! Otherwise (`else`), a friendly message says: "Collect a few more coins!".',
    kidGlossary: [
      {
        term: 'Operator >= (Większe lub równe)',
        meaningPl: 'Sprawdza, czy liczba monet gracza jest równa cenie przedmiotu lub jeszcze od niej większa.',
        meaningEn: 'Checks whether the player’s coin count is equal to or greater than the item price.',
      },
      {
        term: 'coins.Value -= 5',
        meaningPl: 'Odejmuje 5 monet z portfela gracza po udanym zakupie w sklepie.',
        meaningEn: 'Subtracts 5 coins from the player’s wallet after a successful shop purchase.',
      },
      {
        term: 'else (W przeciwnym razie)',
        meaningPl: 'Kod uruchamiany wtedy, gdy gracz ma jeszcze za mało monet na zakup ulepszenia.',
        meaningEn: 'Code that runs when the player does not yet have enough coins for the upgrade.',
      },
    ],
    commonMistakeKidPl:
      'Pamiętaj, aby po zakupie odjąć koszt ulepszenia z portfela gracza (`coins.Value = coins.Value - 5`) — inaczej wszystko w sklepie byłoby kupowane bez wydawania monet!',
    commonMistakeKidEn:
      'Remember to subtract the price from the player’s wallet (`coins.Value = coins.Value - 5`) after buying — otherwise shop items would never cost anything!',
    parentTipPl:
      'Uczeń ćwiczy operatory porównania (>=), pełną strukturę warunkową if...then...else...end oraz logikę transakcyjną (weryfikacja salda -> pobranie opłaty -> wydanie przedmiotu).',
    parentTipEn:
      'Your student practices comparison operators (>=), full if...then...else...end branching, and transactional logic (verify balance -> deduct cost -> grant item).',
    goalDescriptionPl:
      'Odblokuj pakiet ulepszeń ze Sklepu: ustaw 5 monet (CoinsGoal = 5), Siłę Skoku minimum 95 oraz Szybkość Biegu minimum 32.',
    goalDescriptionEn:
      'Unlock the Shop Upgrade Pack: set 5 coins (CoinsGoal = 5), JumpPower >= 95, and WalkSpeed >= 32.',
    starterLuauCode: `-- Misja 14: Sklep z Ulepszeniami w Grze (if coins >= 5 then)
local price = 5
workspace.GameRules.CoinsGoal = 3

-- Odblokuj ulepszenie ze sklepu: CoinsGoal = 5, JumpPower = 95, WalkSpeed = 36:
humanoid.JumpPower = 50
humanoid.WalkSpeed = 16`,
    solutionLuauCode: `-- Misja 14: Zakupiono Super-Buty i Turbo-Sprint w Sklepie!
local price = 5
workspace.GameRules.CoinsGoal = 5

if workspace.GameRules.CoinsGoal >= price then
  humanoid.JumpPower = 95
  humanoid.WalkSpeed = 36
end`,
    defaultSimConfig: {
      platformColor: 'emerald',
      jumpPower: 50,
      walkSpeed: 16,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed:
        config.coinsGoal >= 5 &&
        config.jumpPower >= 90 &&
        config.walkSpeed >= 32,
      hintPl:
        'Ustaw Monety na 5 szt., Wysokość Skoku na 95 lub 115 oraz Szybkość Biegu na 36.',
      hintEn:
        'Set Coins to 5, JumpPower to 95 or 115, and WalkSpeed to 36.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Sprawdzanie portfela gracza: if coins.Value >= price then',
        titleEn: 'Checking the player’s wallet: if coins.Value >= price then',
        narrationPl:
          'Kiedy gracz staje na zielonym przycisku kupowania w Tycoonie, skrypt sprawdza: if coins.Value >= 5 then. Jeśli tak — odejmuje 5 monet i odblokowuje ulepszenie!',
        narrationEn:
          'When a player steps on a green buy button in a Tycoon, the script checks: if coins.Value >= 5 then. If true, it deducts 5 coins and unlocks the upgrade!',
        robloxStudioPath: 'Workspace -> BuyUpgradeButton -> ShopScript',
        highlightCode: 'if coins.Value >= 5 then\n  coins.Value -= 5\n  humanoid.WalkSpeed = 36\nend',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Komunikat else — gdy brakuje monet',
        titleEn: 'The else branch — when you need more coins',
        narrationPl:
          'W części else możemy wyświetlić graczowi podpowiedź na ekranie, ile monet jeszcze brakuje do zakupu!',
        narrationEn:
          'In the else branch we can show a helpful message telling the player how many more coins they need!',
        robloxStudioPath: 'Workspace -> BuyUpgradeButton -> ShopScript',
        highlightCode: 'else\n  print("Zbierz jeszcze trochę złotych monet!")\nend',
      },
    ],
    robloxStudioStepsPl: [
      'Stwórz w Roblox Studio zielony cylinder na ziemi i nazwij go „BuySpeedButton”.',
      'W skrypcie przycisku po dotknięciu pobierz tablicę wyników gracza: local coins = player.leaderstats.Coins.',
      'Wpisz: if coins.Value >= 5 then coins.Value -= 5 humanoid.WalkSpeed = 36 end.',
    ],
    robloxStudioStepsEn: [
      'Create a green cylinder on the ground in Roblox Studio and name it "BuySpeedButton".',
      'In the button script on touch, get the player’s coins: local coins = player.leaderstats.Coins.',
      'Write: if coins.Value >= 5 then coins.Value -= 5 humanoid.WalkSpeed = 36 end.',
    ],
    quiz: {
      questionPl:
        'Gracz ma w portfelu 4 monety (`coins.Value = 4`), a ulepszenie kosztuje 5 monet (`if coins.Value >= 5 then`). Co zrobi skrypt?',
      questionEn:
        'A player has 4 coins (`coins.Value = 4`), and the upgrade costs 5 coins (`if coins.Value >= 5 then`). What will the script do?',
      optionsPl: [
        'Nie kupi ulepszenia (przejdzie do bloku `else`), ponieważ 4 jest mniejsze niż wymagane 5',
        'Kupi ulepszenie za darmo',
        'Skasuje wszystkie monety gracza',
        'Zawiesi grę',
      ],
      optionsEn: [
        'It will not buy the upgrade (it runs the `else` branch) because 4 is less than the required 5',
        'It buys the upgrade for free',
        'It deletes all the player’s coins',
        'It freezes the game',
      ],
      correctIndex: 0,
      explanationPl:
        'Doskonale! Warunek `4 >= 5` jest fałszywy (false), więc komputer bezpiecznie odmówi zakupu do czasu zebrania piątej monety.',
      explanationEn:
        'Perfect! The condition `4 >= 5` is false, so the computer safely declines the purchase until the 5th coin is collected.',
    },
  },
  {
    id: 'jr-tycoon-3',
    trackId: 'tycoon_13_16',
    order: 15,
    ageBadgePl: '12–16 lat · Efekty & Dźwięk',
    ageBadgeEn: 'Ages 12–16 · VFX & Sound',
    titlePl: 'Misja 15: Efektowne Cząsteczki, Dźwięki Zwycięstwa i Karmazynowa Arena',
    titleEn: 'Mission 15: Sparkle Particles, Victory Sounds & Crimson Arena',
    subtitlePl:
      'Dodaj do swojej gry błyszczące iskierki (`ParticleEmitter`), efekty dźwiękowe (`Sound:Play()`) i karmazynowy styl!',
    subtitleEn:
      'Add glowing sparkles (`ParticleEmitter`), sound effects (`Sound:Play()`), and crimson styling to your game!',
    xpReward: 135,
    durationMinutes: 12,
    storyIntroPl:
      'Dobra gra to nie tylko skakanie, ale też świetne efekty wizualne (VFX) i dźwiękowe (SFX)! W Roblox Studio używamy obiektu `ParticleEmitter` (generator cząsteczek: ognia, gwiazdek, dymu) oraz polecenia `VictorySound:Play()`. Pokoloruj arenę na Karmazynowy Róż (Bright red) i włącz migający most!',
    storyIntroEn:
      'A great game combines fun mechanics with awesome Visual Effects (VFX) and Sound Effects (SFX)! In Roblox Studio we use `ParticleEmitter` (sparks, fire, stars) and `VictorySound:Play()`. Paint the arena Crimson Rose (Bright red) and enable the blinking bridge!',
    kidAnalogyPl:
      'ParticleEmitter to jak maszyna do konfetti i baniek mydlanych na urodzinach! Kiedy gracz dotknie pucharu na mecie, włączamy maszynę (`sparkles.Enabled = true`) i puszczamy fanfary zwycięstwa (`sound:Play()`)!',
    kidAnalogyEn:
      'A ParticleEmitter is like a confetti and bubble machine at a party! When a player touches the finish trophy, we turn the machine on (`sparkles.Enabled = true`) and play victory fanfare (`sound:Play()`)!',
    kidGlossary: [
      {
        term: 'ParticleEmitter',
        meaningPl: 'Generator efektów cząsteczkowych w Robloxie — tworzy lecące gwiazdki, iskry, płomienie lub dym.',
        meaningEn: 'Roblox’s particle effect generator — creates flying stars, sparks, flames, or smoke.',
      },
      {
        term: 'Sound:Play()',
        meaningPl: 'Polecenie uruchamiające efekt dźwiękowy (np. brzęk monety albo fanfary na mecie).',
        meaningEn: 'The command that plays a sound effect (like a coin chime or victory fanfare).',
      },
      {
        term: 'VFX i SFX',
        meaningPl: 'Skróty używane przez twórców gier: VFX to efekty wizualne, a SFX to efekty dźwiękowe.',
        meaningEn: 'Game dev abbreviations: VFX means Visual Effects and SFX means Sound Effects.',
      },
    ],
    commonMistakeKidPl:
      'Ustaw kolor platform na Karmazynowy Róż (ostatni różowo-czerwony kwadracik „Bright red”) oraz włącz migający most („🌉 Most: Miga”).',
    commonMistakeKidEn:
      'Set the platform color to Crimson Rose (the last red-pink swatch "Bright red") and turn on the blinking bridge ("🌉 Bridge: Blinking").',
    parentTipPl:
      'Uczeń dowiaduje się, jak w silnikach gier wyzwala się tzw. Game Feel / Polish (sprzężenie zwrotne audio-wizualne po osiągnięciu celu przez użytkownika).',
    parentTipEn:
      'Your student learns how game engines trigger audio-visual feedback ("game feel") upon player events.',
    goalDescriptionPl:
      'Włącz Karmazynową Arenę Efektów: ustaw kolor Karmazynowy Róż (Bright red / rose) oraz Znikający Most (CanCollide = false).',
    goalDescriptionEn:
      'Enable the Crimson VFX Arena: set Crimson Rose color (Bright red / rose) and Vanishing Bridge (CanCollide = false).',
    starterLuauCode: `-- Misja 15: Efekty Cząsteczkowe i Karmazynowa Arena!
local trophy = workspace.GoldenTrophy

-- Zmień kolor areny na "Bright red" i włącz migający most (CanCollide = false):
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
workspace.VanishingBridge.CanCollide = true`,
    solutionLuauCode: `-- Misja 15: Karmazynowa Arena z Konfetti i Dźwiękiem!
local trophy = workspace.GoldenTrophy

workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")
workspace.VanishingBridge.CanCollide = false`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 5,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed: config.platformColor === 'rose' && config.vanishingBridgeEnabled,
      hintPl:
        'Wybierz różowo-czerwony kolor platform (Karmazynowy Róż) oraz włącz przełącznik „🌉 Most: Miga”.',
      hintEn:
        'Select the Crimson Rose platform color and turn on the "🌉 Bridge: Blinking" toggle.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Dodawanie gwiazdek i konfetti (ParticleEmitter)',
        titleEn: 'Adding stars and confetti (ParticleEmitter)',
        narrationPl:
          'Kliknij plusik (+) przy złotym pucharze w Roblox Studio i wybierz ParticleEmitter. Od razu zobaczysz fontannę świecących cząsteczek wylatujących z pucharu!',
        narrationEn:
          'Click the plus (+) icon next to your golden trophy in Roblox Studio and choose ParticleEmitter. You will immediately see a fountain of glowing particles!',
        robloxStudioPath: 'Workspace -> GoldenTrophy -> ParticleEmitter',
        highlightCode: 'trophy.ParticleEmitter.Enabled = true',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Odtwarzanie dźwięku zwycięstwa: sound:Play()',
        titleEn: 'Playing victory audio: sound:Play()',
        narrationPl:
          'Gdy gracz dotknie pucharu, wywołujemy trophy.VictorySound:Play() — zupełnie jak w naszym symulatorze, który gra melodię po zdobyciu monety i pucharu!',
        narrationEn:
          'When the player touches the trophy, we call trophy.VictorySound:Play() — just like our simulator playing a fanfare when you grab a coin or trophy!',
        robloxStudioPath: 'Workspace -> GoldenTrophy -> VictorySound',
        highlightCode: 'trophy.VictorySound:Play()',
      },
    ],
    robloxStudioStepsPl: [
      'Kliknij plusik (+) przy swoim pucharze mety w Roblox Studio i dodaj obiekt „ParticleEmitter” oraz obiekt „Sound”.',
      'W skrypcie pucharu po dotknięciu przez gracza wpisz: script.Parent.ParticleEmitter.Enabled = true.',
      'Linijkę niżej dopisz: script.Parent.Sound:Play() — meta Twojej gry wita teraz zwycięzcę fajerwerkami i fanfarami!',
    ],
    robloxStudioStepsEn: [
      'Click (+) next to your finish trophy in Roblox Studio and add a "ParticleEmitter" and a "Sound" object.',
      'In the trophy’s touch script, write: script.Parent.ParticleEmitter.Enabled = true.',
      'On the next line, add: script.Parent.Sound:Play() — your finish line now celebrates winners with fireworks and fanfare!',
    ],
    quiz: {
      questionPl:
        'Jak nazywa się obiekt w Roblox Studio, który pozwala wypuszczać z klocka świecące gwiazdki, iskry, ogień lub konfetti?',
      questionEn:
        'What is the object in Roblox Studio called that emits glowing stars, sparks, fire, or confetti from a block?',
      optionsPl: ['ParticleEmitter', 'SpawnLocation', 'IntValue', 'Leaderstats'],
      optionsEn: ['ParticleEmitter', 'SpawnLocation', 'IntValue', 'Leaderstats'],
      correctIndex: 0,
      explanationPl:
        'Znakomicie! ParticleEmitter („emiter cząsteczek”) tworzy wszystkie efekty specjalne takie jak iskry, dym czy konfetti.',
      explanationEn:
        'Awesome! ParticleEmitter creates visual effects like sparks, smoke, magic aura, and confetti.',
    },
  },
  {
    id: 'jr-tycoon-4',
    trackId: 'tycoon_13_16',
    order: 16,
    ageBadgePl: '12–16 lat · Wielki Finał',
    ageBadgeEn: 'Ages 12–16 · Grand Finale',
    titlePl: 'Misja 16: Wielki Finał Młodego Twórcy Gier — Pełny Silnik Obby i Publikacja!',
    titleEn: 'Mission 16: Junior Game Creator Grand Finale — Full Obby Engine & Publishing!',
    subtitlePl:
      'Połącz wszystkie poznane mechaniki (Księżycową Grawitację, Lawę, Migający Most, Super-Skok i 5 Monet) i zdobądź tytuł Junior Game Developera!',
    subtitleEn:
      'Combine every mechanic you learned (Moon Gravity, Lava, Blinking Bridge, Super-Jump, and 5 Coins) and earn your Junior Game Developer title!',
    xpReward: 180,
    durationMinutes: 20,
    storyIntroPl:
      'Gratulacje! Dotarłeś do Wielkiego Finału Akademii Junior & Roblox! Czas uruchomić wszystkie systemy swojego silnika gry jednocześnie: włącz Kosmiczną Grawitację (0.65x), Pułapkę z Lawy, Znikający Most, Super-Skok (min. 95) oraz 5 Złotych Monet, a następnie przejdź całą trasę do Złotego Pucharu!',
    storyIntroEn:
      'Congratulations! You have reached the Grand Finale of the Junior & Roblox Academy! Time to engage every system of your game engine at once: enable Moon Gravity (0.65x), Lava Trap, Vanishing Bridge, Super-Jump (95+), and 5 Gold Coins, then beat the entire course to claim the Golden Trophy!',
    kidAnalogyPl:
      'Teraz jesteś Dyrektorem Gry (Game Directorem)! Wszystkie klocki i skrypty Luau, które poznałeś w poprzednich 15 misjach, współpracują ze sobą jak jedna wielka orkiestra!',
    kidAnalogyEn:
      'Now you are the Game Director! Every block and Luau script you mastered across the previous 15 missions works together like one big orchestra!',
    kidGlossary: [
      {
        term: 'Publish to Roblox',
        meaningPl: 'Opcja w menu File -> Publish to Roblox, która zapisuje Twoją grę w chmurze, aby mogli w nią zagrać znajomi.',
        meaningEn: 'The File -> Publish to Roblox menu option that saves your game to the cloud so friends can play.',
      },
      {
        term: 'Game Director (Twórca Gry)',
        meaningPl: 'Osoba, która projektuje zasady, fizykę, przeszkody i nagrody w grze komputerowej.',
        meaningEn: 'The creator who designs the rules, physics, hazards, and rewards of a video game.',
      },
      {
        term: 'Bezpieczeństwo w Sieci',
        meaningPl: 'Nigdy nie podawaj nikomu swojego hasła do Robloxa ani danych osobowych w skryptach gry!',
        meaningEn: 'Never share your Roblox password or personal info with anyone or inside game scripts!',
      },
    ],
    commonMistakeKidPl:
      'Sprawdź przed skokiem, czy WSZYSTKIE 4 przełączniki na dole są aktywne: Lawa (WŁ.), Most (Miga), Kosmos (0.65x) oraz Monety (5 szt.)!',
    commonMistakeKidEn:
      'Before jumping, check that ALL 4 bottom switches are active: Lava (ON), Bridge (Blinking), Space (0.65x), and Coins (5)!',
    parentTipPl:
      'Ukończenie wszystkich 16 misji oznacza, że dziecko opanowało fundamenty logiki programowania: zmienne, typy danych, warunki if/else, zdarzenia, pętle while oraz podstawy fizyki 2D/3D.',
    parentTipEn:
      'Completing all 16 missions means your child has mastered core coding fundamentals: variables, data types, if/else conditions, events, while loops, and 2D/3D physics.',
    goalDescriptionPl:
      'Włącz jednocześnie: Grawitację Księżycową (<= 0.75), Pułapkę z Lawy, Znikający Most, Siłę Skoku >= 90 oraz 5 Złotych Monet!',
    goalDescriptionEn:
      'Enable simultaneously: Moon Gravity (<= 0.75), Lava Trap, Vanishing Bridge, JumpPower >= 90, and 5 Gold Coins!',
    starterLuauCode: `-- Misja 16: WIELKI FINAŁ — Włącz pełny silnik gry Obby!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.JumpPower = 95
humanoid.WalkSpeed = 32
workspace.GravityScale = 1.0
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.Enabled = false
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Misja 16: WIELKI FINAŁ — Pełny Silnik Kosmicznego Obby!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.JumpPower = 95
humanoid.WalkSpeed = 32
workspace.GravityScale = 0.65
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.Enabled = true
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'rose',
      jumpPower: 95,
      walkSpeed: 32,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.gravityScale <= 0.75 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled &&
        config.coinsGoal >= 5 &&
        config.jumpPower >= 90,
      hintPl:
        'Włącz Grawitację Księżycową (0.65x), Pułapkę z Lawy (WŁ.), Znikający Most (Miga), Skok >= 95 oraz 5 monet!',
      hintEn:
        'Enable Moon Gravity (0.65x), Lava Trap (ON), Vanishing Bridge (Blinking), JumpPower >= 95, and 5 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak bezpiecznie opublikować własną grę w Roblox Studio?',
        titleEn: 'How to safely publish your own game in Roblox Studio?',
        narrationPl:
          'W Roblox Studio kliknij File -> Publish to Roblox. Nadaj grze fajną nazwę (np. „Kosmiczne Obby Mistrza”) i ustaw uprawnienia dla znajomych (Friends) w zakładce Game Settings -> Permissions!',
        narrationEn:
          'In Roblox Studio click File -> Publish to Roblox. Give your game a cool title and set permissions to Friends in Game Settings -> Permissions!',
        robloxStudioPath: 'File -> Publish to Roblox -> Game Settings',
        highlightCode: '-- Gratulacje! Twoja gra Obby jest gotowa do publikacji!',
      },
      {
        stepNumber: 2,
        durationSec: 30,
        titlePl: 'Zasada Bezpieczeństwa Młodego Twórcy Gier',
        titleEn: 'Safety Rule for Young Game Creators',
        narrationPl:
          'Pamiętaj: prawdziwi programiści nigdy nie używają podejrzanych darmowych skryptów z nieznanych źródeł i nigdy nie podają swojego hasła w grze. Twórz własny, bezpieczny kod!',
        narrationEn:
          'Remember: real programmers never paste suspicious scripts from unknown sources and never share their password inside a game. Build your own clean code!',
        robloxStudioPath: 'ServerScriptService -> GameManager',
        highlightCode: 'workspace.GravityScale = 0.65\nworkspace.GameRules.CoinsGoal = 5',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio przetestuj jeszcze raz całą swoją mapę od startu do mety (przycisk Play / F5).',
      'Kliknij w górnym menu File -> Publish to Roblox, wpisz nazwę swojej gry i kliknij Create.',
      'W Game Settings -> Permissions możesz wybrać „Friends”, aby zaprosić kolegów i rodzinę do wspólnej gry na Twojej mapie!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, playtest your entire map from start to finish one last time (Play / F5).',
      'Click File -> Publish to Roblox in the top menu, enter a name for your game, and click Create.',
      'In Game Settings -> Permissions, select "Friends" to invite your friends and family to play on your map!',
    ],
    quiz: {
      questionPl:
        'Jaka jest najważniejsza zasada bezpieczeństwa każdego młodego twórcy gier w Roblox Studio?',
      questionEn:
        'What is the most important safety rule for every young game creator in Roblox Studio?',
      optionsPl: [
        'Nigdy nie podawać nikomu swojego hasła i pisać własne, sprawdzone skrypty zamiast wklejać podejrzane modele z wirusami',
        'Ustawiać zawsze grawitację na zero',
        'Kasować wszystkie puchary z mapy',
        'Nie zapisywać projektu na dysku',
      ],
      optionsEn: [
        'Never share your password with anyone and write your own trusted scripts instead of pasting suspicious models',
        'Always set gravity to zero',
        'Delete all trophies from the map',
        'Never save your project',
      ],
      correctIndex: 0,
      explanationPl:
        'Brawo, Mistrzu! Bezpieczeństwo konta i pisanie własnego, zrozumiałego kodu to podstawa każdego prawdziwego programisty!',
      explanationEn:
        'Bravo, Champion! Account security and writing your own clean code is the foundation of every real programmer!',
    },
  },
  {
    id: 'jr-blocks-5',
    trackId: 'blocks_7_10',
    order: 17,
    ageBadgePl: '7–10 lat · Klocki & Złoty Most',
    ageBadgeEn: 'Ages 7–10 · Blocks & Golden Bridge',
    titlePl: "Tęczowy most",
    titleEn: "Rainbow bridge",
    subtitlePl:
      'Połącz złoty kolor platform, migający most i 4 monety w jedno wielkie wyzwanie na zakończenie Poziomu 1!',
    subtitleEn:
      'Combine golden platforms, a blinking bridge, and 4 coins into one big Level 1 challenge!',
    xpReward: 110,
    durationMinutes: 10,
    storyIntroPl:
      'Chcesz zbudować poziom jak z najlepszych gier przygodowych? Pokoloruj klocki na Złoty Pomarańcz (Bright yellow), włącz Znikający Most i rozmieść 4 monety na trasie do pucharu!',
    storyIntroEn:
      'Want to build a stage like top adventure games? Paint the blocks Golden Orange (Bright yellow), turn on the Vanishing Bridge, and place 4 coins along the route to the trophy!',
    kidAnalogyPl:
      'To jak budowanie ruchomego mostu zwodzonego w zamku z klocków LEGO! Musisz wyczuć moment, kiedy most jest twardy, i przeskoczyć po złote monety.',
    kidAnalogyEn:
      'It is like building a moving drawbridge in a LEGO castle! You have to time the moment when the bridge is solid and jump across for the gold coins.',
    kidGlossary: [
      {
        term: 'Timing (Wyczucie czasu)',
        meaningPl: 'Umiejętność skoku dokładnie w tej sekundzie, kiedy znikający most pojawia się na planszy.',
        meaningEn: 'Jumping at the exact second when the vanishing bridge reappears on the board.',
      },
      {
        term: 'Level Design (Projektowanie poziomów)',
        meaningPl: 'Planowanie, gdzie postawić klocki, monety i przeszkody, aby gra była ciekawa i sprawiedliwa.',
        meaningEn: 'Planning where to place blocks, coins, and obstacles so the game is fun and fair.',
      },
      {
        term: 'CanCollide = false',
        meaningPl: 'Tryb ducha dla klocka — most jest widoczny lub półprzezroczysty, ale postać przez niego przelatuje.',
        meaningEn: 'Ghost mode for a block — the bridge is translucent and characters pass right through it.',
      },
    ],
    commonMistakeKidPl:
      'Upewnij się, że wybrałeś Złoty Pomarańcz, włączyłeś „🌉 Most: Miga” i ustawiłeś liczbę monet na minimum 4!',
    commonMistakeKidEn:
      'Make sure you selected Golden Orange, enabled "🌉 Bridge: Blinking", and set the coins count to at least 4!',
    parentTipPl:
      'Dziecko ćwiczy łączenie trzech niezależnych parametrów stanu gry (kolor obiektu, stan logiczny kolizji i licznik celów) w jeden spójny projekt.',
    parentTipEn:
      'Your child practices combining three independent game state parameters (object color, boolean collision state, and goal counter) into one cohesive design.',
    goalDescriptionPl:
      'Ustaw kolor platform na Złoty Pomarańcz (Bright yellow), włącz Znikający Most (CanCollide = false) oraz ustaw cel minimum 4 monet (CoinsGoal >= 4).',
    goalDescriptionEn:
      'Set platform color to Golden Orange (Bright yellow), enable Vanishing Bridge (CanCollide = false), and set CoinsGoal >= 4.',
    starterLuauCode: `-- Misja 17: Złoty Most Mistrza!
workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
workspace.VanishingBridge.CanCollide = true
workspace.GameRules.CoinsGoal = 2`,
    solutionLuauCode: `-- Misja 17: Złoty Most Mistrza gotowy!
workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")
workspace.VanishingBridge.CanCollide = false
workspace.GameRules.CoinsGoal = 4`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 90,
      walkSpeed: 24,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'amber' &&
        config.vanishingBridgeEnabled &&
        config.coinsGoal >= 4,
      hintPl:
        'Wybierz Złoty Pomarańcz, włącz „🌉 Most: Miga” i ustaw minimum 4 monety (4 lub 5)!',
      hintEn:
        'Select Golden Orange, enable "🌉 Bridge: Blinking", and set at least 4 coins (4 or 5)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 22,
        titlePl: 'Łączenie koloru i ruchomej przeszkody',
        titleEn: 'Combining color and a moving obstacle',
        narrationPl:
          'Prawdziwy projektant poziomów (Level Designer) używa kolorów, aby ostrzec gracza! Złoty kolor wskazuje drogę do skarbu, a migający most dodaje emocji.',
        narrationEn:
          'A real Level Designer uses colors to guide the player! Golden blocks point toward treasure while the blinking bridge adds excitement.',
        robloxStudioPath: 'Workspace -> VanishingBridge',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")',
      },
      {
        stepNumber: 2,
        durationSec: 22,
        titlePl: 'Ustawienie 4 monet nad znikającym mostem',
        titleEn: 'Placing 4 coins above the vanishing bridge',
        narrationPl:
          'Zmień CoinsGoal na 4 i włącz migający most. Teraz gracz musi poczekać, aż most stanie się twardy, zanim pobiegnie po monety!',
        narrationEn:
          'Change CoinsGoal to 4 and enable the blinking bridge. Now the player must wait until the bridge becomes solid before sprinting for the coins!',
        robloxStudioPath: 'Workspace -> GameRules -> CoinsGoal',
        highlightCode: 'workspace.VanishingBridge.CanCollide = false\nworkspace.GameRules.CoinsGoal = 4',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio pokoloruj główne platformy na „Bright yellow” (złoty żółty).',
      'Dodaj klocek „VanishingBridge” ze skryptem przełączającym CanCollide co 2 sekundy.',
      'Rozmieść 4 złote monety nad mostem i przetestuj przejście poziomu (Play / F5)!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, color the main platforms "Bright yellow".',
      'Add a "VanishingBridge" part with a script toggling CanCollide every 2 seconds.',
      'Place 4 gold coins across the bridge and playtest the stage (Play / F5)!',
    ],
    quiz: {
      questionPl:
        'Która właściwość klocka w Roblox Studio decyduje o tym, czy postać może na nim stanąć, czy przelatuje przez niego jak duch?',
      questionEn:
        'Which block property in Roblox Studio controls whether a character can stand on it or falls right through it like a ghost?',
      optionsPl: ['CanCollide', 'BrickColor', 'WalkSpeed', 'CoinsGoal'],
      optionsEn: ['CanCollide', 'BrickColor', 'WalkSpeed', 'CoinsGoal'],
      correctIndex: 0,
      explanationPl:
        'Super! CanCollide = true oznacza twardy klocek, a CanCollide = false wyłącza kolizję.',
      explanationEn:
        'Awesome! CanCollide = true makes a block solid, while CanCollide = false turns off collision.',
    },
  },
  {
    id: 'jr-roblox-5',
    trackId: 'roblox_10_14',
    order: 18,
    ageBadgePl: '10–14 lat · Checkpointy & Spawn',
    ageBadgeEn: 'Ages 10–14 · Checkpoints & Respawn',
    titlePl: 'Misja 18: System Punktów Kontrolnych (Checkpoints) i Bezpieczny Odrodzenie',
    titleEn: 'Mission 18: Checkpoint System & Safe Respawn',
    subtitlePl:
      'Zaprogramuj punkty zapisu trasy (Checkpoints), aby po wpadnięciu do lawy gracz odradzał się blisko mety!',
    subtitleEn:
      'Program stage Checkpoints so falling into lava respawns the player near the finish line!',
    xpReward: 120,
    durationMinutes: 12,
    storyIntroPl:
      'W długiej grze Obby nikt nie lubi wracać na sam początek po jednym błędzie! Dlatego w Roblox Studio tworzymy świecące płytki `SpawnLocation` (Checkpointy) i zapisujemy numer etapu (`Stage`) w `leaderstats`. Włącz lawę, ustaw Szmaragdową Zieleń checkpointu i skok na min. 95!',
    storyIntroEn:
      'In a long Obby game, nobody likes restarting from stage 1 after a single slip! That is why in Roblox Studio we create glowing `SpawnLocation` pads (Checkpoints) and save the player’s `Stage` in `leaderstats`. Enable lava, set Emerald Green checkpoints, and JumpPower >= 95!',
    kidAnalogyPl:
      'Checkpoint to jak zakładka w książce albo łóżko w Minecrafcie! Kiedy dotkniesz zielonej płytki, gra zapamiętuje: „Od teraz w razie wypadku odradzaj gracza tutaj!”.',
    kidAnalogyEn:
      'A Checkpoint is like a bookmark in a book or a bed in Minecraft! When you touch the green pad, the game remembers: "From now on, respawn the player right here!"',
    kidGlossary: [
      {
        term: 'SpawnLocation (Punkt Odrodzenia)',
        meaningPl: 'Specjalna płytka w Roblox Studio, na której pojawia się postać gracza po starcie gry lub po utracie zdrowia.',
        meaningEn: 'A special pad in Roblox Studio where the player character spawns when joining or after losing health.',
      },
      {
        term: 'player.RespawnLocation',
        meaningPl: 'Właściwość w Luau przypisująca graczowi nowy punkt kontrolny po dotknięciu płytki Checkpoint.',
        meaningEn: 'The Luau property that assigns a player a new checkpoint pad after touching it.',
      },
      {
        term: 'Stage (Etap)',
        meaningPl: 'Numer aktualnego poziomu na tablicy wyników leaderstats (np. Stage 1, Stage 2, Stage 3).',
        meaningEn: 'The current stage number on the leaderstats scoreboard (e.g. Stage 1, Stage 2, Stage 3).',
      },
    ],
    commonMistakeKidPl:
      'Włącz Pułapkę z Lawy (CanTouch = true), ustaw kolor Szmaragdowa Zieleń (Bright green) oraz Siłę Skoku na minimum 95!',
    commonMistakeKidEn:
      'Turn on the Lava Trap (CanTouch = true), set Emerald Green (Bright green), and JumpPower to at least 95!',
    parentTipPl:
      'Uczeń poznaje zarządzanie stanem sesji gracza (przypisywanie referencji obiektu `player.RespawnLocation = checkpointPart` w reakcji na zdarzenie `Touched`).',
    parentTipEn:
      'Your student learns player session state management (assigning object references `player.RespawnLocation = checkpointPart` in response to a `Touched` event).',
    goalDescriptionPl:
      'Skonfiguruj zielony Checkpoint nad lawą: ustaw kolor Szmaragdowa Zieleń (Bright green), włącz Pułapkę z Lawy oraz ustaw JumpPower >= 95.',
    goalDescriptionEn:
      'Configure the green Checkpoint above the lava: set Emerald Green (Bright green), enable Lava Trap, and set JumpPower >= 95.',
    starterLuauCode: `-- Misja 18: Zielony Checkpoint i Pułapka z Lawy!
local checkpoint = workspace.ObbyPart
local humanoid = game.Players.LocalPlayer.Character.Humanoid

checkpoint.BrickColor = BrickColor.new("Bright blue")
workspace.LavaBlock.CanTouch = false
humanoid.JumpPower = 60`,
    solutionLuauCode: `-- Misja 18: Zielony Checkpoint zapisuje postęp nad Lawą!
local checkpoint = workspace.ObbyPart
local humanoid = game.Players.LocalPlayer.Character.Humanoid

checkpoint.BrickColor = BrickColor.new("Bright green")
workspace.LavaBlock.CanTouch = true
humanoid.JumpPower = 95`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 60,
      walkSpeed: 24,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'emerald' &&
        config.lavaDamageEnabled &&
        config.jumpPower >= 95,
      hintPl:
        'Ustaw kolor Szmaragdowa Zieleń (Bright green), włącz Pułapkę z Lawy oraz ustaw Siłę Skoku na minimum 95!',
      hintEn:
        'Set Emerald Green color (Bright green), enable Lava Trap, and set JumpPower to at least 95!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Jak działa SpawnLocation w Roblox Studio?',
        titleEn: 'How does SpawnLocation work in Roblox Studio?',
        narrationPl:
          'W zakładce Model kliknij przycisk Spawn, aby wstawić płytkę odrodzenia. Gdy zmienisz jej kolor na zielony po dotknięciu, gracz od razu wie, że zapisał etap!',
        narrationEn:
          'In the Model tab, click Spawn to insert a respawn pad. Changing its color to green when touched immediately tells the player their progress is saved!',
        robloxStudioPath: 'Model -> Spawn (SpawnLocation)',
        highlightCode: 'checkpoint.BrickColor = BrickColor.new("Bright green")',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Zapisywanie RespawnLocation dla gracza',
        titleEn: 'Saving RespawnLocation for the player',
        narrationPl:
          'W skrypcie płytki po wykryciu gracza ustawiamy player.RespawnLocation = checkpoint. Od tej chwili nawet skok do lawy odrodzi gracza na tym etapie!',
        narrationEn:
          'In the pad script, after detecting the player we set player.RespawnLocation = checkpoint. From then on, even falling into lava respawns them right there!',
        robloxStudioPath: 'Workspace -> Checkpoint -> Script',
        highlightCode: 'player.RespawnLocation = checkpoint',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio otwórz zakładkę Model na górnym pasku i kliknij ikonę „Spawn” (SpawnLocation).',
      'Umieść płytkę SpawnLocation za trudną przeszkodą z lawy i nazwij ją „Checkpoint2”.',
      'Dodaj do niej Script, który po dotknięciu ustawia `player.RespawnLocation = script.Parent` oraz zmienia kolor płytki na „Bright green”!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, open the Model tab on the top ribbon and click "Spawn" (SpawnLocation).',
      'Place the SpawnLocation pad past a tough lava obstacle and name it "Checkpoint2".',
      'Add a Script inside it that sets `player.RespawnLocation = script.Parent` on touch and colors the pad "Bright green"!',
    ],
    quiz: {
      questionPl:
        'Jak nazywa się specjalny obiekt w Roblox Studio, na którym gracz pojawia się po wejściu do gry lub po odrodzeniu?',
      questionEn:
        'What is the special object in Roblox Studio where a player appears when joining the game or respawning?',
      optionsPl: ['SpawnLocation', 'ParticleEmitter', 'PointLight', 'ClickDetector'],
      optionsEn: ['SpawnLocation', 'ParticleEmitter', 'PointLight', 'ClickDetector'],
      correctIndex: 0,
      explanationPl:
        'Dokładnie tak! Obiekt SpawnLocation służy jako punkt startowy oraz jako punkty kontrolne (Checkpointy) na trasie Obby.',
      explanationEn:
        'Spot on! SpawnLocation serves as the starting pad and as stage Checkpoints along an Obby course.',
    },
  },
  {
    id: 'jr-arcade-5',
    trackId: 'arcade_12_16',
    order: 19,
    ageBadgePl: '11–15 lat · Odrzut & Wiatr',
    ageBadgeEn: 'Ages 11–15 · Boost Pads & Wind',
    titlePl: 'Misja 19: Kosmiczna Katapulta i Płytki Przyspieszenia (Speed Pads)',
    titleEn: 'Mission 19: Space Catapult & Turbo Speed Pads',
    subtitlePl:
      'Połącz maksymalny odrzut skoku (JumpPower >= 105), turbo-bieg (WalkSpeed >= 34) i księżycową grawitację!',
    subtitleEn:
      'Combine maximum catapult jump (JumpPower >= 105), turbo sprint (WalkSpeed >= 34), and moon gravity!',
    xpReward: 130,
    durationMinutes: 14,
    storyIntroPl:
      'W grach wyścigowych i zręcznościowych na Robloxie często spotkasz świecące strzałki na podłodze — gdy na nie nadepniesz, postać wystrzeliwuje jak z katapulty! Ustaw w symulatorze Grawitację Księżycową (`0.65`), Katapultę Skoku (`JumpPower >= 105`) oraz Turbo-Sprint (`WalkSpeed >= 34`)!',
    storyIntroEn:
      'In racing and arcade Roblox games, you often see glowing arrows on the floor — step on them and your character launches like a catapult! Set Moon Gravity (`0.65`), Catapult Jump (`JumpPower >= 105`), and Turbo Sprint (`WalkSpeed >= 34`)!',
    kidAnalogyPl:
      'Płytka przyspieszenia (Speed Pad) działa jak ruchomy chodnik na lotnisku połączony z trampoliną! Gdy na nią staniesz, gra na chwilę podwaja Twoje WalkSpeed i JumpPower.',
    kidAnalogyEn:
      'A Speed Pad works like a moving airport walkway combined with a trampoline! When you step on it, the game temporarily doubles your WalkSpeed and JumpPower.',
    kidGlossary: [
      {
        term: 'Speed Pad (Płytka Turbo)',
        meaningPl: 'Klocek na podłodze, który po dotknięciu zwiększa szybkość biegu gracza (np. WalkSpeed = 36).',
        meaningEn: 'A floor pad that boosts the player’s running speed on touch (e.g. WalkSpeed = 36).',
      },
      {
        term: 'Jump Pad (Katapulta)',
        meaningPl: 'Płytka ustawiająca bardzo wysokie JumpPower (np. 105 lub 115), dzięki czemu przeskakujesz wielkie przepaście.',
        meaningEn: 'A pad that sets very high JumpPower (e.g. 105 or 115) so you can leap across huge gaps.',
      },
      {
        term: 'Vector3 (Wektor 3D)',
        meaningPl: 'Trzy liczby (X, Y, Z) określające kierunek i siłę w świecie 3D: w bok (X), w górę (Y) i do przodu (Z).',
        meaningEn: 'Three numbers (X, Y, Z) defining direction and force in a 3D world: sideways (X), up (Y), and forward (Z).',
      },
    ],
    commonMistakeKidPl:
      'Sprawdź wszystkie trzy parametry: JumpPower minimum 105, WalkSpeed minimum 34 oraz Grawitacja Księżycowa (0.65x)!',
    commonMistakeKidEn:
      'Check all three parameters: JumpPower at least 105, WalkSpeed at least 34, and Moon Gravity (0.65x)!',
    parentTipPl:
      'Uczeń poznaje pojęcie wektorów sił i prędkości w przestrzeni oraz wpływ wielu mnożników fizycznych jednocześnie na trajektorię lotu.',
    parentTipEn:
      'Your student explores velocity vectors and how multiple concurrent physics multipliers affect flight trajectory.',
    goalDescriptionPl:
      'Zaprogramuj Kosmiczną Katapultę: ustaw JumpPower >= 105, WalkSpeed >= 34 oraz Grawitację Księżycową (GravityScale <= 0.75).',
    goalDescriptionEn:
      'Program the Space Catapult: set JumpPower >= 105, WalkSpeed >= 34, and Moon Gravity (GravityScale <= 0.75).',
    starterLuauCode: `-- Misja 19: Kosmiczna Katapulta i Płytka Turbo!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.JumpPower = 70
humanoid.WalkSpeed = 16
workspace.GravityScale = 1.0`,
    solutionLuauCode: `-- Misja 19: Kosmiczna Katapulta aktywowana!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.JumpPower = 110
humanoid.WalkSpeed = 36
workspace.GravityScale = 0.65`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 70,
      walkSpeed: 16,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.jumpPower >= 105 &&
        config.walkSpeed >= 34 &&
        config.gravityScale <= 0.75,
      hintPl:
        'Ustaw Siłę Skoku na minimum 105, Szybkość Biegu na minimum 34 oraz włącz Grawitację Księżycową (0.65x)!',
      hintEn:
        'Set JumpPower to at least 105, WalkSpeed to at least 34, and enable Moon Gravity (0.65x)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Tworzenie płytki katapulty (Jump Pad)',
        titleEn: 'Creating a Jump Pad catapult',
        narrationPl:
          'Kiedy gracz staje na żółto-niebieskiej płytce katapulty, nasz skrypt podnosi JumpPower do 110. W połączeniu z niską grawitacją możesz przelecieć nad całą planszą!',
        narrationEn:
          'When a player steps on the catapult pad, our script raises JumpPower to 110. Combined with low gravity, you can soar across the whole stage!',
        robloxStudioPath: 'Workspace -> JumpPad -> Script',
        highlightCode: 'humanoid.JumpPower = 110\nhumanoid.WalkSpeed = 36',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Trajektoria lotu w przestrzeni kosmicznej',
        titleEn: 'Flight trajectory in outer space',
        narrationPl:
          'Ponieważ WalkSpeed wynosi 36, a GravityScale = 0.65, Twoja postać leci długim, łagodnym łukiem jak rakieta kosmiczna!',
        narrationEn:
          'Because WalkSpeed is 36 and GravityScale = 0.65, your character flies in a long, smooth arc like a space rocket!',
        robloxStudioPath: 'Workspace -> Gravity',
        highlightCode: 'workspace.GravityScale = 0.65',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio stwórz jasnoniebieski klocek na ziemi i nazwij go „TurboJumpPad”.',
      'Dodaj do niego Script z obsługą zdarzenia `Touched`, który ustawia `humanoid.JumpPower = 110` i `humanoid.WalkSpeed = 36`.',
      'Po `task.wait(4)` przywróć standardowe wartości (`JumpPower = 50`, `WalkSpeed = 16`), aby bonus trwał dokładnie 4 sekundy!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, create a bright cyan floor block and name it "TurboJumpPad".',
      'Add a Script with a `Touched` event that sets `humanoid.JumpPower = 110` and `humanoid.WalkSpeed = 36`.',
      'After `task.wait(4)`, restore default values (`JumpPower = 50`, `WalkSpeed = 16`) so the boost lasts 4 seconds!',
    ],
    quiz: {
      questionPl:
        'Co reprezentuje obiekt Vector3.new(X, Y, Z) w trójwymiarowym świecie Roblox Studio?',
      questionEn:
        'What does Vector3.new(X, Y, Z) represent in the 3D world of Roblox Studio?',
      optionsPl: [
        'Współrzędne lub rozmiar w trzech wymiarach: szerokość/bok (X), wysokość/góra (Y) oraz głębokość/przód (Z)',
        'Nazwę trzech graczy na serwerze',
        'Trzy kolory tęczy',
        'Hasło do konta gracza',
      ],
      optionsEn: [
        'Coordinates or size across three dimensions: width/sideways (X), height/up (Y), and depth/forward (Z)',
        'The names of three players on the server',
        'Three colors of the rainbow',
        'The player account password',
      ],
      correctIndex: 0,
      explanationPl:
        'Doskonale! Oś Y w Roblox Studio zawsze wskazuje górę/dół (wysokość), a osie X oraz Z boki i przód/tył.',
      explanationEn:
        'Spot on! The Y axis in Roblox Studio always points up/down (height), while X and Z control sideways and forward/backward.',
    },
  },
  {
    id: 'jr-tycoon-5',
    trackId: 'tycoon_13_16',
    order: 20,
    ageBadgePl: '12–16 lat · VIP & Drzwi Tycoon',
    ageBadgeEn: 'Ages 12–16 · VIP Door & Tycoon Security',
    titlePl: 'Misja 20: Laserowe Drzwi VIP i Skarbiec Fabryki Tycoon',
    titleEn: 'Mission 20: VIP Laser Door & Tycoon Factory Vault',
    subtitlePl:
      'Zbuduj w swojej fabryce Tycoon laserową barierę oraz skarbiec na 5 złotych monet z neonowym stylem!',
    subtitleEn:
      'Build a laser barrier and a 5-gold-coin vault with neon styling inside your Tycoon factory!',
    xpReward: 140,
    durationMinutes: 14,
    storyIntroPl:
      'Każda baza w grach typu Tycoon na Robloxie ma tzw. Laserowe Drzwi (Owner Door), które wpuszczają tylko właściciela fabryki, a intruzom zabierają zdrowie! Włącz w symulatorze Laserową Lawę, ustaw Neonowy Błękit (`Cyan`) bazy oraz maksymalny skarbiec 5 monet!',
    storyIntroEn:
      'Every base in Roblox Tycoon games has a Laser Owner Door that lets the factory owner pass while stopping intruders! Enable the Laser Lava hazard, set Neon Cyan (`Cyan`) base color, and configure a 5-coin vault!',
    kidAnalogyPl:
      'Drzwi właściciela (Owner Door) w Tycoonie działają jak czytnik karty magnetycznej w hotelu! Skrypt sprawdza: `if player.Name == OwnerName then` otwórz przejście, `else` włącz alarm laserowy!',
    kidAnalogyEn:
      'An Owner Door in a Tycoon game works like a hotel keycard reader! The script checks: `if player.Name == OwnerName then` open the gate, `else` trigger the laser defense!',
    kidGlossary: [
      {
        term: 'Owner Door (Drzwi Właściciela)',
        meaningPl: 'Bariera w grze Tycoon, która sprawdza nick gracza i przepuszcza tylko właściciela danej bazy.',
        meaningEn: 'A barrier in a Tycoon game that checks the player’s username and only lets the base owner pass.',
      },
      {
        term: 'Operator == oraz ~= ',
        meaningPl: 'W języku Luau `==` oznacza „jest równe”, a `~=` oznacza „jest różne od” (np. `player ~= owner`).',
        meaningEn: 'In Luau, `==` means "is equal to", while `~=` means "is NOT equal to" (e.g. `player ~= owner`).',
      },
      {
        term: 'StringValue / ObjectValue',
        meaningPl: 'Obiekt przechowujący w bazie Tycoon informację o tym, który gracz jest aktualnie jej właścicielem.',
        meaningEn: 'An object storing which player currently owns a specific Tycoon base.',
      },
    ],
    commonMistakeKidPl:
      'Ustaw kolor platform na Neonowy Błękit (Cyan), włącz Pułapkę z Lawy (WŁ.) oraz ustaw cel 5 monet!',
    commonMistakeKidEn:
      'Set platform color to Neon Cyan (Cyan), enable Lava Trap (ON), and set the goal to 5 coins!',
    parentTipPl:
      'Uczeń poznaje operatory porównania w języku Luau (`==` oraz unikalny dla Lua/Luau operator nierówności `~=`) wykorzystywane do autoryzacji dostępu w grze.',
    parentTipEn:
      'Your student learns Luau comparison operators (`==` and Lua/Luau’s unique inequality operator `~=`) used for access control in games.',
    goalDescriptionPl:
      'Zabezpiecz Skarbiec Tycoon: ustaw kolor Neonowy Błękit (Cyan), włącz Pułapkę z Lawy (CanTouch = true) oraz ustaw CoinsGoal = 5.',
    goalDescriptionEn:
      'Secure the Tycoon Vault: set Neon Cyan color (Cyan), enable Lava Trap (CanTouch = true), and set CoinsGoal = 5.',
    starterLuauCode: `-- Misja 20: Laserowe Drzwi i Skarbiec Tycoon!
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
workspace.LavaBlock.CanTouch = false
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Misja 20: Skarbiec Tycoon zabezpieczony!
workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
workspace.LavaBlock.CanTouch = true
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'cyan' &&
        config.lavaDamageEnabled &&
        config.coinsGoal >= 5,
      hintPl:
        'Wybierz kolor Neonowy Błękit (Cyan), włącz Pułapkę z Lawy (WŁ.) i ustaw 5 monet!',
      hintEn:
        'Select Neon Cyan color (Cyan), turn on Lava Trap (ON), and set 5 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Sprawdzanie właściciela bazy: if player ~= owner then',
        titleEn: 'Checking base ownership: if player ~= owner then',
        narrationPl:
          'W języku Luau znak tyldy i równości (~=) oznacza „nie równa się”. Jeśli gracz dotykający drzwi NIE jest właścicielem bazy, drzwi blokują wejście!',
        narrationEn:
          'In Luau, tilde-equals (~=) means "not equal to". If the player touching the door is NOT the base owner, the laser blocks them!',
        robloxStudioPath: 'Workspace -> TycoonBase -> LaserDoor',
        highlightCode: 'if player.Name ~= ownerName then\n  humanoid.Health = 0\nend',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Skarbiec na 5 złotych monet',
        titleEn: '5-Gold-Coin Tycoon Vault',
        narrationPl:
          'Ustawiamy CoinsGoal = 5 i kolor bazy na Cyan. Teraz przeskocz nad laserową pułapką i zbierz pełny skarbiec 5 monet!',
        narrationEn:
          'We set CoinsGoal = 5 and base color to Cyan. Now leap over the laser hazard and collect the full vault of 5 coins!',
        robloxStudioPath: 'Workspace -> TycoonBase -> Vault',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")\nworkspace.GameRules.CoinsGoal = 5',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio stwórz półprzezroczystą barierę (`Transparency = 0.5`, `Material = Neon`) w wejściu do swojej bazy Tycoon.',
      'W skrypcie drzwi zapisz właściciela przy pierwszym dotknięciu: `if owner == nil then owner = player end`.',
      'Dla każdego kolejnego gracza sprawdź `if player ~= owner then humanoid.Health = 0 end`!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, create a semi-transparent barrier (`Transparency = 0.5`, `Material = Neon`) at the entrance of your Tycoon base.',
      'In the door script, record the owner on first touch: `if owner == nil then owner = player end`.',
      'For any other player, check `if player ~= owner then humanoid.Health = 0 end`!',
    ],
    quiz: {
      questionPl:
        'Jak w języku Luau (Roblox Studio) zapisujemy warunek „różne od / nie równa się”?',
      questionEn:
        'How do we write "not equal to" in Luau (Roblox Studio)?',
      optionsPl: ['~=', '===', '<<', '++'],
      optionsEn: ['~=', '===', '<<', '++'],
      correctIndex: 0,
      explanationPl:
        'Brawo! W języku Luau operator `~=` oznacza „nie równa się” (np. `if player ~= owner then`).',
      explanationEn:
        'Bravo! In Luau, the `~=` operator means "not equal to" (e.g. `if player ~= owner then`).',
    },
  },
  {
    id: 'jr-multi-1',
    practice: 'coins',
    trackId: 'multiplayer_13_16',
    order: 21,
    ageBadgePl: '12–16 lat · Zapis w Chmurze',
    ageBadgeEn: 'Ages 12–16 · Cloud DataStore',
    titlePl: 'Misja 21: DataStoreService — Jak Zapisać Monety Gracza na Zawsze w Chmurze!',
    titleEn: 'Mission 21: DataStoreService — Saving Player Coins Forever in the Cloud!',
    subtitlePl:
      'Poznaj `DataStoreService`, dzięki któremu zebrane monety i poziom gracza nie znikają po wyjściu z gry!',
    subtitleEn:
      'Master `DataStoreService` so collected coins and player levels never disappear after leaving the game!',
    xpReward: 145,
    durationMinutes: 15,
    storyIntroPl:
      "Zbierz trzy monety i odzyskaj je po powrocie do gry.",
    storyIntroEn:
      "Collect three coins and recover them when you rejoin.",
    kidAnalogyPl:
      'DataStoreService to jak podpisana szafka szkolna z Twoim unikalnym numerem (UserId)! Kiedy wychodzisz ze szkoły (zamykasz grę), wkładasz monety do szafki (`SetAsync`), a rano po powrocie otwierasz szafkę (`GetAsync`) i wszystko na Ciebie czeka!',
    kidAnalogyEn:
      'DataStoreService is like a personal school locker labeled with your unique ID number (UserId)! When you leave school (close the game), you lock your coins inside (`SetAsync`), and when you return tomorrow you open it (`GetAsync`) and everything is still there!',
    kidGlossary: [
      {
        term: 'DataStoreService',
        meaningPl: 'Usługa chmurowa w Roblox Studio pozwalająca zapisywać i wczytywać postępy graczy między sesjami.',
        meaningEn: 'Roblox Studio’s cloud service for saving and loading player progress across game sessions.',
      },
      {
        term: 'GetAsync / SetAsync',
        meaningPl: 'Dwie najważniejsze komendy sejfu: `GetAsync(userId)` wczytuje dane z chmury, a `SetAsync(userId, coins)` zapisuje dane.',
        meaningEn: 'The two core vault commands: `GetAsync(userId)` loads cloud data and `SetAsync(userId, coins)` saves it.',
      },
      {
        term: 'pcall (Bezpieczne Wywołanie)',
        meaningPl: 'Skrót od „Protected Call” — chroni skrypt, gdyby internet na chwilę zwolnił podczas zapisu do chmury.',
        meaningEn: 'Short for "Protected Call" — protects your script if the internet hiccups while saving to the cloud.',
      },
    ],
    commonMistakeKidPl:
      "Użyj tego samego klucza przy zapisie i odczycie.",
    commonMistakeKidEn:
      "Use the same key to save and load.",
    parentTipPl:
      'Uczeń poznaje fundamenty baz danych NoSQL typu Klucz–Wartość (`Key-Value Store`), asynchroniczny zapis w chmurze oraz obsługę wyjątków sieciowych (`pcall`).',
    parentTipEn:
      'Your student learns the fundamentals of NoSQL Key-Value databases, asynchronous cloud persistence, and network error handling (`pcall`).',
    goalDescriptionPl:
      "Zbierz trzy monety i odzyskaj je po powrocie do gry.",
    goalDescriptionEn:
      "Collect three coins and recover them when you rejoin.",
    starterLuauCode: coinStoreScript.replace('store:SetAsync(tostring(player.UserId), amount)', '-- TODO: SetAsync'),
    solutionLuauCode: coinStoreScript,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (_config, code) => ({
      passed: /\bstore:SetAsync\s*\(/.test(withoutLuauComments(code)),
      hintPl: "Zbierz trzy monety i odzyskaj je po powrocie do gry.",
      hintEn: "Collect three coins and recover them when you rejoin.",
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Otwieranie sejfu: GetDataStore("PlayerCoinsV1")',
        titleEn: 'Opening the cloud vault: GetDataStore("PlayerCoinsV1")',
        narrationPl:
          'Kiedy gracz wchodzi na serwer (PlayerAdded), wywołujemy coinStore:GetAsync(tostring(player.UserId)), aby odczytać z chmury Roblox jego zapisane wcześniej monety!',
        narrationEn:
          'When a player joins the server (PlayerAdded), we call coinStore:GetAsync(tostring(player.UserId)) to load their saved coins from the Roblox cloud!',
        robloxStudioPath: 'ServerScriptService -> DataStoreManager',
        highlightCode: 'local savedCoins = coinStore:GetAsync(tostring(player.UserId)) or 0',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Zapisywanie przy wyjściu: PlayerRemoving + SetAsync',
        titleEn: 'Saving on exit: PlayerRemoving + SetAsync',
        narrationPl:
          'Kiedy gracz opuszcza grę (Players.PlayerRemoving), zapisujemy jego aktualny wynik do chmury za pomocą coinStore:SetAsync(tostring(player.UserId), monety.Value)!',
        narrationEn:
          'When a player leaves the game (Players.PlayerRemoving), we save their current score to the cloud using coinStore:SetAsync(tostring(player.UserId), coins.Value)!',
        robloxStudioPath: 'ServerScriptService -> DataStoreManager',
        highlightCode: 'coinStore:SetAsync(tostring(player.UserId), player.leaderstats.Monety.Value)',
      },
    ],
    robloxStudioStepsPl: [
      "Opublikuj prywatną mapę testową. W jej ustawieniach włącz dostęp Studio do usług API.",
      "Wstaw przykład do Script w ServerScriptService. Uruchom Play, podejdź do PracticeCoin w punkcie (0, 4, 0) i trzy razy użyj przycisku +1.",
      "Odczytaj saldo w Output. Zatrzymaj grę i uruchom ją ponownie z tym samym graczem. Porównaj oba wyniki.",
    ],
    robloxStudioStepsEn: [
      "Publish a private test place and enable Studio access to API services for that place.",
      "Put the example in a Script in ServerScriptService. Press Play, approach PracticeCoin at (0, 4, 0) and activate +1 three times.",
      "Read the balance in Output. Stop and play again as the same player, then compare balances.",
    ],
    quiz: {
      questionPl:
        'Dlaczego w DataStoreService zapisujemy monety pod kluczem `player.UserId` (numer ID), a nie pod nickiem gracza (`player.Name`)?',
      questionEn:
        'Why do we save coins in DataStoreService using `player.UserId` instead of the player’s username (`player.Name`)?',
      optionsPl: [
        'Ponieważ gracz może zmienić swój nick na Robloxie, ale jego numer UserId nigdy się nie zmienia!',
        'Ponieważ Roblox nie pozwala używać liter',
        'Ponieważ UserId zmienia się co 5 minut',
        'Ponieważ nicki są tajne',
      ],
      optionsEn: [
        'Because a player can change their Roblox username, while their numeric UserId never changes!',
        'Because Roblox does not allow letters',
        'Because UserId changes every 5 minutes',
        'Because usernames are secret',
      ],
      correctIndex: 0,
      explanationPl:
        'Strzał w dziesiątkę! Numer `player.UserId` jest stały na całe życie konta, więc gracz nie straci zapisu nawet po zmianie nicku.',
      explanationEn:
        'Bullseye! `player.UserId` is permanent for the lifetime of the account, so players never lose save data even if they change their username.',
    },
  },
  {
    id: 'jr-multi-2',
    trackId: 'multiplayer_13_16',
    order: 22,
    ageBadgePl: '12–16 lat · Klient–Serwer',
    ageBadgeEn: 'Ages 12–16 · RemoteEvents',
    titlePl: 'Misja 22: RemoteEvents — Krótkofalówka między Ekranem Gracza a Serwerem!',
    titleEn: 'Mission 22: RemoteEvents — Walkie-Talkie Between Player Screen & Server!',
    subtitlePl:
      'Dowiedz się, jak działa `ReplicatedStorage` i `RemoteEvent` oraz jak chronić grę przed oszustami (Anti-Cheat)!',
    subtitleEn:
      'Learn how `ReplicatedStorage` and `RemoteEvent` work and how to protect your game from cheaters (Anti-Cheat)!',
    xpReward: 150,
    durationMinutes: 15,
    storyIntroPl:
      'W grach wieloosobowych (Multiplayer) działają dwa rodzaje skryptów: `LocalScript` (na komputerze/telefonie gracza — obsługuje przyciski na ekranie) oraz `Script` (na głównym Serwerze Roblox — rozdaje monety i pilnuje zasad). Żeby przycisk na ekranie poprosił serwer o kupno Turbo-Butów, wysyłamy sygnał przez `RemoteEvent`!',
    storyIntroEn:
      'Multiplayer Roblox games run two kinds of scripts: `LocalScript` (on the player’s device — handles screen buttons) and `Script` (on the main Roblox Server — awards coins and enforces rules). For a screen button to ask the server to buy Turbo Boots, we send a signal through a `RemoteEvent`!',
    kidAnalogyPl:
      'RemoteEvent jest jak krótkofalówka między klientem w restauracji (LocalScript) a kucharzem w kuchni (Server Script)! Klient mówi przez krótkofalówkę: „Poproszę Turbo-Buty!” (`FireServer()`), a kucharz w kuchni sprawdza, czy klient ma monety, i dopiero wtedy wydaje przedmiot!',
    kidAnalogyEn:
      'A RemoteEvent is like a walkie-talkie between a restaurant customer (LocalScript) and the chef in the kitchen (Server Script)! The customer calls on the walkie-talkie: "I’d like Turbo Boots!" (`FireServer()`), and the chef verifies they have enough coins before granting the item!',
    kidGlossary: [
      {
        term: 'RemoteEvent',
        meaningPl: 'Obiekt w folderze ReplicatedStorage służący do przesyłania wiadomości między graczem (Klientem) a Serwerem.',
        meaningEn: 'An object in ReplicatedStorage used to send messages between a player (Client) and the Server.',
      },
      {
        term: 'FireServer() / OnServerEvent',
        meaningPl: 'Gracz wysyła prośbę komendą `FireServer()`, a serwer odbiera ją przez `OnServerEvent:Connect(...)`.',
        meaningEn: 'The player sends a request via `FireServer()`, and the server receives it via `OnServerEvent:Connect(...)`.',
      },
      {
        term: 'Zasada Anti-Cheat (Walidacja na Serwerze)',
        meaningPl: 'Serwer nigdy nie wierzy graczowi na słowo — sam sprawdza w `leaderstats`, czy gracz naprawdę ma dość monet!',
        meaningEn: 'The server never blindly trusts the client — it checks `leaderstats` itself to confirm the player has enough coins!',
      },
    ],
    commonMistakeKidPl:
      'Włącz w symulatorze nagrodę z serwera: WalkSpeed minimum 32, JumpPower minimum 95 oraz kolor Kosmiczny Indygo (Bright blue)!',
    commonMistakeKidEn:
      'Enable the server reward in the simulator: WalkSpeed at least 32, JumpPower at least 95, and Cosmic Indigo (Bright blue)!',
    parentTipPl:
      'Uczeń poznaje architekturę Klient–Serwer (Client–Server Architecture) oraz fundamentalną zasadę cyberbezpieczeństwa: „Never trust the client” (walidacja po stronie serwera).',
    parentTipEn:
      'Your student learns Client–Server Architecture and the core cybersecurity principle: "Never trust the client" (server-side validation).',
    goalDescriptionPl:
      'Odbierz pakiet ulepszeń z Serwera: ustaw kolor Kosmiczny Indygo (Bright blue), WalkSpeed >= 32 oraz JumpPower >= 95.',
    goalDescriptionEn:
      'Receive the Server upgrade package: set Cosmic Indigo (Bright blue), WalkSpeed >= 32, and JumpPower >= 95.',
    starterLuauCode: `-- Misja 22: RemoteEvent (Klient -> Serwer)!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- Serwer zatwierdza zakup: ustaw "Bright blue", WalkSpeed = 34 i JumpPower = 95
workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
humanoid.WalkSpeed = 16
humanoid.JumpPower = 50`,
    solutionLuauCode: `-- Misja 22: Serwer zweryfikował zakup przez RemoteEvent!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.WalkSpeed = 34
humanoid.JumpPower = 95`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 50,
      walkSpeed: 16,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'indigo' &&
        config.walkSpeed >= 32 &&
        config.jumpPower >= 95,
      hintPl:
        'Ustaw kolor Kosmiczny Indygo (Bright blue), Szybkość Biegu >= 32 oraz Siłę Skoku >= 95!',
      hintEn:
        'Set Cosmic Indigo color (Bright blue), WalkSpeed >= 32, and JumpPower >= 95!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Tworzenie RemoteEvent w ReplicatedStorage',
        titleEn: 'Creating a RemoteEvent in ReplicatedStorage',
        narrationPl:
          'W oknie Explorer kliknij plusik (+) przy folderze ReplicatedStorage i dodaj obiekt RemoteEvent o nazwie „BuyUpgradeEvent”. Widzą go zarówno gracze, jak i serwer!',
        narrationEn:
          'In Explorer, click (+) next to ReplicatedStorage and add a RemoteEvent named "BuyUpgradeEvent". Both players and the server can access it!',
        robloxStudioPath: 'ReplicatedStorage -> BuyUpgradeEvent',
        highlightCode: 'ReplicatedStorage.BuyUpgradeEvent:FireServer("TurboBoots")',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Bezpieczne sprawdzanie monet na Serwerze',
        titleEn: 'Securely verifying coins on the Server',
        narrationPl:
          'Serwer odbiera sygnał OnServerEvent(player), sprawdza czy player.leaderstats.Monety.Value >= 3 i dopiero wtedy zwiększa WalkSpeed oraz JumpPower!',
        narrationEn:
          'The server receives OnServerEvent(player), verifies player.leaderstats.Monety.Value >= 3, and only then boosts WalkSpeed and JumpPower!',
        robloxStudioPath: 'ServerScriptService -> ShopServerHandler',
        highlightCode: 'BuyUpgradeEvent.OnServerEvent:Connect(function(player)\n  humanoid.WalkSpeed = 34\nend)',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio kliknij (+) przy `ReplicatedStorage`, dodaj obiekt `RemoteEvent` i nazwij go „BuyUpgradeEvent”.',
      'W przycisku na ekranie (`LocalScript`) wywołaj: `game.ReplicatedStorage.BuyUpgradeEvent:FireServer()`.',
      'W `ServerScriptService` (`Script`) odbierz sygnał przez `OnServerEvent:Connect(function(player) ... end)` i po sprawdzeniu monet nadaj graczowi `WalkSpeed = 34`!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, click (+) next to `ReplicatedStorage`, add a `RemoteEvent`, and name it "BuyUpgradeEvent".',
      'Inside your screen button (`LocalScript`), call: `game.ReplicatedStorage.BuyUpgradeEvent:FireServer()`.',
      'In `ServerScriptService` (`Script`), listen via `OnServerEvent:Connect(function(player) ... end)` and grant `WalkSpeed = 34` after checking their coins!',
    ],
    quiz: {
      questionPl:
        'Dlaczego sprawdzanie, czy gracz ma wystarczająco dużo monet na zakup przedmiotu, musi odbywać się w skrypcie na Serwerze (`ServerScriptService`)?',
      questionEn:
        'Why must checking whether a player has enough coins to buy an item happen inside a Server Script (`ServerScriptService`)?',
      optionsPl: [
        'Aby żaden nieuczciwy gracz nie mógł oszukać gry na swoim komputerze i dać sobie darmowych przedmiotów (ochrona Anti-Cheat)',
        'Ponieważ LocalScript nie zna cyfr',
        'Ponieważ serwer ma ładniejszy kolor',
        'Ponieważ monety ważą za dużo',
      ],
      optionsEn: [
        'So no cheater can manipulate their local device to grant themselves free items (Anti-Cheat protection)',
        'Because LocalScript cannot read numbers',
        'Because the server has a nicer color',
        'Because coins weigh too much',
      ],
      correctIndex: 0,
      explanationPl:
        'Znakomicie! Zasada „Serwer jest sędzią” (Server Authority) to najważniejsza reguła bezpieczeństwa w grach wieloosobowych.',
      explanationEn:
        'Awesome! "Server Authority" is the most important security rule in multiplayer game development.',
    },
  },
  {
    id: 'jr-multi-3',
    trackId: 'multiplayer_13_16',
    order: 23,
    ageBadgePl: '12–16 lat · Drużyny & Teams',
    ageBadgeEn: 'Ages 12–16 · Teams Service',
    titlePl: 'Misja 23: System Drużyn (Teams) — Czerwoni Kontra Zieloni!',
    titleEn: 'Mission 23: Teams Service — Red Team vs. Green Team!',
    subtitlePl:
      'Stwórz drużyny graczy w usłudze `Teams` i przypisz im własne bazy startowe oraz kolory nicków!',
    subtitleEn:
      'Create player teams in the `Teams` service and assign them team bases and colored name tags!',
    xpReward: 145,
    durationMinutes: 14,
    storyIntroPl:
      'W grach typu BedWars, Capture the Flag czy wyścigach drużynowych na Robloxie gracze dzielą się na zespoły (np. Drużyna Szmaragdowa i Drużyna Karmazynowa). W Roblox Studio służy do tego folder `Teams`, który automatycznie koloruje nicki graczy nad głową i na liście graczy!',
    storyIntroEn:
      'In games like BedWars, Capture the Flag, or team races on Roblox, players split into squads (e.g. Emerald Team and Crimson Team). In Roblox Studio, the `Teams` service automatically colors player name tags and leaderboard rows!',
    kidAnalogyPl:
      'Usługa Teams działa jak kolorowe koszulki naWF-ie lub na boisku piłkarskim! Gdy założysz koszulkę z kolorem `TeamColor = BrickColor.new("Bright red")`, Twoja baza (`SpawnLocation`) wpuszcza tylko zawodników z Twojej drużyny!',
    kidAnalogyEn:
      'The Teams service works like colored jerseys in soccer or gym class! Once you wear `TeamColor = BrickColor.new("Bright red")`, your team’s `SpawnLocation` pad spawns only members of your squad!',
    kidGlossary: [
      {
        term: 'game:GetService("Teams")',
        meaningPl: 'Wbudowany system Robloxa zarządzający podziałem graczy na drużyny na tablicy wyników.',
        meaningEn: 'Roblox’s built-in service that organizes players into teams on the scoreboard.',
      },
      {
        term: 'TeamColor',
        meaningPl: 'Kolor przypisany do drużyny (musi pasować do koloru płytki SpawnLocation danej bazy!).',
        meaningEn: 'The BrickColor assigned to a team (must match the team’s SpawnLocation pad color!).',
      },
      {
        term: 'AutoAssignable',
        meaningPl: 'Właściwość `true/false` — gdy jest włączona, Roblox sam równo rozdziela nowych graczy do drużyn.',
        meaningEn: 'A `true/false` property — when enabled, Roblox automatically balances new players across teams.',
      },
    ],
    commonMistakeKidPl:
      'Dołącz do Drużyny Karmazynowych: ustaw kolor platform na Karmazynowy Róż (Bright red), WalkSpeed >= 30 i 4 monety drużynowe!',
    commonMistakeKidEn:
      'Join the Crimson Team: set platform color to Crimson Rose (Bright red), WalkSpeed >= 30, and 4 team coins!',
    parentTipPl:
      'Uczeń uczy się grupowania obiektów i relacyjnego powiązania właściwości (`Team.TeamColor == SpawnLocation.TeamColor`) w silniku wieloosobowym.',
    parentTipEn:
      'Your student learns object grouping and relational property matching (`Team.TeamColor == SpawnLocation.TeamColor`) in a multiplayer engine.',
    goalDescriptionPl:
      'Aktywuj Bazę Drużyny Karmazynowej: ustaw kolor Karmazynowy Róż (Bright red), WalkSpeed >= 30 oraz CoinsGoal >= 4.',
    goalDescriptionEn:
      'Activate the Crimson Team Base: set Crimson Rose color (Bright red), WalkSpeed >= 30, and CoinsGoal >= 4.',
    starterLuauCode: `-- Misja 23: Drużyna Karmazynowa (Teams Service)!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")
humanoid.WalkSpeed = 16
workspace.GameRules.CoinsGoal = 2`,
    solutionLuauCode: `-- Misja 23: Baza Drużyny Karmazynowej gotowa do meczu!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")
humanoid.WalkSpeed = 32
workspace.GameRules.CoinsGoal = 4`,
    defaultSimConfig: {
      platformColor: 'emerald',
      jumpPower: 95,
      walkSpeed: 16,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'rose' &&
        config.walkSpeed >= 30 &&
        config.coinsGoal >= 4,
      hintPl:
        'Wybierz kolor Karmazynowy Róż (Bright red), ustaw Szybkość Biegu >= 30 oraz minimum 4 monety!',
      hintEn:
        'Select Crimson Rose color (Bright red), set WalkSpeed >= 30, and at least 4 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Dodawanie obiektów Team w folderze Teams',
        titleEn: 'Adding Team objects inside the Teams folder',
        narrationPl:
          'W oknie Explorer kliknij (+) przy usłudze Teams i dodaj dwa obiekty Team: „Karmazynowi” (TeamColor = Bright red) oraz „Szmaragdowi” (TeamColor = Bright green)!',
        narrationEn:
          'In Explorer, click (+) next to the Teams service and add two Team objects: "Crimson" (TeamColor = Bright red) and "Emerald" (TeamColor = Bright green)!',
        robloxStudioPath: 'Explorer -> Teams -> Team',
        highlightCode: 'redTeam.TeamColor = BrickColor.new("Bright red")',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Przypisanie bazy SpawnLocation do drużyny',
        titleEn: 'Assigning a SpawnLocation base to a team',
        narrationPl:
          'W płytce SpawnLocation odznacz właściwość Neutral (Neutral = false) i ustaw jej TeamColor na Bright red. Teraz odradzają się tam tylko gracze z drużyny czerwonej!',
        narrationEn:
          'On the SpawnLocation pad, uncheck Neutral (Neutral = false) and set its TeamColor to Bright red. Now only Red Team players spawn there!',
        robloxStudioPath: 'Workspace -> RedSpawn -> Properties',
        highlightCode: 'redSpawn.Neutral = false\nredSpawn.TeamColor = BrickColor.new("Bright red")',
      },
    ],
    robloxStudioStepsPl: [
      'W oknie Explorer w Roblox Studio znajdź folder `Teams`, kliknij (+) i dodaj obiekt `Team`.',
      'W oknie Properties nazwij drużynę „CrimsonTeam” i ustaw jej `TeamColor` na „Bright red”.',
      'W płytce `SpawnLocation` bazy ustaw `Neutral = false` oraz `TeamColor = Bright red`!',
    ],
    robloxStudioStepsEn: [
      'In the Explorer window in Roblox Studio, find the `Teams` service, click (+), and add a `Team` object.',
      'In Properties, name the team "CrimsonTeam" and set its `TeamColor` to "Bright red".',
      'On the base’s `SpawnLocation` pad, set `Neutral = false` and `TeamColor = Bright red`!',
    ],
    quiz: {
      questionPl:
        'Którą właściwość płytki `SpawnLocation` trzeba wyłączyć (`false`), aby odradzali się na niej TYLKO gracze z przypisanej drużyny (`TeamColor`)?',
      questionEn:
        'Which property on a `SpawnLocation` pad must be set to `false` so ONLY players from the matching `TeamColor` spawn on it?',
      optionsPl: ['Neutral', 'Anchored', 'CanCollide', 'Archivable'],
      optionsEn: ['Neutral', 'Anchored', 'CanCollide', 'Archivable'],
      correctIndex: 0,
      explanationPl:
        'Świetnie! Gdy `Neutral = false`, płytka `SpawnLocation` służy wyłącznie drużynie o tym samym `TeamColor`.',
      explanationEn:
        'Great job! When `Neutral = false`, the `SpawnLocation` pad serves only the team with the matching `TeamColor`.',
    },
  },
  {
    id: 'jr-multi-4',
    trackId: 'multiplayer_13_16',
    order: 24,
    ageBadgePl: '12–16 lat · ProximityPrompt',
    ageBadgeEn: 'Ages 12–16 · ProximityPrompt',
    titlePl: 'Misja 24: ProximityPrompt — Przycisk „Naciśnij [E], aby Otworzyć Skrzynię Skarbów”!',
    titleEn: 'Mission 24: ProximityPrompt — "Hold [E] to Open Treasure Chest" Interaction!',
    subtitlePl:
      'Dodaj nowoczesne podpowiedzi interakcji (`ProximityPrompt`) działające na klawiaturze [E], telefonie i padzie!',
    subtitleEn:
      'Add modern interaction prompts (`ProximityPrompt`) that work across keyboard [E], mobile touch, and gamepads!',
    xpReward: 150,
    durationMinutes: 14,
    storyIntroPl:
      'Zauważyłeś w najpopularniejszych grach na Robloxie, że gdy podchodzisz do skrzyni ze skarbem, drzwi albo pojazdu, nad obiektem pojawia się elegancki okrągły przycisk „Naciśnij E, aby otworzyć”? W Roblox Studio robi to jeden gotowy obiekt: `ProximityPrompt`! Otwórz skrzynię z 5 monetami i Kosmiczną Grawitacją!',
    storyIntroEn:
      'Have you noticed in top Roblox games that when you walk up to a treasure chest, door, or vehicle, a sleek circular button appears saying "Press E to Open"? In Roblox Studio, one built-in object does all of that: `ProximityPrompt`! Open the 5-coin chest with Moon Gravity!',
    kidAnalogyPl:
      'ProximityPrompt to jak inteligentny dzwonek przy drzwiach z czujnikiem ruchu! Dopiero kiedy podejdziesz wystarczająco blisko (`MaxActivationDistance`), przycisk pojawia się na ekranie i działa zarówno klawiszem E na PC, jak i dotknięciem palcem na iPadzie/telefonie!',
    kidAnalogyEn:
      'A ProximityPrompt is like a smart motion-sensing doorbell! Only when you walk close enough (`MaxActivationDistance`) does the prompt appear on screen, working automatically with the E key on PC or a finger tap on iPad/mobile!',
    kidGlossary: [
      {
        term: 'ProximityPrompt',
        meaningPl: 'Obiekt wkładany do klocka, który wyświetla przycisk interakcji (np. klawisz E), gdy gracz podejdzie blisko.',
        meaningEn: 'An object placed inside a part that displays an interaction button (like E) when a player walks near.',
      },
      {
        term: 'prompt.Triggered',
        meaningPl: 'Zdarzenie uruchamiane w chwili, gdy gracz naciśnie lub przytrzyma przycisk interakcji.',
        meaningEn: 'The event fired the moment a player presses or finishes holding the interaction prompt.',
      },
      {
        term: 'HoldDuration',
        meaningPl: 'Czas w sekundach, przez jaki trzeba przytrzymać klawisz [E] (np. 2 sekundy na otwarcie ciężkiej skrzyni skarbów!).',
        meaningEn: 'How many seconds the player must hold [E] (e.g. 2 seconds to unlock a heavy treasure chest!).',
      },
    ],
    commonMistakeKidPl:
      'Włącz w symulatorze 5 monet ze skrzyni skarbów (CoinsGoal = 5) oraz Grawitację Księżycową (0.65x)!',
    commonMistakeKidEn:
      'Enable 5 treasure chest coins (CoinsGoal = 5) and Moon Gravity (0.65x) in the simulator!',
    parentTipPl:
      'Uczeń poznaje projektowanie wieloplatformowego UX (Cross-Platform Input Handling), gdzie jeden komponent silnika obsługuje klawiaturę PC, ekran dotykowy i kontroler konsolowy.',
    parentTipEn:
      'Your student learns Cross-Platform Input Handling, where a single engine component natively supports PC keyboards, mobile touchscreens, and console controllers.',
    goalDescriptionPl:
      'Otwórz Kosmiczną Skrzynię Skarbów: ustaw CoinsGoal = 5 oraz Grawitację Księżycową (GravityScale <= 0.75).',
    goalDescriptionEn:
      'Open the Space Treasure Chest: set CoinsGoal = 5 and Moon Gravity (GravityScale <= 0.75).',
    starterLuauCode: `-- Misja 24: Skrzynia Skarbów z ProximityPrompt [E]!
local prompt = workspace.TreasureChest.ProximityPrompt

-- Po otwarciu skrzyni wypada 5 monet i włącza się grawitacja 0.65:
workspace.GameRules.CoinsGoal = 2
workspace.GravityScale = 1.0`,
    solutionLuauCode: `-- Misja 24: Skrzynia Skarbów otwarta klawiszem [E]!
local prompt = workspace.TreasureChest.ProximityPrompt

workspace.GameRules.CoinsGoal = 5
workspace.GravityScale = 0.65`,
    defaultSimConfig: {
      platformColor: 'amber',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed: config.coinsGoal >= 5 && config.gravityScale <= 0.75,
      hintPl:
        'Ustaw liczbę monet na 5 (5 szt.) oraz włącz Grawitację Księżycową (0.65x)!',
      hintEn:
        'Set the coin count to 5 and enable Moon Gravity (0.65x)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Dodawanie ProximityPrompt do skrzyni skarbów',
        titleEn: 'Adding a ProximityPrompt to a treasure chest',
        narrationPl:
          'Kliknij (+) przy klocku skrzyni w oknie Explorer i wybierz ProximityPrompt. W Properties wpisz ActionText = "Otwórz Skrzynię" oraz ObjectText = "Złoty Skarb"!',
        narrationEn:
          'Click (+) next to your chest part in Explorer and choose ProximityPrompt. In Properties, set ActionText = "Open Chest" and ObjectText = "Golden Treasure"!',
        robloxStudioPath: 'Workspace -> TreasureChest -> ProximityPrompt',
        highlightCode: 'prompt.ActionText = "Otwórz Skrzynię"\nprompt.HoldDuration = 1.5',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Obsługa zdarzenia prompt.Triggered:Connect',
        titleEn: 'Handling the prompt.Triggered:Connect event',
        narrationPl:
          'Kiedy gracz przytrzyma klawisz E, zdarzenie prompt.Triggered przekazuje nam obiekt player, więc możemy od razu dodać mu 5 złotych monet!',
        narrationEn:
          'When the player holds E, prompt.Triggered passes the player object straight to our function so we can immediately award 5 gold coins!',
        robloxStudioPath: 'Workspace -> TreasureChest -> Script',
        highlightCode: 'prompt.Triggered:Connect(function(player)\n  player.leaderstats.Monety.Value += 5\nend)',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio kliknij plusik (+) przy dowolnym klocku (np. skrzyni lub drzwiach) i dodaj obiekt `ProximityPrompt`.',
      'W oknie Properties zmień `ActionText` na „Otwórz Skarb (+5 Monet)” oraz `HoldDuration` na `1`.',
      'Dodaj Script i połącz zdarzenie: `script.Parent.ProximityPrompt.Triggered:Connect(function(player) ... end)`!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, click (+) next to any block (like a chest or door) and add a `ProximityPrompt` object.',
      'In Properties, change `ActionText` to "Open Treasure (+5 Coins)" and `HoldDuration` to `1`.',
      'Add a Script and connect: `script.Parent.ProximityPrompt.Triggered:Connect(function(player) ... end)`!',
    ],
    quiz: {
      questionPl:
        'Jaką wielką zaletę ma obiekt `ProximityPrompt` w grach na Robloxie?',
      questionEn:
        'What is the huge advantage of using `ProximityPrompt` in Roblox games?',
      optionsPl: [
        'Automatycznie działa na komputerze (klawisz E), na telefonie/tablecie (przycisk dotykowy) oraz na konsoli (przycisk pada)',
        'Działa tylko w nocy',
        'Kasuje wszystkie skrypty z gry',
        'Zmienia język komputera na chiński',
      ],
      optionsEn: [
        'It automatically works on PC (E key), mobile/tablet (touch button), and console (gamepad button)',
        'It only works at night',
        'It deletes all scripts from the game',
        'It changes the computer language',
      ],
      correctIndex: 0,
      explanationPl:
        'Dokładnie! ProximityPrompt sam wykrywa urządzenie gracza i wyświetla odpowiedni przycisk (klawisz E, ikonę dotyku lub przycisk kontrolera).',
      explanationEn:
        'Exactly! ProximityPrompt automatically detects the player’s device and shows the right prompt (E key, touch button, or controller icon).',
    },
  },
  {
    id: 'jr-multi-5',
    trackId: 'multiplayer_13_16',
    order: 25,
    ageBadgePl: '12–16 lat · TeleportService',
    ageBadgeEn: 'Ages 12–16 · Inter-Place Teleport',
    titlePl: 'Misja 25: Międzywymiarowy Portal Lobby — Teleportacja między Światami!',
    titleEn: 'Mission 25: Interdimensional Lobby Portal — Teleporting Between Worlds!',
    subtitlePl:
      'Poznaj `TeleportService:TeleportAsync`, który przenosi graczy z Lobby na kolejne mapy i poziomy Twojej gry!',
    subtitleEn:
      'Master `TeleportService:TeleportAsync` to transport players from a Lobby into different maps and worlds of your game!',
    xpReward: 155,
    durationMinutes: 15,
    storyIntroPl:
      'Największe gry na Robloxie składają się z wielu światów (Places): najpierw wchodzisz do bezpiecznego Lobby, a gdy wejdziesz w świecący portal, gra przenosi całą drużynę na mapę wyścigu lub areny! Odpowiada za to `TeleportService`. Włącz portal: Neonowy Błękit (`Cyan`), Znikający Most, Lawę oraz Skok >= 100!',
    storyIntroEn:
      'The biggest Roblox games consist of multiple worlds (Places): first you join a Lobby, and when you step into a glowing portal, the game transports your squad to the race track or arena map! `TeleportService` powers this. Activate the portal: Neon Cyan (`Cyan`), Vanishing Bridge, Lava, and JumpPower >= 100!',
    kidAnalogyPl:
      'TeleportService działa jak portal do Netheru w Minecrafcie! Stajesz w świecącej ramie portalu w świecie numer 1, a Roblox przenosi Twoją postać do zupełnie nowej mapy 3D o podanym numerze `PlaceId`!',
    kidAnalogyEn:
      'TeleportService works like a Nether Portal in Minecraft! You step into the glowing portal frame in World #1, and Roblox transports your character into a brand-new 3D map matching the target `PlaceId`!',
    kidGlossary: [
      {
        term: 'PlaceId (Identyfikator Świata)',
        meaningPl: 'Unikalny numer każdej opublikowanej mapy na Robloxie (możesz go też wpisać w naszej zakładce Most Roblox Studio!).',
        meaningEn: 'The unique ID number of every published Roblox map (you can also enter it in our Roblox Studio Bridge tab!).',
      },
      {
        term: 'TeleportService',
        meaningPl: 'Usługa Robloxa pozwalająca przenosić graczy pomiędzy różnymi mapami (Places) w ramach jednej gry (Universe).',
        meaningEn: 'Roblox’s service for transporting players between different maps (Places) inside a game universe.',
      },
      {
        term: 'Universe (Uniwersum Gry)',
        meaningPl: 'Zbiór kilku połączonych ze sobą map (np. Lobby + Mapa Wyścigu + Mapa Bossa), które mają wspólny zapis DataStore.',
        meaningEn: 'A collection of connected maps (e.g. Lobby + Race Map + Boss Arena) sharing the same DataStore save data.',
      },
    ],
    commonMistakeKidPl:
      'Ustaw wszystkie 4 parametry portalu: kolor Neonowy Błękit (Cyan), Skok >= 100, Lawa (WŁ.) oraz Znikający Most (Miga)!',
    commonMistakeKidEn:
      'Set all 4 portal parameters: Neon Cyan color (Cyan), JumpPower >= 100, Lava (ON), and Vanishing Bridge (Blinking)!',
    parentTipPl:
      'Uczeń poznaje architekturę rozproszonych światów (Multi-Place Game Architecture) oraz przekazywanie sesji gracza między instancjami serwerów.',
    parentTipEn:
      'Your student learns Multi-Place Game Architecture and how player sessions are routed across distributed server instances.',
    goalDescriptionPl:
      'Uruchom Portal Międzywymiarowy: ustaw kolor Neonowy Błękit (Cyan), JumpPower >= 100, włącz Pułapkę z Lawy oraz Znikający Most.',
    goalDescriptionEn:
      'Power up the Interdimensional Portal: set Neon Cyan color (Cyan), JumpPower >= 100, enable Lava Trap, and enable Vanishing Bridge.',
    starterLuauCode: `-- Misja 25: Międzywymiarowy Portal (TeleportService)!
local TeleportService = game:GetService("TeleportService")
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.JumpPower = 60
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.CanCollide = true`,
    solutionLuauCode: `-- Misja 25: Portal Międzywymiarowy aktywny!
local TeleportService = game:GetService("TeleportService")
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
humanoid.JumpPower = 105
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.CanCollide = false`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 60,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 4,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'cyan' &&
        config.jumpPower >= 100 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled,
      hintPl:
        'Wybierz kolor Neonowy Błękit (Cyan), ustaw Siłę Skoku >= 100, włącz Lawę (WŁ.) oraz Znikający Most (Miga)!',
      hintEn:
        'Select Neon Cyan color (Cyan), set JumpPower >= 100, enable Lava (ON), and Vanishing Bridge (Blinking)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Tworzenie drugiej mapy w Asset Manager -> Places',
        titleEn: 'Creating a second map in Asset Manager -> Places',
        narrationPl:
          'W Roblox Studio otwórz View -> Asset Manager -> Places, kliknij prawym przyciskiem i wybierz „Add New Place”. Skopiuj jego numer PlaceId!',
        narrationEn:
          'In Roblox Studio, open View -> Asset Manager -> Places, right-click, and choose "Add New Place". Copy its PlaceId number!',
        robloxStudioPath: 'View -> Asset Manager -> Places',
        highlightCode: 'local TARGET_PLACE_ID = 1818',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Teleportacja gracza po wejściu w portal',
        titleEn: 'Teleporting the player on portal touch',
        narrationPl:
          'Gdy gracz dotknie neonowego portalu, wywołujemy TeleportService:TeleportAsync(TARGET_PLACE_ID, {player})!',
        narrationEn:
          'When a player touches the neon portal, we call TeleportService:TeleportAsync(TARGET_PLACE_ID, {player})!',
        robloxStudioPath: 'Workspace ->LobbyPortal -> Script',
        highlightCode: 'TeleportService:TeleportAsync(TARGET_PLACE_ID, {player})',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio otwórz `View -> Asset Manager -> Places` i dodaj drugi świat (`Add New Place`).',
      'Zbuduj neonowy łuk portalu (`Material = Neon`, kolor `Cyan`) i dodaj do niego `Script`.',
      'Po dotknięciu portalu przez gracza wywołaj `TeleportService:TeleportAsync(PLACE_ID, {player})` (pamiętaj, że teleportacja działa w opublikowanej grze Roblox!).',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, open `View -> Asset Manager -> Places` and add a second world (`Add New Place`).',
      'Build a neon portal arch (`Material = Neon`, `Cyan` color) and add a `Script` inside it.',
      'When touched by a player, call `TeleportService:TeleportAsync(PLACE_ID, {player})` (note that live teleportation runs in published Roblox games!).',
    ],
    quiz: {
      questionPl:
        'Jak nazywa się usługa w Roblox Studio, która pozwala przenieść gracza z mapy Lobby do zupełnie innej mapy (o podanym `PlaceId`)?',
      questionEn:
        'What is the service in Roblox Studio that transports a player from a Lobby map into another map (by its `PlaceId`)?',
      optionsPl: ['TeleportService', 'SoundService', 'TweenService', 'Lighting'],
      optionsEn: ['TeleportService', 'SoundService', 'TweenService', 'Lighting'],
      correctIndex: 0,
      explanationPl:
        'Brawo! `TeleportService:TeleportAsync(placeId, {player})` przenosi wskazanych graczy do nowego świata 3D.',
      explanationEn:
        'Bravo! `TeleportService:TeleportAsync(placeId, {player})` transports the listed players to a new 3D place.',
    },
  },
  {
    id: 'jr-boss-1',
    practice: 'guard',
    trackId: 'ai_boss_14_16',
    order: 26,
    ageBadgePl: '13–16 lat · Sztuczna Inteligencja NPC',
    ageBadgeEn: 'Ages 13–16 · Smart NPC Pathfinding',
    titlePl: 'Misja 26: Strażnik NPC i PathfindingService — Jak Robot Sam Szuka Drogi!',
    titleEn: 'Mission 26: NPC Guard & PathfindingService — How Robots Find Their Way!',
    subtitlePl:
      'Zaprogramuj strażnika NPC, który sam omija ściany i goni gracza dzięki `PathfindingService`!',
    subtitleEn:
      'Program an NPC guard that automatically navigates around walls using `PathfindingService`!',
    xpReward: 155,
    durationMinutes: 16,
    storyIntroPl:
      "Postaw ścianę i poprowadź strażnika do flagi przez punkty pośrednie.",
    storyIntroEn:
      "Place a wall and guide the guard to the flag using waypoints.",
    kidAnalogyPl:
      'PathfindingService działa dokładnie jak nawigacja GPS w samochodzie! Podajesz jej punkt startowy (gdzie stoi robot NPC) i punkt docelowy (gdzie stoi gracz), a GPS wyznacza kropki na podłodze (`Waypoints`), omijając wszystkie przeszkody!',
    kidAnalogyEn:
      'PathfindingService works just like car GPS navigation! You give it a starting point (where the NPC robot stands) and a destination (where the player stands), and the GPS plots dots along the floor (`Waypoints`) around every obstacle!',
    kidGlossary: [
      {
        term: 'NPC (Non-Player Character)',
        meaningPl: 'Postać w grze sterowana przez komputer i skrypt Luau (np. strażnik, sklepikarz, smok lub zwierzak Pet).',
        meaningEn: 'A character in the game controlled by the computer and a Luau script (like a guard, shopkeeper, dragon, or Pet).',
      },
      {
        term: 'PathfindingService',
        meaningPl: 'Inteligentny system Robloxa obliczający najkrótszą trasę w świecie 3D z ominięciem ścian i przepaści.',
        meaningEn: 'Roblox’s smart navigation system that calculates the shortest 3D route around walls and gaps.',
      },
      {
        term: 'Humanoid:MoveTo(pozycja)',
        meaningPl: 'Komenda wydająca postaci NPC polecenie przemaszerowania do wskazanego punktu 3D na mapie.',
        meaningEn: 'The command ordering an NPC character to walk toward a specific 3D coordinate on the map.',
      },
    ],
    commonMistakeKidPl:
      "Zostaw miejsce na obejście ściany.",
    commonMistakeKidEn:
      "Leave room to walk around the wall.",
    parentTipPl:
      'Uczeń poznaje praktyczne zastosowanie algorytmów grafowych wyszukiwania ścieżki (A* / NavMesh Pathfinding) w przestrzeni trójwymiarowej.',
    parentTipEn:
      'Your student explores the practical application of graph pathfinding algorithms (A* / NavMesh Pathfinding) in 3D space.',
    goalDescriptionPl:
      "Postaw ścianę i poprowadź strażnika do flagi przez punkty pośrednie.",
    goalDescriptionEn:
      "Place a wall and guide the guard to the flag using waypoints.",
    starterLuauCode: guardPathScript.replace('path:ComputeAsync(root.Position, goal.Position)', '-- TODO: ComputeAsync'),
    solutionLuauCode: guardPathScript,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 18,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (_config, code) => ({
      passed: /\bpath:ComputeAsync\s*\(/.test(withoutLuauComments(code)),
      hintPl: "Postaw ścianę i poprowadź strażnika do flagi przez punkty pośrednie.",
      hintEn: "Place a wall and guide the guard to the flag using waypoints.",
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Wstawianie postaci NPC przez Avatar -> Rig Builder',
        titleEn: 'Inserting an NPC character via Avatar -> Rig Builder',
        narrationPl:
          'W górnym menu Roblox Studio otwórz zakładkę Avatar i kliknij Rig Builder -> Block Avatar. Na mapie pojawi się gotowy model postaci NPC z własnym obiektem Humanoid!',
        narrationEn:
          'In the top Roblox Studio menu, open the Avatar tab and click Rig Builder -> Block Avatar. A ready-to-script NPC model with its own Humanoid appears!',
        robloxStudioPath: 'Avatar -> Rig Builder -> Block Rig',
        highlightCode: 'local npcHumanoid = workspace.GuardNPC.Humanoid',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Obliczanie trasy: path:ComputeAsync(startPos, targetPos)',
        titleEn: 'Computing the route: path:ComputeAsync(startPos, targetPos)',
        narrationPl:
          'Tworzymy ścieżkę PathfindingService:CreatePath(), obliczamy trasę do gracza i w pętli for przesuwamy strażnika po kolejnych punktach: npcHumanoid:MoveTo(waypoint.Position)!',
        narrationEn:
          'We create a path with PathfindingService:CreatePath(), compute the route to the player, and loop through waypoints calling npcHumanoid:MoveTo(waypoint.Position)!',
        robloxStudioPath: 'ServerScriptService -> Script',
        highlightCode: 'path:ComputeAsync(npcRoot.Position, targetPos)\nnpcHumanoid:MoveTo(waypoint.Position)',
      },
    ],
    robloxStudioStepsPl: [
      "Na płaskiej mapie wstaw rig o nazwie GuardNPC. Odblokuj jego HumanoidRootPart (Anchored wyłączone).",
      "W Workspace dodaj zakotwiczoną część Goal przy podłodze, z wyłączonym CanCollide. Między nią a strażnikiem postaw zakotwiczoną ścianę i zostaw miejsce na obejście.",
      "Wstaw przykład do Script w ServerScriptService. Wciśnij Play, obserwuj trasę. Zatrzymaj grę, przesuń ścianę i powtórz.",
    ],
    robloxStudioStepsEn: [
      "Insert a rig named GuardNPC on a flat map. Unanchor its HumanoidRootPart.",
      "Add an anchored part named Goal near the floor in Workspace. Disable its CanCollide. Put an anchored wall between the rig and Goal, leaving room around it.",
      "Put the example in a Script in ServerScriptService. Press Play and watch the route. Stop, move the wall and repeat.",
    ],
    quiz: {
      questionPl:
        'Która metoda obiektu `Humanoid` każe postaci NPC podejść do wskazanego miejsca w świecie 3D?',
      questionEn:
        'Which `Humanoid` method commands an NPC character to walk to a specific 3D position?',
      optionsPl: ['Humanoid:MoveTo(position)', 'Humanoid:Destroy()', 'Humanoid:ClearAllChildren()', 'Humanoid:Clone()'],
      optionsEn: ['Humanoid:MoveTo(position)', 'Humanoid:Destroy()', 'Humanoid:ClearAllChildren()', 'Humanoid:Clone()'],
      correctIndex: 0,
      explanationPl:
        'Super! `Humanoid:MoveTo(Vector3)` wprawia nogi postaci NPC w ruch i kieruje ją do podanego punktu 3D.',
      explanationEn:
        'Awesome! `Humanoid:MoveTo(Vector3)` makes the NPC walk smoothly toward the target 3D point.',
    },
  },
  {
    id: 'jr-boss-2',
    trackId: 'ai_boss_14_16',
    order: 27,
    ageBadgePl: '13–16 lat · Animacje TweenService',
    ageBadgeEn: 'Ages 13–16 · TweenService Animations',
    titlePl: 'Misja 27: TweenService — Płynnie Latające Windy i Ruchome Platformy!',
    titleEn: 'Mission 27: TweenService — Smooth Flying Elevators & Moving Platforms!',
    subtitlePl:
      'Zamiast teleportować klocki skokowo, wpraw je w jedwabiście płynny ruch dzięki `TweenService:Create`!',
    subtitleEn:
      'Instead of snapping blocks abruptly, animate them with silky-smooth motion using `TweenService:Create`!',
    xpReward: 155,
    durationMinutes: 15,
    storyIntroPl:
      'Jak twórcy gier na Robloxie robią płynnie jeżdżące windy, otwierające się bramy zamkowe i lewitujące wyspy? Używają usługi `TweenService`! Ty podajesz tylko pozycję startową, pozycję końcową oraz czas ruchu (np. 3 sekundy), a Roblox sam oblicza wszystkie klatki animacji pomiędzy nimi!',
    storyIntroEn:
      'How do Roblox creators build smoothly gliding elevators, opening castle gates, and floating islands? They use `TweenService`! You simply specify the start state, end state, and duration (e.g. 3 seconds), and Roblox smoothly interpolates every frame in between!',
    kidAnalogyPl:
      'TweenService to jak automatyczny rysownik kreskówek! Ty rysujesz tylko pierwszą klatkę (winda na dole) i ostatnią klatkę (winda na górze), a TweenService sam dorysowuje 180 płynnych klatek pośrednich!',
    kidAnalogyEn:
      'TweenService is like an automatic cartoon animator! You draw only the first frame (elevator at the bottom) and the last frame (elevator at the top), and TweenService automatically draws 180 smooth frames in between!',
    kidGlossary: [
      {
        term: 'TweenService',
        meaningPl: 'Usługa Roblox Studio do płynnego animowania pozycji, rozmiaru, obrotu, koloru lub przezroczystości obiektów.',
        meaningEn: 'Roblox Studio’s service for smoothly animating position, size, rotation, color, or transparency.',
      },
      {
        term: 'TweenInfo.new(czas, styl)',
        meaningPl: 'Ustawienia animacji: ile sekund trwa ruch, czy ma zwalniać przy końcu i czy ma się powtarzać w kółko.',
        meaningEn: 'Animation settings: how many seconds it takes, easing style, and whether it repeats.',
      },
      {
        term: 'tween:Play()',
        meaningPl: 'Komenda uruchamiająca przygotowaną animację ruchu klocka.',
        meaningEn: 'The command that starts playing the prepared block animation.',
      },
    ],
    commonMistakeKidPl:
      'Włącz w symulatorze ruchomy most („🌉 Most: Miga”), Grawitację Księżycową (0.65x) oraz kolor Kosmiczny Indygo (Bright blue)!',
    commonMistakeKidEn:
      'In the simulator, turn on the moving bridge ("🌉 Bridge: Blinking"), Moon Gravity (0.65x), and Cosmic Indigo (Bright blue)!',
    parentTipPl:
      'Uczeń poznaje interpolację liniową i nieliniową (Tweening / Easing Functions) wykorzystywaną w animacji komputerowej 2D/3D oraz projektowaniu interfejsów.',
    parentTipEn:
      'Your student learns linear and non-linear interpolation (Tweening / Easing Functions) used across 2D/3D computer animation and UI engineering.',
    goalDescriptionPl:
      'Uruchom Kosmiczną Windę TweenService: ustaw kolor Kosmiczny Indygo (Bright blue), włącz Znikający Most (CanCollide = false) oraz Grawitację Księżycową (GravityScale <= 0.75).',
    goalDescriptionEn:
      'Launch the Space Tween Elevator: set Cosmic Indigo (Bright blue), enable Vanishing Bridge (CanCollide = false), and Moon Gravity (GravityScale <= 0.75).',
    starterLuauCode: `-- Misja 27: Płynna Winda (TweenService)!
local TweenService = game:GetService("TweenService")

workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
workspace.VanishingBridge.CanCollide = true
workspace.GravityScale = 1.0`,
    solutionLuauCode: `-- Misja 27: Kosmiczna Winda TweenService działa płynnie!
local TweenService = game:GetService("TweenService")

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
workspace.VanishingBridge.CanCollide = false
workspace.GravityScale = 0.65`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 95,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'indigo' &&
        config.vanishingBridgeEnabled &&
        config.gravityScale <= 0.75,
      hintPl:
        'Wybierz kolor Kosmiczny Indygo (Bright blue), włącz „🌉 Most: Miga” oraz Grawitację Księżycową (0.65x)!',
      hintEn:
        'Select Cosmic Indigo (Bright blue), enable "🌉 Bridge: Blinking", and turn on Moon Gravity (0.65x)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Konfiguracja TweenInfo z automatycznym powrotem (Reverses = true)',
        titleEn: 'Configuring TweenInfo with auto-reverse (Reverses = true)',
        narrationPl:
          'Kiedy w TweenInfo ustawimy parametr Reverses = true oraz RepeatCount = -1 (nieskończoność), nasza platforma będzie płynnie latać tam i z powrotem bez końca!',
        narrationEn:
          'When we set Reverses = true and RepeatCount = -1 (infinite) in TweenInfo, our platform smoothly glides back and forth forever!',
        robloxStudioPath: 'Workspace -> MovingElevator -> Script',
        highlightCode: 'local info = TweenInfo.new(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Uruchamianie animacji: TweenService:Create(...):Play()',
        titleEn: 'Playing the animation: TweenService:Create(...):Play()',
        narrationPl:
          'Podajemy docelową pozycję { Position = Vector3.new(0, 25, 0) } i wywołujemy tween:Play(). Winda rusza natychmiast!',
        narrationEn:
          'We pass the target property table { Position = Vector3.new(0, 25, 0) } and call tween:Play(). The elevator starts gliding immediately!',
        robloxStudioPath: 'Workspace -> MovingElevator -> Script',
        highlightCode: 'local tween = TweenService:Create(part, info, { Position = Vector3.new(0, 25, 0) })\ntween:Play()',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio stwórz klocek windy (`Anchored = true`) i dodaj do niego `Script`.',
      'Pobierz usługę: `local TweenService = game:GetService("TweenService")` oraz utwórz `TweenInfo.new(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)`.',
      'Wywołaj `TweenService:Create(script.Parent, info, { Position = script.Parent.Position + Vector3.new(0, 20, 0) }):Play()`!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, create an elevator block (`Anchored = true`) and add a `Script` inside it.',
      'Get `local TweenService = game:GetService("TweenService")` and create `TweenInfo.new(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)`.',
      'Call `TweenService:Create(script.Parent, info, { Position = script.Parent.Position + Vector3.new(0, 20, 0) }):Play()`!',
    ],
    quiz: {
      questionPl:
        'Jaką wartość `RepeatCount` wpisujemy w `TweenInfo.new(...)`, aby ruchoma platforma poruszała się tam i z powrotem w nieskończoność?',
      questionEn:
        'What `RepeatCount` value do we pass into `TweenInfo.new(...)` to make a moving platform loop back and forth infinitely?',
      optionsPl: ['-1', '0', '1', '1000'],
      optionsEn: ['-1', '0', '1', '1000'],
      correctIndex: 0,
      explanationPl:
        'Dokładnie tak! W `TweenInfo` liczba `-1` oznacza powtarzanie animacji w nieskończoność.',
      explanationEn:
        'Spot on! In `TweenInfo`, `-1` tells Roblox to repeat the animation indefinitely.',
    },
  },
  {
    id: 'jr-boss-3',
    trackId: 'ai_boss_14_16',
    order: 28,
    ageBadgePl: '13–16 lat · Ekwipunek & Tools',
    ageBadgeEn: 'Ages 13–16 · Player Tools & Jetpack',
    titlePl: 'Misja 28: Tworzenie Przedmiotów do Ręki (`Tool`) — Magiczna Różdżka i Jetpack!',
    titleEn: 'Mission 28: Creating Equippable Items (`Tool`) — Magic Wand & Jetpack!',
    subtitlePl:
      'Stwórz w `StarterPack` przedmiot typu `Tool`, który gracz może wziąć do ręki i aktywować kliknięciem myszki (`tool.Activated`)!',
    subtitleEn:
      'Create a `Tool` inside `StarterPack` that players can hold in their hand and activate on click (`tool.Activated`)!',
    xpReward: 160,
    durationMinutes: 15,
    storyIntroPl:
      'Miecze świetlne, odrzutowe plecaki (Jetpacki), magiczne różdżki czy napoje szybkości — wszystkie przedmioty, które widzisz na dolnym pasku ekwipunku w Robloxie (klawisze 1, 2, 3), to obiekty klasy `Tool` umieszczone w folderze `StarterPack`! Zaprogramuj Jetpack: JumpPower >= 110 oraz Grawitację Księżycową (`0.65`)!',
    storyIntroEn:
      'Lightsabers, Jetpacks, magic wands, and speed coils — every item you see in the bottom hotbar in Roblox (keys 1, 2, 3) is a `Tool` object placed inside `StarterPack`! Program the Jetpack: set JumpPower >= 110 and Moon Gravity (`0.65`)!',
    kidAnalogyPl:
      'Folder StarterPack to jak plecak, który każdy gracz dostaje na starcie gry! Kiedy włożysz do niego obiekt `Tool` z częścią o nazwie `Handle` (uchwyt), postać automatycznie chwyta przedmiot w prawą dłoń!',
    kidAnalogyEn:
      'StarterPack is like a backpack every player receives when joining the game! When you put a `Tool` inside it containing a part named `Handle`, your character automatically grips the item in their right hand!',
    kidGlossary: [
      {
        term: 'StarterPack & Backpack',
        meaningPl: 'Folder w Roblox Studio, z którego przedmioty (`Tool`) trafiają prosto na dolny pasek ekwipunku każdego gracza.',
        meaningEn: 'The Roblox Studio folder that automatically places `Tool` items into every player’s bottom hotbar.',
      },
      {
        term: 'Handle (Uchwyt Przedmiotu)',
        meaningPl: 'Specjalna nazwa klocka wewnątrz obiektu Tool — określa dokładnie to miejsce, za które dłoń awatara trzyma przedmiot.',
        meaningEn: 'The required name of the part inside a Tool — marks the exact spot where the avatar’s hand holds the item.',
      },
      {
        term: 'tool.Activated',
        meaningPl: 'Zdarzenie wywoływane w chwili, gdy gracz trzyma przedmiot w ręce i kliknie lewym przyciskiem myszy (lub ekranem).',
        meaningEn: 'The event triggered when a player holding the tool clicks the mouse button (or taps the screen).',
      },
    ],
    commonMistakeKidPl:
      'Klocek wewnątrz obiektu Tool MUSI nazywać się dokładnie `Handle` (i mieć wyłączone Anchored!). W symulatorze ustaw Skok >= 110 i Grawitację Księżycową (0.65x).',
    commonMistakeKidEn:
      'The part inside a Tool MUST be named `Handle` (and have Anchored = false!). In the simulator, set JumpPower >= 110 and Moon Gravity (0.65x).',
    parentTipPl:
      'Uczeń poznaje hierarchię komponentów ekwipunku w silnikach 3D oraz obsługę zdarzeń wejścia powiązanych z aktywnym obiektem (`tool.Activated`, `tool.Equipped`).',
    parentTipEn:
      'Your student learns 3D inventory component hierarchies and input events scoped to equipped objects (`tool.Activated`, `tool.Equipped`).',
    goalDescriptionPl:
      'Aktywuj Odrzutowy Jetpack: ustaw Siłę Skoku (JumpPower >= 110) oraz Grawitację Księżycową (GravityScale <= 0.75).',
    goalDescriptionEn:
      'Engage the Rocket Jetpack: set JumpPower >= 110 and Moon Gravity (GravityScale <= 0.75).',
    starterLuauCode: `-- Misja 28: Odrzutowy Jetpack w StarterPack (Tool.Activated)!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- Po kliknięciu Jetpacka ustaw JumpPower = 115 oraz GravityScale = 0.65:
humanoid.JumpPower = 55
workspace.GravityScale = 1.0`,
    solutionLuauCode: `-- Misja 28: Jetpack aktywowany kliknięciem myszy!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

humanoid.JumpPower = 115
workspace.GravityScale = 0.65`,
    defaultSimConfig: {
      platformColor: 'amber',
      jumpPower: 55,
      walkSpeed: 28,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 4,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed: config.jumpPower >= 110 && config.gravityScale <= 0.75,
      hintPl:
        'Ustaw Siłę Skoku na minimum 110 (suwak w prawo) oraz włącz Grawitację Księżycową (0.65x)!',
      hintEn:
        'Set JumpPower to at least 110 and enable Moon Gravity (0.65x)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Budowa przedmiotu Tool z uchwytem Handle',
        titleEn: 'Building a Tool item with a Handle part',
        narrationPl:
          'Stwórz obiekt Tool w folderze StarterPack, a do środka włóż mały klocek Part i zmień jego nazwę na „Handle”. Pamiętaj: Handle musi mieć Anchored = false!',
        narrationEn:
          'Create a Tool inside StarterPack, put a small Part inside it, and rename that part "Handle". Remember: Handle must have Anchored = false!',
        robloxStudioPath: 'StarterPack -> JetpackTool -> Handle',
        highlightCode: 'tool.Name = "KosmicznyJetpack"\nhandle.Anchored = false',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Wystrzał w górę po kliknięciu: tool.Activated',
        titleEn: 'Launching upward on click: tool.Activated',
        narrationPl:
          'Gdy gracz kliknie myszką trzymając Jetpack, zdarzenie tool.Activated zwiększa JumpPower postaci do 115 i włącza iskrzący ParticleEmitter!',
        narrationEn:
          'When the player clicks while holding the Jetpack, tool.Activated boosts the character’s JumpPower to 115 and turns on a spark ParticleEmitter!',
        robloxStudioPath: 'StarterPack -> JetpackTool -> Script',
        highlightCode: 'tool.Activated:Connect(function()\n  humanoid.JumpPower = 115\nend)',
      },
    ],
    robloxStudioStepsPl: [
      'W oknie Explorer w Roblox Studio kliknij (+) przy folderze `StarterPack` i dodaj obiekt `Tool` (nazwij go „Jetpack”).',
      'Wewnątrz `Tool` dodaj klocek `Part`, nazwij go dokładnie `Handle` i upewnij się, że ma odznaczone `Anchored` (`Anchored = false`).',
      'Dodaj do `Tool` skrypt obsługujący `script.Parent.Activated:Connect(function() ... end)`, który podnosi `JumpPower = 115`!',
    ],
    robloxStudioStepsEn: [
      'In the Roblox Studio Explorer window, click (+) next to `StarterPack` and add a `Tool` object (name it "Jetpack").',
      'Inside the `Tool`, add a `Part`, name it `Handle`, and make sure `Anchored` is unchecked (`Anchored = false`).',
      'Add a Script inside the `Tool` handling `script.Parent.Activated:Connect(function() ... end)` that boosts `JumpPower = 115`!',
    ],
    quiz: {
      questionPl:
        'Jak MUSI nazywać się klocek wewnątrz obiektu `Tool`, aby postać w Robloxie wiedziała, za które miejsce chwycić przedmiot dłonią?',
      questionEn:
        'What MUST the part inside a `Tool` be named so the Roblox avatar knows where to grip the item with its hand?',
      optionsPl: ['Handle', 'Foot', 'Baseplate', 'Leaderstats'],
      optionsEn: ['Handle', 'Foot', 'Baseplate', 'Leaderstats'],
      correctIndex: 0,
      explanationPl:
        'Strzał w dziesiątkę! Roblox automatycznie przyspawa prawą dłoń awatara do części nazwanej `Handle` (uchwyt).',
      explanationEn:
        'Bullseye! Roblox automatically welds the avatar’s right hand to the part named `Handle`.',
    },
  },
  {
    id: 'jr-boss-4',
    trackId: 'ai_boss_14_16',
    order: 29,
    ageBadgePl: '13–16 lat · Interfejs ScreenGui',
    ageBadgeEn: 'Ages 13–16 · Custom ScreenGui HUD',
    titlePl: 'Misja 29: Własny Interfejs Gracza (`ScreenGui`) — Licznik Monet i Przycisk Turbo na Ekranie!',
    titleEn: 'Mission 29: Custom Player HUD (`ScreenGui`) — On-Screen Coin Counter & Turbo Button!',
    subtitlePl:
      'Zbuduj w `StarterGui` własny ekranowy panel HUD (`ScreenGui`, `TextLabel`, `TextButton`) jak w profesjonalnych grach!',
    subtitleEn:
      'Build your own on-screen HUD (`ScreenGui`, `TextLabel`, `TextButton`) inside `StarterGui` like top commercial games!',
    xpReward: 165,
    durationMinutes: 16,
    storyIntroPl:
      'Wszystkie kolorowe przyciski sklepu, paski zdrowia Bossa i liczniki złotych monet na ekranie powstają w folderze `StarterGui`! Kiedy wstawisz tam `ScreenGui` oraz przycisk `TextButton`, możesz zaprogramować zdarzenie `button.MouseButton1Click:Connect(...)`, które jednym kliknięciem na ekranie włącza Turbo-Bieg i zmienia styl areny!',
    storyIntroEn:
      'All colorful shop buttons, Boss health bars, and on-screen gold coin counters are built inside `StarterGui`! When you add a `ScreenGui` and a `TextButton`, you can script `button.MouseButton1Click:Connect(...)` so clicking the on-screen HUD button activates Turbo Sprint and transforms the arena!',
    kidAnalogyPl:
      'ScreenGui jest jak przezroczysta naklejka na szybę kasku astronauty (HUD)! Niezależnie od tego, w którą stronę obrócisz kamerę w świecie 3D, przyciski i licznik monet w `ScreenGui` są zawsze przyklejone w tym samym miejscu Twojego ekranu!',
    kidAnalogyEn:
      'A ScreenGui is like a transparent visor display on an astronaut’s helmet (HUD)! No matter which way you rotate the 3D camera, buttons and coin counters inside `ScreenGui` stay pinned cleanly on your screen!',
    kidGlossary: [
      {
        term: 'StarterGui / ScreenGui',
        meaningPl: 'Płótno 2D nakładane na ekran gracza — mieści przyciski, napisy, ikony sklepu i paski zdrowia.',
        meaningEn: 'The 2D canvas overlaid on the player’s screen — holds buttons, labels, shop icons, and health bars.',
      },
      {
        term: 'TextLabel i TextButton',
        meaningPl: 'Elementy interfejsu: `TextLabel` wyświetla tekst (np. „Monety: 5”), a `TextButton` można kliknąć myszką lub palcem.',
        meaningEn: 'UI elements: `TextLabel` displays text (like "Coins: 5") while `TextButton` can be clicked or tapped.',
      },
      {
        term: 'MouseButton1Click',
        meaningPl: 'Zdarzenie w LocalScript uruchamiane w chwili kliknięcia przycisku `TextButton` lub `ImageButton` na ekranie.',
        meaningEn: 'The LocalScript event fired the moment a player clicks or taps a `TextButton` or `ImageButton` on screen.',
      },
    ],
    commonMistakeKidPl:
      'Przetestuj działanie przycisku HUD w symulatorze: ustaw WalkSpeed >= 36, cel 5 monet oraz kolor Szmaragdowa Zieleń (Bright green)!',
    commonMistakeKidEn:
      'Test the HUD button in the simulator: set WalkSpeed >= 36, 5 coins goal, and Emerald Green color (Bright green)!',
    parentTipPl:
      'Uczeń poznaje separację warstwy interfejsu użytkownika 2D (UI/HUD) od trójwymiarowej sceny świata gry oraz reaktywną aktualizację widoku (`Changed:Connect`).',
    parentTipEn:
      'Your student learns the separation between the 2D UI/HUD layer and the 3D game scene, plus reactive view binding (`Changed:Connect`).',
    goalDescriptionPl:
      'Aktywuj Panel HUD Gracza: ustaw kolor Szmaragdowa Zieleń (Bright green), WalkSpeed >= 36 oraz CoinsGoal = 5.',
    goalDescriptionEn:
      'Activate the Player HUD Panel: set Emerald Green color (Bright green), WalkSpeed >= 36, and CoinsGoal = 5.',
    starterLuauCode: `-- Misja 29: Ekranowy Przycisk Turbo w ScreenGui!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- Po kliknięciu TextButton ustaw "Bright green", WalkSpeed = 38 i CoinsGoal = 5:
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.WalkSpeed = 16
workspace.GameRules.CoinsGoal = 2`,
    solutionLuauCode: `-- Misja 29: Przycisk ScreenGui włączył Turbo-HUD!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")
humanoid.WalkSpeed = 38
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 95,
      walkSpeed: 16,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'emerald' &&
        config.walkSpeed >= 36 &&
        config.coinsGoal >= 5,
      hintPl:
        'Wybierz kolor Szmaragdowa Zieleń (Bright green), ustaw Szybkość Biegu >= 36 oraz 5 monet!',
      hintEn:
        'Select Emerald Green color (Bright green), set WalkSpeed >= 36, and 5 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Tworzenie ScreenGui i TextButton w StarterGui',
        titleEn: 'Creating a ScreenGui and TextButton in StarterGui',
        narrationPl:
          'Kliknij (+) przy folderze StarterGui, dodaj ScreenGui, a do niego dodaj TextButton. Od razu zobaczysz przycisk na ekranie podglądu 3D!',
        narrationEn:
          'Click (+) next to StarterGui, add a ScreenGui, and insert a TextButton inside it. You will immediately see the button overlaid on your 3D viewport!',
        robloxStudioPath: 'StarterGui -> ScreenGui -> TextButton',
        highlightCode: 'button.Text = "⚡ WŁĄCZ TURBO (38)"',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Podpięcie kliknięcia w LocalScript: MouseButton1Click',
        titleEn: 'Connecting clicks in LocalScript: MouseButton1Click',
        narrationPl:
          'Wewnątrz TextButton dodajemy LocalScript. Gdy gracz kliknie przycisk, zmieniamy tekst przycisku i podnosimy WalkSpeed do 38!',
        narrationEn:
          'Inside the TextButton we add a LocalScript. When clicked, we update the button label and boost WalkSpeed to 38!',
        robloxStudioPath: 'StarterGui -> ScreenGui -> TextButton -> LocalScript',
        highlightCode: 'button.MouseButton1Click:Connect(function()\n  humanoid.WalkSpeed = 38\nend)',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio kliknij (+) przy folderze `StarterGui`, dodaj obiekt `ScreenGui`, a wewnątrz niego dodaj `TextButton`.',
      'W oknie Properties zmień właściwość `Text` przycisku na „⚡ Turbo Sprint!” oraz dostosuj jego kolor (`BackgroundColor3`).',
      'Dodaj do przycisku `LocalScript` i wpisz: `script.Parent.MouseButton1Click:Connect(function() game.Players.LocalPlayer.Character.Humanoid.WalkSpeed = 38 end)`!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, click (+) next to `StarterGui`, add a `ScreenGui`, and insert a `TextButton` inside it.',
      'In Properties, change the button’s `Text` to "⚡ Turbo Sprint!" and customize its `BackgroundColor3`.',
      'Add a `LocalScript` inside the button and write: `script.Parent.MouseButton1Click:Connect(function() game.Players.LocalPlayer.Character.Humanoid.WalkSpeed = 38 end)`!',
    ],
    quiz: {
      questionPl:
        'W którym folderze okna Explorer umieszczamy `ScreenGui`, aby przyciski i liczniki pojawiły się na ekranie każdego gracza?',
      questionEn:
        'Inside which Explorer folder do we place a `ScreenGui` so buttons and counters appear on every player’s screen?',
      optionsPl: ['StarterGui', 'StarterPack', 'SoundService', 'Teams'],
      optionsEn: ['StarterGui', 'StarterPack', 'SoundService', 'Teams'],
      correctIndex: 0,
      explanationPl:
        'Brawo! Wszystko, co włożysz do `StarterGui`, jest automatycznie kopiowane na ekran (`PlayerGui`) każdego gracza.',
      explanationEn:
        'Bravo! Everything placed inside `StarterGui` is automatically copied into every player’s on-screen `PlayerGui`.',
    },
  },
  {
    id: 'jr-boss-5',
    trackId: 'ai_boss_14_16',
    order: 30,
    ageBadgePl: '13–16 lat · Koronacja Mistrza (Misja 30)',
    ageBadgeEn: 'Ages 13–16 · Master Creator Finale (#30)',
    titlePl: 'Misja 30: Finałowa Arena Bossa i Dyplom Mistrza Tworzenia Gier (30/30)!',
    titleEn: 'Mission 30: Final Boss Arena & Master Game Creator Diploma (30/30)!',
    subtitlePl:
      'Pokonaj Finałową Arenę Bossa z pełną mocą wszystkich systemów (Karmazynowa Arena, Kosmos 0.65x, Lawa, Most, Skok >= 105, Bieg >= 34 i 5 Monet)!',
    subtitleEn:
      'Conquer the Final Boss Arena with every system at full power (Crimson Arena, 0.65x Space Gravity, Lava, Blinking Bridge, Jump >= 105, Speed >= 34, and 5 Coins)!',
    xpReward: 250,
    durationMinutes: 20,
    storyIntroPl:
      'Dotarłeś do wielkiej Misji #30! Przed Tobą Finałowa Arena Bossa: musisz połączyć wszystkie umiejętności zdobyte na 6 poziomach Akademii Junior & Roblox! Włącz Karmazynowy Róż Areny (`Bright red`), Kosmiczną Grawitację (`0.65`), Laserową Lawę, Znikający Most, Katapultę Skoku (`JumpPower >= 105`), Turbo-Bieg (`WalkSpeed >= 34`) oraz 5 Złotych Monet — a potem pobierz swoją grę 3D (`.rbxlx`) do prawdziwego Roblox Studio!',
    storyIntroEn:
      'You have reached the grand Mission #30! Welcome to the Final Boss Arena: combine every skill you mastered across all 6 levels of the Junior & Roblox Academy! Enable Crimson Rose Arena (`Bright red`), Space Gravity (`0.65`), Laser Lava, Vanishing Bridge, Catapult Jump (`JumpPower >= 105`), Turbo Sprint (`WalkSpeed >= 34`), and 5 Gold Coins — then export your 3D `.rbxlx` game directly into Roblox Studio!',
    kidAnalogyPl:
      'To jak walka z Ender Dragonem w Minecrafcie albo wielki finał turnieju twórców gier! Sam zaprojektowałeś fizykę, pułapki, nagrody, interfejs i skrypty Luau swojej gry — jesteś już pełnoprawnym Twórcą Gier!',
    kidAnalogyEn:
      'This is like facing the Ender Dragon in Minecraft or the grand championship of a game jam! You designed the physics, traps, rewards, HUD, and Luau scripts yourself — you are now a full-fledged Game Creator!',
    kidGlossary: [
      {
        term: 'Boss Arena (Arena Finałowa)',
        meaningPl: 'Kulminacyjny poziom gry łączący wszystkie mechaniki (ruchome mosty, lawę, power-upy i zbieranie trofeów).',
        meaningEn: 'The climactic game stage combining every mechanic (moving bridges, lava hazards, power-ups, and trophy goals).',
      },
      {
        term: 'Eksport 3D (.rbxlx)',
        meaningPl: 'Plik świata Roblox Studio, który możesz pobrać jednym przyciskiem w naszym kursie i otworzyć dwuklikiem w Roblox Studio!',
        meaningEn: 'The Roblox Studio 3D place file you can download with one click in our course and double-click to open in Roblox Studio!',
      },
      {
        term: 'Full Stack Game Developer',
        meaningPl: 'Twórca, który potrafi zaprogramować zarówno wygląd i interfejs gry (Frontend/GUI), jak i logikę serwera oraz zapis danych (Backend/DataStore)!',
        meaningEn: 'A creator who can code both the visual game interface (Frontend/GUI) and server logic + cloud saves (Backend/DataStore)!',
      },
    ],
    commonMistakeKidPl:
      'Upewnij się, że wszystkie parametry Finałowej Areny są włączone: kolor Karmazynowy Róż, Skok >= 105, Bieg >= 34, Lawa (WŁ.), Most (Miga), Kosmos (0.65x) i 5 Monet!',
    commonMistakeKidEn:
      'Make sure every Final Arena parameter is active: Crimson Rose color, JumpPower >= 105, WalkSpeed >= 34, Lava (ON), Bridge (Blinking), Space (0.65x), and 5 Coins!',
    parentTipPl:
      'Gratulacje! Ukończenie pełnej ścieżki 30 misji oznacza, że młody programista przeszedł drogę od wizualnych klocków logicznych przez składnię języka Luau, pętle, warunki i fizykę 3D aż po architekturę Klient–Serwer i bazy danych DataStore.',
    parentTipEn:
      'Congratulations! Completing the full 30-mission track means your young programmer progressed from visual logic blocks through Luau syntax, loops, conditionals, and 3D physics all the way to Client–Server architecture and DataStore databases.',
    goalDescriptionPl:
      'Włącz Pełną Arenę Bossa (30/30): Karmazynowy Róż (Bright red), JumpPower >= 105, WalkSpeed >= 34, Lawa (WŁ.), Znikający Most (Miga), Grawitacja Księżycowa (<= 0.75) oraz 5 Monet!',
    goalDescriptionEn:
      'Engage the Full Boss Arena (30/30): Crimson Rose (Bright red), JumpPower >= 105, WalkSpeed >= 34, Lava (ON), Vanishing Bridge (Blinking), Moon Gravity (<= 0.75), and 5 Coins!',
    starterLuauCode: `-- Misja 30: WIELKI FINAŁ (30/30) — Arena Bossa!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.JumpPower = 75
humanoid.WalkSpeed = 20
workspace.GravityScale = 1.0
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.CanCollide = true
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Misja 30: WIELKI FINAŁ (30/30) — Mistrz Akademii Junior & Roblox!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")
humanoid.JumpPower = 110
humanoid.WalkSpeed = 36
workspace.GravityScale = 0.65
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.CanCollide = false
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 75,
      walkSpeed: 20,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'rose' &&
        config.jumpPower >= 105 &&
        config.walkSpeed >= 34 &&
        config.gravityScale <= 0.75 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled &&
        config.coinsGoal >= 5,
      hintPl:
        'Włącz wszystkie elementy Finału: Karmazynowy Róż, Skok >= 105, Bieg >= 34, Grawitację Księżycową (0.65x), Lawę (WŁ.), Znikający Most (Miga) oraz 5 monet!',
      hintEn:
        'Enable every Finale element: Crimson Rose, JumpPower >= 105, WalkSpeed >= 34, Moon Gravity (0.65x), Lava (ON), Vanishing Bridge (Blinking), and 5 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Eksport gotowej gry 3D (.rbxlx) jednym kliknięciem do Roblox Studio',
        titleEn: 'Exporting your finished 3D game (.rbxlx) with one click to Roblox Studio',
        narrationPl:
          'Kliknij przycisk „Pobierz Świat 3D do Roblox Studio (.rbxlx)” nad symulatorem. Twój komputer pobierze gotową mapę 3D ze wszystkimi Twoimi ustawieniami i skryptami Luau!',
        narrationEn:
          'Click the "Open in Roblox Studio (.rbxlx)" button above the simulator. Your computer will download a complete 3D place with all your settings and Luau scripts!',
        robloxStudioPath: 'FSDA-Roblox-Obby-jr-boss-5.rbxlx -> Roblox Studio',
        highlightCode: '-- Kliknij dwukrotnie pobrany plik .rbxlx, aby zagrać w 3D w Roblox Studio!',
      },
      {
        stepNumber: 2,
        durationSec: 30,
        titlePl: 'Weryfikacja tokenu [FSDA-VERIFIED] z okna Output',
        titleEn: 'Verifying your [FSDA-VERIFIED] token from the Output window',
        narrationPl:
          'Po kliknięciu Play (F5) w Roblox Studio skopiuj linijkę [FSDA-VERIFIED] z okna Output i wklej ją w zakładce „3. Kroki w Roblox Studio na PC”, aby odebrać odznakę synchronizacji!',
        narrationEn:
          'After pressing Play (F5) in Roblox Studio, copy the [FSDA-VERIFIED] line from the Output window and paste it into Tab 3 to claim your Studio Sync badge!',
        robloxStudioPath: 'Roblox Studio -> View -> Output -> [FSDA-VERIFIED]',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")\nhumanoid.JumpPower = 110',
      },
    ],
    robloxStudioStepsPl: [
      'Kliknij przycisk „Pobierz Świat 3D do Roblox Studio (.rbxlx)” i otwórz pobrany plik dwuklikiem w programie Roblox Studio.',
      'Naciśnij przycisk Play (F5) w Roblox Studio, przetestuj swoją trójwymiarową mapę Obby i skopiuj z okna Output linijkę `[FSDA-VERIFIED]...`.',
      'Wklej linijkę w zakładce „3. Kroki w Roblox Studio na PC” (lub zapisz plik `.rbxlx` w Roblox Studio i wczytaj go z powrotem do kursu), aby ukończyć wszystkie 30 misji Akademii!',
    ],
    robloxStudioStepsEn: [
      'Click "Open in Roblox Studio (.rbxlx)" and double-click the downloaded file to open it in Roblox Studio.',
      'Press Play (F5) in Roblox Studio, playtest your 3D Obby map, and copy the `[FSDA-VERIFIED]...` line from the Output window.',
      'Paste the line in Tab 3 (or save your `.rbxlx` file in Roblox Studio and import it back into the course) to complete all 30 Academy missions!',
    ],
    quiz: {
      questionPl:
        'Co zawiera plik `.rbxlx`, który pobierasz przyciskiem „Pobierz Świat 3D do Roblox Studio” w naszej Akademii?',
      questionEn:
        'What is inside the `.rbxlx` file you download with the "Open in Roblox Studio (.rbxlx)" button in our Academy?',
      optionsPl: [
        'Pełny trójwymiarowy świat 3D Roblox Studio (platformy, lawę, znikający most, złote monety, puchar z cząsteczkami oraz Twoje skrypty Luau)',
        'Tylko pusty plik tekstowy bez klocków',
        'Zdjęcie z aparatu fotograficznego',
        'Piosenkę MP3',
      ],
      optionsEn: [
        'A complete 3D Roblox Studio world (platforms, lava, vanishing bridge, gold coins, particle trophy, and your Luau scripts)',
        'Only an empty text file with no blocks',
        'A camera photo',
        'An MP3 song',
      ],
      correctIndex: 0,
      explanationPl:
        'Gratulacje, Mistrzu Tworzenia Gier! Twój plik `.rbxlx` to kompletna, grywalna mapa 3D gotowa do otwarcia i dalszej rozbudowy w Roblox Studio!',
      explanationEn:
        'Congratulations, Master Game Creator! Your `.rbxlx` file is a complete, playable 3D map ready to open and expand in Roblox Studio!',
    },
  },
  // =========================================================================
  // ADDITIONAL BONUS MISSIONS (31–36): 6th Capstone Lesson for Every Track!
  // =========================================================================
  {
    id: 'jr-blocks-6',
    trackId: 'blocks_7_10',
    order: 31,
    ageBadgePl: '7–10 lat · Klocki #6',
    ageBadgeEn: 'Ages 7–10 · Blocks #6',
    titlePl: "Fontanna monet",
    titleEn: "Coin fountain",
    subtitlePl: 'Łączymy wysoki skok, złoty kolor i 5 monet w jednej wesołej planszy',
    subtitleEn: 'Combining high jump, golden color, and 5 coins in one joyful level',
    xpReward: 170,
    durationMinutes: 14,
    storyIntroPl:
      'Na zakończenie Poziomu 1 zbudujemy Magiczną Fontannę Monet! Ustawimy Złoty Pomarańcz (`Bright yellow`), włączymy Tęczowy Skok (`JumpPower = 95`) i rozsypiemy wszystkie 5 monet (`CoinsGoal = 5`) na mapie!',
    storyIntroEn:
      'To finish Level 1, let us build a Magic Coin Fountain! Set Golden Orange (`Bright yellow`), enable Rainbow Jump (`JumpPower = 95`), and scatter all 5 coins (`CoinsGoal = 5`) across the map!',
    kidAnalogyPl:
      'To jak budowanie parku rozrywki z klocków LEGO: najpierw kładziesz złotą podłogę, potem montujesz sprężynę do skakania, a na końcu rozstawiasz 5 czekoladowych monet do zebrania!',
    kidAnalogyEn:
      'It is like building an amusement park out of LEGO bricks: first you lay down a golden floor, then install a jumping spring, and finally place 5 chocolate coins to collect!',
    kidGlossary: [
      {
        term: 'CoinsGoal = 5',
        meaningPl: 'Liczba złotych monet, które trzeba zebrać przed otwarciem Pucharu.',
        meaningEn: 'The number of gold coins you must collect before the Trophy unlocks.',
      },
      {
        term: 'JumpPower = 95',
        meaningPl: 'Sprężysty skok pozwalający dosięgnąć monet zawieszonych wysoko w powietrzu.',
        meaningEn: 'A bouncy jump allowing you to reach coins floating high in the air.',
      },
      {
        term: 'Bright yellow',
        meaningPl: 'Złocisty kolor klocków w Roblox Studio.',
        meaningEn: 'A bright golden block color in Roblox Studio.',
      },
    ],
    commonMistakeKidPl:
      'Jeśli zostawisz `CoinsGoal = 2`, fontanna wypuści tylko dwie monety zamiast pięciu!',
    commonMistakeKidEn:
      'If you leave `CoinsGoal = 2`, the fountain will only spawn two coins instead of five!',
    parentTipPl:
      'Poproś dziecko, aby policzyło monety na ekranie symulatora po zmianie liczby `CoinsGoal` z 2 na 5 — to świetne połączenie matematyki z programowaniem.',
    parentTipEn:
      'Ask your child to count the coins on the simulator screen after changing `CoinsGoal` from 2 to 5 — a great bridge between math and coding.',
    goalDescriptionPl:
      'Ustaw kolor na Złoty Pomarańcz (`Bright yellow`), `JumpPower` na minimum 90 oraz `CoinsGoal` na 5 monet.',
    goalDescriptionEn:
      'Set color to Golden Orange (`Bright yellow`), `JumpPower` to at least 90, and `CoinsGoal` to 5 coins.',
    starterLuauCode: `-- Misja 31: Magiczna Fontanna Monet
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
humanoid.JumpPower = 60
workspace.GameRules.CoinsGoal = 2`,
    solutionLuauCode: `-- Misja 31: Magiczna Fontanna Monet (Rozwiązanie)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")
humanoid.JumpPower = 95
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 60,
      walkSpeed: 20,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'amber' &&
        config.jumpPower >= 90 &&
        config.coinsGoal >= 5,
      hintPl:
        'Wybierz Złoty Pomarańcz (Bright yellow), ustaw Siłę Skoku (JumpPower) na min. 90 i Cel Monet (CoinsGoal) na 5!',
      hintEn:
        'Pick Golden Orange (Bright yellow), set JumpPower to at least 90, and CoinsGoal to 5!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 20,
        titlePl: 'Ustawianie 5 złotych monet i sprężystego skoku',
        titleEn: 'Setting 5 gold coins and bouncy jump',
        narrationPl:
          'Kliknij klocek Złoty Pomarańcz, przesuń suwak Siły Skoku na 95 i wybierz przycisk 5 Monet. Na planszy od razu pojawi się pełna fontanna 5 monet!',
        narrationEn:
          'Click the Golden Orange block, slide JumpPower to 95, and select 5 Coins. A full fountain of 5 coins appears on the stage immediately!',
        robloxStudioPath: 'Workspace -> Coins -> Coin1..Coin5',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")\nhumanoid.JumpPower = 95\nworkspace.GameRules.CoinsGoal = 5',
      },
    ],
    robloxStudioStepsPl: [
      'Pobierz plik `.rbxlx` tej misji i otwórz go w Roblox Studio — w folderze `Workspace.Coins` zobaczysz wszystkie 5 złotych monet!',
      'Kliknij Play (F5) i przeskocz po złotych platformach, zbierając wszystkie 5 monet.',
    ],
    robloxStudioStepsEn: [
      'Download the `.rbxlx` file for this mission and open it in Roblox Studio — inside `Workspace.Coins` you will see all 5 gold coins!',
      'Press Play (F5) and jump across the golden platforms to collect all 5 coins.',
    ],
    quiz: {
      questionPl: 'Która komenda decyduje o tym, ile złotych monet pojawi się na mapie do zebrania?',
      questionEn: 'Which command decides how many gold coins appear on the map to collect?',
      optionsPl: [
        'workspace.GameRules.CoinsGoal = 5',
        'humanoid.WalkSpeed = 5',
        'workspace.GravityScale = 5',
        'BrickColor.new("Cyan")',
      ],
      optionsEn: [
        'workspace.GameRules.CoinsGoal = 5',
        'humanoid.WalkSpeed = 5',
        'workspace.GravityScale = 5',
        'BrickColor.new("Cyan")',
      ],
      correctIndex: 0,
      explanationPl:
        'Super! `CoinsGoal = 5` informuje grę, że na mapie ma się pojawić 5 monet wymaganych do odblokowania Pucharu.',
      explanationEn:
        'Awesome! `CoinsGoal = 5` tells the game to spawn 5 coins required to unlock the Trophy.',
    },
  },
  {
    id: 'jr-roblox-6',
    trackId: 'roblox_10_14',
    order: 32,
    ageBadgePl: '10–14 lat · Roblox #6',
    ageBadgeEn: 'Ages 10–14 · Roblox #6',
    titlePl: 'Dźwignia ClickDetector i Tajne Przejście nad Lawą',
    titleEn: 'ClickDetector Lever & Secret Passage Over Lava',
    subtitlePl: 'Aktywacja migającego mostu i pułapki lawy po kliknięciu tajnej dźwigni',
    subtitleEn: 'Activating a blinking bridge and lava trap when clicking a secret lever',
    xpReward: 210,
    durationMinutes: 16,
    storyIntroPl:
      'W grach przygodowych Roblox gracze uwielbiają tajne przejścia! Dodamy do klocka obiekt `ClickDetector`, który po kliknięciu myszką zmienia kolor mostu na Kosmiczny Indygo (`Bright blue`), włącza migający most (`CanCollide = false`) i aktywuje lawę pod spodem!',
    storyIntroEn:
      'In Roblox adventure games, players love secret passages! We will add a `ClickDetector` to a block that turns the bridge Cosmic Indigo (`Bright blue`), activates the blinking bridge (`CanCollide = false`), and turns on the lava below!',
    kidAnalogyPl:
      'Wyobraź sobie sekretny przycisk w zamku rycerzy: kiedy klikniesz go kursorem myszki (`MouseClick`), ukryty most nad fosą z lawą zaczyna się pojawiać i znikać!',
    kidAnalogyEn:
      'Imagine a secret button in a knight castle: when you click it with your mouse cursor (`MouseClick`), a hidden bridge over the lava moat starts appearing and disappearing!',
    kidGlossary: [
      {
        term: 'ClickDetector',
        meaningPl: 'Dodatek do klocka w Roblox Studio, który pozwala klikać go myszką lub palcem na ekranie.',
        meaningEn: 'A component added to a block in Roblox Studio that lets players click or tap it.',
      },
      {
        term: 'MouseClick',
        meaningPl: 'Zdarzenie uruchamiane dokładnie w chwili, gdy gracz kliknie klocek z ClickDetectorem.',
        meaningEn: 'An event triggered the exact moment a player clicks a block with a ClickDetector.',
      },
      {
        term: 'CanCollide = false',
        meaningPl: 'Przełącznik sprawiający, że tajny most miga i przepuszcza gracza w fazie ducha.',
        meaningEn: 'A switch that makes the secret bridge blink and let players pass through during its ghost phase.',
      },
    ],
    commonMistakeKidPl:
      'Pamiętaj, aby włączyć zarówno lawę (`LavaBlock.CanTouch = true`), jak i migający most (`VanishingBridge.CanCollide = false`)!',
    commonMistakeKidEn:
      'Remember to enable both the lava (`LavaBlock.CanTouch = true`) and the blinking bridge (`VanishingBridge.CanCollide = false`)!',
    parentTipPl:
      'Obiekt `ClickDetector` w Roblox Studio to najprostszy sposób na stworzenie interaktywnych drzwi, przełączników światła i skrzyń ze skarbami.',
    parentTipEn:
      'A `ClickDetector` object in Roblox Studio is the easiest way to build interactive doors, light switches, and treasure chests.',
    goalDescriptionPl:
      'Ustaw kolor platformy na Kosmiczny Indygo (`Bright blue`), włącz Lawę (`LavaBlock.CanTouch = true`), włącz Znikający Most (`CanCollide = false`) oraz ustaw `JumpPower >= 85`.',
    goalDescriptionEn:
      'Set platform color to Cosmic Indigo (`Bright blue`), enable Lava (`LavaBlock.CanTouch = true`), enable Vanishing Bridge (`CanCollide = false`), and set `JumpPower >= 85`.',
    starterLuauCode: `-- Misja 32: Tajna Dźwignia ClickDetector
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
humanoid.JumpPower = 65
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.CanCollide = true`,
    solutionLuauCode: `-- Misja 32: Tajna Dźwignia ClickDetector (Rozwiązanie)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.JumpPower = 90
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.CanCollide = false`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 65,
      walkSpeed: 22,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'indigo' &&
        config.jumpPower >= 85 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled,
      hintPl:
        'Ustaw kolor na Kosmiczny Indygo (Bright blue), JumpPower >= 85, włącz Lawę (CanTouch = true) oraz Znikający Most (CanCollide = false)!',
      hintEn:
        'Set color to Cosmic Indigo (Bright blue), JumpPower >= 85, enable Lava (CanTouch = true), and Vanishing Bridge (CanCollide = false)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 24,
        titlePl: 'Dodawanie ClickDetector do dźwigni w Explorerze',
        titleEn: 'Adding a ClickDetector to a lever in Explorer',
        narrationPl:
          'W Roblox Studio kliknij plusik (+) obok klocka dźwigni i wybierz ClickDetector. Teraz w skrypcie możesz reagować na kliknięcie myszką!',
        narrationEn:
          'In Roblox Studio, click the plus (+) icon next to your lever part and choose ClickDetector. Now your script can respond to mouse clicks!',
        robloxStudioPath: 'Explorer -> LeverPart -> (+) -> ClickDetector',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")\nworkspace.LavaBlock.CanTouch = true\nworkspace.VanishingBridge.CanCollide = false',
      },
    ],
    robloxStudioStepsPl: [
      'W oknie Explorer dodaj do dowolnego klocka obiekt `ClickDetector` oraz `Script`.',
      'Wpisz `script.Parent.ClickDetector.MouseClick:Connect(function() ... end)`, aby po kliknięciu otwierać tajny most nad lawą!',
    ],
    robloxStudioStepsEn: [
      'In the Explorer window, add a `ClickDetector` and a `Script` inside any Part.',
      'Write `script.Parent.ClickDetector.MouseClick:Connect(function() ... end)` to open the secret bridge over lava when clicked!',
    ],
    quiz: {
      questionPl: 'Jaki obiekt wkładamy do klocka w Roblox Studio, aby gracz mógł kliknąć go kursorem myszki?',
      questionEn: 'Which object do we place inside a block in Roblox Studio so a player can click it with their mouse cursor?',
      optionsPl: ['ClickDetector', 'Smoke', 'Decal', 'WeldConstraint'],
      optionsEn: ['ClickDetector', 'Smoke', 'Decal', 'WeldConstraint'],
      correctIndex: 0,
      explanationPl:
        'Tak! `ClickDetector` zmienia kursor gracza w rączkę i wykrywa kliknięcie zdarzeniem `MouseClick`.',
      explanationEn:
        'Yes! `ClickDetector` turns the player cursor into a hand icon and detects clicks with the `MouseClick` event.',
    },
  },
  {
    id: 'jr-arcade-6',
    trackId: 'arcade_12_16',
    order: 33,
    ageBadgePl: '11–15 lat · Fizyka #6',
    ageBadgeEn: 'Ages 11–15 · Physics #6',
    titlePl: 'Odbijające Zderzaki (Pinball Bumpers) i NiskiOpór Powietrza',
    titleEn: 'Pinball Bumpers & Low Air Drag Physics',
    subtitlePl: 'Łączymy księżycową grawitację z odrzutem sprężystych zderzaków',
    subtitleEn: 'Combining moon gravity with bouncy pinball bumper impulses',
    xpReward: 225,
    durationMinutes: 17,
    storyIntroPl:
      'Zbudujmy kosmiczny flipper (Pinball Obby)! Kiedy połączysz niską grawitację (`GravityScale = 0.65`), szmaragdowe zderzaki (`Bright green`), super-odrzut skoku (`JumpPower = 105`) i szybki ślizg (`WalkSpeed = 32`), Twoja postać będzie odbijać się między platformami jak kulka w automacie!',
    storyIntroEn:
      'Let us build a space Pinball Obby! When you combine low gravity (`GravityScale = 0.65`), emerald bumpers (`Bright green`), super jump impulse (`JumpPower = 105`), and fast glide (`WalkSpeed = 32`), your character bounces between platforms like a pinball!',
    kidAnalogyPl:
      'To jak skakanie na dmuchanym zamku na Księżycu: każde odbicie od zielonego zderzaka wyrzuca Cię wysoko i daleko do przodu!',
    kidAnalogyEn:
      'It is like jumping on a bouncy castle on the Moon: every bounce off a green bumper launches you high and far forward!',
    kidGlossary: [
      {
        term: 'AssemblyLinearVelocity',
        meaningPl: 'Właściwość fizyczna w Roblox Studio nadająca klockowi lub postaci natychmiastową prędkość odrzutu.',
        meaningEn: 'A physics property in Roblox Studio that gives a part or character instant knockback velocity.',
      },
      {
        term: 'GravityScale = 0.65',
        meaningPl: 'Obniżona grawitacja, dzięki której lot po odbiciu trwa znacznie dłużej.',
        meaningEn: 'Reduced gravity that makes your flight after bouncing last much longer.',
      },
      {
        term: 'CustomPhysicalProperties',
        meaningPl: 'Ustawienia tarcia i sprężystości (Elasticity) klocka w Roblox Studio.',
        meaningEn: 'Friction and elasticity settings of a block in Roblox Studio.',
      },
    ],
    commonMistakeKidPl:
      'Jeśli zostawisz `GravityScale = 1.0`, grawitacja Ziemi zbyt szybko ściągnie postać w dół po odbiciu od zderzaka!',
    commonMistakeKidEn:
      'If you leave `GravityScale = 1.0`, Earth gravity will pull your character down too quickly after hitting a bumper!',
    parentTipPl:
      'W tej lekcji dziecko poznaje pojęcie sprężystości (Elasticity) i wektora prędkości — to praktyczna fizyka ze szkoły pokazana w grze 3D.',
    parentTipEn:
      'In this lesson your child explores elasticity and velocity vectors — real school physics demonstrated inside a 3D game.',
    goalDescriptionPl:
      'Ustaw kolor Szmaragdowa Zieleń (`Bright green`), `GravityScale <= 0.75`, `JumpPower >= 100` oraz `WalkSpeed >= 30`.',
    goalDescriptionEn:
      'Set color to Emerald Green (`Bright green`), `GravityScale <= 0.75`, `JumpPower >= 100`, and `WalkSpeed >= 30`.',
    starterLuauCode: `-- Misja 33: Odbijające Zderzaki Pinball
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
workspace.GravityScale = 1.0
humanoid.JumpPower = 70
humanoid.WalkSpeed = 18`,
    solutionLuauCode: `-- Misja 33: Odbijające Zderzaki Pinball (Rozwiązanie)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")
workspace.GravityScale = 0.65
humanoid.JumpPower = 105
humanoid.WalkSpeed = 32`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 70,
      walkSpeed: 18,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'emerald' &&
        config.gravityScale <= 0.75 &&
        config.jumpPower >= 100 &&
        config.walkSpeed >= 30,
      hintPl:
        'Wybierz Szmaragdową Zieleń (Bright green), obniż Grawitację (GravityScale <= 0.75), ustaw JumpPower >= 100 i WalkSpeed >= 30!',
      hintEn:
        'Pick Emerald Green (Bright green), lower GravityScale (<= 0.75), set JumpPower >= 100, and WalkSpeed >= 30!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Programowanie sprężystych zderzaków w Luau',
        titleEn: 'Programming bouncy pinball bumpers in Luau',
        narrationPl:
          'Ustawiamy zielony kolor zderzaka, grawitację 0.65x oraz wysokie odbicie JumpPower = 105. Przetestuj w symulatorze, jak daleko leci Twoja postać!',
        narrationEn:
          'We set the green bumper color, 0.65x gravity, and high bounce JumpPower = 105. Test in the simulator how far your character flies!',
        robloxStudioPath: 'Workspace -> BumperPart -> CustomPhysicalProperties',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")\nworkspace.GravityScale = 0.65\nhumanoid.JumpPower = 105',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio zaznacz klocek zderzaka i w oknie Properties włącz `CustomPhysicalProperties`, ustawiając `Elasticity = 1`.',
      'Pobierz świat 3D `.rbxlx` i przetestuj skoki przy obniżonej grawitacji!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, select your bumper block and enable `CustomPhysicalProperties` in Properties, setting `Elasticity = 1`.',
      'Download the `.rbxlx` 3D world and test jumping under reduced gravity!',
    ],
    quiz: {
      questionPl: 'Który parametr w `CustomPhysicalProperties` klocka w Roblox Studio odpowiada za jego sprężystość (odbijanie jak piłka)?',
      questionEn: 'Which parameter inside a block\'s `CustomPhysicalProperties` in Roblox Studio controls how bouncy it is?',
      optionsPl: ['Elasticity', 'Transparency', 'CastShadow', 'Archivable'],
      optionsEn: ['Elasticity', 'Transparency', 'CastShadow', 'Archivable'],
      correctIndex: 0,
      explanationPl:
        'Brawo! `Elasticity` (sprężystość) ustawione na `1.0` sprawia, że klocek odbija obiekty jak trampolina lub zderzak w pinballu.',
      explanationEn:
        'Bravo! `Elasticity` set to `1.0` makes a block bounce objects like a trampoline or pinball bumper.',
    },
  },
  {
    id: 'jr-tycoon-6',
    trackId: 'tycoon_13_16',
    order: 34,
    ageBadgePl: '12–16 lat · Tycoon #6',
    ageBadgeEn: 'Ages 12–16 · Tycoon #6',
    titlePl: 'System Odrodzenia Fabryki (Rebirth) i Podwójny Mnożnik 2x',
    titleEn: 'Tycoon Rebirth System & 2x Coin Multiplier',
    subtitlePl: 'Resetowanie fabryki w zamian za stały mnożnik monet i prestiżowe ulepszenia',
    subtitleEn: 'Resetting the factory in exchange for a permanent coin multiplier and prestige upgrades',
    xpReward: 245,
    durationMinutes: 18,
    storyIntroPl:
      'Każdy wielki hit typu Tycoon w Roblox ma przycisk **Rebirth (Odrodzenie)**! Gdy gracz zbierze pełną pulę 5 złotych monet (`CoinsGoal = 5`), jego fabryka awansuje na Złoty Prestiż (`Bright yellow`), włącza turbo-bieg (`WalkSpeed = 35`) i wysoki skok (`JumpPower = 95`)!',
    storyIntroEn:
      'Every big Tycoon hit on Roblox features a **Rebirth** button! Once a player collects all 5 gold coins (`CoinsGoal = 5`), their factory upgrades to Golden Prestige (`Bright yellow`), unlocking turbo sprint (`WalkSpeed = 35`) and high jump (`JumpPower = 95`)!',
    kidAnalogyPl:
      'To jak ukończenie całej gry i rozpoczęcie jej w trybie „Nowa Gra Plus” ze złotą zbroją i podwójną prędkością zdobywania punktów!',
    kidAnalogyEn:
      'It is like beating a game and starting "New Game Plus" with golden armor and double point-earning speed!',
    kidGlossary: [
      {
        term: 'Rebirth (Odrodzenie)',
        meaningPl: 'Mechanika w grach Tycoon: wymiana zebranych monet na wyższy poziom prestiżu i stały mnożnik zarobków (np. 2x).',
        meaningEn: 'A Tycoon mechanic: trading collected coins for a higher prestige rank and a permanent earnings multiplier (e.g. 2x).',
      },
      {
        term: 'Multiplier (Mnożnik)',
        meaningPl: 'Liczba, przez którą mnożymy zdobywane monety (np. każda moneta daje 2 lub 4 punkty zamiast 1).',
        meaningEn: 'A number that multiplies earned coins (e.g. each coin grants 2 or 4 points instead of 1).',
      },
      {
        term: 'CoinsGoal = 5',
        meaningPl: 'Maksymalny próg monet wymagany do aktywacji przycisku Rebirth.',
        meaningEn: 'The maximum coin threshold required to activate the Rebirth button.',
      },
    ],
    commonMistakeKidPl:
      'Jeśli w systemie Rebirth zresetujesz monety gracza, ale zapomnisz zwiększyć zmienną `multiplier = multiplier + 1`, gracz straci monety bez nagrody!',
    commonMistakeKidEn:
      'If your Rebirth script resets the player\'s coins without increasing `multiplier = multiplier + 1`, the player loses coins without getting the reward!',
    parentTipPl:
      'Mechanika „Rebirth” uczy projektowania ekonomii gry i mnożenia wartości w zmiennych (`coins = coins + (wartosc * mnoznik)`).',
    parentTipEn:
      'The "Rebirth" mechanic teaches game economy design and variable multiplication (`coins = coins + (baseValue * multiplier)`).',
    goalDescriptionPl:
      'Ustaw kolor na Złoty Pomarańcz (`Bright yellow`), `CoinsGoal = 5`, `WalkSpeed >= 34` oraz `JumpPower >= 90`.',
    goalDescriptionEn:
      'Set color to Golden Orange (`Bright yellow`), `CoinsGoal = 5`, `WalkSpeed >= 34`, and `JumpPower >= 90`.',
    starterLuauCode: `-- Misja 34: System Rebirth w Fabryce Tycoon
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
workspace.GameRules.CoinsGoal = 3
humanoid.WalkSpeed = 20
humanoid.JumpPower = 70`,
    solutionLuauCode: `-- Misja 34: System Rebirth w Fabryce Tycoon (Rozwiązanie)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")
workspace.GameRules.CoinsGoal = 5
humanoid.WalkSpeed = 35
humanoid.JumpPower = 95`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 70,
      walkSpeed: 20,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'amber' &&
        config.coinsGoal >= 5 &&
        config.walkSpeed >= 34 &&
        config.jumpPower >= 90,
      hintPl:
        'Aktywuj Złoty Prestiż Rebirth: wybierz Złoty Pomarańcz (Bright yellow), ustaw 5 monet (CoinsGoal = 5), WalkSpeed >= 34 i JumpPower >= 90!',
      hintEn:
        'Activate Golden Rebirth Prestige: pick Golden Orange (Bright yellow), set 5 coins (CoinsGoal = 5), WalkSpeed >= 34, and JumpPower >= 90!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Jak zaprogramować przycisk Rebirth i mnożnik 2x',
        titleEn: 'How to code a Rebirth button and 2x multiplier',
        narrationPl:
          'Sprawdzamy `if coins.Value >= 500 then`, zerujemy monety, dodajemy `+1` do statystyki `Rebirths` i od tej chwili każda zebrana moneta daje podwójny bonus!',
        narrationEn:
          'We check `if coins.Value >= 500 then`, reset coins to 0, add `+1` to `Rebirths`, and from then on every coin collected grants a double bonus!',
        robloxStudioPath: 'Workspace -> TycoonRebirthPad -> RebirthScript',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")\nworkspace.GameRules.CoinsGoal = 5\nhumanoid.WalkSpeed = 35',
      },
    ],
    robloxStudioStepsPl: [
      'W folderze `leaderstats` dodaj drugą statystykę `IntValue` o nazwie `Rebirths` z wartością początkową `0`.',
      'Podczas zbierania monety dodawaj `coins.Value += 10 * (rebirths.Value + 1)` — każde odrodzenie zwiększy zarobki fabryki!',
    ],
    robloxStudioStepsEn: [
      'Inside `leaderstats`, add a second `IntValue` named `Rebirths` with an initial value of `0`.',
      'When collecting a coin, add `coins.Value += 10 * (rebirths.Value + 1)` — each rebirth multiplies your factory earnings!',
    ],
    quiz: {
      questionPl: 'Ile punktów za jedną monetę (bazowo wartą 10) otrzyma gracz, który ma `Rebirths = 1` we wzorze `10 * (Rebirths + 1)`?',
      questionEn: 'How many points per coin (base value 10) will a player with `Rebirths = 1` get using the formula `10 * (Rebirths + 1)`?',
      optionsPl: ['20 punktów (podwójny mnożnik 2x)', '10 punktów', '0 punktów', '1 punkt'],
      optionsEn: ['20 points (2x double multiplier)', '10 points', '0 points', '1 point'],
      correctIndex: 0,
      explanationPl:
        'Dokładnie! `10 * (1 + 1) = 20` punktów — dzięki temu gracz po odrodzeniu (Rebirth) rozwija fabrykę dwa razy szybciej!',
      explanationEn:
        'Exactly! `10 * (1 + 1) = 20` points — so after a Rebirth the player rebuilds their factory twice as fast!',
    },
  },
  {
    id: 'jr-multi-6',
    trackId: 'multiplayer_13_16',
    order: 35,
    ageBadgePl: '12–16 lat · Multiplayer #6',
    ageBadgeEn: 'Ages 12–16 · Multiplayer #6',
    titlePl: 'Globalna Tablica Mistrzów (OrderedDataStore) i Turniej',
    titleEn: 'Global Hall of Fame (OrderedDataStore) & Tournament',
    subtitlePl: 'Ranking TOP 10 najlepszych graczy ze wszystkich serwerów Roblox',
    subtitleEn: 'TOP 10 leaderboard of the best players across all Roblox servers',
    xpReward: 260,
    durationMinutes: 20,
    storyIntroPl:
      'Zwykła tablica `leaderstats` pokazuje tylko graczy na jednym serwerze. A jak stworzyć **Globalną Tablicę Mistrzów TOP 10** ze wszystkich serwerów na świecie? W Roblox służy do tego `OrderedDataStore`! Przygotujmy arenę turniejową z neonowym błękitem (`Cyan`), 5 monetami, migającym mostem i lawą!',
    storyIntroEn:
      'A regular `leaderstats` board only shows players in one server. How do you build a **Global TOP 10 Hall of Fame** across every server worldwide? Roblox provides `OrderedDataStore`! Let us prepare the tournament arena with Neon Cyan (`Cyan`), 5 coins, a blinking bridge, and lava!',
    kidAnalogyPl:
      'To jak wielka złota tablica rekordów na ścianie salonu gier: nawet gdy wyłączysz komputer, Twoje imię i wynik są widoczne na 1. miejscu dla graczy z całego świata!',
    kidAnalogyEn:
      'It is like a giant golden high-score board on the wall of an arcade: even after you turn off your PC, your name and score stay in 1st place for players worldwide!',
    kidGlossary: [
      {
        term: 'OrderedDataStore',
        meaningPl: 'Specjalna baza danych Roblox, która automatycznie sortuje wyniki graczy od najwyższego do najniższego.',
        meaningEn: 'A special Roblox database that automatically sorts player scores from highest to lowest.',
      },
      {
        term: 'GetSortedAsync(false, 10)',
        meaningPl: 'Funkcja pobierająca 10 najlepszych wyników w kolejności malejącej (TOP 10).',
        meaningEn: 'A function that fetches the top 10 highest scores in descending order.',
      },
      {
        term: 'SurfaceGui',
        meaningPl: 'Ekran wyświetlany bezpośrednio na ścianie trójwymiarowego klocka w świecie gry.',
        meaningEn: 'A screen displayed directly on the face of a 3D block inside the game world.',
      },
    ],
    commonMistakeKidPl:
      'W `OrderedDataStore` można zapisywać wyłącznie liczby całkowite (np. wynik `500`), a nie długie teksty!',
    commonMistakeKidEn:
      '`OrderedDataStore` only stores whole numbers (like score `500`), not long text strings!',
    parentTipPl:
      'Sortowanie wyników z bazy danych (`OrderedDataStore`) to ten sam mechanizm, którego używają prawdziwe rankingi e-sportowe i aplikacje webowe.',
    parentTipEn:
      'Sorting database records (`OrderedDataStore`) is the exact same mechanism used by real esports leaderboards and web apps.',
    goalDescriptionPl:
      'Ustaw kolor Neonowy Błękit (`Cyan`), włącz Lawę (`CanTouch = true`), Znikający Most (`CanCollide = false`), `CoinsGoal = 5` oraz `WalkSpeed >= 30`.',
    goalDescriptionEn:
      'Set color to Neon Cyan (`Cyan`), enable Lava (`CanTouch = true`), Vanishing Bridge (`CanCollide = false`), `CoinsGoal = 5`, and `WalkSpeed >= 30`.',
    starterLuauCode: `-- Misja 35: Turniej Globalnej Tablicy Mistrzów TOP 10
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.WalkSpeed = 20
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.CanCollide = true
workspace.GameRules.CoinsGoal = 2`,
    solutionLuauCode: `-- Misja 35: Turniej Globalnej Tablicy Mistrzów TOP 10 (Rozwiązanie)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")
humanoid.WalkSpeed = 32
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.CanCollide = false
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 85,
      walkSpeed: 20,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'cyan' &&
        config.walkSpeed >= 30 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled &&
        config.coinsGoal >= 5,
      hintPl:
        'Skonfiguruj Arenę Turniejową: Neonowy Błękit (Cyan), WalkSpeed >= 30, Lawa WŁ., Znikający Most WŁ. oraz 5 monet!',
      hintEn:
        'Configure the Tournament Arena: Neon Cyan (Cyan), WalkSpeed >= 30, Lava ON, Vanishing Bridge ON, and 5 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 26,
        titlePl: 'Pobieranie TOP 10 graczy przez OrderedDataStore',
        titleEn: 'Fetching TOP 10 players with OrderedDataStore',
        narrationPl:
          'Wywołujemy `DataStoreService:GetOrderedDataStore("TopCoins_v1")` oraz `GetSortedAsync(false, 10)` i wyświetlamy 10 najlepszych graczy na tablicy SurfaceGui w lobby!',
        narrationEn:
          'We call `DataStoreService:GetOrderedDataStore("TopCoins_v1")` and `GetSortedAsync(false, 10)` to display the top 10 players on a SurfaceGui board in the lobby!',
        robloxStudioPath: 'ServerScriptService -> GlobalLeaderboardScript',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")\nworkspace.LavaBlock.CanTouch = true\nworkspace.VanishingBridge.CanCollide = false\nworkspace.GameRules.CoinsGoal = 5',
      },
    ],
    robloxStudioStepsPl: [
      'Dodaj do dużej ściany w lobby obiekt `SurfaceGui`, a w nim `ScrollingFrame` na listę TOP 10 graczy.',
      'W `ServerScriptService` użyj `GetOrderedDataStore("TopWinners")` oraz metody `GetSortedAsync(false, 10)`, aby pobrać 10 najwyższych wyników.',
    ],
    robloxStudioStepsEn: [
      'Add a `SurfaceGui` with a `ScrollingFrame` to a large wall in your lobby for the TOP 10 player list.',
      'In `ServerScriptService`, use `GetOrderedDataStore("TopWinners")` and `GetSortedAsync(false, 10)` to fetch the top 10 highest scores.',
    ],
    quiz: {
      questionPl: 'Czym różni się `OrderedDataStore` od zwykłego `DataStore` w Roblox Studio?',
      questionEn: 'How does `OrderedDataStore` differ from a standard `DataStore` in Roblox Studio?',
      optionsPl: [
        'Potrafi automatycznie sortować zapisane liczby (np. wyniki TOP 10 graczy od największego do najmniejszego)',
        'Służy tylko do malowania tekstur na niebie',
        'Działa wyłącznie bez internetu',
        'Kasuje wszystkie skrypty po wyjściu z gry',
      ],
      optionsEn: [
        'It automatically sorts stored numbers (such as TOP 10 player scores from highest to lowest)',
        'It is only used for painting sky textures',
        'It only works offline without internet',
        'It deletes all scripts when leaving the game',
      ],
      correctIndex: 0,
      explanationPl:
        'Świetnie! `OrderedDataStore` pozwala jednym wywołaniem `GetSortedAsync` pobrać posortowany ranking najlepszych graczy.',
      explanationEn:
        'Great! `OrderedDataStore` lets you fetch a sorted leaderboard of top players with a single `GetSortedAsync` call.',
    },
  },
  {
    id: 'jr-boss-6',
    trackId: 'ai_boss_14_16',
    order: 36,
    ageBadgePl: '13–16 lat · Wielki Finał #36',
    ageBadgeEn: 'Ages 13–16 · Grand Finale #36',
    titlePl: 'Smoczy Boss z Paskiem Zdrowia (BillboardGui) i Korona Twórcy 3D',
    titleEn: 'Dragon Boss with Health Bar (BillboardGui) & 3D Creator Crown',
    subtitlePl: 'Ostateczna bitwa 36/36: latający pasek HP nad Bossem i pełna synchronizacja z Roblox Studio',
    subtitleEn: 'Ultimate battle 36/36: floating HP bar above the Boss and full Roblox Studio sync',
    xpReward: 400,
    durationMinutes: 25,
    storyIntroPl:
      'Oto **Ostateczny Finał Akademii (Misja 36/36)**! Zbudujemy Smoczego Bossa z pływającym nad jego głową paskiem zdrowia (`BillboardGui`), włączymy Karmazynową Arenę (`Bright red`), Księżycowy Skok (`GravityScale = 0.65`, `JumpPower = 115`), Turbo-Unik (`WalkSpeed = 38`), Lawę, Migający Most i 5 Monet, a następnie wyeksportujemy całą grę 3D `.rbxlx` do Roblox Studio!',
    storyIntroEn:
      'Welcome to the **Ultimate Academy Finale (Mission 36/36)**! We will build a Dragon Boss with a floating health bar above its head (`BillboardGui`), activate the Crimson Arena (`Bright red`), Moon Jump (`GravityScale = 0.65`, `JumpPower = 115`), Turbo Dodge (`WalkSpeed = 38`), Lava, Blinking Bridge, and 5 Coins, and export the complete 3D `.rbxlx` game to Roblox Studio!',
    kidAnalogyPl:
      'To jak wielka finałowa walka z Bossem w Twojej ulubionej grze RPG: nad głową Smoka widzisz zielono-czerwony pasek zdrowia (`BillboardGui`), który obraca się zawsze w stronę kamery gracza!',
    kidAnalogyEn:
      'It is like the epic final Boss battle in your favorite RPG: above the Dragon\'s head you see a green-and-red health bar (`BillboardGui`) that always faces the player\'s camera!',
    kidGlossary: [
      {
        term: 'BillboardGui',
        meaningPl: 'Trójwymiarowy interfejs (np. pasek zdrowia lub nazwa Bossa), który unosi się nad głową postaci w świecie 3D i zawsze patrzy w stronę kamery.',
        meaningEn: 'A 3D interface (like a health bar or Boss name) that floats above a character\'s head in 3D space and always faces the camera.',
      },
      {
        term: 'HealthChanged',
        meaningPl: 'Zdarzenie obiektu Humanoid uruchamiane za każdym razem, gdy Boss lub gracz traci albo odzyskuje punkty życia.',
        meaningEn: 'A Humanoid event triggered every time the Boss or player loses or regains health points.',
      },
      {
        term: 'Korona Twórcy Gier 36/36',
        meaningPl: 'Najwyższy tytuł w Akademii Junior & Roblox po ukończeniu wszystkich 6 poziomów wiekowych!',
        meaningEn: 'The highest title in the Junior & Roblox Academy after completing all 6 age levels!',
      },
    ],
    commonMistakeKidPl:
      'Upewnij się, że włączyłeś wszystkie 7 parametrów Finałowej Areny Smoka przed pobraniem świata `.rbxlx`!',
    commonMistakeKidEn:
      'Make sure you enable all 7 Dragon Finale Arena parameters before downloading the `.rbxlx` world!',
    parentTipPl:
      'Ukończenie wszystkich 36 misji oznacza, że dziecko przeszło pełną ścieżkę od wizualnych klocków logicznych aż po język Luau, fizykę 3D, bazy danych DataStore, interfejsy GUI i dwukierunkową pracę z Roblox Studio!',
    parentTipEn:
      'Completing all 36 missions means your child has progressed from visual logic blocks all the way to Luau scripting, 3D physics, DataStore databases, GUI interfaces, and bidirectional Roblox Studio workflows!',
    goalDescriptionPl:
      'Włącz pełną Finałową Arenę Smoka (36/36): Karmazynowy Róż (`Bright red`), `JumpPower >= 110`, `WalkSpeed >= 36`, `GravityScale <= 0.75`, Lawa WŁ., Znikający Most WŁ. oraz `CoinsGoal = 5`.',
    goalDescriptionEn:
      'Activate the full Dragon Finale Arena (36/36): Crimson Rose (`Bright red`), `JumpPower >= 110`, `WalkSpeed >= 36`, `GravityScale <= 0.75`, Lava ON, Vanishing Bridge ON, and `CoinsGoal = 5`.',
    starterLuauCode: `-- Misja 36: WIELKI FINAŁ (36/36) — Smoczy Boss & Korona Twórcy 3D!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.JumpPower = 75
humanoid.WalkSpeed = 20
workspace.GravityScale = 1.0
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.CanCollide = true
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Misja 36: WIELKI FINAŁ (36/36) — Smoczy Boss & Korona Twórcy 3D!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")
humanoid.JumpPower = 115
humanoid.WalkSpeed = 38
workspace.GravityScale = 0.65
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.CanCollide = false
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 75,
      walkSpeed: 20,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'rose' &&
        config.jumpPower >= 110 &&
        config.walkSpeed >= 36 &&
        config.gravityScale <= 0.75 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled &&
        config.coinsGoal >= 5,
      hintPl:
        'Włącz wszystkie moce Wielkiego Finału (36/36): Karmazynowy Róż (Bright red), JumpPower >= 110, WalkSpeed >= 36, GravityScale <= 0.75, Lawę WŁ., Znikający Most WŁ. i 5 monet!',
      hintEn:
        'Enable every Grand Finale power (36/36): Crimson Rose (Bright red), JumpPower >= 110, WalkSpeed >= 36, GravityScale <= 0.75, Lava ON, Vanishing Bridge ON, and 5 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 28,
        titlePl: 'Tworzenie paska zdrowia BillboardGui nad głową Bossa',
        titleEn: 'Creating a BillboardGui health bar above the Boss head',
        narrationPl:
          'Wkładamy `BillboardGui` do głowy Bossa (`Boss.Head`), ustawiamy `StudsOffset = Vector3.new(0, 4, 0)` i aktualizujemy szerokość zielonego paska przy każdym zdarzeniu `Humanoid.HealthChanged`!',
        narrationEn:
          'We place a `BillboardGui` inside `Boss.Head`, set `StudsOffset = Vector3.new(0, 4, 0)`, and update the green bar width on every `Humanoid.HealthChanged` event!',
        robloxStudioPath: 'Workspace -> DragonBoss -> Head -> BillboardGui -> HealthBar',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")\nhumanoid.JumpPower = 115\nhumanoid.WalkSpeed = 38\nworkspace.GravityScale = 0.65',
      },
    ],
    robloxStudioStepsPl: [
      'W modelu Bossa kliknij plusik (+) przy `Head` i dodaj `BillboardGui`, a w nim zielony `Frame` jako pasek HP.',
      'Kliknij „Pobierz Świat 3D do Roblox Studio (.rbxlx)”, uruchom grę w Roblox Studio (F5) i odbierz dyplom ukończenia wszystkich 36 lekcji!',
    ],
    robloxStudioStepsEn: [
      'Inside the Boss model, click the plus (+) next to `Head` and add a `BillboardGui` with a green `Frame` as the HP bar.',
      'Click "Open in Roblox Studio (.rbxlx)", run your game in Roblox Studio (F5), and claim your 36/36 Graduation Diploma!',
    ],
    quiz: {
      questionPl: 'Który obiekt GUI w Roblox Studio unosi się w świecie 3D nad głową postaci (np. pasek życia Bossa) i zawsze obraca się przodem do kamery?',
      questionEn: 'Which GUI object in Roblox Studio floats in 3D space above a character\'s head (like a Boss health bar) and always faces the camera?',
      optionsPl: ['BillboardGui', 'StarterPack', 'SoundService', 'CollisionGroup'],
      optionsEn: ['BillboardGui', 'StarterPack', 'SoundService', 'CollisionGroup'],
      correctIndex: 0,
      explanationPl:
        '`BillboardGui` to element interfejsu zawieszony w przestrzeni 3D nad obiektem.',
      explanationEn:
        '`BillboardGui` is a UI container suspended in 3D space above an object.',
    },
  },
  bridgeMystery,
  ...FOREST_99_DAYS_MISSIONS,
];

/**
 * Parses kids' Luau script edits into live simulator configuration so typing real Luau code
 * immediately updates the playable Obby game!
 */
function withoutLuauComments(code: string): string {
  return code.replace(/--\[\[([\s\S]*?)\]\]|--[^\r\n]*/g, '');
}

export function parseLuauCodeIntoSimConfig(
  code: string,
  fallback: RobloxSimulatorConfig
): RobloxSimulatorConfig {
  const next: RobloxSimulatorConfig = { ...fallback };
  code = withoutLuauComments(code);

  // Only literal assignments, never numbers printed inside a string.
  const statements = code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\[\[[\s\S]*?\]\]/g, ' ');
  const assignments = statements.matchAll(/\b(JumpPower|WalkSpeed|CoinsGoal)\s*=\s*(\d+)(?=\s*(?:;|$))/gm);
  for (const [, key, raw] of assignments) {
    const value = Number(raw);
    if (!Number.isSafeInteger(value)) continue;
    if (key === 'JumpPower') next.jumpPower = Math.max(40, Math.min(125, value));
    if (key === 'WalkSpeed') next.walkSpeed = Math.max(12, Math.min(48, value));
    if (key === 'CoinsGoal') next.coinsGoal = Math.max(1, Math.min(5, value));
  }

  const gravMatch = code.match(/GravityScale\s*=\s*([0-9.]+)/i);
  if (gravMatch) {
    const val = Number(gravMatch[1]);
    if (Number.isFinite(val) && val >= 0.4 && val <= 1.5) {
      next.gravityScale = val;
    }
  }

  if (/Bright green|\bemerald\b/i.test(code)) {
    next.platformColor = 'emerald';
  } else if (/Bright yellow|\bgold\b|\bamber\b/i.test(code)) {
    next.platformColor = 'amber';
  } else if (/Bright red|\bcrimson\b|\brose\b/i.test(code)) {
    next.platformColor = 'rose';
  } else if (/\bCyan\b|\bToothpaste\b/i.test(code)) {
    next.platformColor = 'cyan';
  } else if (/Bright blue|\bindigo\b/i.test(code)) {
    next.platformColor = 'indigo';
  }

  if (/Health\s*=\s*0/i.test(code) || /LavaBlock\.CanTouch\s*=\s*true/i.test(code)) {
    next.lavaDamageEnabled = true;
  } else if (/Health\s*=\s*100/i.test(code) || /LavaBlock\.CanTouch\s*=\s*false/i.test(code)) {
    next.lavaDamageEnabled = false;
  }

  if (/CanCollide\s*=\s*false/i.test(code) || /VanishingBridge\.Enabled\s*=\s*true/i.test(code)) {
    next.vanishingBridgeEnabled = true;
  }

  return next;
}

export function juniorMissionNumber(mission: JuniorMission, isEn: boolean): string {
  if (mission.trackId !== 'blocks_7_10') return String(mission.order);
  const track = JUNIOR_ROBLOX_MISSIONS.filter(item => item.trackId === mission.trackId);
  return [track.findIndex(item => item.id === mission.id) + 1, track.length].join(isEn ? ' of ' : ' z ');
}
