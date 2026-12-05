import type { JuniorMission } from './robloxJuniorData';

/**
 * Module 2 / Track 7 in FSDA Junior & Roblox Studio:
 * "Przetrwać 99 Dni (i Nocy) w Lesie" (Survive 99 Days & Nights in the Forest)
 * Inspired by the viral Roblox survival hit (99 Nights in the Forest):
 *  - Campfire light & fuel radius (PointLight + fuel decay loop)
 *  - Wood chopping & inventory crafting (ProximityPrompt + Tool)
 *  - Day/Night clock cycle & fog (Lighting.ClockTime + Atmosphere)
 *  - Forest Monster / Wendigo Deer AI that fears campfire light (Pathfinding / Distance check)
 *  - Missing Campers Rescue & Cabin Barricade (CollectionService / Folder rescue count)
 *  - Day 99 Helicopter Extraction & Cloud Survival Record (DataStoreService + Finale)
 */
export const FOREST_99_DAYS_MISSIONS: JuniorMission[] = [
  {
    id: 'jr-forest-1',
    trackId: 'forest_99_days',
    order: 38,
    ageBadgePl: 'Wiek 9–16 lat · Przetrwać 99 Dni w Lesie #1',
    ageBadgeEn: 'Ages 9–16 · Survive 99 Days in the Forest #1',
    titlePl: 'Dzień 1: Ognisko Obozowe i Krąg Bezpiecznego Światła',
    titleEn: 'Day 1: The Campfire & Safe Light Radius',
    subtitlePl:
      'Rozpal główne ognisko w środku ciemnego lasu, ustaw ciepły blask PointLight i zaprogramuj spalanie drewna co sekundę!',
    subtitleEn:
      'Ignite the main campfire in the dark forest, set a warm PointLight glow, and program wood fuel consumption every second!',
    xpReward: 200,
    durationMinutes: 18,
    storyIntroPl:
      'Rozbiłeś obóz na polanie w tajemniczym lesie, w którym musisz przetrwać 99 dni i nocy! Gdy zapada zmrok, jedynym miejscem, do którego leśny potwór nie odważy się podejść, jest krąg światła wokół Ogniska (`Campfire`). Zaprogramujmy jego płomień, promień światła i zapas opału!',
    storyIntroEn:
      'You set up camp in a mysterious forest where you must survive 99 days and nights! When darkness falls, the only place the forest monster dares not enter is the circle of light around your `Campfire`. Let us program its flame, light radius, and fuel supply!',
    kidAnalogyPl:
      'Pomyśl o Ognisku w grze jak o latarce z baterią na biwaku: dopóki dorzucasz drewno (baterię), promień światła (`Range`) jest wielki i odgania potwory z lasu. Gdy paliwo spadnie do zera, światło gaśnie!',
    kidAnalogyEn:
      'Think of the Campfire like a camping lantern with a battery: as long as you add wood (battery), the light radius (`Range`) stays huge and scares forest monsters away. If fuel hits zero, the light goes out!',
    kidGlossary: [
      {
        term: 'PointLight (Światło Punktowe)',
        meaningPl:
          'Niewidzialna żarówka w Roblox Studio, którą wkładamy do klocka ogniska, aby oświetlała las dookoła na wybraną odległość (Range).',
        meaningEn:
          'An invisible light bulb in Roblox Studio placed inside the campfire part to illuminate the surrounding forest up to a chosen Range.',
      },
      {
        term: 'Fire & ParticleEmitter',
        meaningPl:
          'Efekt specjalny tworzący ruchome płomienie i lecące w górę iskry nad polanami drewna.',
        meaningEn:
          'A special effect creating dancing flames and rising sparks above the wood logs.',
      },
      {
        term: 'CampfireFuel (Zmienna Paliwa)',
        meaningPl:
          'Liczba w skrypcie (np. od 0 do 100), która pamięta, ile drewna zostało jeszcze w ognisku.',
        meaningEn:
          'A number variable in your script (e.g. 0 to 100) that remembers how much wood is left in the campfire.',
      },
    ],
    commonMistakeKidPl:
      'Ustawienie `PointLight.Range = 5` — wtedy światło świeci tylko na czubek butów postaci! W ciemnym lesie ustaw bezpieczny promień światła i kolor platform obozu na Złoty Pomarańcz (`Bright yellow`), aby widzieć z daleka granicę obozu.',
    commonMistakeKidEn:
      'Setting `PointLight.Range = 5` — then the light only reaches your character’s shoes! In a dark forest, set a wide light radius and set the camp color to Golden Orange (`Bright yellow`) so you can clearly see the safe camp border.',
    parentTipPl:
      'Dziecko poznaje pojęcie stanu zasobu (Resource Management Loop) oraz powiązanie zmiennej liczbowej (`Fuel`) z właściwością wizualną obiektu 3D (`PointLight.Range` i `Brightness`).',
    parentTipEn:
      'Your child learns resource state management loops and how to bind a numeric variable (`Fuel`) to 3D visual properties (`PointLight.Range` and `Brightness`).',
    goalDescriptionPl:
      'Rozpal Ognisko Obozowe na Dzień 1: ustaw kolor obozu na Złoty Pomarańcz (`Bright yellow`), włącz żar ognia (`LavaBlock.CanTouch = true`), podnieś `WalkSpeed` na minimum `24` (szybki bieg po chrust) oraz `JumpPower` na minimum `80`.',
    goalDescriptionEn:
      'Ignite the Campfire for Day 1: set the camp color to Golden Orange (`Bright yellow`), enable fire heat (`LavaBlock.CanTouch = true`), raise `WalkSpeed` to at least `24` (fast firewood sprint), and `JumpPower` to at least `80`.',
    starterLuauCode: `-- Przetrwać 99 Dni w Lesie #1: Ognisko Obozowe (Dzień 1/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Zmień kolor obozu na ciepły blask ogniska "Bright yellow":
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")

-- 2. Włącz gorący żar ogniska (true):
workspace.LavaBlock.CanTouch = false

-- 3. Ustaw szybki bieg zbieracza drewna (minimum 24) i skok przez kłody (minimum 80):
humanoid.WalkSpeed = 16
humanoid.JumpPower = 50`,
    solutionLuauCode: `-- Przetrwać 99 Dni w Lesie #1: Ognisko Obozowe (Dzień 1/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Ciepły blask ogniska obozowego:
workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")

-- 2. Gorący żar ogniska rozpalony:
workspace.LavaBlock.CanTouch = true

-- 3. Szybki bieg zbieracza chrustu i skok przez powalone pnie:
humanoid.WalkSpeed = 26
humanoid.JumpPower = 85`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 50,
      walkSpeed: 16,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'amber' &&
        config.lavaDamageEnabled &&
        config.walkSpeed >= 24 &&
        config.jumpPower >= 80,
      hintPl:
        'Aby rozpalić Ognisko Dnia 1: ustaw kolor na Złoty Pomarańcz (Bright yellow), włącz żar ognia (CanTouch = true), WalkSpeed >= 24 oraz JumpPower >= 80!',
      hintEn:
        'To ignite the Day 1 Campfire: set color to Golden Orange (Bright yellow), enable fire heat (CanTouch = true), WalkSpeed >= 24, and JumpPower >= 80!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 22,
        titlePl: 'Tworzenie Ogniska z PointLight i efektem Fire',
        titleEn: 'Creating a Campfire with PointLight and Fire effect',
        narrationPl:
          'W oknie Explorer klikamy plusik (+) na klocku `Campfire` i dodajemy `Fire` oraz `PointLight`. Ustawiamy `Color` światła na ciepły pomarańcz i `Range = 45`, żeby oświetlić polanę!',
        narrationEn:
          'In Explorer, click the plus (+) on the `Campfire` part and insert `Fire` and `PointLight`. Set the light `Color` to warm orange and `Range = 45` to light up the clearing!',
        robloxStudioPath: 'Workspace -> Campfire -> PointLight & Fire',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")\nworkspace.LavaBlock.CanTouch = true',
      },
      {
        stepNumber: 2,
        durationSec: 24,
        titlePl: 'Pętla spalania drewna w ognisku',
        titleEn: 'Wood fuel burning loop in the campfire',
        narrationPl:
          'W pętli `while task.wait(1) do` zmniejszamy zapas drewna `fuel = math.max(0, fuel - 1)` i dopasowujemy `PointLight.Range = fuel * 0.5`, dzięki czemu gracze widzą, kiedy trzeba dorzucić chrustu!',
        narrationEn:
          'Inside `while task.wait(1) do`, we decrease wood fuel `fuel = math.max(0, fuel - 1)` and scale `PointLight.Range = fuel * 0.5` so players can see when to add more firewood!',
        robloxStudioPath: 'Workspace -> Campfire -> CampfireScript',
        highlightCode: 'humanoid.WalkSpeed = 26\nhumanoid.JumpPower = 85',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio wstaw na środek lasu część `Campfire`, kliknij przy niej (+) i dodaj obiekty `Fire` oraz `PointLight` (ustaw `Brightness = 3` i `Range = 45`).',
      'Wewnątrz `Campfire` dodaj `Script`, który co sekundę zmniejsza paliwo ogniska i powiększa krąg światła po dorzuceniu drewna.',
      'Pobierz świat 3D (.rbxlx), przetestuj obóz klawiszem F5 i zobacz, jak blask ogniska chroni polanę!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, place a `Campfire` part in the center of the forest, click (+) and add `Fire` and `PointLight` (set `Brightness = 3` and `Range = 45`).',
      'Inside `Campfire`, add a `Script` that decreases campfire fuel every second and expands the light circle when wood is added.',
      'Download the 3D place (.rbxlx), test your camp with F5, and watch the campfire glow protect the clearing!',
    ],
    quiz: {
      questionPl:
        'Która właściwość obiektu `PointLight` w Roblox Studio decyduje o tym, jak daleko w głąb lasu sięga bezpieczny krąg światła ogniska?',
      questionEn:
        'Which property of a `PointLight` in Roblox Studio controls how far into the forest the campfire’s safe circle of light reaches?',
      optionsPl: ['Range (Zasięg w studach)', 'BrickColor', 'CanCollide', 'Archivable'],
      optionsEn: ['Range (Radius in studs)', 'BrickColor', 'CanCollide', 'Archivable'],
      correctIndex: 0,
      explanationPl:
        'Brawo! Właściwość `PointLight.Range` określa promień (w studach), na jaki światło ogniska rozjaśnia ciemny las.',
      explanationEn:
        'Awesome! The `PointLight.Range` property sets the radius (in studs) that the campfire light illuminates in the dark forest.',
    },
  },
  {
    id: 'jr-forest-2',
    trackId: 'forest_99_days',
    order: 39,
    ageBadgePl: 'Wiek 9–16 lat · Przetrwać 99 Dni w Lesie #2',
    ageBadgeEn: 'Ages 9–16 · Survive 99 Days in the Forest #2',
    titlePl: 'Dzień 15: Rąbanie Drzew Siekierą i Zbieranie Drewna (ProximityPrompt)',
    titleEn: 'Day 15: Chopping Trees with an Axe & Gathering Wood (ProximityPrompt)',
    subtitlePl:
      'Dodaj do sosnowych drzew przycisk interakcji „Przytrzymaj E, aby ściąć drzewo” i zbierz 5 wiązek drewna na opał przed zachodem słońca!',
    subtitleEn:
      'Add a "Hold E to chop tree" interaction prompt to pine trees and gather 5 bundles of firewood before sunset!',
    xpReward: 220,
    durationMinutes: 20,
    storyIntroPl:
      'Mija 15. dzień w lesie! Zapas chrustu z pierwszego dnia się kończy, a przed nami mroźna noc. Musimy zaprogramować ścinanie drzew siekierą (`WoodAxe`), zbieranie kłód drewna do plecaka i dorzucanie ich do ogniska za pomocą przycisku `ProximityPrompt` (klawisz E)!',
    storyIntroEn:
      'It is Day 15 in the forest! Your starter firewood is running out and a freezing night is coming. We need to program tree chopping with a `WoodAxe`, collecting wood logs into your backpack, and feeding the campfire using a `ProximityPrompt` (E key)!',
    kidAnalogyPl:
      '`ProximityPrompt` działa jak okienko „Naciśnij i przytrzymaj E przez 2 sekundy” przy drzewie w grach survivalowych: gdy stoisz blisko pnia i trzymasz klawisz, pasek postępu się napełnia, a drzewo zamienia się w kłody drewna!',
    kidAnalogyEn:
      '`ProximityPrompt` works like the "Press and hold E for 2 seconds" popup next to a tree in survival games: when you stand close to the trunk and hold the key, the progress ring fills up and the tree drops wood logs!',
    kidGlossary: [
      {
        term: 'ProximityPrompt (Przycisk Bliskości)',
        meaningPl:
          'Gotowy przycisk interakcji 3D w Roblox Studio (np. klawisz E lub dotknięcie na telefonie), który pojawia się, gdy gracz podejdzie do drzewa lub ogniska.',
        meaningEn:
          'A built-in 3D interaction prompt in Roblox Studio (e.g. E key or mobile tap button) that appears when a player walks up to a tree or campfire.',
      },
      {
        term: 'HoldDuration (Czas Przytrzymania)',
        meaningPl:
          'Liczba sekund (np. `1.5`), przez którą trzeba przytrzymać klawisz E, aby ściąć drzewo siekierą.',
        meaningEn:
          'The number of seconds (e.g. `1.5`) the player must hold down the E key to chop down the tree.',
      },
      {
        term: 'Prompt.Triggered (Zdarzenie Użycia)',
        meaningPl:
          'Sygnał uruchamiający nasz skrypt dokładnie w chwili, gdy gracz skończy przytrzymywać przycisk ścinania drzewa.',
        meaningEn:
          'The event that fires our script the exact moment a player finishes holding the tree-chopping prompt.',
      },
    ],
    commonMistakeKidPl:
      'Ustawienie `HoldDuration = 0` przy wielkim drzewie — wtedy całe drzewo znika od jednego przypadkowego kliknięcia! Ustaw `HoldDuration = 1.5`, a w naszej misji zbierz pełny cel `CoinsGoal = 5` (5 wiązek drewna) i kolor Szmaragdowej Zieleni lasu (`Bright green`).',
    commonMistakeKidEn:
      'Setting `HoldDuration = 0` on a giant pine tree — then the whole tree vanishes from a single accidental tap! Set `HoldDuration = 1.5`, and in our mission set `CoinsGoal = 5` (5 bundles of firewood) and forest Emerald Green (`Bright green`).',
    parentTipPl:
      'Uczeń poznaje obsługę zdarzeń asynchronicznych z czasem oczekiwania (`ProximityPrompt.Triggered` z `HoldDuration`) oraz inkrementację stanu ekwipunku gracza na serwerze.',
    parentTipEn:
      'The student learns duration-gated interaction events (`ProximityPrompt.Triggered` with `HoldDuration`) and server-side inventory state increments.',
    goalDescriptionPl:
      'Zbierz zapas drewna na 15. dzień w lesie: ustaw kolor leśnych sosen na Szmaragdową Zieleń (`Bright green`), cel zbiórki wiązek drewna `CoinsGoal = 5` oraz prędkość biegu drwala `WalkSpeed` na minimum `28`.',
    goalDescriptionEn:
      'Gather firewood for Day 15 in the forest: set the pine forest color to Emerald Green (`Bright green`), set the firewood bundle goal `CoinsGoal = 5`, and set the lumberjack sprint `WalkSpeed` to at least `28`.',
    starterLuauCode: `-- Przetrwać 99 Dni w Lesie #2: Rąbanie Drzew i Zapas Opału (Dzień 15/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Ustaw leśny kolor sosen na "Bright green":
workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")

-- 2. Ustaw cel zbiórki na 5 wiązek drewna (CoinsGoal = 5):
workspace.GameRules.CoinsGoal = 2

-- 3. Przyspiesz drwala do minimum 28:
humanoid.WalkSpeed = 16
humanoid.JumpPower = 85`,
    solutionLuauCode: `-- Przetrwać 99 Dni w Lesie #2: Rąbanie Drzew i Zapas Opału (Dzień 15/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Szmaragdowy las sosnowy:
workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")

-- 2. Cel: 5 wiązek drewna do ogniska przed nocą:
workspace.GameRules.CoinsGoal = 5

-- 3. Szybki bieg drwala z siekierą:
humanoid.WalkSpeed = 30
humanoid.JumpPower = 85`,
    defaultSimConfig: {
      platformColor: 'cyan',
      jumpPower: 85,
      walkSpeed: 16,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'emerald' &&
        config.coinsGoal >= 5 &&
        config.walkSpeed >= 28,
      hintPl:
        'Ustaw kolor lasu na Szmaragdową Zieleń (Bright green), cel zbiórki drewna CoinsGoal = 5 oraz szybkość drwala WalkSpeed >= 28!',
      hintEn:
        'Set forest color to Emerald Green (Bright green), firewood goal CoinsGoal = 5, and lumberjack speed WalkSpeed >= 28!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 24,
        titlePl: 'Dodawanie ProximityPrompt do pnia drzewa',
        titleEn: 'Adding a ProximityPrompt to a tree trunk',
        narrationPl:
          'W pniu drzewa `PineTree` dodajemy `ProximityPrompt`, ustawiamy `ActionText = "Ścinaj drzewo"`, `ObjectText = "Sosna (+1 Drewno)"` oraz `HoldDuration = 1.5`.',
        narrationEn:
          'Inside the `PineTree` trunk, we insert a `ProximityPrompt`, set `ActionText = "Chop Tree"`, `ObjectText = "Pine (+1 Wood)"`, and `HoldDuration = 1.5`.',
        robloxStudioPath: 'Workspace -> PineTree -> ProximityPrompt',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")\nworkspace.GameRules.CoinsGoal = 5',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Skrypt dodawania drewna do plecaka i odrastania drzewa',
        titleEn: 'Script for adding wood to backpack and respawning the tree',
        narrationPl:
          'W zdarzeniu `prompt.Triggered:Connect(function(player))` zwiększamy `player.leaderstats.Drewno.Value += 1`, ukrywamy ścięte drzewo na 15 sekund (`Transparency = 1`) i pozwalamy mu odrosnąć!',
        narrationEn:
          'In `prompt.Triggered:Connect(function(player))`, we increment `player.leaderstats.Wood.Value += 1`, hide the chopped tree for 15 seconds (`Transparency = 1`), and let it regrow!',
        robloxStudioPath: 'Workspace -> PineTree -> ChopScript',
        highlightCode: 'humanoid.WalkSpeed = 30',
      },
    ],
    robloxStudioStepsPl: [
      'W Roblox Studio dodaj do modelu drzewa obiekt `ProximityPrompt` i ustaw `HoldDuration = 1.5` (półtorej sekundy rąbania).',
      'Napisz skrypt reagujący na `prompt.Triggered`, który dodaje +1 Drewna do `leaderstats` gracza i odtwarza dźwięk uderzenia siekiery.',
      'Dodaj drugi `ProximityPrompt` przy Ognisku z napisem „Dorzuć drewno (E)”, który zamienia zebrane drewno z plecaka na dodatkowe sekundy światła!',
    ],
    robloxStudioStepsEn: [
      'In Roblox Studio, add a `ProximityPrompt` to your tree model and set `HoldDuration = 1.5` (1.5 seconds of chopping).',
      'Write a script listening to `prompt.Triggered` that adds +1 Wood to the player’s `leaderstats` and plays an axe chop sound.',
      'Add a second `ProximityPrompt` on the Campfire labeled "Add Firewood (E)" that converts wood from the backpack into extra seconds of light!',
    ],
    quiz: {
      questionPl:
        'Jakiego obiektu używamy w Roblox Studio, aby przy drzewie lub ognisku pojawiło się kółko „Przytrzymaj klawisz E, aby ściąć drzewo / dorzucić opał”?',
      questionEn:
        'Which object do we use in Roblox Studio so a "Hold E to chop tree / add fuel" circle appears next to a tree or campfire?',
      optionsPl: ['ProximityPrompt', 'ClickDetector', ' Decal', 'BindableFunction'],
      optionsEn: ['ProximityPrompt', 'ClickDetector', 'Decal', 'BindableFunction'],
      correctIndex: 0,
      explanationPl:
        'Dokładnie tak! `ProximityPrompt` wyświetla nowoczesny przycisk interakcji z paskiem przytrzymania (`HoldDuration`) na PC, konsoli i telefonie.',
      explanationEn:
        'Spot on! `ProximityPrompt` displays a modern interaction prompt with a hold progress bar (`HoldDuration`) across PC, console, and mobile.',
    },
  },
  {
    id: 'jr-forest-3',
    trackId: 'forest_99_days',
    order: 40,
    ageBadgePl: 'Wiek 10–16 lat · Przetrwać 99 Dni w Lesie #3',
    ageBadgeEn: 'Ages 10–16 · Survive 99 Days in the Forest #3',
    titlePl: 'Dzień 35: Zegar Dnia i Nocy, Gęsta Mgła oraz Licznik 99 Dni',
    titleEn: 'Day 35: Day/Night Clock, Dense Fog & The 99-Day Counter',
    subtitlePl:
      'Zaprogramuj usługę Lighting.ClockTime, gęstą nocną mgłę Atmosphere i wielki napis na ekranie „NOC 35 / 99 — WRACAJ DO OGNISKA!”',
    subtitleEn:
      'Program Lighting.ClockTime, dense night Atmosphere fog, and a screen banner announcing "NIGHT 35 / 99 — RETURN TO THE CAMPFIRE!"',
    xpReward: 240,
    durationMinutes: 22,
    storyIntroPl:
      'Dotarliśmy do 35. dnia wyprawy! W grze „Przetrwać 99 dni w lesie” napięcie rośnie, gdy słońce chowa się za drzewami, zapada gęsta mgła, a na górze ekranu wybija kolejna noc. Zaprogramujmy automatyczny cykl dnia i nocy w usłudze `Lighting` oraz licznik przetrwanych dni (`DayCounter`)!',
    storyIntroEn:
      'We have reached Day 35 of the expedition! In "Survive 99 Days in the Forest", tension rises as the sun sinks behind the trees, thick fog rolls in, and the next night counter ticks at the top of the screen. Let us program an automatic day/night cycle in `Lighting` and the `DayCounter`!',
    kidAnalogyPl:
      'Usługa `Lighting.ClockTime` w Robloxie to zegar słoneczny całego świata od `0` do `24` godzin: o `12:00` świeci pełne słońce i bezpiecznie zbierasz drewno, ale gdy zegar wybije `18:00`, las robi się granatowy, a o `00:00` panuje zupełna ciemność!',
    kidAnalogyEn:
      '`Lighting.ClockTime` in Roblox is a 24-hour sundial for your entire world from `0` to `24`: at `12:00` the sun shines brightly while you gather wood, at `18:00` dusk turns the forest dark blue, and at `00:00` pitch-black midnight begins!',
    kidGlossary: [
      {
        term: 'Lighting.ClockTime',
        meaningPl:
          'Właściwość w usłudze Lighting (od 0 do 24), która przesuwa słońce i księżyc po niebie w czasie rzeczywistym.',
        meaningEn:
          'A property in the Lighting service (from 0 to 24) that moves the sun and moon across the sky in real time.',
      },
      {
        term: 'Atmosphere (Gęstość Mgły)',
        meaningPl:
          'Obiekt wewnątrz Lighting, w którym właściwość `Density` tworzy tajemniczą leśną mgłę ograniczającą widoczność w nocy.',
        meaningEn:
          'An object inside Lighting whose `Density` property creates mysterious forest fog that limits visibility at night.',
      },
      {
        term: 'DayCounter (Licznik Dni 1..99)',
        meaningPl:
          'Zmienna na serwerze, która zwiększa się o +1 za każdym razem, gdy zegar słoneczny minie wschód słońca (godzinę 6:00 rano).',
        meaningEn:
          'A server variable that increments by +1 every time the sun clock passes sunrise (6:00 AM).',
      },
    ],
    commonMistakeKidPl:
      'Przesuwanie czasu za pomocą `ClockTime = ClockTime + 1` bez sprawdzania `if ClockTime >= 24 then ClockTime = 0` — pamiętaj, że doba ma 24 godziny i po północy licznik startuje od nowa, dodając kolejny przetrwany dzień do naszego celu 99 dni!',
    commonMistakeKidEn:
      'Advancing time with `ClockTime = ClockTime + 1` without wrapping around at 24 hours — remember that after midnight the clock resets to 0 and adds +1 survived day toward our 99-day goal!',
    parentTipPl:
      'Dziecko ćwiczy arytmetykę modulo (cykl 24-godzinny `ClockTime`), automaty stanowe (`IS_NIGHT = ClockTime >= 18 or ClockTime < 6`) oraz płynną interpolację parametrów środowiskowych (`TweenService` dla mgły).',
    parentTipEn:
      'Your child practices modulo arithmetic (24-hour `ClockTime` cycle), state machines (`IS_NIGHT = ClockTime >= 18 or ClockTime < 6`), and smooth environmental interpolation (`TweenService` for fog).',
    goalDescriptionPl:
      'Włącz tryb Nocnej Mgły Dnia 35: ustaw kolor nocnego nieba na Kosmiczny Indygo (`Bright blue`), włącz znikający w ciemności most (`VanishingBridge.CanCollide = false`), zmniejsz grawitację we mgle `GravityScale = 0.75` i ustaw skok na minimum `90`.',
    goalDescriptionEn:
      'Activate Day 35 Night Fog mode: set the night sky color to Cosmic Indigo (`Bright blue`), enable the bridge vanishing in the dark (`VanishingBridge.CanCollide = false`), set misty `GravityScale = 0.75`, and set `JumpPower` to at least `90`.',
    starterLuauCode: `-- Przetrwać 99 Dni w Lesie #3: Cykl Dnia i Nocy oraz Mgła (Dzień 35/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Ustaw nocny odcień lasu na "Bright blue":
workspace.ObbyPart.BrickColor = BrickColor.new("Bright green")

-- 2. Włącz znikający w nocnej mgle most (CanCollide = false):
workspace.VanishingBridge.CanCollide = true

-- 3. Ustaw księżycową grawitację nocy (0.75) i wysoki skok (minimum 90):
workspace.GravityScale = 1.0
humanoid.JumpPower = 60
humanoid.WalkSpeed = 28`,
    solutionLuauCode: `-- Przetrwać 99 Dni w Lesie #3: Cykl Dnia i Nocy oraz Mgła (Dzień 35/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Nocny granat lasu o północy:
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")

-- 2. Most ukryty w gęstej nocnej mgle:
workspace.VanishingBridge.CanCollide = false

-- 3. Nocna fizyka i wysoki skok nad korzeniami:
workspace.GravityScale = 0.75
humanoid.JumpPower = 95
humanoid.WalkSpeed = 28`,
    defaultSimConfig: {
      platformColor: 'emerald',
      jumpPower: 60,
      walkSpeed: 28,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'indigo' &&
        config.vanishingBridgeEnabled &&
        config.gravityScale <= 0.85 &&
        config.jumpPower >= 90,
      hintPl:
        'Aby przetrwać Noc 35: ustaw kolor na Kosmiczny Indygo (Bright blue), włącz Znikający Most (CanCollide = false), GravityScale <= 0.85 oraz JumpPower >= 90!',
      hintEn:
        'To survive Night 35: set color to Cosmic Indigo (Bright blue), enable Vanishing Bridge (CanCollide = false), GravityScale <= 0.85, and JumpPower >= 90!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Pętla zegara Lighting.ClockTime i licznik 99 Dni',
        titleEn: 'Lighting.ClockTime loop and the 99-Day Counter',
        narrationPl:
          'W `ServerScriptService` tworzymy skrypt `DayNightManager`, który przesuwa `Lighting.ClockTime` i przy każdym wschodzie słońca zwiększa `SurvivedDays.Value += 1` aż do 99!',
        narrationEn:
          'In `ServerScriptService`, we create `DayNightManager` which advances `Lighting.ClockTime` and increments `SurvivedDays.Value += 1` at every sunrise all the way to 99!',
        robloxStudioPath: 'ServerScriptService -> DayNightManager',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")\nworkspace.VanishingBridge.CanCollide = false',
      },
      {
        stepNumber: 2,
        durationSec: 23,
        titlePl: 'Zagęszczanie mgły Atmosphere po godzinie 18:00',
        titleEn: 'Thickening Atmosphere fog after 18:00 (6 PM)',
        narrationPl:
          'Gdy wybija godzina 18:00, zwiększamy `Lighting.Atmosphere.Density` z `0.25` na `0.65` i odtwarzamy dźwięk wycia wiatru w lesie, ostrzegając graczy, by wracali do ogniska!',
        narrationEn:
          'When the clock hits 18:00, we raise `Lighting.Atmosphere.Density` from `0.25` to `0.65` and play a howling forest wind sound, warning players to run back to the campfire!',
        robloxStudioPath: 'Lighting -> Atmosphere -> Density',
        highlightCode: 'workspace.GravityScale = 0.75\nhumanoid.JumpPower = 95',
      },
    ],
    robloxStudioStepsPl: [
      'W oknie Explorer rozwiń usługę `Lighting` i upewnij się, że znajduje się w niej obiekt `Atmosphere` (odpowiada za realistyczną mgłę między drzewami).',
      'W `ServerScriptService` dodaj skrypt `DayNightCycle`, który w pętli zwiększa `Lighting.ClockTime` i sprawdza, czy trwa dzień (6:00–18:00) czy niebezpieczna noc (18:00–6:00).',
      'Połącz zmienną `DayNumber` z napisem `TextLabel` na górze ekranu, aby każdy gracz widział np. „DZIEŃ 35 / 99”.',
    ],
    robloxStudioStepsEn: [
      'In the Explorer window, expand the `Lighting` service and make sure it contains an `Atmosphere` object (for realistic forest fog).',
      'In `ServerScriptService`, add a `DayNightCycle` script that advances `Lighting.ClockTime` in a loop and checks whether it is daytime (6:00–18:00) or dangerous night (18:00–6:00).',
      'Connect the `DayNumber` variable to a top `TextLabel` so every player sees "DAY 35 / 99".',
    ],
    quiz: {
      questionPl:
        'Która właściwość usługi `Lighting` w Roblox Studio przyjmuje wartości od `0` do `24` i pozwala zaprogramować wschód słońca, zachód oraz północ w lesie?',
      questionEn:
        'Which property of the `Lighting` service in Roblox Studio takes values from `0` to `24` and lets you program sunrise, sunset, and midnight in the forest?',
      optionsPl: ['Lighting.ClockTime', 'Lighting.CanCollide', 'Workspace.JumpPower', 'Players.RespawnTime'],
      optionsEn: ['Lighting.ClockTime', 'Lighting.CanCollide', 'Workspace.JumpPower', 'Players.RespawnTime'],
      correctIndex: 0,
      explanationPl:
        'Świetnie! `Lighting.ClockTime` steruje godziną doby w świecie gry od 0.0 (północ) przez 12.0 (południe) do 24.0.',
      explanationEn:
        'Great job! `Lighting.ClockTime` controls the time of day in your game world from 0.0 (midnight) through 12.0 (noon) to 24.0.',
    },
  },
  {
    id: 'jr-forest-4',
    trackId: 'forest_99_days',
    order: 41,
    ageBadgePl: 'Wiek 11–16 lat · Przetrwać 99 Dni w Lesie #4',
    ageBadgeEn: 'Ages 11–16 · Survive 99 Days in the Forest #4',
    titlePl: 'Dzień 55: Potwór z Lasu (Leśny Jeleń AI), Który Boi Się Światła!',
    titleEn: 'Day 55: The Forest Monster (Deer AI) That Fears the Light!',
    subtitlePl:
      'Zaprogramuj sztuczną inteligencję nocnego potwora: goni graczy w ciemności, ale cofa się przed blaskiem ogniska i latarki!',
    subtitleEn:
      'Program the night monster AI: it chases players in the dark, but retreats from the campfire glow and flashlight beam!',
    xpReward: 260,
    durationMinutes: 25,
    storyIntroPl:
      'Nastała 55. noc! W głębi lasu budzi się słynny Potwór z Lasu (Leśny Jeleń-Cień / Forest Beast). W nocy patroluje las i szuka graczy, którzy odeszli za daleko od obozu. Ma jednak jedną słabość: panicznie boi się światła! Nauczmy się liczyć odległość gracza od ogniska `(playerPos - campfirePos).Magnitude` i zatrzymywać potwora przed granicą światła!',
    storyIntroEn:
      'Night 55 has fallen! Deep in the woods, the infamous Forest Monster (Shadow Deer / Forest Beast) awakens. At night it patrols the woods looking for players who wandered too far from camp. Yet it has one weakness: it is terrified of light! Let us calculate the distance from the campfire `(playerPos - campfirePos).Magnitude` and force the monster to retreat at the edge of the light!',
    kidAnalogyPl:
      'Właściwość `.Magnitude` to niewidzialna miarka krawiecka rozciągnięta między graczem a ogniskiem: jeśli miarka pokazuje np. `20 studów`, a światło ogniska sięga na `40 studów`, to znaczy, że jesteś w bezpiecznym kręgu i potwór nie może Cię dotknąć!',
    kidAnalogyEn:
      'The `.Magnitude` property is like an invisible measuring tape stretched between the player and the campfire: if the tape reads `20 studs` and the campfire light reaches `40 studs`, you are inside the safe circle and the monster cannot touch you!',
    kidGlossary: [
      {
        term: '(posA - posB).Magnitude',
        meaningPl:
          'Wzór w języku Luau, który oblicza dokładną odległość w linii prostej między dwoma obiektami 3D (np. potworem a ogniskiem).',
        meaningEn:
          'A Luau formula that calculates the exact straight-line distance between two 3D objects (e.g. the monster and the campfire).',
      },
      {
        term: 'Humanoid:MoveTo(cel)',
        meaningPl:
          'Komenda sztucznej inteligencji (AI), która każe postaci NPC (potworowi z lasu) iść w stronę wybranego punktu na mapie.',
        meaningEn:
          'An AI command that tells an NPC character (the forest monster) to walk toward a target position on the map.',
      },
      {
        term: 'SafeRadius (Promień Ochronny)',
        meaningPl:
          'Odległość wokół rozpalonego ogniska, do której potwór nie może wejść — jeśli podejdzie za blisko, ucieka z powrotem między drzewa!',
        meaningEn:
          'The protective distance around a lit campfire that the monster cannot cross — if it gets too close, it flees back into the trees!',
      },
    ],
    commonMistakeKidPl:
      'Pozwolenie potworowi gonić graczy również w dzień albo wewnątrz obozu! W skrypcie AI zawsze najpierw sprawdzaj dwa warunki: czy trwa noc (`isNight == true`) ORAZ czy gracz wyszedł poza promień ogniska (`distFromFire > safeRadius`).',
    commonMistakeKidEn:
      'Letting the monster chase players during daytime or inside the camp! In your AI script, always check two conditions first: whether it is night (`isNight == true`) AND whether the player stepped outside the campfire radius (`distFromFire > safeRadius`).',
    parentTipPl:
      'Uczeń programuje geometrię wektorową w przestrzeni 3D (obliczanie długości wektora różnicy pozycji `.Magnitude`) oraz drzewo decyzyjne sztucznej inteligencji NPC (Patrol -> Pościg -> Odwrót przed światłem).',
    parentTipEn:
      'The student programs 3D vector geometry (computing Euclidean distance via `.Magnitude`) and an NPC AI decision tree (Patrol -> Chase -> Retreat from light).',
    goalDescriptionPl:
      'Włącz alarm przed Potworem z Lasu (Noc 55): ustaw ostrzegawczy kolor Karmazynowego Różu (`Bright red`), włącz niebezpieczeństwo (`LavaBlock.CanTouch = true`), ustaw turbo-sprint ucieczki `WalkSpeed >= 34` oraz super-skok `JumpPower >= 100`.',
    goalDescriptionEn:
      'Trigger the Forest Monster alert (Night 55): set the warning color to Crimson Rose (`Bright red`), enable hazard damage (`LavaBlock.CanTouch = true`), set escape sprint `WalkSpeed >= 34`, and super jump `JumpPower >= 100`.',
    starterLuauCode: `-- Przetrwać 99 Dni w Lesie #4: Potwór z Lasu Bojący Się Światła (Noc 55/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Włącz alarm nocnego potwora — kolor "Bright red":
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")

-- 2. Aktywuj strefę zagrożenia w ciemnym lesie (true):
workspace.LavaBlock.CanTouch = false

-- 3. Ustaw turbo-sprint ucieczki do ogniska (min. 34) i skok (min. 100):
humanoid.WalkSpeed = 20
humanoid.JumpPower = 70`,
    solutionLuauCode: `-- Przetrwać 99 Dni w Lesie #4: Potwór z Lasu Bojący Się Światła (Noc 55/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Czerwony alarm: Potwór z Lasu jest blisko!
workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")

-- 2. Strefa zagrożenia poza kręgiem ogniska aktywna:
workspace.LavaBlock.CanTouch = true

-- 3. Turbo-sprint powrotny do światła ogniska i wysoki skok:
humanoid.WalkSpeed = 36
humanoid.JumpPower = 105`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 70,
      walkSpeed: 20,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: true,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'rose' &&
        config.lavaDamageEnabled &&
        config.walkSpeed >= 34 &&
        config.jumpPower >= 100,
      hintPl:
        'Aby uciec Potworowi z Lasu do kręgu światła: ustaw kolor na Karmazynowy Róż (Bright red), włącz zagrożenie (CanTouch = true), WalkSpeed >= 34 oraz JumpPower >= 100!',
      hintEn:
        'To outrun the Forest Monster back into the light circle: set color to Crimson Rose (Bright red), enable hazard (CanTouch = true), WalkSpeed >= 34, and JumpPower >= 100!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 26,
        titlePl: 'Sprawdzanie czy gracz jest w kręgu światła ogniska (.Magnitude)',
        titleEn: 'Checking if a player is inside the campfire light circle (.Magnitude)',
        narrationPl:
          'Obliczamy odległość gracza od ogniska: `local dist = (hrp.Position - campfire.Position).Magnitude`. Jeśli `dist <= campfireLight.Range`, gracz jest bezpieczny w świetle!',
        narrationEn:
          'We calculate the player’s distance from the campfire: `local dist = (hrp.Position - campfire.Position).Magnitude`. If `dist <= campfireLight.Range`, the player is safe in the light!',
        robloxStudioPath: 'Workspace -> ForestMonster -> MonsterAIScript',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright red")\nworkspace.LavaBlock.CanTouch = true',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Odwrót potwora przed blaskiem ognia i latarki',
        titleEn: 'Monster retreating from campfire and flashlight beams',
        narrationPl:
          'Gdy gracz wybiegnie w ciemność, wywołujemy `monsterHumanoid:MoveTo(hrp.Position)`. Ale gdy tylko gracz wróci do kręgu ogniska lub zaświeci latarką, potwór cofa się do lasu!',
        narrationEn:
          'When a player runs into the dark, we call `monsterHumanoid:MoveTo(hrp.Position)`. As soon as the player returns to the campfire circle or shines a flashlight, the monster retreats into the woods!',
        robloxStudioPath: 'Workspace -> ForestMonster -> Humanoid',
        highlightCode: 'humanoid.WalkSpeed = 36\nhumanoid.JumpPower = 105',
      },
    ],
    robloxStudioStepsPl: [
      'Wstaw z okna Avatar -> Rig Builder postać NPC i nazwij ją `ForestMonster` (możesz nadać jej ciemny kolor i świecące oczy z materiału `Neon`).',
      'W skrypcie `MonsterAIScript` sprawdzaj w pętli co `0.3` sekundy odległość każdego gracza od `Campfire` za pomocą `(hrp.Position - campfire.Position).Magnitude`.',
      'Jeśli trwa noc i gracz jest dalej od ogniska niż `PointLight.Range`, skieruj potwora komendą `Monster.Humanoid:MoveTo(hrp.Position)`, a przy ognisku każ mu uciekać!',
    ],
    robloxStudioStepsEn: [
      'Insert an NPC rig from Avatar -> Rig Builder and name it `ForestMonster` (you can give it dark colors and glowing `Neon` eyes).',
      'In `MonsterAIScript`, check every `0.3` seconds how far each player is from `Campfire` using `(hrp.Position - campfire.Position).Magnitude`.',
      'If it is night and the player is farther from the fire than `PointLight.Range`, direct the monster with `Monster.Humanoid:MoveTo(hrp.Position)`, and make it flee near the fire!',
    ],
    quiz: {
      questionPl:
        'Jak w języku Luau w Roblox Studio obliczamy dokładną odległość (w studach) między graczem a Ogniskiem, aby sprawdzić, czy gracz stoi w bezpiecznym kręgu światła?',
      questionEn:
        'How do we calculate the exact distance (in studs) between a player and the Campfire in Luau to check if the player is standing inside the safe circle of light?',
      optionsPl: [
        '(playerRoot.Position - campfire.Position).Magnitude',
        'playerRoot.Position + campfire.BrickColor',
        'campfire.CanCollide == false',
        'game.Players:ClearAllChildren()',
      ],
      optionsEn: [
        '(playerRoot.Position - campfire.Position).Magnitude',
        'playerRoot.Position + campfire.BrickColor',
        'campfire.CanCollide == false',
        'game.Players:ClearAllChildren()',
      ],
      correctIndex: 0,
      explanationPl:
        'Brawo! Odjęcie dwóch pozycji 3D `(pos1 - pos2)` tworzy wektor między nimi, a właściwość `.Magnitude` zwraca jego dokładną długość w studach.',
      explanationEn:
        'Well done! Subtracting two 3D positions `(pos1 - pos2)` creates a vector between them, and `.Magnitude` returns its exact length in studs.',
    },
  },
  {
    id: 'jr-forest-5',
    trackId: 'forest_99_days',
    order: 42,
    ageBadgePl: 'Wiek 11–16 lat · Przetrwać 99 Dni w Lesie #5',
    ageBadgeEn: 'Ages 11–16 · Survive 99 Days in the Forest #5',
    titlePl: 'Dzień 75: Ratowanie Zaginionych Obozowiczów i Budowa Schronienia',
    titleEn: 'Day 75: Rescuing Missing Campers & Building the Forest Shelter',
    subtitlePl:
      'Odnajdź w lesie zaginionych obozowiczów, zbuduj drewniane barykady wokół chatki i otwórz skrzynię z latarką dalekiego zasięgu!',
    subtitleEn:
      'Find the missing campers in the woods, build wooden barricades around the cabin, and unlock the long-range flashlight chest!',
    xpReward: 280,
    durationMinutes: 25,
    storyIntroPl:
      'To już 75. dzień w lesie! Jednym z najciekawszych celów w grach typu „99 dni w lesie” jest odnalezienie i uratowanie zaginionych obozowiczów ukrytych w leśnych jaskiniach i wieżach strażniczych oraz rozbudowa bezpiecznego schronienia (`CabinShelter`). Każdy uratowany obozowicz pomaga pilnować ogniska i przyspiesza przetrwanie kolejnych nocy!',
    storyIntroEn:
      'It is Day 75 in the forest! One of the most exciting goals in "99 Days in the Forest" games is finding and rescuing missing campers hidden in forest caves and watchtowers, plus reinforcing your `CabinShelter`. Every rescued camper helps guard the campfire and boosts your camp!',
    kidAnalogyPl:
      'Ratowanie obozowiczów działa jak zbieranie drużyny w grze przygodowej: gdy podejdziesz do uwięzionego obozowicza w lesie i naciśniesz E, jego skrypt zmienia mu cel podróży na Twoje ognisko (`MoveTo(Campfire.Position)`) i dodaje +1 do licznika `RescuedCampers`!',
    kidAnalogyEn:
      'Rescuing campers works like recruiting a party in an adventure game: when you find a stranded camper in the woods and press E, their script sets their destination to your campfire (`MoveTo(Campfire.Position)`) and adds +1 to `RescuedCampers`!',
    kidGlossary: [
      {
        term: 'RescuedCampers (Licznik Uratowanych)',
        meaningPl:
          'Wartość `IntValue` przechowująca liczbę obozowiczów, których odnalazłeś w lesie i bezpiecznie sprowadziłeś do obozu.',
        meaningEn:
          'An `IntValue` storing how many stranded campers you have found in the woods and safely escorted back to camp.',
      },
      {
        term: 'SpotLight (Strumień Latarki)',
        meaningPl:
          'Światło świecące stożkiem do przodu (jak prawdziwa latarka w ręku gracza), które potrafi oślepić i zatrzymać leśnego potwora.',
        meaningEn:
          'A cone-shaped directional light (like a real handheld flashlight) that can stun and push back the forest monster.',
      },
      {
        term: 'BarricadeHealth (Wytrzymałość Barykady)',
        meaningPl:
          'Liczba punktów wytrzymałości drewnianych ścian schronienia, które możesz naprawiać zebranym drewnem.',
        meaningEn:
          'The durability points of your wooden shelter walls, which you can repair using gathered wood.',
      },
    ],
    commonMistakeKidPl:
      'Pozwolenie na uratowanie tego samego obozowicza 10 razy z rzędu! Po pierwszym naciśnięciu przycisku ratunku ustaw flagę `isRescued = true` i wyłącz `ProximityPrompt.Enabled = false`, aby każdy obozowicz liczył się dokładnie raz.',
    commonMistakeKidEn:
      'Allowing players to rescue the same camper 10 times in a row! After the first rescue trigger, set a flag `isRescued = true` and disable `ProximityPrompt.Enabled = false` so each camper counts once.',
    parentTipPl:
      'Dziecko uczy się zabezpieczania logiki przed wielokrotnym wywołaniem (idempotencja / flaga `isRescued`) oraz współpracy wielu obiektów NPC ze wspólnym stanem obozu.',
    parentTipEn:
      'Your child learns how to guard logic against duplicate triggers (idempotency / `isRescued` state flag) and coordinate multiple NPCs with shared camp state.',
    goalDescriptionPl:
      'Uratuj wszystkich 5 obozowiczów w Dniu 75: ustaw jasny promień latarki — Neonowy Błękit (`Cyan`), cel uratowanych `CoinsGoal = 5`, włącz znikający most nad wąwozem (`VanishingBridge.CanCollide = false`) i ustaw skok na minimum `100`.',
    goalDescriptionEn:
      'Rescue all 5 campers on Day 75: set the bright flashlight beam color to Neon Cyan (`Cyan`), set the rescue goal `CoinsGoal = 5`, enable the ravine bridge (`VanishingBridge.CanCollide = false`), and set `JumpPower` to at least `100`.',
    starterLuauCode: `-- Przetrwać 99 Dni w Lesie #5: Ratowanie Obozowiczów i Latarka (Dzień 75/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Ustaw kolor wiązki latarki ratunkowej na "Cyan":
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")

-- 2. Ustaw cel misji ratunkowej na 5 obozowiczów (CoinsGoal = 5):
workspace.GameRules.CoinsGoal = 2

-- 3. Odblokuj most nad wąwozem (CanCollide = false) i skok minimum 100:
workspace.VanishingBridge.CanCollide = true
humanoid.JumpPower = 75
humanoid.WalkSpeed = 32`,
    solutionLuauCode: `-- Przetrwać 99 Dni w Lesie #5: Ratowanie Obozowiczów i Latarka (Dzień 75/99)
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- 1. Jasna wiązka latarki dalekiego zasięgu:
workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")

-- 2. Cel: odnaleźć i uratować wszystkich 5 obozowiczów:
workspace.GameRules.CoinsGoal = 5

-- 3. Most linowy nad wąwozem i wysoki skok ratownika:
workspace.VanishingBridge.CanCollide = false
humanoid.JumpPower = 105
humanoid.WalkSpeed = 34`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 75,
      walkSpeed: 32,
      lavaDamageEnabled: true,
      vanishingBridgeEnabled: false,
      coinsGoal: 2,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'cyan' &&
        config.coinsGoal >= 5 &&
        config.vanishingBridgeEnabled &&
        config.jumpPower >= 100,
      hintPl:
        'Aby uratować obozowiczów w Dniu 75: ustaw kolor latarki na Neonowy Błękit (Cyan), CoinsGoal = 5, włącz Most (CanCollide = false) oraz JumpPower >= 100!',
      hintEn:
        'To rescue the campers on Day 75: set flashlight color to Neon Cyan (Cyan), CoinsGoal = 5, enable Bridge (CanCollide = false), and JumpPower >= 100!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 25,
        titlePl: 'Tworzenie Latarki z kierunkowym światłem SpotLight',
        titleEn: 'Creating a Flashlight Tool with a directional SpotLight',
        narrationPl:
          'W `StarterPack` tworzymy narzędzie `FlashlightTool`, a w jego uchwycie (`Handle`) umieszczamy `SpotLight` z `Range = 60` i `Angle = 45`, które świeci tam, gdzie patrzy gracz!',
        narrationEn:
          'In `StarterPack`, we create a `FlashlightTool` and place a `SpotLight` inside its `Handle` with `Range = 60` and `Angle = 45` so it shines wherever the player looks!',
        robloxStudioPath: 'StarterPack -> FlashlightTool -> Handle -> SpotLight',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Cyan")\nworkspace.GameRules.CoinsGoal = 5',
      },
      {
        stepNumber: 2,
        durationSec: 24,
        titlePl: 'Skrypt ratowania obozowicza i powrotu do ogniska',
        titleEn: 'Script for rescuing a camper and walking back to the campfire',
        narrationPl:
          'Gdy gracz użyje `ProximityPrompt` przy zaginionym obozowiczu, ustawiamy `isRescued = true`, wyłączamy prompt i prowadzimy NPC do obozu: `camper.Humanoid:MoveTo(workspace.Campfire.Position)`!',
        narrationEn:
          'When a player triggers the `ProximityPrompt` on a lost camper, we set `isRescued = true`, disable the prompt, and guide the NPC to camp: `camper.Humanoid:MoveTo(workspace.Campfire.Position)`!',
        robloxStudioPath: 'Workspace -> LostCamper1 -> RescueScript',
        highlightCode: 'workspace.VanishingBridge.CanCollide = false\nhumanoid.JumpPower = 105',
      },
    ],
    robloxStudioStepsPl: [
      'W `StarterPack` dodaj obiekt `Tool` o nazwie `Latarka`, wstaw do niego klocek `Handle` z obiektem `SpotLight` (`Range = 60`, `Brightness = 4`).',
      'Rozmieść w lesie 5 postaci NPC (`LostCamper1..5`) z obiektem `ProximityPrompt` („Uratuj Obozowicza”).',
      'W skrypcie ratunkowym po aktywacji promptu ustaw `prompt.Enabled = false`, zwiększ `workspace.GameRules.RescuedCampers.Value += 1` i skieruj postać do ogniska!',
    ],
    robloxStudioStepsEn: [
      'In `StarterPack`, add a `Tool` named `Flashlight`, insert a `Handle` part with a `SpotLight` (`Range = 60`, `Brightness = 4`).',
      'Place 5 NPC rigs (`LostCamper1..5`) across the woods, each with a `ProximityPrompt` ("Rescue Camper").',
      'In the rescue script, upon prompt activation set `prompt.Enabled = false`, increment `workspace.GameRules.RescuedCampers.Value += 1`, and walk the NPC to the campfire!',
    ],
    quiz: {
      questionPl:
        'Czym różni się światło `SpotLight` (w latarce gracza) od światła `PointLight` (w ognisku obozowym) w Roblox Studio?',
      questionEn:
        'How does a `SpotLight` (in a player’s flashlight) differ from a `PointLight` (in the campfire) in Roblox Studio?',
      optionsPl: [
        'SpotLight świeci stożkiem w jednym wybranym kierunku (jak latarka), a PointLight świeci równomiernie we wszystkie strony jak kula',
        'SpotLight usuwa wszystkie drzewa z mapy, a PointLight zmienia grawitację',
        'SpotLight działa tylko w menu głównym, a PointLight tylko pod wodą',
        'Nie ma między nimi żadnej różnicy',
      ],
      optionsEn: [
        'SpotLight shines a directional cone forward (like a flashlight), while PointLight shines evenly in all directions like a sphere',
        'SpotLight deletes all trees from the map, while PointLight changes gravity',
        'SpotLight only works in the main menu, while PointLight only works underwater',
        'There is no difference between them',
      ],
      correctIndex: 0,
      explanationPl:
        'Brawo! `SpotLight` emituje kierunkowy snop światła o wybranym kącie (`Angle`), idealny do latarek i reflektorów, natomiast `PointLight` oświetla kulisty obszar wokół ogniska.',
      explanationEn:
        'Spot on! `SpotLight` emits a directional cone of light with a configurable `Angle` (ideal for flashlights), whereas `PointLight` illuminates a sphere around the campfire.',
    },
  },
  {
    id: 'jr-forest-6',
    trackId: 'forest_99_days',
    order: 43,
    ageBadgePl: 'Wiek 12–16 lat · FINAŁ: Dzień 99 i Ewakuacja Helikopterem!',
    ageBadgeEn: 'Ages 12–16 · FINALE: Day 99 & Helicopter Extraction!',
    titlePl: 'Dzień 99: Wielki Finał Przetrwania, Helikopter Ratunkowy i Rekord w Chmurze!',
    titleEn: 'Day 99: Survival Grand Finale, Rescue Helicopter & Cloud Record!',
    subtitlePl:
      'Przetrwaj ostatnią 99. noc w lesie, rozpal flarę sygnalizacyjną dla helikoptera ratunkowego i zapisz odznakę „99 Dni w Lesie” w DataStore!',
    subtitleEn:
      'Survive the final 99th night in the forest, ignite the signal flare for the rescue helicopter, and save your "99 Days in the Forest" badge in DataStore!',
    xpReward: 400,
    durationMinutes: 30,
    storyIntroPl:
      'Nadszedł legendarny DZIEŃ 99! Przetrwałeś mroźne noce, utrzymałeś płomień ogniska, obroniłeś obóz przed Potworem z Lasu i uratowałeś wszystkich zaginionych obozowiczów. Gdy zegar wybija poranek 99. dnia, na polanie ląduje Helikopter Ratunkowy (`RescueHelicopter`), a Twój skrypt zapisuje rekord przetrwania 99 dni w chmurze Roblox (`DataStoreService`) i przyznaje Złoty Puchar Przetrwania!',
    storyIntroEn:
      'The legendary DAY 99 has arrived! You survived the freezing nights, kept the campfire blazing, defended the camp from the Forest Monster, and rescued all missing campers. As dawn breaks on Day 99, the `RescueHelicopter` lands in the clearing, and your script saves your 99-Day survival record in the Roblox cloud (`DataStoreService`) and awards the Golden Survival Trophy!',
    kidAnalogyPl:
      'Finał 99. dnia to jak przejście całej gry survivalowej na 100%: wszystkie systemy, które zbudowałeś wcześniej (ognisko, rąbanie drewna, zegar dnia i nocy, AI potwora oraz ratowanie obozowiczów) łączą się w jedną wielką przygodę zakończoną przylotem helikoptera!',
    kidAnalogyEn:
      'The Day 99 Finale is like 100% completing a survival game: all the systems you built earlier (campfire, wood chopping, day/night clock, monster AI, and camper rescue) unite into one epic adventure ending with the rescue helicopter extraction!',
    kidGlossary: [
      {
        term: 'SignalFlare (Flara Ratunkowa)',
        meaningPl:
          'Obiekt na lądowisku z jasnym światłem i czerwonym dymem (`ParticleEmitter`), który wzywa helikopter ratunkowy po osiągnięciu 99. dnia.',
        meaningEn:
          'A landing-pad object with a bright light and smoke `ParticleEmitter` that summons the rescue helicopter once Day 99 is reached.',
      },
      {
        term: 'TweenService (Lot Helikoptera)',
        meaningPl:
          'Usługa Roblox Studio pozwalająca płynnie opuścić model helikoptera z nieba na polanę obozową.',
        meaningEn:
          'A Roblox Studio service that smoothly animates the rescue helicopter descending from the sky onto the camp clearing.',
      },
      {
        term: 'SurvivalDataStore (Zapis 99 Dni)',
        meaningPl:
          'Baza danych w chmurze Roblox, która na stałe zapisuje rekord przetrwanych dni gracza (`MaxDaysSurvived = 99`).',
        meaningEn:
          'A Roblox cloud database that permanently saves the player’s highest survived day record (`MaxDaysSurvived = 99`).',
      },
    ],
    commonMistakeKidPl:
      'Wezwanie helikoptera już w 1. dniu gry! W skrypcie finałowym sprawdź warunek `if CurrentDay >= 99 and RescuedCampers >= 5 then`, a w naszym symulatorze włącz wszystkie moce przetrwania Dnia 99!',
    commonMistakeKidEn:
      'Summoning the rescue helicopter on Day 1! In your finale script check `if CurrentDay >= 99 and RescuedCampers >= 5 then`, and in our simulator activate every Day 99 survival power!',
    parentTipPl:
      'Finałowy projekt modułu „Przetrwać 99 dni w lesie” integruje pętle czasu rzeczywistego, zarządzanie zasobami, AI oparte o odległość wektorową, interakcje `ProximityPrompt` oraz trwały zapis w chmurze `DataStoreService`.',
    parentTipEn:
      'The capstone project of the "Survive 99 Days in the Forest" module integrates real-time loops, resource management, vector-distance AI, `ProximityPrompt` interactions, and cloud persistence via `DataStoreService`.',
    goalDescriptionPl:
      'Ukończ Wielki Finał „Przetrwać 99 Dni w Lesie”: ustaw złoty blask flary ratunkowej (`Bright yellow`), `JumpPower >= 110`, `WalkSpeed >= 36`, `GravityScale <= 0.75`, rozpalone Ognisko (`LavaBlock.CanTouch = true`), Most Ewakuacyjny (`VanishingBridge.CanCollide = false`) oraz wszystkie `CoinsGoal = 5` odznak przetrwania!',
    goalDescriptionEn:
      'Complete the "Survive 99 Days in the Forest" Grand Finale: set the golden rescue flare glow (`Bright yellow`), `JumpPower >= 110`, `WalkSpeed >= 36`, `GravityScale <= 0.75`, blazing Campfire (`LavaBlock.CanTouch = true`), Extraction Bridge (`VanishingBridge.CanCollide = false`), and all `CoinsGoal = 5` survival badges!',
    starterLuauCode: `-- Przetrwać 99 Dni w Lesie #6: WIELKI FINAŁ — Dzień 99 i Ewakuacja Helikopterem!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- Włącz pełną moc Finału Dnia 99/99:
workspace.ObbyPart.BrickColor = BrickColor.new("Bright blue")
humanoid.JumpPower = 80
humanoid.WalkSpeed = 24
workspace.GravityScale = 1.0
workspace.LavaBlock.CanTouch = false
workspace.VanishingBridge.CanCollide = true
workspace.GameRules.CoinsGoal = 3`,
    solutionLuauCode: `-- Przetrwać 99 Dni w Lesie #6: WIELKI FINAŁ — Dzień 99 i Ewakuacja Helikopterem!
local humanoid = game.Players.LocalPlayer.Character.Humanoid

-- Wszystkie systemy przetrwania 99 Dni w Lesie aktywne!
workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")
humanoid.JumpPower = 115
humanoid.WalkSpeed = 38
workspace.GravityScale = 0.65
workspace.LavaBlock.CanTouch = true
workspace.VanishingBridge.CanCollide = false
workspace.GameRules.CoinsGoal = 5`,
    defaultSimConfig: {
      platformColor: 'indigo',
      jumpPower: 80,
      walkSpeed: 24,
      lavaDamageEnabled: false,
      vanishingBridgeEnabled: false,
      coinsGoal: 3,
      gravityScale: 1.0,
    },
    targetSimCheck: (config) => ({
      passed:
        config.platformColor === 'amber' &&
        config.jumpPower >= 110 &&
        config.walkSpeed >= 36 &&
        config.gravityScale <= 0.75 &&
        config.lavaDamageEnabled &&
        config.vanishingBridgeEnabled &&
        config.coinsGoal >= 5,
      hintPl:
        'Włącz pełną moc Finału 99 Dni w Lesie: Złoty Pomarańcz (Bright yellow), JumpPower >= 110, WalkSpeed >= 36, GravityScale <= 0.75, Ognisko WŁ., Most WŁ. oraz 5 odznak (CoinsGoal = 5)!',
      hintEn:
        'Activate full 99 Days in the Forest Finale power: Golden Orange (Bright yellow), JumpPower >= 110, WalkSpeed >= 36, GravityScale <= 0.75, Campfire ON, Bridge ON, and 5 badges (CoinsGoal = 5)!',
    }),
    videoSlides: [
      {
        stepNumber: 1,
        durationSec: 26,
        titlePl: 'Lądowanie Helikoptera Ratunkowego w Dniu 99 (TweenService)',
        titleEn: 'Rescue Helicopter landing on Day 99 (TweenService)',
        narrationPl:
          'Gdy licznik dni osiąga `99`, uruchamiamy flarę sygnalizacyjną i płynnie opuszczamy model `RescueHelicopter` na polanę obozową za pomocą `TweenService:Create(...)`!',
        narrationEn:
          'When the day counter reaches `99`, we ignite the signal flare and smoothly lower the `RescueHelicopter` model onto the camp clearing using `TweenService:Create(...)`!',
        robloxStudioPath: 'ServerScriptService -> Day99ExtractionScript',
        highlightCode: 'workspace.ObbyPart.BrickColor = BrickColor.new("Bright yellow")\nhumanoid.JumpPower = 115\nhumanoid.WalkSpeed = 38',
      },
      {
        stepNumber: 2,
        durationSec: 25,
        titlePl: 'Zapisanie rekordu 99 Dni w DataStore i wręczenie Pucharu',
        titleEn: 'Saving the 99-Day record in DataStore and awarding the Trophy',
        narrationPl:
          'Zapisujemy w chmurze `SurvivalStore:SetAsync(player.UserId, 99)` i wyświetlamy złoty komunikat: „GRATULACJE! PRZETRWAŁEŚ 99 DNI I NOCY W LESIE!”',
        narrationEn:
          'We save `SurvivalStore:SetAsync(player.UserId, 99)` in the cloud and display the golden banner: "CONGRATULATIONS! YOU SURVIVED 99 DAYS & NIGHTS IN THE FOREST!"',
        robloxStudioPath: 'ServerScriptService -> SurvivalDataStore',
        highlightCode: 'workspace.GravityScale = 0.65\nworkspace.LavaBlock.CanTouch = true\nworkspace.VanishingBridge.CanCollide = false\nworkspace.GameRules.CoinsGoal = 5',
      },
    ],
    robloxStudioStepsPl: [
      'Stwórz na polanie koło lądowiska `Helipad` z obiektem `ProximityPrompt` („Rozpal Flarę Ratunkową — Wymagany Dzień 99”).',
      'W skrypcie `Day99ExtractionScript` sprawdź `if SurvivedDays.Value >= 99 then`, uruchom animację lądowania helikoptera i zapisz rekord gracza w `DataStoreService`.',
      'Pobierz swój finałowy świat 3D (.rbxlx), otwórz go w Roblox Studio, przetestuj całą grę „Przetrwać 99 Dni w Lesie” i opublikuj ją dla znajomych!',
    ],
    robloxStudioStepsEn: [
      'Create a `Helipad` circle in the clearing with a `ProximityPrompt` ("Ignite Rescue Flare — Requires Day 99").',
      'In `Day99ExtractionScript`, check `if SurvivedDays.Value >= 99 then`, play the helicopter landing animation, and save the player’s record in `DataStoreService`.',
      'Download your final 3D place (.rbxlx), open it in Roblox Studio, playtest your complete "Survive 99 Days in the Forest" game, and publish it for your friends!',
    ],
    quiz: {
      questionPl:
        'Które dwie usługi Roblox Studio współpracują w wielkim finale „Przetrwać 99 Dni w Lesie”, aby płynnie opuścić Helikopter Ratunkowy z nieba i na stałe zapisać rekord 99 dni w chmurze?',
      questionEn:
        'Which two Roblox Studio services work together in the "Survive 99 Days in the Forest" grand finale to smoothly land the Rescue Helicopter from the sky and permanently save the 99-day record in the cloud?',
      optionsPl: [
        'TweenService (płynny lot helikoptera) oraz DataStoreService (zapis rekordu 99 dni w chmurze)',
        'BadgeService oraz Chat',
        'StarterGui oraz Teams',
        'Debris oraz SoundService',
      ],
      optionsEn: [
        'TweenService (smooth helicopter flight) and DataStoreService (saving the 99-day record in the cloud)',
        'BadgeService and Chat',
        'StarterGui and Teams',
        'Debris and SoundService',
      ],
      correctIndex: 0,
      explanationPl:
        'Brawo! `TweenService` płynnie animuje lądowanie helikoptera na polanie, a `DataStoreService` trwale zapisuje Twój rekord przetrwania 99 dni na serwerach Roblox.',
      explanationEn:
        'Awesome! `TweenService` smoothly animates the helicopter landing in the clearing, while `DataStoreService` permanently stores your 99-day survival record on Roblox servers.',
    },
  },
];
