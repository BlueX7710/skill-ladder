# The Yard: how it looks and why

Skill Ladder as a game set in an outdoor calisthenics park. Rep is the athlete. Your skills are real ladders standing in the grass, and you climb them. The light theme is a sunny day; the dark theme is the same park at night, moon out and windows lit.

It should feel like the best mobile games do: chunky, bright, physical, generous. Things have thickness, buttons sink, numbers are big, and Rep is always up to something. What people should remember: a ladder that climbs from the grass into the sky, and the sun that rises while you do your reps.

## The language

- **Places, not pages.** Today is the yard. Skills is the row of stations. One ladder is a climb into the sky. A set is the practice spot. The lock is the closed gate. Plan is the notice board. Log is the scoreboard. The arcade is a stall with an awning.
- **Materials.** Sky and grass are the background. Painted wood (`.wood`) makes signs, rungs and boards. Steel makes bars and rails. White cards (`.card`) hold reading text. Gold means "do this next": one gold button (`.btn`) per screen, everything else is `.btn.alt`, `.chip`, `.ib` or `.link`.
- **Lettering.** Lilita One (`var(--display)`) for names, numbers and buttons, Nunito for sentences. Text straight on sky, grass or a strong colour is white with the dark outline (`.out`). Below 18px don't outline: put it on a small dark pill (`background: rgba(16,40,61,.74); color: #fff; border-radius: 10px; padding: 4px 10px; font-weight: 800`). Text on cards and wood is plain.
- **Stages.** Wherever a move is shown, Rep stands on a stage in his group's colour: `radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--g) 26%, var(--card)), color-mix(in srgb, var(--g) 46%, var(--card)))`, like the kit's `.tile`. Big stages get the animated figure, lists get `moveTile(tid, i, size)`.
- **Corners** 14 to 28px, inner corners smaller than the outer ones. **Shadows** are solid lips straight down (`0 5px 0`), never blurred.
- **Motion** is springy (`var(--spring)`) and short: things pop, land and sink.

## main: Today (`m_`)

The yard, with today's workout as a real ladder lying ready in the grass.

1. **The scene** is full-bleed at the top, 330px plus the safe area, `yard({ ground: 64 })` in a positioned box that ignores the wrap's padding. `#view-today` is painted `var(--grass-2)` with `min-height: 100dvh`, so the scene's grass runs on under the whole page with no seam.
2. **HUD** over the sky, one `data-xp` button 48px high: a gold shield (inline SVG, 46px, dark outline) with the level number, overlapping the left end of a thick XP bar (`barHtml(X.xpPct, …)`), and at the right a dark pill with the flame icon and the streak number. Open, it drops the XP list below as a card: one row per ladder with a bar in its colour.
3. **The day** in big outlined letters, 46px, left; under it one dark pill: "1 of 4 done, about 45 min".
4. **Rep** (`#mascot`, 116px) stands on the grass at the left, feet on the ground line. What he says (`#m-bubble` with the kit's `.say`) sits up and to his right, max 220px wide, shown by opacity and a small pop when it has `show`. The layout never jumps when he talks.
5. **The ladder.** Two wooden rails (14px, `--wood` with a `--wood-lip` side) run behind all rungs, 24px in from each edge of the column, from above the first rung to below the last. Rungs are planks (`.wood`) with 14px between them.
   - Warm-up is the first, thinner rung: flame icon, "Warm up, 3 min", a round play button at the right. Cool-down is the last one, with the leaf icon.
   - An exercise is a plank, 72px: `moveTile(…, 54)`, the name in display 19px, the goal under it. The plank itself is the `data-open` button; the round 48px button at the right is `data-focus` (play icon; the reset icon and the name "Go again" when done). A done rung has a green tick badge on its tile and slightly darker wood.
   - The next one is the star: a white card hung on the rails with two ropes, a 190px stage with the animated figure, the name at 28px, the goal at 18px, the aim ("Last time 28, 25, 24. Aim for 28, 25, 27." when `it.aim` exists), a full-width gold "Start" 60px high and "How to do it" as `.btn.alt`.
   - In a plan, the reason (`it.why`) is a small `.tag` in the group's colour. The swap note, when there is one, is a line under the goal.
6. **On the grass below**, white cards: this week's challenge with a bar; one card with three big rows for the food scanner, Rep's Arcade and the week (or "Make a plan"), each with a coloured icon tile; the rest timer (large display numerals, chips); "Reset workout" as a quiet dark pill button.
7. **Other days.** Rest day: the title is "Rest day", the scene has no rig, the chips for training anyway come on a card. New: a card right under the scene with the question set ("Find my level") holds the only gold button, and the first rung's Start becomes `.btn.tint` in its group colour. Everything done: a wooden sign on a post in the grass, "That's today done", and no star card.

## skills: Skills, one ladder, one step (`k_`)

**Skills: the big tree.** This is what the Skills tab opens with; the row of stations below it is the list view. Up is harder, as in the live app's tree (there it runs down): every step hangs at its `LEVEL`, from Beginner by the grass to Elite in the top, and the names of the five storeys stand at the left edge. The six groups stand side by side: legs, core, balance, push, pull, mobility.
- **The order is the point.** On the whole tree no skill may hang above a harder one, and closer by no step either. Whatever is moved to make room, that stays true. The one exception is the live app's own: a ladder that opens later starts above the step that opens it, so the first steps of Muscle-up and Front lever hang higher than their level.
- **The whole tree shows skills, not steps.** 24 coins, one on every twig, each at the level of the move the skill is named after: that move, its name on a white plate, a ring in the group's colour that fills with every mastered step. Locked is grey with a lock, complete is gold with a star, on today is a gold plate and a glow.
- **It never gets too small to read.** The tree fits the screen, but a name is never under about 13px: on a short screen the tree scrolls instead.
- **Closer by it shows the steps.** Every step has a bright face with Rep in full colour; the rim tells its state: wood for still to come, gold for where you are, white with a green tick and blossom for mastered, grey for a locked ladder. Never paint the figure in the colour of what it stands on.
- What gives a name its room is worked out by a solver: how far each ladder is lifted within its half level (`k_park.lift`) and where each coin hangs (`k_park.coin`). After moving one, or making a name or a coin larger, measure again.
- A group with five ladders (core, pull) is shown a little smaller so that all of them fit; names and tags grow against it and never get under 12px.

**Skills: the row of stations.** Sky behind everything (the body already has it).
- "Skills" outlined at 42px, a thick bar "24 of 152 steps mastered", and "Find my level" (gold only for a new user, otherwise `.btn.alt`).
- Then six stations in the kit's `YARD` order. Each starts with a wooden sign hanging on two ropes: the group's name at 26px, a round paint dot in its colour, and how many of its steps are mastered. The ropes of the next sign start at the cards above, so the whole page hangs together.
- Under each sign its ladders as level cards, two in a row, 14px apart: `button.g-<group>[data-ladder]`, white, 20px corners, lip in `--g-lip`. The top is a stage 104px high with Rep doing the step you are on (still figure), a number badge in the corner; below it the name in display 18px and a bar "3 of 8". Locked: the stage is grey-blue, the figure faded, a lock disc in the middle, and "Opens after Pull-up" instead of the bar. Complete: gold lip, a star in the corner, the bar full in gold. A last single card in a row stretches over both columns with the stage at its left.

**One ladder: the climb.** This is the picture people will remember; give it the most care.
- The page is one tall world, bottom to top: grass with tufts, then sky, clouds at a few heights, then deep blue, then stars around the last rung. In both themes it gets darker as you go up. Build it as one long gradient on the inner page, not on the scroller, so it scrolls with you.
- A real wooden ladder stands in it: two rails (14px, 104px apart, their left one about 34px from the screen edge) and one thick rung per step, 128px apart. The last step is at the top, the first at the bottom, as in the reference.
- Each step is one button (`.node`) as wide as the page: on its rung sits the tile (84px), to the right the name (display 20px, outlined), the goal and its state on dark pills. Mastered: full colour with a green tick badge. Coming up: the tile faded to grey-blue, text white but calmer. You are here: the tile is 116px with a thick gold ring and the animated figure, and beside it a white speech-bubble card with "You are here", the bar with its percentage and the goal.
- Where another ladder branches off (`L.unlocks`, at step `u.i`), a small wooden arrow sign points to the right from that rung: "Planche", `data-ladder`. The top of the ladder has a flag with a star; when the ladder is complete the flag is gold.
- The bar at the top (`.topbar`) stays while you scroll: back button, the name, "3 of 8". A locked ladder shows a card under it: "Best started after Pull-up on the Pull-up ladder" with "Go there". At the bottom a dark steel tray (like the tab bar: `light-dark(#1B4468, #0C1A3A)`, 22px top corners) holds the gold "Start Push-up".
- When it opens, your rung is in the middle of the screen.

**One step: the card.** `.panel.sheet`. A stage 220px high reaches the sheet's edges, its top corners follow the sheet; Rep big and animated; close button in the corner. The name at 30px, then tags: "Step 4 of 8", "Level 12, Intermediate", the state. Your best sets are thick upright slots side by side that fill from the bottom in the group's colour, the number on each ("14" over "of 15"), gold when full. Then the goal sentence, gold "Start", and under it the master or jump button as `.btn.alt` with its XP. "How to do it" is a list with big round numbers in the group's colour; the YouTube link is a full button with the video icon. "Best set each time" is a row of thick bars against a dashed target line. The by-hand form is a `.well` you unfold, inputs 56px high, plus and minus as `.ib`.

## session: a set, rest, warm-up, level check, lock, celebrations (`s_`)

**The practice spot.** One place for everything that runs. The sky is a gradient over the whole screen, a scene box about 300px high (`yard({ rig: false, ground: 60 })`) stands on top of the tray at the bottom, and Rep does the move on its grass, about 230px tall, large and animated.
- **The sun is the progress.** It hangs on an invisible arm that turns around a point on the horizon in the middle of the screen: `transform: rotate(calc((var(--p) - 1) * 78deg))`. At 0 it is just above the grass at the left, at 1 it stands at the top. During a set it climbs with every rep or second; when `hit`, it gets a gold halo and rays pop out once. At night it is the moon.
- **The count** stands in the middle of the sky, in front of the sun's path: 150px outlined numerals, "of 15" under it at 24px. The seconds of a hold (0:17) at 104px.
- **The sets** are a row of thick slots under the top bar: done ones show their number on the group's colour (gold with a tick when they hit the target) and open the editor, the current one is white with "now", the rest are dark and see-through with their number.
- **Reps:** everything between the top bar and the tray is the tap zone (`.tapzone`); a tap makes the number bounce (add and remove a class in `onLive`, only when the text changed). **Holds:** the same area starts and stops.
- **The tray** at the bottom is dark steel with 26px top corners: the seven quick numbers as equal chips with their label in white 14px, then one row with the minus button (56px), the gold "Finish set" (60px), and for holds the plus button. The aim line and the XP line sit on dark pills above it. "How to do it" folds out as a white card over the sky.
- **Rest is evening.** The sky turns to dusk (`light-dark(#FF9E5E, #3A2A6B)` low, `light-dark(#7B5BC7, #0B1840)` high). The sun now goes down to the right: `rotate(calc((1 - var(--p)) * 78deg))`. Rep naps on the grass (`repSvg("sleepy")`, 150px). The time left is 116px. Tray: the lengths as chips, "+30s", gold "Start next set"; below it the game, undo and notify as white text buttons.
- **Done and saved:** Rep cheers on a wooden podium, the title outlined at 46px, each set a big round medal (84px, gold when it hit the target, otherwise steel) with its number, the result on a white card, then the gold button.
- **Minimised** (`.f-pill`): a dark steel bar 62px high with Rep's face, the name, the live status and an arrow up.
- **The sheet** (`.f-sheet.sheet`): the number at 88px between two square 64px buttons, the note, the gold button, then the others.

**Warm-up and cool-down** are the same place: the drill's figure on the grass, the sun going down with the time that is left, the seconds in the sky, the cue on a white card. Under the top bar one small plank per drill (`V.drills`): gold when done, white now, dark still to come. Tray: previous, gold "Start / Pause / Resume", next, and "Next: …".

**Find my level.** One question at a time, quick and light. Top: close button and a thick bar with "3 of 24". A tall stage (about 330px) in the group's colour with Rep big and animated, the ladder's name as a tag on it. The step's name at 32px, "Can you do this today, with good form?", the amount. Tray: "No" (`.btn.alt`) and "Yes" (gold) side by side, 64px high, and under them the two quiet choices. The results are a wooden scoreboard: one line per ladder with its tile, changed ones marked "was step 2"; the tray holds "Save my levels" and "Cancel".

**The lock is the closed gate.** Two gate leaves of tall wooden planks with steel hinges fill the screen's lower two thirds, sky above. Rep stands in front, arms up (`repSvg("flex")`, 150px). A big sign on chains: "No excuses. Train." at 42px. Under it the line about starting, today's exercises as four tiles with names for screen readers, and how many sessions you kept as a dark pill. Gold "Start: …". Then the ways out as white rows with icons (flame, gym, out), and "I don't feel like it" and "I'm sick or hurt" as text buttons. When skipping, the sign says "Really skip?", Rep sleeps, and the skip button counts down.

**Celebrations** burst: gold rays turn slowly behind (one conic gradient, masked round), the figure or Rep pops in at 230px, the name outlined at 40px, the XP on a gold coin-like pill, a dozen paper bits fall once. Mastered uses the group's colour, the others gold.

## pages: Plan, Log, arcade, camera (`p_`)

**Plan is the notice board.** The title outlined on the sky, then:
- Each goal is a wide card: a stage at the left (120px) with Rep doing the ladder's last step, the goal's name at 24px, "Main goal", the bar "4 of 6", the time still to go, what you are working on, and "See the ladder".
- The week is a rope with seven pennants hanging from it: training days are gold triangles-with-a-flat-top about 44px wide with the day letter and the number of exercises, rest days small and pale, today has a dark ring, the open day hangs lower. Trained days carry a tick.
- The open day: its name, the warm-up button, then its exercises as wooden rungs between two rails, like on Today: tile, name, goal and rest, a round play button. No star card here.
- "Make me train" is a card: a big switch for the lock (thumb with a lock icon, 64 × 36px), the training time, the two off hours side by side, the sentence that explains it, the calendar button, and the blocker line.
- Change and remove the plan at the end, quiet.

**Making a plan** is a short form on cards, one question per card with a big number badge: equipment as chips; goals as a two-column grid of tiles with Rep doing the skill, a picked one gets a gold ring and a gold "1" or "2" medal, an impossible one is grey with what it needs; the days as seven round 44px buttons plus the shortcuts; the length as three chips. The gold "Create my plan" sits in a dark tray that sticks to the bottom above the tab bar, with the hint what is missing.

**Log is the scoreboard.** A big wooden board with "This week" on top and six numbers in two rows (40px numerals, label, and the comparison with last week in small). Then:
- What got stronger: rows with the tile, the name and "9 → 14 reps", the new number large.
- Trophies stand on wooden shelves, four on a shelf, 44px icons in gold on the shelf's edge; the ones you don't have are dark silhouettes. The picked one shows how to earn it on a card below.
- The last 16 weeks are a lawn: a grid of 7 rows where each day is a square of grass, darker and taller the more you did (four levels of green, the best days with a small flower dot), empty days plain soil-pale.
- History: a card per day, a row per exercise with its tile, the sets as a chip that opens the editor (inputs in a row, Save, Cancel), and a quiet Remove.
- Backup and reset at the end on a plain card.

**The arcade is a stall** at the edge of the yard: a red and white striped awning with a scalloped edge across the top, the title on wood, Rep waving. Games are three big cards in three group colours, each with a big icon-like picture made from the kit (Rep, a figure, a flash), the name at 24px and your best on a gold tag. Rep Hop plays in the yard: sky, a hill, grass as the ground with tufts that scroll. Flex reflex: the pad is red while you wait and green when you must tap. Quiz answers are thick white buttons, green when right, red when wrong.

**The camera** is a steel frame around the picture, always dark, title and hint above, the round gold shutter button with its text.
