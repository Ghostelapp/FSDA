const configuredLink: string = import.meta.env.VITE_FSDA_JUNIOR_BRIDGE_URL || '';
const playUrl = /^https:\/\/(?:www\.)?roblox\.com\/(?:games\/\d+(?:\/[^\s]*)?|share\?[^\s]+)$/.test(configuredLink)
  ? configuredLink : '';

export function BridgeRobloxPlace({ isEn }: { isEn: boolean }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
    <img src="/roblox/bridge-preview.webp" width={960} height={440}
      alt={isEn ? 'Two wooded islands with a parcel depot, a plank bridge and a finish flag' : 'Dwie wyspy z magazynem paczek, drewnianym mostem i flagą na mecie'} />
    <div className="space-y-3 p-5 text-slate-100">
      <h3 className="text-xl font-bold">FSDA Junior · {isEn ? 'Delivery Islands' : 'Wyspy kurierów'}</h3>
      <p>{isEn ? 'Carry both parcels to the flag. Change the bridge timer or your shoes at the depot.' : 'Zanieś obie paczki do flagi. Przy magazynie możesz przestawić zegar mostu albo zmienić buty.'}</p>
      <div className="flex flex-wrap gap-3">
        {playUrl && <a className="rounded-lg bg-emerald-400 px-4 py-2 font-bold text-slate-950" href={playUrl} target="_blank" rel="noopener noreferrer">{isEn ? 'Play this mission on Roblox' : 'Zagraj w tę misję w Roblox'}</a>}
        <a className="rounded-lg border border-cyan-400 px-4 py-2" download href="/roblox/fsda-junior.rbxlx">{isEn ? 'Download the map for Roblox Studio' : 'Pobierz mapę do Roblox Studio'}</a>
      </div>
      {!playUrl && <p className="text-sm text-slate-300">{isEn ? 'For an early playtest, open the downloaded place in Studio and press Play.' : 'Aby przetestować mapę przed publikacją, otwórz pobrany plik w Studio i kliknij Play.'}</p>}
    </div>
  </section>;
}
