export type JuniorTrackId =
  | 'blocks_7_10'
  | 'roblox_10_14'
  | 'arcade_12_16'
  | 'tycoon_13_16';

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
];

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
    titlePl: 'Misja 1: Super-Buty Skoczka — Przeskocz nad pierwszą przepaścią!',
    titleEn: 'Mission 1: Super Jumper Boots — Leap over the first gap!',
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
    robloxStudioStepsPl: [
      'Otwórz darmowy program Roblox Studio i wybierz planszę „Baseplate” lub „Obby”.',
      'Po prawej stronie w okienku Explorer rozwiń folder StarterPlayer -> StarterCharacterScripts.',
      'Kliknij mały plusik (+) i wybierz LocalScript, a potem wpisz: script.Parent:WaitForChild("Humanoid").JumpPower = 95.',
      'Kliknij niebieski przycisk Play (F5) — Twoja postać skacze teraz niemal dwa razy wyżej!',
    ],
    robloxStudioStepsEn: [
      'Open the free Roblox Studio app and choose the "Baseplate" or "Obby" template.',
      'In the Explorer window on the right, expand StarterPlayer -> StarterCharacterScripts.',
      'Click the small plus (+) icon to add a LocalScript and write: script.Parent:WaitForChild("Humanoid").JumpPower = 95.',
      'Click the blue Play button (F5) — your character now jumps almost twice as high!',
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
    titlePl: 'Misja 2: Turbo-Biegacz i Złote Monety (WalkSpeed + Coins)',
    titleEn: 'Mission 2: Turbo Runner & Golden Coins (WalkSpeed + Coins)',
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
    robloxStudioStepsPl: [
      'W Roblox Studio kliknij folder StarterPlayer w oknie Explorer.',
      'W oknie Properties (Właściwości) znajdź pole CharacterWalkSpeed (domyślnie jest tam 16).',
      'Wpisz 32 i naciśnij Enter — po uruchomieniu gry Twoja postać biega jak superbohater!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, click StarterPlayer in the Explorer window.',
      'In the Properties window, find CharacterWalkSpeed (default is 16).',
      'Type 32 and press Enter — your character now runs at superhero speed!',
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
    titlePl: 'Misja 3: Kolorowy Świat Marzeń — Malowanie Klocków (BrickColor i Anchored)',
    titleEn: 'Mission 3: Colorful Dream World — Painting Blocks (BrickColor & Anchored)',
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
    titlePl: 'Misja 4: Magiczna Trampolina i Checkpoint (JumpPower = 115 + SpawnLocation)',
    titleEn: 'Mission 4: Magic Trampoline & Checkpoint (JumpPower = 115 + SpawnLocation)',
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
    robloxStudioStepsPl: [
      'W Roblox Studio w zakładce Model kliknij przycisk „Spawn”, aby postawić płytkę startową.',
      'Postaw obok zielony klocek trampoliny i dodaj do niego Script.',
      'Wpisz: hit.Parent.Humanoid.JumpPower = 115, aby każdy gracz po wejściu na zielony klocek skakał super-wysoko!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio under the Model tab, click "Spawn" to place a starting pad.',
      'Place a green trampoline block next to it and add a Script.',
      'Write: hit.Parent.Humanoid.JumpPower = 115 so any player stepping on the green pad gets a super jump!',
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
