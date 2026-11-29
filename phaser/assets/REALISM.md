# REALISM.md  (v0.47)  - every number: SOURCED or ESTIMATE

## The clock rule
Every rate is the natural (real-world) value per natural day/hour, applied per GAME day/hour. Only the clock is sped up:
1 game day = 96 real minutes at x1 (15 game days per real day, REAL_SEC_PER_HOUR 240). METAB = SLOW = 1 (no other compression).
Consequence: pigeon lifespan 10 y = 3650 game days = about 243 real days of play.

## Sourced
- Feed ~38 g/day for a 450 g adult (30 g avg, 20-100 g, ~10% body weight): racingpigeons.info/physiological-constants-of-the-pigeon, ccac.ca pigeons_doves.pdf.
- Water 45 ml/day (30-60), double in summer: racingpigeons.info.
- Incubation 17-19 d (18 used), squab in nest ~4 weeks (28 d), fly/self-feed 4-6 weeks: pigeonpedia.com/pigeon-life-cycle, aepma.com.au/PestDetail/18/Pigeon.
- Breeding from 6-7 months (180 d used): CCAC pigeons_doves.pdf; npausa.com says 5-7 months.
- Next round laid ~21 days after hatching (504 h): kastleloft.com Pigeon-Breeding-Calendar.pdf. 2 eggs, laid ~2 days apart: creatures.com/species/pigeon/pigeon-breeding.
- Squab early mortality 13% (White Carneaux loft study, PubMed 875365; 10-15% other sources). Hatchability ~77%, fertility 92.5% (repository.ipb.ac.id/handle/123456789/55310).
- Young-pigeon coccidiosis mortality 5-70% (PubMed 19530399): the 8% juvenile figure is inside this range (pick = ESTIMATE).
- Lifespan: domestic up to 15 y typical, feral ~3 y (RSPCA, WDFW, allaboutbirds.org). 10 y used for a loft bird = ESTIMATE inside the range.
- Medicated-water course 5 days; cost per treatment about 40p per Harkers 4 in 1 (harkersonline.co.uk): game uses 25 EGP per bird, exchange rate guessed = ESTIMATE.

## Per-breed intake (v0.42)
Intake = (body weight / 450 g)^0.75 x (38 g feed, 45 ml water): metabolic scaling (ESTIMATE of the exponent; real intake is ~6-10% of body weight). Body weight = (300 + 2.6 x size gene) x breed scale (breeds.js sc). The breed scales are the game's old drawing proportions, NOT measured weights: ESTIMATE, still to be replaced with real breed weights (e.g. homer 400-550 g per zajelerp.com, feral 250-350 g per aepma.com.au).

## Feeder / drinker ladder (v0.59: sizes follow the user's rule, smallest dish 150 g, largest 250 g; prices EGP = ESTIMATES, no shop price lookup yet)
Feeder: 150 g (free, lv1) > 175 g (80, lv3) > 200 g (180, lv5) > 225 g (380, lv8) > 250 g (750, lv11). The 25 g steps between the user's two limits are a DESIGN CHOICE. The old 0.5 kg to 10 kg ladder is gone; grain above the new capacity returns to the feed stock on load (nothing is lost).
Drinker: 1.5 L (free) > 3 L (70, lv3) > 5 L (150, lv6) > 10 L (300, lv9).
At 38 g a 150 g dish feeds ~4 bird-days and a 250 g dish ~6.6 (ESTIMATE intake). More dishes (extra feeder units) and refilling carry the loft. One sack = 1 kg (FEED_BAG); the pile in the loft draws floor(kg) full sacks plus one part-filled sack, max 9 drawn, exact kg in the label (visual = stock, v0.59).

## Starvation, thirst, disease (ESTIMATES from lay sources)
No food: death ~6 days; no water: ~2.6 days (lay sites say 10-14 d and 48-72 h). Squabs x2 / x1.5 faster.
Disease cases per bird per year: 0.12 clean loft, +0.8 dirty, +0.5 stressed, +0.4 crowded, +0.25 hungry, +0.25 bad weather = ESTIMATES (no annual incidence found). Course: stage every 2 days, untreated recovery from day 7, medicated water cures from day 1 = ESTIMATES.

## Gear (v0.41/42): life in real days / run EGP per game day = ALL ESTIMATES
guard 2800 d / 4, isolation 1820 / 0, heater 210 (bulb ~5000 h) / 3, vent 1092 / 2, nursery 1820 / 0.5, vet kit 364 / 1, flight net 1820 / 0, camera 1400 / 0.2. Repair 30-40% of price (+25% per repair), scrap 10%.

## Adult body weight per breed, grams (v0.43; drives food, water and price weight)
Weight = breed weight x (0.8 + size gene x 0.004) (size 50 = the figure).
SOURCED: baladi 415 (Springer, link.springer.com/article/10.1186/s12917-026-05854-5), homer 475 (400-550, zajelerp.com/en/pigeons/breeds), roller 275 (Birmingham 250-300, same), nun 370 (320-420, elwes.org German nun), helmet 350 (pigeonpedia.com/helmet-pigeon), king 850 (700-1000, zajelerp), fantail 400 (13-18 oz, strombergschickens.com; 350-450 zajelerp), magpie 430 (400-460, pigeonpedia.com/english-magpie-pigeon), maltese 300 (250-350, rarepetsbreeds.com), jacobin 350 (en.wikipedia.org/wiki/Jacobin_pigeon), roman 1250 (1000-1500, zajelerp), swallow 380 (Saxon fairy swallow 13-14 oz, Wikipedia; other swallows differ), trumpet 370 (English trumpeter, roysfarm.com; Bokhara not found).
ESTIMATE: pouter 600 (no reliable weight found; tall but slim).

## Economy changes (v0.43) after the 96-min day
- Bird upkeep 0.4 EGP/day REMOVED (it was invented; feed is already the real running cost). Aviary upkeep 0.75 EGP per bird per day = 38 g x 20 EGP/kg (derived from the feed price).
- Predator attack chance 0.10 -> 0.01 per game day (about 3-4 attempts a year, ESTIMATE; no sourced rate). Guard still cuts it by 85%.
- Random event (stray, trader...) lifetime 2 -> 6 game days (about 9.6 real hours; ESTIMATE, so you can answer once a day).
- Quest, level gift, login and order rewards were NOT changed: they are per real calendar day or per action, so a 15x time speed does not shrink them. Real pigeon sale prices unchanged.

## v0.44 fixes and economy check
- BUG fixed (introduced in v0.42): the starter pair and shop single birds were created at age 400 h / 200-280 h, which became SQUABS after the 28-day squab stage, so they died of thirst on day 3. Starters and shop birds are now adults (age 180 d + 10-40 h), matching the 105 EGP adult price.
- Pair market price check: baladi pair 170-200 EGP in Egypt, Nov 2026 (meatmasr.com/items/49, dwajnplus.com/asaar/pigeons, jarayid.com/en/egypt/1994912/egypt-poultry-rates-today). Game pair 200, single 105: consistent.
- Squab sale value 0.5 -> 0.9 of an adult (juvenile 0.95): squabs are sold at the same pair price; the old 0.5 was invented. Still ESTIMATE for the exact ratio.
- Clutch cycle: the 21-day rest now starts at hatching (kastleloft Pigeon-Breeding-Calendar), not after the squabs leave the nest. Cycle = 18 d incubation + 28 d squab stage = 46 d, matching the sourced 12 squabs per pair per year (svuijas.2023.226150.1305).
- Predator attack chance 0.004 per game day (about 1.5 per year, ESTIMATE).
- Feed price 20 EGP/kg is an ESTIMATE; poultry feed is 22,300-26,000 EGP per tonne in Nov 2026 (almalnews.com, 27-11-2026), so pigeon grain at 20 is in the same range.

## Balance simulation (headless bot, 1 game year = 365 game days = 24 real days at x1; NOTE v0.63: this line used to say 15 real days, which was wrong, 15 game days = 1 real day)
Bot visits every 6 game h (24 real min): refills feeder and water, buys feed, cleans at dirt 35, gives medicine, sells surplus.
- 1 pair, no growth: coins +100 EGP/year, net worth +100. About 6 hatched per year (sourced real figure 12; the bot loses breeders to predators and sells early).
- 2 pairs: net worth +240 EGP/year, 13 hatched.
- Income per real hour: about 0.2-0.5 EGP per pair. It is tiny because REAL pigeon margins are thin (a pair earns ~1000 EGP/yr real, feed ~550).
- Consequence: farm income alone is slow by design. Quests (60-200 EGP per day), level gifts and login rewards are NOT time-scaled and are the main early income. Offline (max 7 real days = 105 game days) gives a pair about 30-60 EGP.
- Sim limits: simplified bot, headless, bird movement runs at x8 not x1.

- v0.45: egg drawn at real proportion (40 x 30 mm pigeon egg, about 20% of a 20 cm bird's height).

## v0.47 full audit: shop, gear, rewards, events
SOURCED (Egypt, Nov 2026 unless noted)
- Feed 20 -> 16 EGP/kg: pigeon mixes 15-18 EGP/kg (elyakza.com, Aug 2025); yellow corn 13.9-14.3 wholesale (dwajn.net/materials); poultry feed 22-26k EGP/tonne = 22-26/kg (tafsela.net/111827).
- Heater: infrared 250 W lamp 270 EGP (amazon.eg B09Q2FDJ1X; other shops 490-820) -> game 270.
- Ventilation fan 20 cm: 675-949 EGP (moreelectronicss.com, sakrstore.com, elfares-store.com) -> game 675.
- Camera: indoor wifi camera from 859 EGP (kobonatak.com/electronics/indoor-wifi-security-camera-egypt) -> game 859.
- Predator guard: bird spike strip 5 m 750 EGP (alrawdaegypt.com, 1 m 350 at technicaloffice.net) -> game 750.
- Vet kit: vitamin cream 32-179 EGP (elkadypharmacy.store, drhpharmacy.com) -> game 180.
- Reference only: plastic nest 18 EGP (naghamaltabiea.com), brass leg band 4 EGP (petshops1.com Egypt Bird).
- Repair prices follow the gear price (30-40%), so they also rose.
ESTIMATE (no real source found; do not read as real)
- Isolation cage 200, nursery 350, flight net 300, nest compartment 120 + 40 each, perch 150, extra feeder/drinker prices, feeder/drinker ladder (see above).
- Loft paint 250 EGP (one tin of exterior paint; not looked up).
- Quest rewards (60-200/day, 300-800/week), login 50-500, level gift 50 x level, XP, tasks, season event 100 per step + 300 badge, collection rewards 80-300: game-design values, NOT real. They are per real day, so they are now the main early income.
- Competition prizes 400/200/100 EGP and XP: ESTIMATE (no real Egyptian show prize data).
- Market volatility (0.7-1.6 clamp, 15% pull to 1, +/-11% noise per day): ESTIMATE (real feed moves a few % a month).
- Aviary price, sell 0.35 and breed 0.25: ESTIMATE.
- Pair prices for roller, swallow, nun, helmet, maltese, pouter, trumpeter, jacobin: ESTIMATES (see PRICES.md).
- Medicine 25 EGP/bird, vet cost 40: ESTIMATE.

## v0.47 features
- Loft paint: 5 colours + original (tint over the loft layer only), 250 EGP each, owned colours reusable.
- Brooding: existing sit sprite sunk into the nest. A dedicated brooding sprite and the breed sprite redo are NOT done: there is no CC0 art for them and I will not fake them.

## Balance sim v0.47 (headless bot, 1 game year, feed 16)
1 pair: coins +60, net worth +70. 2 pairs: about -2 to +250 depending on predator luck. Farm income is about zero by design with real prices; quests/gifts carry early progress.

## STILL not audited / not done
Per-breed sprite redo, dedicated brooding sprite, competition behaviour states, genes, achievements, roof expansion.

## v0.48 vector pigeons (js/vsprite.js)
Drawn procedurally (own code, no third-party art) for baladi, homer, roller, king, roman, fantail, in grey/red/white, bar and chequer, plus a dedicated brooding pose. Shape references (text standards, not copied art): NPA Giant Runt standard (pigeoncote.com/standards/runt), American King Club standard (americankingclub.org), Indian Fantail Club standard (indianfantailclub.org/standards: tail upright, 3/4 to 7/8 of a circle), Birmingham roller descriptions (nbrc.us: small, apple-bodied), creatures.com/species/pigeon/racing-homer. Body proportions are ESTIMATES eyeballed from those descriptions. Other 8 breeds still use the old images; squabs keep the old drawing.

## v0.49 additions
- Level signpost ("days to next level"): computed from the player's own recorded XP over the last game days. It is a labelled ESTIMATE, not a real-world number. Needs at least 1 game day of history.
- Light shafts, dust motes, sun-following shadows: visual only, tied to the 96-minute day clock (no gameplay numbers).
- Chick stages (squab, juvenile, adult), colour/trait inheritance and lineage: game mechanics (simplified genetics), not a veterinary model. Existing numbers unchanged.
- Loft share card: shows only the player's own stats.

## v0.50 (one release)
- Market: prices now follow a deterministic per-game-day curve, 0.75 to 1.35 (the band is an ESTIMATE; real feed moves only a few % a month). Sparkline shows 14 days.
- Training drills (+1 per day per adult bird, max 10, +0.5 score each; cost 0.02 kg feed; +8 hunger, +3 stress): GAME MECHANIC, numbers ESTIMATE.
- Feed All uses the same per-bird numbers as hand feeding (0.01 kg, -45 hunger).
- Pair preview: simplified Mendelian allele odds from the game's gene model: GAME MECHANIC. Incubation 18 d and clutch 1-2 are real pigeon biology (existing).
- Achievements: 12 badges, no coin reward, so no economy effect.
- Floor decals (feathers, droppings, cap 45) scale with the dirt level; seasonal colour wash and sun-following shadows are visual only.
- Sources drawer in the hub lists sourced vs ESTIMATE numbers (kept in step with this file by hand).
- NOT done: hop/head-bob/wing-flap micro animations beyond the existing walk bob and flight flap; feather particle pool (only the 26 fixed dust motes exist).

## v0.51 (move items)
- Feeders, drinkers and perches can be dragged in edit mode (menu, or key E). Positions are saved in G.pos (extra units keep x,y on the unit). Only layout, no real-world numbers. Minimum spacing 1.5 grid units and floor-only bounds are game design choices.

## v0.53 (motion polish, visual only, no gameplay numbers)
- Idle micro-animations: breathing, head-bob sway, a small hop every ~6.7 s, wing-flap squash in flight. Pooled feather/dust particles, hard cap 60. Reduced motion (OS setting, or the Farm tools toggle) turns these and the dust-mote drift off.

## v0.54 (UI redesign "Ghieh & Terracotta", visual only)
- New look (body.ui2) with a switch back to the old look (Farm tools menu, More grid, hub). Saved in localStorage 'bls_ui'.
- No game number changed. The only data change: the bird pill now shows "birds / population cap" using the existing Sim.popCap() (Game mechanic, see earlier notes).
- Colours, sizes (44px targets, 136px HUD limit), radii and timings (280/220 ms sheets, 9 s chip, 2.6 s toast) are DESIGN CHOICES from the Gemini concept, not sourced real-world values.
- Fonts are system stacks only; the Arabic look depends on the phone. Feed pill turns amber under 2 kg: a UI threshold, design choice.
- Bird sprites: Gemini art not yet integrated; vector pigeons remain.
- v0.55: fix only. A closed sheet could peek over the bottom tab bar (its slide-out distance was shorter than the nav offset); now fully off-screen and visibility:hidden. Visual only.

## v0.56 (Gemini bird images, old look removed, QA fixes)
- Gemini photo-style images (user-supplied, 11 breeds x stand/fly/peck/brood) are used ONLY when the game colour matches the picture:
  homer = grey+chequer (blue-chequer), roller = grey+bar (blue-bar), roman = grey+chequer, king/fantail/trumpet = white, maltese = red,
  swallow = white body (black-and-white), nun/helmet/magpie = white base with black marks (any colour except red).
- Everything else (other colours of those breeds, baladi, pouter, jacobin, all squabs and juveniles) keeps the vector sprites, so a wrong-colour bird is never shown as a real breed colour. No tinting is used.
- Known weak images (from the supplier): roller and roman heads are not true to breed; nun and helmet look alike. Images are shrunk (about 200 px stand height, WebP) and mirrored so all face right. Sizes on screen are design choices.
- Old look removed; saved flag cleared. Pair-sell warning now shows inside the sheet. No game numbers changed.

## v0.57 (ported from the user's v0.58 zip)
- Blink and head-scan on resting vector pigeons are DESIGN CHOICES (visual only, no game effect): blink phase = ph*0.19, lid closed about 4.5% of the cycle (a blink every few seconds, staggered per bird), head sway amplitude about 1.25 px x and 0.65 px y at slow rates. Real pigeons blink a few times a minute; these timings are not sourced, only a look. Off in flight and with reduced motion.
- Offline catch-up no longer kills birds by old age while you are away (same protection as hunger/health). 7 real days away = 105 game days (clock 15x), as in config.
- Service worker now precaches the full shell; pinch zoom of the page stays OFF (viewport unchanged).

## v0.58 (ported from the user's v0.56 files)
- Visual/accessibility only: two-row HUD (84px), aria-labels, empty-farm hint chip, focus ring. All sizes are design choices. No game numbers changed.

## v0.59 additions (every number labelled)
REAL: first PMV (paramyxo) shot at 6 weeks (42 d), pox at 10 weeks (70 d), PMV booster before training flights, never vaccinate a sick bird (Neorni vaccination schedule 2026; debelserjohan.be). Worming before breeding and racing (vet tables). Dry droppings 8-12 g per pigeon per day, game uses 10 g (kleinlogel-gmbh.de). Race speed is quoted in m/min = distance / flight time (loftoria.eu speed calculator). Race classes start around 200 km (short 200-400, mid 400-600; pigeonsfci.net). Ring = issuer code + 2-digit year + serial (mypigeons.net); the game ring "EG-YY-serial" is a DESIGN CHOICE. Main molt is late summer to autumn over weeks to months (scielo, eurital, ukpigeonracing).
ESTIMATE (no source found): vaccine validity 365 d, worming validity 84 d, prices PMV 45 / pox 40 / worm 15 EGP, outbreak chance 1.5% per day (50% of unprotected birds hit), a valid shot cancels 90% of PMV/pox cases, valid worming cancels 60% of gut cases. Race speed base 1150 m/min x (0.9 + 0.2 x vitality) x health factor +/-8% noise; 100 km class; fee 20 + 0.1 EGP/km; prizes 8x/4x/2x fee; 12 rival lofts; loss chance 1% + 1% per 100 km (x1.5 if health < 85, x1.3 molting), 70% of lost birds return after 72 game hours; race fatigue per 100 km (+25 hunger, +30 thirst, +8 stress, -2 health), rest 24 h per 100 km. Molt = whole autumn (simplification), +6 hunger/day, race speed x0.9. Pedigree +3% sell price per documented generation (max 3). Buyers: 35% daily chance, premium 1.3-1.6x, wait 72 h. Manure 12 EGP/kg. Bath 120 EGP, every 84 h (pigeons bathe 1-2x a week), +35 cleanliness, -5 stress. Per-breed coo pitch table = DESIGN CHOICE.
Game mechanic: heat/cold chip, loft diary (60 days), achievements, the merged Quests and Encyclopedia hub (layout only).
Dishes: long press (0.42 s) on a feeder/drinker lifts it for dragging; green = valid, red = blocked (min spacing 1.5 grid units, floor only). DESIGN CHOICE.

## v0.60 additions
Feed barrel (lying on its side, gauge, far left of the roof): capacity 40 kg = ESTIMATE built from REAL parts: 60 L plastic/steel drums are a standard size (laireindustrial.com), wheat bulk density 770 kg/m3 = 0.77 kg/L (kg-m3.com), 60 L x 0.77 = ~46 kg, filled to ~85% so it can be closed and scooped = 40 kg (the 85% is an ESTIMATE). Buying is refused when stock + 1 kg sack would pass 40 kg. One sack = 1 kg (FEED_BAG) = 2.5% of the gauge. Gauge colours (green > 35%, amber 10-35%, red < 10%) = DESIGN CHOICE. Old saves above 40 kg keep their stock; they just cannot buy more until it drops.
Days left on the barrel = stock / (38 g x birds); 38 g is the game's existing intake (real adult racing pigeons eat about 30-40 g a day, wingedyard.com).
Care alerts (at most one per game day each; vaccine reminder every 3 days): feed under 3 days left or empty, water under 20% of drinker capacity, birds due for shots or worming. Thresholds are DESIGN CHOICES.
Notifications: stacked cards (max 3, auto close 2.8 s, tap to dismiss, repeated text counts up). Layout only, no real-world numbers. Menu restyle: layout only.

## v0.61 (deep research pass)
- Colour genetics: ash-red is sex-linked and dominant over blue (grey). Cocks carry two alleles, hens one. REAL. Sources: learn.genetics.utah.edu/content/pigeons/color/ , learn.genetics.utah.edu/content/pigeons/sexlinkage/ , mypigeons.net/tools/colour-calculator/ , taubensell.de (inheritance of colorations). White (W) recessive to both is a DESIGN CHOICE (simplification). Old saves: each bird keeps its visible colour; hidden carrier info is lost (DESIGN CHOICE).
- Weather per season (Cairo): ~26 mm rain/yr, ~12 rain days, none May-Sep, July highs ~35.6 C, January lows ~8 C, khamsin wind Mar-Jun. REAL (climate.top/egypt/cairo, weather-atlas.com/en/egypt/cairo-climate, climaclue.com, Wikipedia Climate of Egypt). Per-day event odds are ESTIMATE.
- Race speed: 1200 m/min example is REAL (loftoria.eu speed calculator); cap 1600 m/min (~96 km/h, pigeonpedia.com). Applies to rivals too.
- Audited, unchanged: predators (no sourced Cairo rate found; existing values stay ESTIMATE), economy, market, breeding timings (already sourced above).

## v0.62 (photo props)
- Art: 18 Gemini-generated photo props (barrel x2, sack x2, dish xs-xl, drinker, perch, straw, nest box, bath tub, vet bottle, race basket, manure bag, ring) in assets/props/*.webp (resized, WebP q82, ~290 KB total). Art only, no numbers changed.
- Dish tiers map to the 150/175/200/225/250 g ladder (DESIGN CHOICE: one photo per tier; grain level is drawn over the photo). dish_xs was edited to remove its baked-in grain.
- Photo text (ring numbers, "Pigeon Vital", fertilizer bag text) is invented by the image model and is NOT game data. ring_band, race_basket, manure_bag, vet_medicine, rooftop_wall are not used in the scene yet.

## v0.63 (rooftop plots, barrel move, race loss)
- Barrel moved to the floor edge above the front parapet (layout only).
- Expansion plots (3): unlock level 4 / 8 / 12 and price 600 / 1,500 / 3,500 EGP = DESIGN CHOICE (progression pacing, no real source). Storage shed 900 EGP, +20 kg barrel capacity = ESTIMATE (one more 60 L drum at ~85% fill, same basis as v0.60). Second loft, training yard, vet room, race tower are placeholders, no gameplay yet.
- Race loss per bird: 2% + 1% per 100 km (was 1% + 1%). Basis: a Scottish study reports 56% of racing pigeons lost per year (BBC News, news.bbc.co.uk/2/hi/uk_news/scotland/3653939.stm); over ~15 races/year that is about 5% per race for a mixed flock, so 100 km = 3%, 400 km = 6%. The per-race split is an ESTIMATE. Raptors are 14% and mammals 8% of racing-pigeon losses in the UK Raptor Working Group data (linkedin.com/pulse/racing-pigeons-harmless-pastime-economic-ecological-lloyd-parker, secondary source), 25% raptors in a Bulgarian survey (researchgate.net/publication/393020493). Those support "raptors are the top predator cause" only; the loft predator rate stays an ESTIMATE.
- Market re-check (Nov 2026): baladi pair 170-200 EGP on dwajnplus.com/asaar/pigeons, matches game pair 200. No change.

## v0.63 season length
- Season = 91 game days (365/4, REAL). Before v0.63 the code used 15 game days per season (a 60-day "year"), which broke the "only the clock is faster" rule. At x1 one season is about 6 real days (91 x 96 min), one year about 24 real days.
- Old saves: G.sOff is set once on load so the current season and the progress through it stay the same (no jump); later seasons last 91 days.
- Season-gated items now last the full season: Cairo weather odds (per game day, unchanged: they were already natural per-day rates), molting (autumn, 91 days; real primary molt lasts months, extra hunger per day is an ESTIMATE), season tint and skyline picture.
- Not season-gated and unchanged: weekly quest cycle (15 game days = 1 real day, DESIGN CHOICE), market daily noise.
- The line "1 game year = 15 real days" in the v0.44 balance section assumed 365-day years; that is correct only if a year is 365 game days = 24 real days at x1 (15 game days per real day => 365/15 = 24.3 real days). The old text "15 real days" was wrong; fixed here and above.

## v0.63 plants and lighting (art only, no numbers)
Plants (plant_flowers, plant_tree, planter_row) are Gemini images used as decoration on the parapet and garden bed. No game numbers depend on them. Lighting: a soft warm sun-to-shade gradient in daytime is code-drawn (DESIGN CHOICE, visual only).

## v0.64 scale pass (visual only)
Reference unit: a pigeon is about 33 cm long, about 35-40 px on screen, so about 1.1 px per cm. Props were resized to that unit (real sizes from typical products, ESTIMATE where noted):
- Feed barrel: the game stores 40 kg, so it is drawn as a small drum about 60 cm long (was ~95 cm). ESTIMATE.
- Loft water drum: about 55 cm wide (a 200 L drum is about 57 cm across). Blue drum: 40 px.
- Feed dishes: xs 27 cm to xl 55 cm wide (real pigeon feeders are about 20-50 cm). Drinker: 25-35 cm.
- Nest cubbies (about 55 x 45 cm, a breeding-pair box is commonly 50-60 x 40) were left as they are.
No game number changed.

## v0.65 one-style art (visual only, no numbers)
js/style.js holds the single palette and outline width. js/pigeon.js draws all 14 breeds from one body template (breeds differ by colour, pattern and a few shape numbers). js/props.js draws props, textures and the skyline in code at the same pixel sizes as the old image files, so on-screen scale (v0.64 scale pass) is unchanged. The old photo files stay in assets/ unused (fallback only). Breed colours still follow the game genetics (grey/red/white, bar/chequer); white-based breeds get black marks (nun, helmet, magpie, swallow). Marks per breed are a simplification (DESIGN CHOICE).

## v0.66 one-style UI (visual only)
css/hayday.css restyles the HUD, side buttons, bottom nav, sheets, cards, buttons, tabs, toasts and the tasks hub in the same style (thick warm outline, chunky shapes, bottom-lip shadow). Eggs, the barrel gauge and a foreground palm are in the same style too. No game numbers changed.


## v0.67
- Sprite cache: pigeon looks are drawn once per breed/colour/pattern/stage/pose and 16 animation phases, then blitted (Game mechanic / performance only, no real-world number).
- Icons: drawn two-tone icons with the shared outline colour (DESIGN CHOICE). Rooftop outlines (loft, railing, aviary, perch) use style.js OUT at 2.4-3 px (DESIGN CHOICE). No sizes changed, REALISM scale unchanged.

## v0.68
- Plot variants (planter bed, wooden deck, gravel with pots), weather streaks/flakes/leaves, feather and dust particles, chips and labels now use the shared outline colour and cream fill (DESIGN CHOICE, no sizes or real-world numbers changed).
- Marks colour on white-based breeds follows game colour: red, grey/black, white gives pale grey marks (Game mechanic).


## v0.69
- Feed barrel capacity 40 kg -> 10 kg (user decision, DESIGN CHOICE). 10 kg of wheat at ~0.77 kg/L (REAL bulk density) is about 13 L, a bucket-size bin. All limits read C.FEED_STOCK_CAP: label, shop buy block, days-left. Storage shed still adds +20 kg (ESTIMATE). Existing saves with more stock are clamped to the cap on load (excess is not refunded).

## v0.70 (life, decorations, motion, performance)
- Background life (clouds, far birds, far people and cars, bunting, laundry, string lights, bath water and platform): looks only, no numbers (DESIGN CHOICE).
- Decorations (bunting 150, laundry line 120, string lights 300, rug 180, potted palm 200 EGP): DESIGN CHOICE, cosmetic only, no gameplay bonus, no pay-to-win. Saved in G.v35 (lazy init, old saves untouched).
- Welcome-back gift: 5 EGP per hour away, capped at 8 h = 40 EGP max per return (DESIGN CHOICE, small on purpose; same cap as the 8 h absence the sim already treats as one session).
- Battery saver: caps drawing at about 30 fps and shortens number tweens (no sim effect). Off-screen birds are not drawn.
- Head-turn idle animation is cosmetic only.

## v0.71
All numbers here are DESIGN CHOICE or ESTIMATE. None is a measured real-world figure.
- Loft levels: level 2 costs 1500 EGP, needs player level 6, +4 bird places. Level 3 costs 4000 EGP, needs player level 10, +6 places. DESIGN CHOICE. With 8 nests the base capacity is 30 (Game mechanic), and +10 reaches the 40-bird limit. Real lofts are sized by floor area per bird; this game does not model floor area.
- League: 5 tiers (Bronze, Silver, Gold, Platinum, Diamond). First place in the weekly show promotes, last place or skipping relegates. Promotion bonus 100 EGP x new tier number. Each tier adds 2 points to every rival's score. DESIGN CHOICE.
- First-steps goals: 5 goals, 25 EGP each. Game mechanic.
- Hungry alert: a bird at hunger 80 or more (of 100) raises one card, at most one per 45 real seconds. Egg alert: 12 game hours before hatching. DESIGN CHOICE. Browser notifications only fire while the page is open in the background and the user granted permission.
- Dealer margin: a bird resold within 48 game hours of being bought or hatched sells for 70% of its price and gives no XP. DESIGN CHOICE, added after a play test found a buy-and-resell XP loop (a pair cost 200 EGP and resold for 198 EGP plus 10 XP per bird).
- Bathing animation, grain-to-bar and level-up star particles are visual only.

## v0.85
- No numbers changed. Added a request to the browser for persistent storage so the save is less likely to be evicted (no gameplay effect, no UI). Free libraries were checked (Phaser, Howler, tween.js: all MIT) but none was added: the game already has its own renderer, tweening, particles and Web Audio synthesis, and swapping any of them would change the v0.71 look or risk saves.
