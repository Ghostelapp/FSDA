import type { JuniorMission } from './robloxJuniorData';

const starter = `local bridge = workspace:WaitForChild("VanishingBridge")
local seconds = 2
local busy = false
bridge.Touched:Connect(function(hit)
    if busy or not hit.Parent:FindFirstChildOfClass("Humanoid") then return end
    busy = true
    task.wait(seconds)
    bridge.CanCollide = false
    bridge.Transparency = 1
    task.wait(2)
    bridge.Transparency = 0
    bridge.CanCollide = true
    busy = false
end)`;

export const bridgeMystery: JuniorMission = {
  id: 'jr-blocks-7', trackId: 'blocks_7_10', order: 37, practice: 'bridge',
  ageBadgePl: '7–10 lat · Zagadka', ageBadgeEn: 'Ages 7–10 · Mystery',
  titlePl: 'Tajemnica znikającego mostu', titleEn: 'The vanishing bridge mystery',
  subtitlePl: 'Dostarcz dwie paczki przez most, który znika pod stopami.',
  subtitleEn: 'Deliver two parcels across a bridge that disappears underfoot.',
  xpReward: 75, durationMinutes: 8,
  storyIntroPl: 'Na drugim brzegu ktoś czeka na paczkę. Wyślij kuriera i zobacz, gdzie będzie, gdy zniknie most.',
  storyIntroEn: 'Someone across the river is waiting for a parcel. Send the courier and watch where they are when the bridge disappears.',
  kidAnalogyPl: 'To jak zielone światło na przejściu. Przy ciężkiej torbie potrzebujesz więcej czasu, żeby przejść na drugą stronę.',
  kidAnalogyEn: 'Imagine crossing at a green light. Carrying a heavy bag means you need more time to reach the other side.',
  kidGlossary: [
    {term:'⏱', meaningPl:'Czas, przez który most pozostaje na miejscu.',meaningEn:'How long the bridge stays in place.'},
    {term:'👟', meaningPl:'Tempo, w jakim kurier pokonuje drogę.',meaningEn:'How fast the courier crosses.'},
    {term:'📦', meaningPl:'Druga paczka jest cięższa i spowalnia kuriera.',meaningEn:'The second parcel is heavier and slows the courier down.'},
  ],
  commonMistakeKidPl:'Po zmianie ustawień wyślij paczkę jeszcze raz, żeby sprawdzić wynik.',
  commonMistakeKidEn:'Send the parcel again after changing a setting to see the result.',
  parentTipPl:'Poproś dziecko, by zmieniło tylko jedną rzecz i przewidziało wynik drugiej próby.',
  parentTipEn:'Invite your child to change one thing and predict what will happen on the next attempt.',
  goalDescriptionPl:'Dostarcz lekką i ciężką paczkę.', goalDescriptionEn:'Deliver the light and heavy parcels.',
  starterLuauCode:starter, solutionLuauCode:starter.replace('seconds = 2','seconds = 6'),
  defaultSimConfig:{platformColor:'amber',jumpPower:50,walkSpeed:16,lavaDamageEnabled:false,vanishingBridgeEnabled:false,coinsGoal:1,gravityScale:1},
  targetSimCheck:(_config,code)=>({
    passed:Number(code.match(/^local seconds = (\d+)$/m)?.[1]) >= 6,
    hintPl:'W przykładzie Studio wydłuż czas mostu do 6 sekund.',hintEn:'In the Studio example, extend the bridge time to 6 seconds.',
  }),
  videoSlides:[{stepNumber:1,durationSec:8,titlePl:'Zegar mostu',titleEn:'The bridge timer',
    narrationPl:'Gdy postać dotknie mostu, zegar startuje. Zmień liczbę sekund i sprawdź, czy zdążysz przejść.',
    narrationEn:'Touching the bridge starts its timer. Change the seconds and see if you can cross.',
    robloxStudioPath:'ServerScriptService', highlightCode:'task.wait(seconds)'}],
  robloxStudioStepsPl:['Otwórz pobrany świat w Roblox Studio. W ServerScriptService odszukaj StudentMissionScript_jr_blocks_7.',
    'Wciśnij Play i wejdź na VanishingBridge. Zatrzymaj grę, zmień seconds z 2 na 6 i ponownie przetestuj most.'],
  robloxStudioStepsEn:['Open the downloaded place in Roblox Studio. Find StudentMissionScript_jr_blocks_7 in ServerScriptService.',
    'Press Play and step onto VanishingBridge. Stop, change seconds from 2 to 6 and test again.'],
  quiz:{questionPl:'Kurier idzie wolniej z ciężką paczką. Co pomoże mu dojść?',
    questionEn:'The heavy parcel slows the courier down. What will help?',
    optionsPl:['Wcześniej schowaj most','Daj więcej czasu na przejście','Pomaluj paczkę'],
    optionsEn:['Hide the bridge earlier','Allow more time to cross','Paint the parcel'],
    correctIndex:1,explanationPl:'Dłuższy czas pozwala wolniejszemu kurierowi dotrzeć na brzeg.',
    explanationEn:'A longer timer lets the slower courier reach the bank.'},
};
