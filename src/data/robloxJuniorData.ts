export type JuniorTrackId = 'blocks_7_10' | 'roblox_10_14' | 'arcade_12_16';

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

export interface JuniorMission {
  id: string;
  trackId: JuniorTrackId;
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
    ageRangePl: 'Wiek 7–10 lat · Poziom 1',
    ageRangeEn: 'Ages 7–10 · Level 1',
    titlePl: 'Wizualne Klocki Logiczne i Pierwsza Gra',
    titleEn: 'Visual Logic Blocks & First Game',
    descPl: 'Ustawiaj klocki komend (skok, szybkość, monety) i obserwuj na żywo, jak zamieniają się w prawdziwy kod gry!',
    descEn: 'Configure visual command blocks (jump, speed, coins) and watch how they turn into real game code live!',
    accentClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15',
  },
  {
    id: 'roblox_10_14',
    badgeCode: 'ROBLOX 10-14',
    ageRangePl: 'Wiek 10–14 lat · Poziom 2',
    ageRangeEn: 'Ages 10–14 · Level 2',
    titlePl: 'Tworzenie Gier w Roblox Studio (Język Luau)',
    titleEn: 'Roblox Studio Game Dev (Luau Scripting)',
    descPl: 'Zbuduj własny tor przeszkód Obby, świecącą lawę, znikające mosty, super-skok i tablicę wyników Leaderstats.',
    descEn: 'Build your own Obby obstacle course, glowing lava traps, vanishing bridges, super-jump, and Leaderstats scoreboard.',
    accentClass: 'text-amber-300 border-amber-500/40 bg-amber-500/15',
  },
  {
    id: 'arcade_12_16',
    badgeCode: 'ARCADE 12-16',
    ageRangePl: 'Wiek 12–16 lat · Poziom 3',
    ageRangeEn: 'Ages 12–16 · Level 3',
    titlePl: 'Fizyka Gier 2D, Grawitacja i Własny Silnik Arcade',
    titleEn: '2D Game Physics, Gravity & Custom Arcade Engine',
    descPl: 'Zaprogramuj kosmiczną grawitację, detekcję kolizji i wyzwania zręcznościowe jak prawdziwy twórca gier.',
    descEn: 'Program low-gravity physics, collision detection, and arcade challenges like a real game developer.',
    accentClass: 'text-cyan-300 border-cyan-500/40 bg-cyan-500/15',
  },
];

export const JUNIOR_ROBLOX_MISSIONS: JuniorMission[] = [
  // =========================================================================
  // TRACK 1: 7-10 LAT (WIZUALNE KLOCKI LOGICZNE)
  // =========================================================================
  {
    id: 'jr-blocks-1',
    trackId: 'blocks_7_10',
    order: 1,
    ageBadgePl: '7–10 lat · Klocki',
    ageBadgeEn: 'Ages 7–10 · Blocks',
    titlePl: 'Misja 1: Super-Buty Skoczka — Przeskocz nad pierwszą przepaścią!',
    titleEn: 'Mission 1: Super Jumper Boots — Leap over the first gap!',
    subtitlePl: 'Dowiedz się, czym jest parametr JumpPower (Siła Skoku) i pomóż bohaterowi wskoczyć na wysoką platformę.',
    subtitleEn: 'Learn what JumpPower is and help your hero jump onto the high platform.',
    xpReward: 50,
    durationMinutes: 10,
    storyIntroPl:
      'Twój bohater utknął przed wysoką skarpą w świecie Obby! Domyślna siła skoku (50) jest za mała. Zwiększ moc butów skoczka za pomocą klocków lub kodu do minimum 85, a potem wskocz na górę i zdobądź puchar!',
    storyIntroEn:
      'Your hero is stuck in front of a tall cliff in the Obby world! The default JumpPower (50) is too weak. Boost the jump power to at least 85 using blocks or code, then jump to the trophy!',
    goalDescriptionPl: 'Ustaw Siłę Skoku (JumpPower) na minimum 85 i przetestuj skok w symulatorze gry.',
    goalDescriptionEn: 'Set JumpPower to at least 85 and test the jump in the game simulator.',
    starterLuauCode: `-- Misja 1: Zwiększ siłę skoku bohatera (JumpPower)
local player = game.Players.LocalPlayer
local humanoid = player.Character.Humanoid

-- Zmień liczbę 50 na 85 lub 105:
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
      hintPl: 'Ustaw klocek „Siła Skoku (JumpPower)” na 85 lub 105 (albo wpisz humanoid.JumpPower = 95 w kodzie).',
      hintEn: 'Set the JumpPower block to 85 or 105 (or write humanoid.JumpPower = 95 in the code).',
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
          'Kliknij przycisk JumpPower = 95 w panelu Klocków i naciśnij SPACJĘ lub przycisk SKOK pod ekranem gry. Zobacz, jak bohater bez problemu przeskakuje na wysoką platformę!',
        narrationEn:
          'Click JumpPower = 95 in the Blocks panel and press SPACE or the JUMP button below the game screen. Watch your hero easily reach the high platform!',
        robloxStudioPath: 'Workspace -> Character -> Humanoid',
        highlightCode: 'humanoid.JumpPower = 95\nhumanoid.WalkSpeed = 24',
      },
    ],
    robloxStudioStepsPl: [
      'Otwórz Roblox Studio i wybierz szablon „Baseplate” lub „Obby”.',
      'Po prawej stronie w oknie Explorer rozwiń folder StarterPlayer -> StarterCharacterScripts.',
      'Kliknij plusik (+) i dodaj LocalScript, a następnie wpisz: script.Parent:WaitForChild("Humanoid").JumpPower = 95.',
      'Kliknij niebieski przycisk Play (F5) — Twoja postać skacze teraz niemal dwa razy wyżej!',
    ],
    robloxStudioStepsEn: [
      'Open Roblox Studio and choose the "Baseplate" or "Obby" template.',
      'In the Explorer window on the right, expand StarterPlayer -> StarterCharacterScripts.',
      'Click the plus (+) icon to add a LocalScript and write: script.Parent:WaitForChild("Humanoid").JumpPower = 95.',
      'Click the blue Play button (F5) — your character now jumps almost twice as high!',
    ],
    quiz: {
      questionPl: 'Która właściwość obiektu Humanoid w Robloxie odpowiada za to, jak wysoko skacze nasza postać?',
      questionEn: 'Which property of the Humanoid object in Roblox controls how high your character jumps?',
      optionsPl: ['humanoid.WalkSpeed', 'humanoid.JumpPower', 'workspace.BrickColor', 'part.Transparency'],
      optionsEn: ['humanoid.WalkSpeed', 'humanoid.JumpPower', 'workspace.BrickColor', 'part.Transparency'],
      correctIndex: 1,
      explanationPl: 'JumpPower określa siłę wybicia w górę, natomiast WalkSpeed decyduje o szybkości biegu.',
      explanationEn: 'JumpPower sets the upward jump force, whereas WalkSpeed controls running speed.',
    },
  },
  {
    id: 'jr-blocks-2',
    trackId: 'blocks_7_10',
    order: 2,
    ageBadgePl: '7–10 lat · Klocki',
    ageBadgeEn: 'Ages 7–10 · Blocks',
    titlePl: 'Misja 2: Turbo-Biegacz i Złote Monety (WalkSpeed + Coins)',
    titleEn: 'Mission 2: Turbo Runner & Golden Coins (WalkSpeed + Coins)',
    subtitlePl: 'Przyspiesz bieg bohatera i ustaw cel 5 złotych monet na planszy.',
    subtitleEn: 'Speed up your hero and set a goal of 5 golden coins on the stage.',
    xpReward: 60,
    durationMinutes: 12,
    storyIntroPl:
      'Standardowa prędkość chodzenia w Robloxie to 16. Jeśli zmienisz WalkSpeed na 32 lub więcej, Twój bohater włączy Turbo-Sprint! Dodatkowo rozmieść na mapie 5 złotych monet do zebrania.',
    storyIntroEn:
      'The standard walking speed in Roblox is 16. If you change WalkSpeed to 32 or higher, your hero activates Turbo Sprint! Also place 5 golden coins on the map to collect.',
    goalDescriptionPl: 'Ustaw Szybkość Biegu (WalkSpeed) na minimum 28 oraz Cel Monet (CoinsGoal) na 5.',
    goalDescriptionEn: 'Set WalkSpeed to at least 28 and CoinsGoal to 5.',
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
      hintPl: 'Ustaw Szybkość Biegu (WalkSpeed) na min. 28 oraz Liczbę Monet na 5.',
      hintEn: 'Set WalkSpeed to at least 28 and Coins Goal to 5.',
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
          'Ustaw CoinsGoal = 5, a na platformach pojawi się 5 wirujących złotych monet. Zbierz je wszystkie po drodze do pucharu!',
        narrationEn:
          'Set CoinsGoal = 5 and 5 spinning gold coins will appear on the platforms. Collect them all on your way to the trophy!',
        robloxStudioPath: 'Workspace -> CoinsFolder',
        highlightCode: 'workspace.GameRules.CoinsGoal = 5',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio kliknij StarterPlayer w oknie Explorer.',
      'W oknie Properties (Właściwości) znajdź pole CharacterWalkSpeed (domyślnie 16).',
      'Wpisz 32 i uruchom grę — Twoja postać porusza się teraz z prędkością superbohatera!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, click StarterPlayer in the Explorer window.',
      'In the Properties window, find CharacterWalkSpeed (default is 16).',
      'Type 32 and run the game — your character now moves at superhero speed!',
    ],
    quiz: {
      questionPl: 'Jaka jest domyślna prędkość chodzenia (WalkSpeed) postaci w grze Roblox?',
      questionEn: 'What is the default WalkSpeed of a character in Roblox?',
      optionsPl: ['100', '16', '0', '50'],
      optionsEn: ['100', '16', '0', '50'],
      correctIndex: 1,
      explanationPl: 'W Roblox Studio każda postać startuje z domyślnym WalkSpeed równym 16 oraz JumpPower równym 50.',
      explanationEn: 'In Roblox Studio every character starts with a default WalkSpeed of 16 and JumpPower of 50.',
    },
  },
  {
    id: 'jr-blocks-3',
    trackId: 'blocks_7_10',
    order: 3,
    ageBadgePl: '7–10 lat · Klocki',
    ageBadgeEn: 'Ages 7–10 · Blocks',
    titlePl: 'Misja 3: Kolorowy Świat Marzeń — Zmiana wyglądu klocków (BrickColor)',
    titleEn: 'Mission 3: Colorful Dream World — Changing Block Colors (BrickColor)',
    subtitlePl: 'Pokoloruj platformy swojego toru przeszkód na złoty lub różowy kolor za pomocą BrickColor.',
    subtitleEn: 'Color the platforms of your obstacle course gold or rose using BrickColor.',
    xpReward: 60,
    durationMinutes: 10,
    storyIntroPl:
      'Każdy klocek (Part) w grze ma właściwość BrickColor. Zmień kolor platform na Złoty (Bright yellow) albo Różowo-Karmazynowy (Bright red), aby Twój świat wyglądał wyjątkowo!',
    storyIntroEn:
      'Every block (Part) in the game has a BrickColor property. Change the platform color to Gold (Bright yellow) or Crimson Rose (Bright red) to make your world look unique!',
    goalDescriptionPl: 'Zmień kolor platform (BrickColor) na Złoty (amber) lub Karmazynowy (rose).',
    goalDescriptionEn: 'Change the platform color (BrickColor) to Gold (amber) or Crimson (rose).',
    starterLuauCode: `-- Misja 3: Zmień kolor platform w swoim świecie!
local part = workspace.ObbyPart

-- Wpisz "Bright yellow" (złoty) albo "Bright red" (karmazynowy):
part.BrickColor = BrickColor.new("Bright blue")
part.Material = Enum.Material.Neon`,
    solutionLuauCode: `-- Misja 3: Złote świecące platformy!
local part = workspace.ObbyPart

part.BrickColor = BrickColor.new("Bright yellow")
part.Material = Enum.Material.Neon`,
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
      hintPl: 'Wybierz kolor klocków „Złoty (Bright yellow)” lub „Karmazynowy (Bright red)”.',
      hintEn: 'Select the "Gold (Bright yellow)" or "Crimson (Bright red)" block color.',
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
      'Dodaj do klocka Script i wpisz: script.Parent.BrickColor = BrickColor.new("Bright yellow").',
      'Zaznacz opcję Anchored = true, żeby klocek wisiał w powietrzu i nie spadł na ziemię!',
    ],
    robloxStudioStepsEn: [
      'Click the "Part" button on the top toolbar of Roblox Studio to place a new block.',
      'Add a Script to the block and write: script.Parent.BrickColor = BrickColor.new("Bright yellow").',
      'Make sure Anchored = true is checked so the block floats in the air without falling!',
    ],
    quiz: {
      questionPl: 'Co się stanie z klockiem (Part) wiszącym w powietrzu w Robloxie, jeśli NIE włączymy mu opcji Anchored = true?',
      questionEn: 'What happens to a Part floating in the air in Roblox if we do NOT set Anchored = true?',
      optionsPl: [
        'Klocek zniknie po 5 sekundach',
        'Grawitacja ściągnie klocek i spadnie on na ziemię po starcie gry',
        'Klocek zmieni kolor na czerwony',
        'Postać nie będzie mogła podskoczyć',
      ],
      optionsEn: [
        'The block disappears after 5 seconds',
        'Gravity pulls the block down and it falls to the ground when the game starts',
        'The block turns red',
        'The character will not be able to jump',
      ],
      correctIndex: 1,
      explanationPl: 'Anchored = true („zakotwiczony”) przybija klocek w powietrzu, dzięki czemu platformy w Obby nie spadają w przepaść.',
      explanationEn: 'Anchored = true pins the block in mid-air so Obby platforms do not fall into the void.',
    },
  },

  // =========================================================================
  // TRACK 2: 10-14 LAT (ROBLOX STUDIO & LUAU SCRIPTING)
  // =========================================================================
  {
    id: 'jr-roblox-1',
    trackId: 'roblox_10_14',
    order: 4,
    ageBadgePl: '10–14 lat · Roblox Luau',
    ageBadgeEn: 'Ages 10–14 · Roblox Luau',
    titlePl: 'Misja 4: Pułapka z Lawy w Obby — Zdarzenie Touched i Humanoid.Health',
    titleEn: 'Mission 4: Obby Lava Trap — Touched Event & Humanoid.Health',
    subtitlePl: 'Napisz swój pierwszy prawdziwy skrypt w języku Luau: gdy gracz dotknie świecącej lawy, wraca na start!',
    subtitleEn: 'Write your first real Luau event script: when a player touches the glowing lava, they respawn at the start!',
    xpReward: 80,
    durationMinutes: 15,
    storyIntroPl:
      'Prawdziwe Obby w Robloxie musi mieć przeszkody! Na dnie przepaści płynie świecąca lawa. Podłącz zdarzenie lava.Touched:Connect(onTouch) i ustaw humanoid.Health = 0, aby dotknięcie lawy resetowało gracza na punkt startowy.',
    storyIntroEn:
      'A real Roblox Obby needs hazards! Glowing lava flows at the bottom of the pit. Connect the lava.Touched:Connect(onTouch) event and set humanoid.Health = 0 so touching the lava resets the player to the spawn point.',
    goalDescriptionPl: 'Aktywuj skrypt Lawy (Humanoid.Health = 0 po dotknięciu Touched) w kodzie Luau lub przełącznikiem.',
    goalDescriptionEn: 'Activate the Lava trap script (Humanoid.Health = 0 on Touched) in the Luau code or block toggle.',
    starterLuauCode: `-- Misja 4: Zaprogramuj zabójczą lawę w języku Luau!
local lava = workspace.LavaBlock

local function onLavaTouched(hit)
  local humanoid = hit.Parent:FindFirstChild("Humanoid")
  if humanoid then
    -- Zmień 100 na 0, aby lawa resetowała gracza:
    humanoid.Health = 100
  end
end

lava.Touched:Connect(onLavaTouched)`,
    solutionLuauCode: `-- Misja 4: Działający skrypt Lawy w Roblox Luau!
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
      hintPl: 'Wpisz humanoid.Health = 0 wewnątrz funkcji onLavaTouched albo włącz klocek „Pułapka z Lawy: AKTYWNA”.',
      hintEn: 'Write humanoid.Health = 0 inside onLavaTouched or turn on the "Lava Trap: ACTIVE" block.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak działa zdarzenie .Touched w Roblox Luau?',
        titleEn: 'How does the .Touched event work in Roblox Luau?',
        narrationPl:
          'Kiedy noga Twojej postaci dotknie klocka lawy, klocek wysyła sygnał Touched („Ktoś mnie dotknął!”) i przekazuje dotkniętą część ciała jako zmienną hit.',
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
          'Sprawdzamy hit.Parent:FindFirstChild("Humanoid"), żeby upewnić się, że lawy dotknął żywy gracz (a nie np. inny klocek), i ustawiamy jego życie humanoid.Health = 0.',
        narrationEn:
          'We check hit.Parent:FindFirstChild("Humanoid") to make sure a living player touched the lava (not another block), and set humanoid.Health = 0.',
        robloxStudioPath: 'Workspace -> LavaBlock -> Script',
        highlightCode: 'local humanoid = hit.Parent:FindFirstChild("Humanoid")\nif humanoid then\n  humanoid.Health = 0\nend',
      },
    ],
    robloxStudioStepsPl: [
      'Stwórz czerwony klocek na dnie przepaści, nazwij go „LavaBlock” i ustaw jego materiał na Neon.',
      'Kliknij (+) przy LavaBlock i dodaj zwykły Script (serwerowy).',
      'Wklej funkcję onLavaTouched z warunkiem if humanoid then humanoid.Health = 0 end.',
      'Przetestuj w grze: gdy przeskoczysz nad lawą — wygrywasz, a gdy wpadniesz do lawy — postać odradza się na starcie!',
    ],
    robloxStudioStepsEn: [
      'Create a red block at the bottom of the pit, name it "LavaBlock", and set its Material to Neon.',
      'Click (+) next to LavaBlock and add a server Script.',
      'Paste the onLavaTouched function with if humanoid then humanoid.Health = 0 end.',
      'Test in game: jump over the lava to win, or fall into it to respawn at the start!',
    ],
    quiz: {
      questionPl: 'Po co w skrypcie lawy piszemy `local humanoid = hit.Parent:FindFirstChild("Humanoid")`?',
      questionEn: 'Why do we write `local humanoid = hit.Parent:FindFirstChild("Humanoid")` in a lava script?',
      optionsPl: [
        'Aby zmienić kolor nieba na czerwony',
        'Aby sprawdzić, czy obiekt, który dotknął lawy, to postać gracza posiadająca życie (Humanoid)',
        'Aby usunąć klocek lawy z mapy',
        'Aby przyspieszyć komputer',
      ],
      optionsEn: [
        'To change the sky color to red',
        'To verify that the object touching the lava is a player character with health (Humanoid)',
        'To delete the lava block from the map',
        'To make the computer faster',
      ],
      correctIndex: 1,
      explanationPl: 'Tylko postacie graczy i NPC mają w sobie obiekt Humanoid — dzięki temu skrypt nie wyrzuci błędu, gdy lawy dotknie zwykły klocek.',
      explanationEn: 'Only player characters and NPCs contain a Humanoid object, preventing errors if a regular part touches the lava.',
    },
  },
  {
    id: 'jr-roblox-2',
    trackId: 'roblox_10_14',
    order: 5,
    ageBadgePl: '10–14 lat · Roblox Luau',
    ageBadgeEn: 'Ages 10–14 · Roblox Luau',
    titlePl: 'Misja 5: Znikający Most nad Lawą — Transparency, CanCollide i task.wait()',
    titleEn: 'Mission 5: Vanishing Bridge over Lava — Transparency, CanCollide & task.wait()',
    subtitlePl: 'Zaprogramuj magiczny most, który po nadepnięciu zaczyna migać, znika na 2 sekundy i znów się pojawia!',
    subtitleEn: 'Program a magic bridge that blinks when stepped on, vanishes for 2 seconds, and reappears!',
    xpReward: 90,
    durationMinutes: 15,
    storyIntroPl:
      'W najlepszych grach Obby środkowy most znika chwilę po tym, jak na niego wskoczysz! W Luau używamy właściwości Transparency = 1 (niewidzialny), CanCollide = false (gracz przelatuje) oraz funkcji task.wait(1.5).',
    storyIntroEn:
      'In the best Obby games, the middle bridge disappears right after you jump on it! In Luau we use Transparency = 1 (invisible), CanCollide = false (player falls through), and task.wait(1.5).',
    goalDescriptionPl: 'Włącz mechanikę Znikającego Mostu (VanishingBridge / CanCollide = false) i przebiegnij po nim w odpowiednim momencie!',
    goalDescriptionEn: 'Enable the Vanishing Bridge mechanic (VanishingBridge / CanCollide = false) and cross it with the right timing!',
    starterLuauCode: `-- Misja 5: Znikający Most nad Lawą!
local bridge = workspace.VanishingBridge

local function onBridgeStep()
  task.wait(0.6)
  -- Ustaw Transparency = 1 oraz CanCollide = false:
  bridge.Transparency = 0
  bridge.CanCollide = true
  task.wait(1.5)
  bridge.Transparency = 0
  bridge.CanCollide = true
end

bridge.Touched:Connect(onBridgeStep)`,
    solutionLuauCode: `-- Misja 5: Znikający Most z task.wait()!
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
      passed: config.vanishingBridgeEnabled || /CanCollide\s*=\s*false/.test(withoutLuauComments(code)),
      hintPl: 'Ustaw bridge.CanCollide = false (i bridge.Transparency = 1) w kodzie lub włącz klocek „Znikający Most: TAK”.',
      hintEn: 'Set bridge.CanCollide = false (and bridge.Transparency = 1) in code or turn on the "Vanishing Bridge: ON" block.',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Transparency vs CanCollide — dlaczego potrzebujemy obu?',
        titleEn: 'Transparency vs CanCollide — why do we need both?',
        narrationPl:
          'Jeśli ustawisz tylko Transparency = 1, most stanie się niewidzialny jak szyba, ale gracz nadal będzie po nim chodził! Dopiero CanCollide = false wyłącza podłogę.',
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
          'Polecenie task.wait(1.5) zatrzymuje skrypt na 1,5 sekundy, po czym przywracamy Transparency = 0 i CanCollide = true, żeby kolejny gracz mógł skorzystać z mostu.',
        narrationEn:
          'The task.wait(1.5) command pauses the script for 1.5 seconds before restoring Transparency = 0 and CanCollide = true so the next player can cross.',
        robloxStudioPath: 'Workspace -> VanishingBridge -> Script',
        highlightCode: 'task.wait(1.5)\nbridge.Transparency = 0\nbridge.CanCollide = true',
      },
    ],
    robloxStudioStepsPl: [
      'Dodaj klocek mostu nad lawą i nazwij go „VanishingBridge”.',
      'W skrypcie mostu po zdarzeniu Touched odczekaj task.wait(0.6), a potem ustaw Transparency = 1 i CanCollide = false.',
      'Odczekaj task.wait(1.5) i przywróć Transparency = 0 oraz CanCollide = true.',
    ],
    robloxStudioStepsEn: [
      'Place a bridge part above the lava and name it "VanishingBridge".',
      'In the bridge script, after Touched, wait task.wait(0.6) and then set Transparency = 1 and CanCollide = false.',
      'Wait task.wait(1.5) and restore Transparency = 0 and CanCollide = true.',
    ],
    quiz: {
      questionPl: 'Co stanie się z klockiem w Robloxie, gdy ustawisz mu `Transparency = 1`, ale zostawisz `CanCollide = true`?',
      questionEn: 'What happens to a block in Roblox if you set `Transparency = 1` but leave `CanCollide = true`?',
      optionsPl: [
        'Klocek będzie całkowicie niewidzialny, ale postać nadal będzie mogła na nim stać jak na niewidzialnej szybie',
        'Postać spadnie w dół przez klocek',
        'Gra się wyłączy',
        'Klocek zacznie świecić',
      ],
      optionsEn: [
        'The block becomes completely invisible, but characters can still stand on it like invisible glass',
        'The character falls right through the block',
        'The game closes',
        'The block starts glowing',
      ],
      correctIndex: 0,
      explanationPl: 'Transparency odpowiada wyłącznie za widoczność, a CanCollide za to, czy obiekt jest twardy (kolizyjny).',
      explanationEn: 'Transparency only controls visibility, while CanCollide controls whether the object is solid.',
    },
  },

  // =========================================================================
  // TRACK 3: 12-16 LAT (FIZYKA GIER 2D & KOSMICZNA GRAWITACJA)
  // =========================================================================
  {
    id: 'jr-arcade-1',
    trackId: 'arcade_12_16',
    order: 6,
    ageBadgePl: '12–16 lat · Game Physics',
    ageBadgeEn: 'Ages 12–16 · Game Physics',
    titlePl: 'Misja 6: Kosmiczna Grawitacja Księżycowa i Wyzwanie Mistrza Obby',
    titleEn: 'Mission 6: Moon Gravity Physics & Master Obby Challenge',
    subtitlePl: 'Zmniejsz przyciąganie grawitacyjne (GravityScale = 0.65), włącz wszystkie przeszkody i zdobądź 5 monet!',
    subtitleEn: 'Lower the gravitational pull (GravityScale = 0.65), enable all hazards, and collect all 5 coins!',
    xpReward: 120,
    durationMinutes: 15,
    storyIntroPl:
      'Czas na finałową misję Twórcy Gier! Zmniejsz grawitację świata do poziomu księżycowego (GravityScale = 0.65), włącz jednocześnie Pułapkę z Lawy, Znikający Most oraz 5 złotych monet, a następnie przejdź całą mapę do Złotego Pucharu!',
    storyIntroEn:
      'Time for the final Game Creator mission! Lower world gravity to moon levels (GravityScale = 0.65), enable both the Lava Trap, Vanishing Bridge, and 5 gold coins, then beat the entire stage to reach the Golden Trophy!',
    goalDescriptionPl: 'Ustaw Księżycową Grawitację (GravityScale <= 0.75), włącz Lawę i Znikający Most oraz zbierz 5 monet!',
    goalDescriptionEn: 'Set Moon Gravity (GravityScale <= 0.75), enable Lava and Vanishing Bridge, and set 5 coins!',
    starterLuauCode: `-- Misja 6: Finałowy Poziom Kosmiczny (Moon Gravity + Pełne Obby)
workspace.GravityScale = 1.0
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.Enabled = false
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Misja 6: Pełny Silnik Kosmicznego Obby!
workspace.GravityScale = 0.65
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.Enabled = true
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'rose',
      jumpPower: 95,
      walkSpeed: 28,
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
        config.coinsGoal >= 5,
      hintPl: 'Włącz Grawitację Księżycową (0.65x), Pułapkę z Lawy, Znikający Most oraz 5 monet!',
      hintEn: 'Enable Moon Gravity (0.65x), Lava Trap, Vanishing Bridge, and 5 coins!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 30,
        titlePl: 'Jak działa fizyka grawitacji w silnikach gier?',
        titleEn: 'How does gravity physics work in game engines?',
        narrationPl:
          'W każdej klatce gry (60 razy na sekundę) silnik dodaje do prędkości pionowej gracza przyspieszenie grawitacyjne (vy = vy + gravity). Gdy zmniejszysz grawitację do 0.65, postać szybuje w powietrzu jak na Księżycu!',
        narrationEn:
          'On every game frame (60 times per second), the engine adds gravitational acceleration to vertical velocity (vy = vy + gravity). Lowering gravity to 0.65 makes your hero float like on the Moon!',
        robloxStudioPath: 'Workspace -> Properties -> Gravity (domyślnie 196.2)',
        highlightCode: 'workspace.Gravity = 120 -- Księżycowa grawitacja w Roblox Studio\nworkspace.GravityScale = 0.65',
      },
      {
        stepNumber: 2,
        durationSec: 30,
        titlePl: 'Łączenie mechanik w pełną grę Obby',
        titleEn: 'Combining Mechanics into a Complete Obby Game',
        narrationPl:
          'Prawdziwy projekt gry łączy fizykę skoku, pułapki z lawy, znikające mosty oraz zbieranie monet. Przetestuj swój poziom i odbierz główny puchar!',
        narrationEn:
          'A complete game combines jump physics, lava hazards, vanishing bridges, and coin collection. Playtest your level and claim the grand trophy!',
        robloxStudioPath: 'ServerScriptService -> GameManager',
        highlightCode: 'workspace.GravityScale = 0.65\nworkspace.GameRules.CoinsGoal = 5',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio kliknij obiekt Workspace na samej górze okna Explorer.',
      'W oknie Properties znajdź wartość Gravity (domyślnie wynosi 196.2).',
      'Zmień ją na 90 lub w skrypcie wpisz workspace.Gravity = 90 — cała gra zyska efekt kosmicznej nieważkości!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, click the Workspace object at the top of Explorer.',
      'In the Properties window, find Gravity (default is 196.2).',
      'Change it to 90 or write workspace.Gravity = 90 in a script — the entire game gets a low-gravity space effect!',
    ],
    quiz: {
      questionPl: 'Która właściwość obiektu `workspace` w Roblox Studio pozwala zmienić przyciąganie grawitacyjne na całej mapie?',
      questionEn: 'Which property of the `workspace` object in Roblox Studio lets you change gravity across the entire map?',
      optionsPl: ['workspace.Gravity', 'workspace.BrickColor', 'humanoid.Health', 'script.Parent'],
      optionsEn: ['workspace.Gravity', 'workspace.BrickColor', 'humanoid.Health', 'script.Parent'],
      correctIndex: 0,
      explanationPl: 'Właściwość workspace.Gravity (domyślnie 196.2) kontroluje siłę grawitacji dla wszystkich obiektów i graczy w świecie gry.',
      explanationEn: 'workspace.Gravity (default 196.2) controls the gravitational force for all objects and players in the game world.',
    },
  },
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

  const jumpMatch = code.match(/JumpPower\s*=\s*(\d+)/i);
  if (jumpMatch) {
    const val = Number(jumpMatch[1]);
    if (Number.isFinite(val)) {
      next.jumpPower = Math.max(40, Math.min(125, val));
    }
  }

  const speedMatch = code.match(/WalkSpeed\s*=\s*(\d+)/i);
  if (speedMatch) {
    const val = Number(speedMatch[1]);
    if (Number.isFinite(val)) {
      next.walkSpeed = Math.max(12, Math.min(48, val));
    }
  }

  const coinsMatch = code.match(/CoinsGoal\s*=\s*(\d+)/i);
  if (coinsMatch) {
    const val = Number(coinsMatch[1]);
    if (Number.isFinite(val)) {
      next.coinsGoal = Math.max(1, Math.min(5, val));
    }
  }

  const gravMatch = code.match(/GravityScale\s*=\s*([0-9.]+)/i);
  if (gravMatch) {
    const val = Number(gravMatch[1]);
    if (Number.isFinite(val) && val >= 0.4 && val <= 1.5) {
      next.gravityScale = val;
    }
  }

  if (/Bright green|emerald/i.test(code)) {
    next.platformColor = 'emerald';
  } else if (/Bright yellow|gold|amber/i.test(code)) {
    next.platformColor = 'amber';
  } else if (/Bright red|crimson|rose/i.test(code)) {
    next.platformColor = 'rose';
  } else if (/Cyan|Toothpaste/i.test(code)) {
    next.platformColor = 'cyan';
  } else if (/Bright blue|indigo/i.test(code)) {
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
