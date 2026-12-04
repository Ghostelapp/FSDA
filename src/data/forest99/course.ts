import camp from './camp.luau?raw';
import fire from './fire.luau?raw';
import food from './food.luau?raw';
import creature from './creature.luau?raw';
import build from './build.luau?raw';
import finale from './finale.luau?raw';

export const chapters = [
  { title: ['Pierwsza noc', 'First night'], task: ['W nowym projekcie Baseplate utwórz Script w ServerScriptService. Wklej cały kod rozdziału i naciśnij Play. Podejdź do ogniska. Zmień daySeconds z 12 na 5 i uruchom grę ponownie.', 'Create a Baseplate project. Add a Script in ServerScriptService, paste the chapter code, and press Play. Walk to the fire. Change daySeconds from 12 to 5 and play again.'], test: ['Czy po pięciu sekundach zapada noc?', 'Does night fall after five seconds?'], code: camp },
  { title: ['Ostatnie polano', 'The last log'], task: ['Podejdź do kłody Wood i zbierz drewno. Wróć do Campfire i dołóż polano. W kodzie ustaw fuelPerLog na 8. Porównaj czas spalania.', 'Collect wood at the log. Return to Campfire and add it. Set fuelPerLog to 8 and compare burn times.'], test: ['Czy jedno polano dodaje teraz osiem sekund paliwa?', 'Does one log now add eight seconds of fuel?'], code: fire },
  { title: ['Wyprawa po zapasy', 'Foraging'], task: ['Zbierz jagody przy Berries i zjedz je przy Basket. W Explorer wybierz swojego gracza w Players. W Properties obserwuj atrybuty Food i Hunger.', 'Pick berries at Berries and eat them at Basket. Select your player under Players in Explorer and watch Food and Hunger in Properties.'], test: ['Czy po jedzeniu ubywa jedna porcja, a poziom sytości rośnie do maksymalnie 20?', 'Does eating use one portion and restore fullness up to 20?'], code: food },
  { title: ['Coś między drzewami', 'Between the trees'], task: ['Obserwuj ducha za dnia. W nocy podejdź do niego, a potem wróć do płonącego ogniska. Zmień promień ochrony z 12 na 18 i powtórz próbę.', 'Watch the spirit by day. Approach at night and return to the lit campfire. Increase the safe radius from 12 to 18 and try again.'], test: ['Czy duch przestaje Cię śledzić przy ogniu i wraca na patrol?', 'Does the spirit leave you near the fire and resume its patrol?'], code: creature },
  { title: ['Rozbudowa obozu', 'Build your camp'], task: ['Zbierz pięć kawałków drewna. Przy Shelter wydaj dwa na dach, a przy Workshop trzy na ulepszenie paleniska. Sprawdź atrybut Wood po każdym zakupie.', 'Collect five logs. Spend two at Shelter for a roof and three at Workshop for a fire upgrade. Check the Wood attribute after each purchase.'], test: ['Czy dach pojawia się raz, a po ulepszeniu polano daje osiem jednostek paliwa?', 'Does the roof appear once and each log now add eight fuel?'], code: build },
  { title: ['Próba 99 nocy', 'The 99-night challenge'], task: ['W Studio podejdź do Test98 i użyj przycisku testowego. Zgromadź drewno. Późniejsze noce trwają dłużej. Od rozdziału 2 zgaśnięcie przed świtem kończy próbę. Aby zacząć od nowa, użyj Stop i Play.', 'Use the Test98 prompt in Studio. Stock up on wood. Later nights last longer. From chapter 2 onward, losing the fire before dawn ends the run. Stop and press Play to restart.'], test: ['Czy poranek po nocy 99 wyświetla zwycięstwo?', 'Does dawn after night 99 show the victory message?'], code: finale },
];

export function forestScript(index: number) {
  const end = index === 5;
  return chapters.slice(0, index + 1).map(ch => ch.code.trim()).join('\n\n') + `
while true do
    Lighting.ClockTime = 12
    for left = daySeconds, 1, -1 do
        tickCamp(false, left)
        task.wait(1)
    end
    Lighting.ClockTime = 0
    local duration = nightSeconds${end ? ' + math.floor(night / 10)' : ''}
    for left = duration, 1, -1 do
        tickCamp(true, left)
        task.wait(1)${index > 0 ? '\n        if fuel == 0 and left > 1 then\n            label.Text = "Campfire out. Try again!"\n            return\n        end' : ''}
    end
    Lighting.ClockTime = 8${end ? '\n    if night >= lastNight then\n        label.Text = "99 nights survived!"\n        break\n    end' : ''}
    night += 1
end
`;
}
