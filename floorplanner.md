# Floorplanner — the object-based Kat Planı Stüdyosu

How the floor-plan tool works, and a **quick reference** (keys · features · test
scenarios) an agent or a person can run through. This is the real, editable
studio that supersedes the old "mock floor plan" placeholder (VISION §6) and the
former BSP wizard/editor.

- **Where it lives:** admin → `/admin/floorplan` (login `admin`/`admin123`).
- **Component:** [`src/components/floorplan/StudioEditor.client.tsx`](src/components/floorplan/StudioEditor.client.tsx),
  wrapped by [`FloorplanTool.tsx`](src/components/floorplan/FloorplanTool.tsx) (listing selector + save).
- **Status:** implemented; verified via `tsc`, `eslint`, node logic tests, and a live
  browser check (render + select + Backspace-delete, no console errors, no hydration
  mismatch).

---

## 1. The idea — one model, three producers

A room is an **object**, not a tile. The plan is a flat list of objects that need
NOT fill a footprint, and a room is a **composite** (a union of rectangles) so it
can be **L-shaped / irregular** ("şekilsiz oda"). This is what lets it draw real,
renovated, later-modified homes — the thing the strict BSP model could not do.

One data model, filled by three producers, edited by one canvas:

1. **Parametric quick-start** — `defaultTemplate()` (a demo L-flat). "Şablondan başla".
2. **Manual drag-drop editor** — the studio (this doc).
3. **Scan pipeline (future)** — "Taramadan içe aktar (yakında)": a phone scan
   (CubiCasa / Polycam / Apple RoomPlan) → the same objects → touch up here.

**Files**
| File | Role |
|---|---|
| [`src/lib/floorplan/studio.ts`](src/lib/floorplan/studio.ts) | Types, geometry (`sharedWall`, `adjacentRooms`, `bbox`…), model ops (`mergeRooms`, `autoMergeCorridors`), `defaultTemplate()`. Pure/DOM-free. |
| [`src/lib/floorplan/studioSvg.ts`](src/lib/floorplan/studioSvg.ts) | `renderStudioSVG(plan)` — object model → clean export SVG (server-side). |
| [`src/components/floorplan/StudioEditor.client.tsx`](src/components/floorplan/StudioEditor.client.tsx) | The interactive editor (palette · canvas · panel). |
| [`floorplan/actions.ts`](src/app/(admin)/admin/(protected)/floorplan/actions.ts) | `saveStudioPlan()` → SVG → Supabase Storage → `listings.floorplan_url` + `floorplan_data`. |

---

## 2. Data model (`StudioObj`)

```ts
room    { id, kind:"room", type, name?, parts: Rect[] }   // parts = union → L/irregular
balcony { id, kind:"balcony", name?, x,y,w,h }            // dashed outdoor area
furn    { id, kind:"furn", sym, x,y,w,h }                 // bed|sofa|dolap|mutfak|masa|lavabo|tv
door    { id, kind:"door", x,y,w, vertical, swing }       // opening + swing arc, snaps to walls
window  { id, kind:"window", x,y,w, vertical }            // snaps to walls
// StudioPlan = { version: 3, objs: StudioObj[] }
```

Room `type`s: salon · ebeveyn · yatak · cocuk · mutfak · banyo · ebeveyn_banyo · wc ·
antre · koridor. Zone fill: social / private / service / circulation (see legend).

---

## 3. Features (pat pat)

- **Palet:** Oda · **Koridor** · Balkon · Kapı · Pencere · Mobilya (Yatak, Kanepe, Dolap,
  Mutfak, Masa, Lavabo, TV).
- **Ekleme:** paletten tuvale **sürükle-bırak** (ya da çipe **dokun** → ortaya ekler).
- **Taşıma:** nesneyi tut-sürükle. Odalar/balkonlar komşu duvara **yapışır** (snap);
  kapı/pencere en yakın **duvara oturur**.
- **Boyutlandırma:** seçili oda/balkon/mobilyanın **köşe tutamaklarından** (0,1 m ızgara).
  Ya da panelden **En/Boy** yaz.
- **Özelleştirme (panel):** Ad · Tür · ölçü · Mobilya "Döndür 90°" · Kapı "Yönü çevir" /
  "Döndür" · Pencere "Döndür".
- **Birleştirme (şekilsiz oda):** iki komşu odayı tek çok-parçalı odaya kaynaştırır
  (aradaki duvar silinir, tek etiket, toplam m²). Panelde **"N parça · şekilsiz"** +
  **"Parçalara ayır"**.
- **Koridor otomatik birleşme:** iki komşu Koridor kendiliğinden L olur.
- **Geri/İleri al**, canlı m², oda/mobilya sayacı, kuzey oku + ölçek çubuğu.
- **Kaydet:** ilan seç → şematik SVG üretilir → depoya yüklenir → `floorplan_url`.

---

## 4. Controls — keys & pointer

| Girdi | Ne yapar |
|---|---|
| Sürükle (palet → tuval) | Nesne ekle (bırakınca ızgaraya oturur) |
| Çipe dokun (sürüklemeden) | Nesneyi ortaya ekle |
| Sürükle (tuvaldeki nesne) | Taşı — ızgara + duvara yapışma |
| Köşe tutamağı sürükle | Boyutlandır |
| **Sağ tık** (oda) | Birleştirmeye hazırla → sonra komşu odaya dokun = birleştir |
| **Space** | Seçili odayı birleştirmeye hazırla (sağ tık alternatifi) |
| **Backspace / Delete** | Seçili nesneyi sil |
| **Ctrl/⌘ + Z** | Geri al |
| **Ctrl/⌘ + Shift + Z** veya **Ctrl/⌘ + Y** | İleri al |

(Metin kutusuna yazarken Backspace/Space normal çalışır — kısayollar devre dışı.)

---

## 5. Test scenarios (agents & QA)

Run at `/admin/floorplan`. Editor loads the demo **L-flat with a "Çalışma (sonradan)"
room** (already an irregular footprint).

1. **Render** — 8 rooms + 1 balcony + 7 doors (swing arcs) + 5 windows + furniture
   render; labels show name + m² (e.g. "Salon · 25,0 m²"). ✅ verified.
2. **Select** — click Salon → right panel shows "Seçili oda", Ad/Tür/En/Boy, and the
   room gets an accent outline + 4 corner handles. ✅ verified.
3. **Move + wall-snap** — drag Yatak toward Banyo → edges snap flush; m² stays live.
4. **Resize** — drag a corner handle → room grows/shrinks on a 0,1 m grid.
5. **Add from palette** — drag "Oda" onto the canvas → drops snapped and selected.
   Tap "Kapı" → a door appears; drag it onto a wall → it snaps flat to the wall.
6. **Merge (şekilsiz)** — right-click Salon (turuncu kesikli çerçeve) → click adjacent
   Koridor → they fuse; panel reads "2 parça · … m² (şekilsiz)". Then "Parçalara ayır".
7. **Auto-merge corridors** — drag a 2nd "Koridor" next to the existing one → auto-fuse.
8. **Keyboard** — select a room, **Backspace** → deleted, hint "Silindi" (✅ verified);
   select, **Space** → arm merge; **Ctrl+Z** → undo, **Ctrl+Shift+Z** → redo.
9. **Save** — pick a listing → "Kaydet" → "Kaydedildi · planı aç ↗" opens the stored
   SVG; the listing's `floorplan_url` is set and shows on its detail page.

---

## 6. Notes & limits

- **Schematic, honest.** Rectangles + composite unions, not CAD. Matches VISION's
  "floor plan — not detailed" and the honest-media rule (a drawing, never fake footage).
- **Merged rooms** move/delete/split but don't corner-resize (drag their walls before
  merging, or "Parçalara ayır").
- **Reopen-to-edit** isn't wired yet — `floorplan_data` (the JSON plan) is saved, so a
  future "load saved plan" can pass it as `StudioEditor initial={…}`.
- **Scan import** is the flagged phase-2 producer for the same model.
