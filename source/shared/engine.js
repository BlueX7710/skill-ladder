// The app's data and logic. The screens in yard/ replace the drawing functions of the same name in here (renderToday, renderTree, renderFocus and so on),
// so edit a screen in yard/ and everything else here. The first design, before the Yard, is in git: 8f6d2b0.
// ---- Progressions: [name, sets, target, unit, cues] — unit r=reps, rs=reps/side, s=seconds, ss=seconds/side
const TRACKS = [
 { id:"push", name:"Push-up", group:"Push", steps:[
  ["Wall push-up",3,20,"r","Hands on the wall at shoulder height|Body in one line from heels to head|Touch chest to the wall, press all the way back"],
  ["Incline push-up",3,15,"r","Hands on a bench or table near hip height|Elbows about 45° from the body|Use a lower surface as it gets easy"],
  ["Knee push-up",3,15,"r","Knees down, hips in line with shoulders|Chest touches the floor every rep|Squeeze glutes so the hips don't sag"],
  ["Push-up",3,15,"r","Hands just outside the shoulders|Lead with the chest, not the chin|Push the floor away at the top"],
  ["Diamond push-up",3,12,"r","Thumbs and index fingers form a diamond under the sternum|Elbows stay close to the ribs|Builds triceps for dips and handstands"],
  ["Archer push-up",3,8,"rs","Wide hands; shift onto one arm while the other straightens|Keep the straight arm as light as you can|Alternate sides or finish one side first"],
  ["Pseudo planche push-up",3,10,"r","Fingers turned out, hands beside the waist|Lean the shoulders past the hands|Keep the upper back rounded the whole set"],
  ["One-arm push-up",3,5,"rs","Feet wide, free hand behind the back|Hips stay square to the floor|Bridge the gap with an incline version"]]},
 { id:"pull", name:"Pull-up", group:"Pull", steps:[
  ["Dead hang",3,30,"s","Full grip with thumbs around the bar|Let the shoulders relax up to the ears|Builds grip and shoulder tolerance"],
  ["Scapular pull",3,10,"r","From a dead hang, pull shoulders down without bending elbows|Hold the top for a second|This is the first inch of every pull-up"],
  ["Australian row",3,15,"r","Bar at waist height, body straight underneath|Pull the chest to the bar, elbows back|Walk the feet forward to make it harder"],
  ["Negative pull-up",3,5,"r","Jump or step to chin over bar|Lower over a slow count of five|Control it all the way to a dead hang"],
  ["Pull-up",3,8,"r","Start each rep from a dead hang|Pull until the chin clears the bar|No kicking; legs together"],
  ["Chest-to-bar pull-up",3,6,"r","Pull until the chest touches the bar|Drive elbows down toward the hips|Key strength for the muscle-up"],
  ["Archer pull-up",3,5,"rs","Wide grip; pull toward one hand|The other arm stays straight and assists|Lower under control"],
  ["One-arm negative",3,3,"rs","Pull up with both arms|Let go with one and lower over five seconds|Rest well between reps"],
  ["One-arm pull-up",1,1,"rs","Free hand on your chest or behind the back|Start from an active hang, not a dead hang|Expect this to take years, not months"]]},
 { id:"mu", name:"Muscle-up", group:"Pull", prereq:["pull",4], steps:[
  ["Support hold",3,30,"s","Arms locked on parallel bars or sturdy chairs|Push shoulders down away from the ears|Body still, legs together"],
  ["Negative dip",3,6,"r","Start at the top and lower over four seconds|Go until shoulders pass just below elbows|Step back up and repeat"],
  ["Parallel bar dip",3,10,"r","Lean slightly forward|Shoulders just below elbows at the bottom|Lock out fully at the top"],
  ["Straight bar dip",3,8,"r","Bar in front of the hips, chest leaning over it|Elbows travel back as you lower|This is the top half of a muscle-up"],
  ["Explosive pull-up",3,5,"r","Pull as fast as you can, aiming for the lower chest|Try to let go of the bar for a moment at the top|Speed matters more than height at first"],
  ["Band-assisted muscle-up",3,3,"r","Band over the bar, under the knees|Pull high and close, then lean over the bar fast|Use a false grip on rings"],
  ["Muscle-up",3,3,"r","Pull explosively and slightly away from the bar|Snap the chest over as the bar passes the sternum|Finish with a straight bar dip"]]},
 { id:"hs", name:"Handstand", group:"Balance", steps:[
  ["Plank hold",3,45,"s","Shoulders over wrists, body straight|Squeeze glutes and quads|Push the floor away"],
  ["Pike hold on box",3,30,"s","Feet on a box, hips stacked over hands|Push tall through the shoulders|Look between the hands"],
  ["Chest-to-wall handstand",3,30,"s","Walk feet up the wall, belly facing it|Hands 10 to 20 cm from the wall|Legs squeezed, toes pointed, ribs tucked"],
  ["Wall shoulder taps",3,10,"rs","Chest-to-wall handstand|Shift weight and tap the opposite shoulder|Keep the hips still"],
  ["Crow pose",3,20,"s","Knees on the backs of the upper arms|Lean forward until the feet lift|Teaches balance through the fingers"],
  ["Kick-up practice",5,10,"s","Learn to cartwheel out safely first|Kick up into free space and hold|Fingertips fix overbalance, heels of hands fix underbalance"],
  ["Freestanding handstand",3,30,"s","Stack wrists, shoulders, hips and ankles|Open the shoulders fully|Small finger corrections, not big arm movements"],
  ["One-minute handstand",1,60,"s","Breathe steadily through the hold|Stay tight from shoulders to toes|Film yourself to check the line"]]},
 { id:"hspu", name:"Handstand push-up", group:"Push", prereq:["hs",2], steps:[
  ["Pike push-up",3,10,"r","Hips high, head moves forward of the hands|Lower the crown toward the floor|Elbows at about 45°"],
  ["Elevated pike push-up",3,8,"r","Feet on a box so the torso is near vertical|Hands and head form a triangle at the bottom|Press back to the start position"],
  ["Wall HSPU negative",3,5,"r","Kick up to the wall|Lower to the head over four seconds|Come down and kick up again"],
  ["Wall handstand push-up",3,5,"r","Head and hands form a tripod at the bottom|Press up and slightly back to vertical|Keep the core tight so the back doesn't arch"],
  ["Deficit wall HSPU",3,5,"r","Hands on parallettes or plates|Lower the head below hand level|Full range of motion builds the freestanding version"],
  ["Freestanding HSPU",3,3,"r","Hold a solid freestanding handstand first|Lower slowly, keeping the hips over the hands|Press straight back up"]]},
 { id:"lsit", name:"L-sit", group:"Core", steps:[
  ["Hollow body hold",3,30,"s","Lower back pressed into the floor|Arms overhead, legs low but off the floor|Bend the knees if the back lifts"],
  ["Foot-supported L-sit",3,20,"s","Hands on parallettes, heels on the floor|Push shoulders down to lift the hips|Straight arms throughout"],
  ["Tuck L-sit",3,15,"s","Lift both feet, knees pulled to chest|Hips stay between the hands|Push down hard through the palms"],
  ["One-leg L-sit",3,10,"ss","One leg straight, one tucked|Switch legs between sets|Point the toes of the straight leg"],
  ["L-sit",3,15,"s","Legs straight and level with the floor|Lock the knees, point the toes|Depress the shoulders hard"],
  ["Straddle L-sit",3,10,"s","Legs straight and wide|Lean back slightly to lift the legs higher|Builds compression for the V-sit"],
  ["V-sit",3,5,"s","Push the hips forward past the hands|Legs rise toward vertical|Needs strong hamstring flexibility"]]},
 { id:"fl", name:"Front lever", group:"Pull", prereq:["pull",4], steps:[
  ["Hanging leg raise",3,10,"r","Straight legs up to hip height or higher|No swinging between reps|Pull down on the bar to stay stable"],
  ["Tuck front lever",3,15,"s","Pull straight arms down until the back is level|Knees tucked to the chest|Hips level with the shoulders"],
  ["Advanced tuck front lever",3,12,"s","Flat back, thighs at 90° to the torso|Shoulders depressed|Hold before moving on"],
  ["One-leg front lever",3,8,"ss","One leg straight, one in advanced tuck|Hips stay level|Switch legs between sets"],
  ["Straddle front lever",3,8,"s","Legs straight and wide|Body parallel to the floor|Point the toes"],
  ["Full front lever",3,8,"s","Legs together, body parallel to the floor|Squeeze glutes, lock the arms|A milestone skill"]]},
 { id:"bl", name:"Back lever", group:"Pull", prereq:["pull",2], steps:[
  ["Skin the cat",3,5,"r","On rings or a bar, tuck and rotate the legs through the arms|Go only as far as the shoulders allow|Return slowly"],
  ["German hang",3,20,"s","The bottom position of skin the cat|Relax into the shoulder stretch|Build time gradually"],
  ["Tuck back lever",3,15,"s","Face down, knees tucked|Hips level with the shoulders|Arms locked straight"],
  ["Advanced tuck back lever",3,12,"s","Flat back, hips open to 90°|Keep the arms straight|Look toward the floor"],
  ["Straddle back lever",3,8,"s","Legs straight and wide|Body parallel to the floor|Squeeze glutes"],
  ["Full back lever",3,8,"s","Legs together, body straight|Hold level with the floor|Keep the arms straight even when tired"]]},
 { id:"pl", name:"Planche", group:"Push", prereq:["push",3], steps:[
  ["Planche lean",3,30,"s","Push-up position, fingers turned out|Lean until the shoulders pass the hands|Arms locked, upper back rounded"],
  ["Frog stand",3,30,"s","Knees resting on the elbows|Lean forward until the feet lift|Teaches forward balance"],
  ["Tuck planche",3,12,"s","Knees off the arms, tucked to the chest|Arms straight, shoulders forward of the hands|Back rounded, hips high"],
  ["Advanced tuck planche",3,10,"s","Flat back, hips level with the shoulders|Push the floor away|Lean further than feels natural"],
  ["Straddle planche",3,8,"s","Legs straight and wide|Body parallel to the floor|Protract and depress the shoulders"],
  ["Full planche",3,5,"s","Legs together, body straight and level|Arms locked|One of the hardest static skills"]]},
 { id:"legs", name:"Pistol squat", group:"Legs", steps:[
  ["Assisted squat",3,15,"r","Hold a door frame or rail for support|Hips below the knees at the bottom|Heels stay down"],
  ["Bodyweight squat",3,20,"r","Feet shoulder width, toes slightly out|Knees track over the toes|Chest up, full depth"],
  ["Split squat",3,12,"rs","Long stance, back knee lowers to the floor|Front knee over the ankle|Stay tall"],
  ["Bulgarian split squat",3,10,"rs","Back foot raised on a bench|Lower until the front thigh is level|Push through the front heel"],
  ["Cossack squat",3,8,"rs","Wide stance, sit into one leg|The other leg stays straight, toes up|Builds the mobility a pistol needs"],
  ["Box pistol",3,6,"rs","Sit down to a low box on one leg|Free leg straight out front, arms forward|Use a lower box over time"],
  ["Pistol squat",3,5,"rs","Full depth on one leg|Free leg stays off the floor|Counterbalance with the arms"],
  ["Shrimp squat",3,5,"rs","Hold the free foot behind you|Lower until the back knee touches the floor|Stand without touching down"]]},
 { id:"df", name:"Dragon flag", group:"Core", steps:[
  ["Lying leg raise",3,12,"r","Lie flat with hands by your sides|Raise straight legs to vertical|Lower slowly without arching the lower back"],
  ["Candlestick hold",3,20,"s","Shoulders on the floor, hips stacked above them|Legs straight up, squeezed together|Support the lower back with your hands at first"],
  ["Tuck dragon flag",3,6,"r","Lie on a bench and grip it behind your head|Lift onto your shoulders with knees tucked|Lower the hips slowly with a flat back"],
  ["Single-leg dragon flag",3,5,"r","One leg straight, the other tucked|Only the shoulders touch the bench|Switch legs between sets"],
  ["Dragon flag negative",3,5,"r","Lift to vertical with the body straight|Lower over five seconds|Don't let the hips bend"],
  ["Dragon flag",3,5,"r","Body rigid from shoulders to toes|Lower until just above the bench, then lift back up|No piking at the hips"]]},
 { id:"flag", name:"Human flag", group:"Core", steps:[
  ["Side plank",3,30,"ss","Straight arm under the shoulder|Body in one line, hips high|Reach the top arm to the sky"],
  ["Vertical flag",3,10,"s","Top hand pulls, bottom hand pushes on a sturdy pole|Body points straight up, legs together|Lock the bottom arm completely"],
  ["Tuck flag",3,8,"s","Lower from the vertical flag into a tuck|Knees to chest, hips level with the shoulders|Push hard through the bottom arm"],
  ["Advanced tuck flag",3,8,"s","Back flat and level with the floor|Thighs at 90° to the torso|Squeeze the obliques on the top side"],
  ["Straddle flag",3,5,"s","Legs straight and wide|Body parallel to the floor|Top arm pulls, bottom arm pushes"],
  ["Human flag",3,5,"s","Body straight and parallel to the floor|Legs together, toes pointed|Both arms locked straight"]]},
 { id:"nordic", name:"Nordic curl", group:"Legs", steps:[
  ["Glute bridge",3,15,"r","Feet flat, knees bent, arms on the floor|Drive through the heels to lift the hips|Squeeze the glutes at the top"],
  ["Single-leg glute bridge",3,10,"rs","One foot on the floor, the other leg straight|Keep the hips level as you lift|Pause at the top"],
  ["Bridge walkout",3,8,"r","From a bridge, walk the heels out in small steps|Go as far as you can keep the hips up|Walk back in"],
  ["Partial Nordic negative",3,5,"r","Kneel with your ankles anchored under something sturdy|Lean forward with a straight body as far as you can control|Push back up with your hands"],
  ["Nordic negative",3,5,"r","Lower slowly all the way to the floor|Catch yourself with your hands|Keep the hips straight, don't bend at the waist"],
  ["Nordic curl",3,3,"r","Lower under control, then pull yourself back up with the hamstrings|Hips stay straight the whole rep|Use a small push from the hands at first"]]},
 // Beginner ladders (basic: true): easy first wins that need nothing but the floor and a chair; they earn XP but,
 // like mobility, don't count toward rank, so adding them never lowers anyone's rank
 { id:"plank", name:"Plank", group:"Core", basic:true, steps:[
  ["Knee plank",3,20,"s","Forearms down, elbows under the shoulders|Knees down, body straight from knees to head|Squeeze the belly as if bracing for a poke"],
  ["Forearm plank",3,30,"s","Up on the toes, body in one straight line|Don't let the hips sag or pike up|Breathe steadily, don't hold your breath"],
  ["Plank shoulder taps",3,10,"rs","High plank, feet a little wider than usual|Tap the opposite shoulder without rocking the hips|Slow is harder than fast"],
  ["Plank up-downs",3,8,"r","From a forearm plank, press up to a high plank one arm at a time|Lower back down the same way|Lead with the other arm on the next rep"],
  ["Long-lever plank",3,20,"s","Forearm plank with the elbows well ahead of the shoulders|Keep the lower back flat|The further forward, the harder"],
  ["Body saw",3,10,"r","Forearm plank, rock the whole body forward and back|Move from the shoulders, not the hips|Keep the line straight the whole time"]]},
 { id:"back", name:"Superman", group:"Core", basic:true, steps:[
  ["Bird dog",3,10,"rs","On hands and knees, reach one arm forward and the opposite leg back|Hold for a second, back flat like a table|Switch sides each rep"],
  ["Superman hold",3,20,"s","Lie face down, arms overhead|Lift the arms, chest and legs a little off the floor|Look at the floor to keep the neck long"],
  ["Superman raises",3,12,"r","Lift arms, chest and legs together|Pause at the top for a second|Lower slowly"],
  ["Arch hold",3,30,"s","A higher superman: squeeze the glutes and upper back|Arms and legs straight|The back-side partner of the hollow hold"],
  ["Swimmers",3,20,"r","Hold the arch, then flutter opposite arm and leg|Keep everything off the floor|Small, quick movements"],
  ["Reverse snow angels",3,12,"r","Hold the arch, sweep straight arms from overhead to the hips|Keep the hands off the floor the whole way|Great for posture and pull-ups"]]},
 { id:"dip", name:"Bench dip", group:"Push", basic:true, steps:[
  ["Chair support hold",3,20,"s","Hands on the front edge of a sturdy chair behind you|Arms straight, shoulders pushed down|Knees bent, feet flat"],
  ["Bent-knee bench dip",3,10,"r","Lower until the elbows reach about 90°|Elbows point back, not out|Press back up to straight arms"],
  ["Bench dip",3,12,"r","Legs straight out in front|Keep the hips close to the chair|Full lockout at the top"],
  ["Feet-up bench dip",3,12,"r","Heels on a second chair|Lower slowly, press up fast|Builds the strength for parallel bar dips"],
  ["Single-leg bench dip",3,8,"rs","One heel on the floor, the other leg lifted|Keep the hips level|Switch legs between sets"]]},
 { id:"jump", name:"Jump", group:"Legs", basic:true, steps:[
  ["Calf raises",3,20,"r","Stand tall, rise onto the balls of the feet|Pause at the top, lower slowly|Hold a wall for balance if needed"],
  ["Squat jumps",3,10,"r","Squat down, then jump straight up|Land softly with bent knees|Reset before each jump"],
  ["Single-leg calf raises",3,15,"rs","On one foot, rise as high as you can|Lower all the way down|Hold a wall lightly"],
  ["Tuck jumps",3,8,"r","Jump and pull the knees toward the chest|Land softly on the balls of the feet|Arms drive up"],
  ["Broad jumps",3,6,"r","Swing the arms and jump forward as far as you can|Stick the landing without stepping|Walk back and reset"],
  ["Box jumps",3,8,"r","Jump onto a sturdy step, bench or box|Land quietly in a squat, then stand up|Step down, don't jump down"]]},
 { id:"elbow", name:"Elbow lever", group:"Balance", basic:true, steps:[
  ["Wrist lean",3,20,"s","Kneel with fingers pointing back toward your knees|Lean gently until the wrists feel a stretch|Ease off if anything feels sharp"],
  ["Toes-down elbow lean",3,15,"s","Hands on the floor, fingers pointing back|Rest your belly on your bent elbows|Keep your toes on the floor for support"],
  ["One-leg elbow lever",3,8,"ss","Lean forward until one foot lifts|Keep the other toes lightly touching|Switch legs between sets"],
  ["Tuck elbow lever",3,8,"s","Lift both feet with the knees bent|Press the elbows into your belly|Look forward, not down"],
  ["Elbow lever",3,15,"s","Body straight and level with the floor|Balance by leaning from the wrists|Squeeze your legs together"],
  ["One-arm elbow lever",3,5,"ss","Master the two-arm hold first|Shift over one hand, then lift the other|Practise on a soft surface"]]},
 { id:"head", name:"Headstand", group:"Balance", basic:true, steps:[
  ["Tripod setup",3,20,"s","Hands and the top of the head form a triangle|Feet stay on the floor, hips walk in|Most of your weight goes through your hands"],
  ["Knees-on-elbows tripod",3,15,"s","Rest one knee, then the other, on your upper arms|Push the floor away to protect the neck|Come down the way you went up"],
  ["Tuck headstand",3,15,"s","Lift the knees off the arms and over the hips|Keep the knees tucked|Practise near a wall or on a mat"],
  ["Wall headstand",3,30,"s","Set up a hand's width from the wall|Extend the legs slowly, heels near the wall|Stop if you feel any neck pain"],
  ["Freestanding headstand",3,30,"s","Stack hips and feet over the head|Squeeze glutes and legs|Learn to tuck and roll out safely first"],
  ["Forearm stand",3,15,"s","Forearms down, elbows under the shoulders|Kick up to a wall at first|Press the shoulders up, away from your ears"]]},
 { id:"tumble", name:"Tumbling", group:"Balance", basic:true, steps:[
  ["Forward roll",3,5,"r","Use a mat or soft grass|Tuck your chin and roll over your shoulders, not your head|Stand up without using your hands"],
  ["Backward roll",3,5,"r","Sit back and roll with your chin tucked|Hands by your ears push the floor away|Go over one shoulder if that feels easier"],
  ["Cartwheel",3,5,"rs","Hand, hand, foot, foot in a straight line|Kick the legs up high and wide|Start small and build height"],
  ["Kip-up rock",3,10,"r","Lie on your back, roll onto your shoulders|Hands by your ears, knees over your face|Rock back and forth to build rhythm"],
  ["Kip-up",3,3,"r","Roll back, then kick up and forward hard|Push off with your hands and arch your hips|Land with your feet under you"]]},
 { id:"bars", name:"Bar basics", group:"Pull", basic:true, steps:[
  ["Hanging knee raise",3,10,"r","Hang with the shoulders active|Lift the knees to hip height|Lower slowly without swinging"],
  ["Chin-over-bar hold",3,15,"s","Jump or step up to the top position|Hold the chin clearly above the bar|Squeeze your shoulder blades down"],
  ["L-hang",3,10,"s","Hang and lift straight legs to hip height|Point the toes|Bend the knees a little if you need to"],
  ["Toes-to-bar",3,6,"r","Press down on the bar with straight arms|Bring the toes up to touch it|Control the way down"],
  ["Bar pullover",3,3,"r","Pull your chest to the bar|Kick your legs up and over it|Finish in a support on top of the bar"]]},
 // Mobility ladders (mob: true) unlock range for skills like the V-sit, handstand and back lever; they don't count toward rank
 { id:"pike", name:"Pike flexibility", group:"Mobility", mob:true, steps:[
  ["Standing toe reach",3,30,"s","Legs straight, fold from the hips|Let the head and arms hang|Breathe out and sink a little lower each time"],
  ["Seated forward fold",3,30,"s","Sit tall first, then fold from the hips|Reach for the feet, knees straight|Relax the neck"],
  ["Pike pulses",3,12,"r","Seated fold, gently pulse a little deeper each rep|Keep the back long, not rounded|Exhale on each pulse"],
  ["Seated pike leg lifts",3,10,"r","Sit tall, hands on the floor beside the knees|Lift both straight legs a few centimetres|Builds the compression the V-sit needs"],
  ["Full pike fold",3,30,"s","Chest rests on the thighs|Knees locked, toes pointed or flexed|Hold without bouncing"],
  ["Pike compression lift",3,10,"r","Hands beside the hips, legs straight|Lift both legs and hold for a second|Lean the shoulders forward over the hands"]]},
 { id:"bridge", name:"Bridge", group:"Mobility", mob:true, steps:[
  ["Cobra stretch",3,30,"s","Lie face down, press the chest up with the arms|Keep the hips on the floor|Look up and open the chest"],
  ["Tabletop bridge",3,20,"s","Hands behind you, fingers toward the feet|Lift the hips until the body is flat|Squeeze the glutes and open the chest"],
  ["Box bridge",3,20,"s","Hands on a bench or low box behind you|Push up into a bridge from there|Push the chest toward the wall behind the hands"],
  ["Full bridge",3,20,"s","Hands by the ears, fingers toward the feet|Push up through hands and feet|Straighten the arms as far as you can"],
  ["Shoulders-over-hands bridge",3,15,"s","From a full bridge, lean the shoulders over the hands|Straighten the legs a little to help|Arms locked straight"],
  ["One-leg bridge",3,10,"ss","Full bridge, then lift one straight leg|Keep the hips level|Switch legs between sets"]]},
 { id:"shoulder", name:"Shoulder mobility", group:"Mobility", mob:true, steps:[
  ["Wall arm raises",3,10,"r","Back, head and hips against a wall|Raise straight arms until the thumbs touch the wall|Keep the lower back flat"],
  ["Puppy pose",3,30,"s","Kneel with hips over the knees|Walk the hands forward and sink the chest|Arms straight, armpits toward the floor"],
  ["Broomstick pass-through",3,10,"r","Hold a broomstick or band with a wide grip|Lift it over the head and behind you with straight arms|Bring the hands closer over time"],
  ["Bench T-spine stretch",3,30,"s","Kneel, elbows on a bench, hands behind the head|Sink the chest toward the floor|Breathe into the upper back"],
  ["Arms-overhead wall stand",3,30,"s","Back to the wall, arms overhead touching it|Lower back stays flat against the wall|This is the shoulder line of a handstand"],
  ["Narrow-grip pass-through",3,10,"r","Same as the pass-through, hands closer together|Arms stay straight the whole way|Slow and controlled, no jerking"]]}
];

// ---- Stick figures for every exercise.
// A pose is a set of absolute segment angles in degrees (0 = right, 90 = down, -90 = up), pinned at one point:
// an "w" = first wrist, "f" = first foot, "p" = hip, at that position. t = hip→shoulder, hd = shoulder→head,
// a = [shoulder→elbow, elbow→wrist], l = [hip→knee, knee→foot]; a2 / l2 are the far limbs. Floor is y = 90.
// Steps with two poses (A, B) animate between them to show the rep; one pose is a hold.
const FLOOR = "floor";
const LN = (x1, y1, x2, y2, w = 3) => ["l", x1, y1, x2, y2, w];
const BAR = (y, x1 = 22, x2 = 78) => LN(x1, y, x2, y, 4);
const WALL = x => LN(x, 4, x, 90, 3);
const BOX = (x1, y1, x2, y2) => ["r", x1, y1, x2, y2];
const PB = (y, x1, x2) => [LN(x1, y, x2, y, 4), LN(x1 + 4, y, x1 + 4, 90), LN(x2 - 4, y, x2 - 4, 90)];
const M = (o, x) => ({ ...o, ...x });

const PU_T = { an:"w", at:[30,90], t:204, a:[90,90], l:[24,24] };
const PU_B = { an:"w", at:[30,90], t:186, a:[12,153], l:[6,6] };
const HANG = { an:"w", at:[50,10], t:-90, hd:-62, a:[-96,-96], l:[94,92] };
const PTOP = { an:"w", at:[50,10], t:-90, hd:-90, a:[-23,-175.7], l:[96,92] };
const C2B  = { an:"w", at:[50,10], t:-100, hd:-95, a:[-10,-178], l:[80,100] };
const SUP  = y => ({ an:"w", at:[50,y], t:-88, hd:-88, a:[90,90], l:[100,95] });
const DIPT = y => ({ an:"w", at:[50,y], t:-80, hd:-80, a:[90,90], l:[100,140] });
const DIPB = y => ({ an:"w", at:[50,y], t:-70, hd:-60, a:[189.4,42.6], l:[100,140] });
const HS   = { an:"w", at:[50,90], t:90, hd:72, a:[93,93], l:[-90,-90] };
const CROW = x => ({ an:"w", at:[x,90], t:155.6, hd:160, a:[55,75], l:[128,-10] });
const LSIT = (l, l2) => ({ an:"w", at:[40,80], t:-90, hd:-90, a:[90,90], l, l2 });
const FLV  = (l, l2) => ({ an:"w", at:[50,10], t:180, hd:180, a:[-60,-60], l, l2 });
const BLV  = (l, l2) => ({ an:"w", at:[50,10], t:180, hd:168, a:[-45,-45], l, l2 });
const STAND = { an:"f", at:[50,90], t:-90, hd:-90, a:[95,95], l:[90,90] };
const SQB  = { an:"f", at:[50,90], t:-60, hd:-55, a:[0,0], l:[-11,128] };
const WHS_T = { an:"w", at:[48,90], t:95, hd:90, a:[90,90], l:[-80,-80] };
const WHS_B = { an:"w", at:[48,90], t:92, hd:90, a:[189.5,90], l:[-88,-88] };
const PISTOL_A = { an:"f", at:[52,90], t:-90, hd:-90, a:[0,0], l:[90,90], l2:[20,20] };
const GERMAN = { an:"w", at:[50,10], t:-55, hd:-40, a:[-100,-100], l:[110,110] };

// dragon flag: shoulders pinned on a bench, hands gripping it behind the head
const BENCH = BOX(8, 80, 92, 90);
const DFA = (t, l, l2) => ({ an:"s", at:[30,79], t, hd:180, a:[-150,120], l, l2 });
// human flag, seen from the front: top hand pulls, bottom hand pushes on a pole
const POLE = LN(30, 4, 30, 90, 4);
const FLAG = (l, l2, t = 180, hd = 180) => ({ an:"w", at:[30,36], t, hd, a:[-146,-146], a2:[146,146], l, l2 });
// glute bridges lie on the floor; Nordics kneel with the ankles anchored and lean forward by `tilt` degrees
const GB = (t, l, l2) => ({ an:"s", at:[24,88], t, hd:180, a:[0,0], l, l2 });
const NK = (tilt, a) => ({ an:"f", at:[34,88], t:-90 + tilt, hd:-90 + tilt, a, l:[90 + tilt, 180] });
const ANKLE = BOX(24, 80, 36, 88);
// beginner ladders: forearm planks rest the elbows on the floor; prone holds lie face down; bench dips use a chair behind you
const FPLANK = { an:"w", at:[20,90], t:192, hd:190, a:[90,180], l:[17,17] };
const KPLANK = { an:"w", at:[20,90], t:195, hd:190, a:[90,180], l:[35,-15] };
const LLPLANK = { an:"w", at:[12,90], t:188, hd:188, a:[125,180], l:[12,12] };
const QUAD = { an:"w", at:[30,90], t:202, hd:195, a:[90,90], l:[90,0] };
const PRONE = (t, a, l) => ({ an:"p", at:[54,87], t, hd:t + 6, a:[a,a], l:[l,l] });
const CHAIR = BOX(62, 66, 92, 90);
const BDIP_T = l => ({ an:"w", at:[64,66], t:-92, hd:-92, a:[85,85], l });
const BDIP_B = l => ({ an:"w", at:[64,66], t:-96, hd:-96, a:[10,150], l });
// elbow levers balance on bent arms with the elbows in the belly; headstands pin the shoulder above the floor
const ELB = (t, l, x) => ({ an:"w", at:[42,90], t, hd:t, a:[20,90], l, ...x });
const TRI = (t, l) => ({ an:"s", at:[50,75], t, hd:90, a:[160,90], l });
const SP = {
  push: [
    { A:{ an:"f", at:[62,90], t:-105.5, hd:-105, a:[180,180], l:[74.5,74.5] }, B:{ an:"f", at:[62,90], t:-117.7, hd:-118, a:[146.5,255], l:[62.3,62.3] }, pr:[FLOOR, WALL(22)] },
    { A:{ an:"w", at:[28,70], t:216, a:[90,90], l:[36,36] }, B:{ an:"w", at:[28,70], t:209, a:[5,156], l:[29,29] }, pr:[FLOOR, BOX(12,70,40,90)] },
    { A:{ an:"w", at:[30,90], t:216, a:[90,90], l:[36,-25] }, B:{ an:"w", at:[30,90], t:192, a:[12,153], l:[10,-25] }, pr:[FLOOR] },
    { A:PU_T, B:PU_B, pr:[FLOOR] },
    { A:PU_T, B:PU_B, pr:[FLOOR] },
    { A:M(PU_T, { a2:[135,135] }), B:M(PU_B, { a2:[175,175] }), pr:[FLOOR] },
    { A:{ an:"w", at:[50,90], t:204.7, a:[66.5,66.5], l:[24.7,24.7] }, B:{ an:"w", at:[50,90], t:188.4, a:[-18,92], l:[8.4,8.4] }, pr:[FLOOR] },
    { A:M(PU_T, { a2:[28,28] }), B:M(PU_B, { a2:[8,8] }), pr:[FLOOR], ic:"A" },
  ],
  pull: [
    { A:HANG, pr:[BAR(10)] },
    { A:HANG, B:M(HANG, { t:-95, hd:-84, l:[86,86] }), pr:[BAR(10)] },
    { A:{ an:"w", at:[30,58], t:187, a:[-90,-90], l:[7,7] }, B:{ an:"w", at:[30,58], t:200.7, a:[-42.8,-164], l:[20.7,20.7] }, pr:[FLOOR, BAR(58,12,48)] },
    { A:PTOP, B:HANG, pr:[BAR(10)], ic:"A" },
    { A:HANG, B:PTOP, pr:[BAR(10)] },
    { A:HANG, B:C2B, pr:[BAR(10)] },
    { A:M(HANG, { at:[56,10], a2:[-125,-125] }), B:M(PTOP, { at:[56,10], a2:[-170,-170] }), pr:[BAR(10,18,82)] },
    { A:M(PTOP, { a2:[80,80] }), B:M(HANG, { a2:[80,80] }), pr:[BAR(10)], ic:"A" },
    { A:M(HANG, { a2:[80,80] }), B:M(PTOP, { a2:[60,190] }), pr:[BAR(10)] },
  ],
  mu: [
    { A:SUP(50), pr:PB(50,30,70) },
    { A:DIPT(50), B:DIPB(50), pr:PB(50,30,70) },
    { A:DIPT(50), B:DIPB(50), pr:PB(50,30,70) },
    { A:{ an:"w", at:[50,50], t:-75, hd:-75, a:[80,80], l:[105,105] }, B:M(DIPB(50), { l:[105,105] }), pr:[BAR(50,26,74)] },
    { A:HANG, B:C2B, pr:[BAR(10)] },
    { A:HANG, B:M(DIPB(10), { l:[100,120] }), pr:[BAR(10)] },
    { A:HANG, B:SUP(10), pr:[BAR(10)] },
  ],
  hs: [
    { A:PU_T, pr:[FLOOR] },
    { A:{ an:"w", at:[40,90], t:90, hd:90, a:[90,90], l:[0,0] }, pr:[FLOOR, BOX(66,43,86,90)] },
    { A:{ an:"w", at:[48,90], t:93, hd:93, a:[90,90], l:[-87,-87] }, pr:[FLOOR, WALL(55)] },
    { A:{ an:"w", at:[48,90], t:93, hd:93, a:[90,90], a2:[90,90], l:[-87,-87] }, B:{ an:"w", at:[48,90], t:93, hd:93, a:[90,90], a2:[150,-30], l:[-87,-87] }, pr:[FLOOR, WALL(55)] },
    { A:CROW(45), pr:[FLOOR] },
    { A:{ an:"f", at:[56,90], t:-90, hd:-90, a:[-68,-68], l:[90,90], l2:[60,120] }, B:M(HS, { l:[270,270], l2:[270,270] }), pr:[FLOOR] },
    { A:HS, pr:[FLOOR] },
    { A:HS, pr:[FLOOR] },
  ],
  hspu: [
    { A:{ an:"w", at:[36,90], t:165, hd:115, a:[100,100], l:[74,74] }, B:{ an:"w", at:[36,90], t:140, hd:120, a:[8.3,137.7], l:[52.5,52.5] }, pr:[FLOOR] },
    { A:{ an:"w", at:[36,90], t:110, hd:100, a:[95,95], l:[37.5,37.5] }, B:{ an:"w", at:[36,90], t:105, hd:100, a:[11.5,153], l:[5.7,5.7] }, pr:[FLOOR, BOX(64,62,90,90)] },
    { A:WHS_T, B:WHS_B, pr:[FLOOR, WALL(66)] },
    { A:WHS_T, B:WHS_B, pr:[FLOOR, WALL(66)], ic:"A" },
    { A:M(WHS_T, { at:[48,80] }), B:M(WHS_B, { at:[48,80], a:[200,100] }), pr:[FLOOR, WALL(72), ...PB(80,38,58)] },
    { A:M(HS, { at:[48,90] }), B:M(WHS_B, { t:90, l:[-90,-90] }), pr:[FLOOR], ic:"A" },
  ],
  lsit: [
    { A:{ an:"p", at:[50,87], t:195, hd:200, a:[195,195], l:[-15,-15] }, pr:[FLOOR] },
    { A:LSIT([18,18]), pr:[FLOOR, ...PB(80,30,50)] },
    { A:LSIT([-40,100]), pr:[FLOOR, ...PB(80,30,50)] },
    { A:LSIT([0,0],[-40,100]), pr:[FLOOR, ...PB(80,30,50)] },
    { A:LSIT([0,0]), pr:[FLOOR, ...PB(80,30,50)] },
    { A:LSIT([-8,-8],[-20,-20]), pr:[FLOOR, ...PB(80,30,50)] },
    { A:{ an:"w", at:[40,80], t:-100, hd:-105, a:[80,80], l:[-50,-50] }, pr:[FLOOR, ...PB(80,30,50)] },
  ],
  fl: [
    { A:HANG, B:M(HANG, { l:[0,0] }), pr:[BAR(10)] },
    { A:FLV([-130,30]), pr:[BAR(10)] },
    { A:FLV([-90,0]), pr:[BAR(10)] },
    { A:FLV([0,0],[-90,0]), pr:[BAR(10)] },
    { A:FLV([0,0],[-14,-14]), pr:[BAR(10)] },
    { A:FLV([0,0]), pr:[BAR(10)] },
  ],
  bl: [
    { A:HANG, B:{ an:"w", at:[50,10], t:-415, hd:-400, a:[-100,-100], l:[-250,-250] }, pr:[BAR(10)] },
    { A:GERMAN, pr:[BAR(10)] },
    { A:BLV([130,-20]), pr:[BAR(10)] },
    { A:BLV([90,0]), pr:[BAR(10)] },
    { A:BLV([0,0],[12,12]), pr:[BAR(10)] },
    { A:BLV([0,0]), pr:[BAR(10)] },
  ],
  pl: [
    { A:{ an:"w", at:[50,90], t:204.8, a:[70,70], l:[24.8,24.8] }, pr:[FLOOR] },
    { A:CROW(50), pr:[FLOOR] },
    { A:{ an:"w", at:[50,90], t:165, hd:170, a:[72,72], l:[160,-10] }, pr:[FLOOR] },
    { A:{ an:"w", at:[50,90], t:180, a:[66,66], l:[90,0] }, pr:[FLOOR] },
    { A:{ an:"w", at:[50,90], t:180, a:[57,57], l:[0,0], l2:[-8,-8] }, pr:[FLOOR] },
    { A:{ an:"w", at:[50,90], t:180, a:[57,57], l:[0,0] }, pr:[FLOOR] },
  ],
  legs: [
    { A:M(STAND, { a:[-5,-5] }), B:M(SQB, { a:[20,20] }), pr:[FLOOR, LN(80,6,80,90,4)] },
    { A:M(STAND, { a:[80,80] }), B:SQB, pr:[FLOOR] },
    { A:{ an:"f", at:[36,90], t:-90, hd:-90, a:[110,45], l:[120,120], l2:[60,60] }, B:{ an:"f", at:[36,90], t:-90, hd:-90, a:[110,45], l:[180,90], l2:[90,0] }, pr:[FLOOR] },
    { A:{ an:"f", at:[44,90], t:-90, hd:-90, a:[110,45], l:[90,90], l2:[29.7,29.7] }, B:{ an:"f", at:[44,90], t:-80, hd:-80, a:[110,45], l:[175,104.5], l2:[75.5,-75] }, pr:[FLOOR, BOX(64,75,90,90)] },
    { A:{ an:"f", at:[30,90], t:-90, hd:-90, a:[110,110], a2:[70,70], l:[127.9,127.9], l2:[52.1,52.1] },
      B:{ an:"f", at:[30,90], t:-100, hd:-100, a:[110,40], a2:[70,140], l:[203.2,69.4], l2:[17.4,17.4] }, pr:[FLOOR], front:true },
    { A:PISTOL_A, B:{ an:"f", at:[52,90], t:-65, hd:-60, a:[-5,-5], l:[4.3,112], l2:[5,5] }, pr:[FLOOR, BOX(20,78,43,90)] },
    { A:PISTOL_A, B:{ an:"f", at:[52,90], t:-60, hd:-55, a:[-5,-5], l:[-9.4,127.6], l2:[-3,-3] }, pr:[FLOOR] },
    { A:{ an:"f", at:[52,90], t:-90, hd:-90, a:[0,0], a2:[110,110], l:[90,90], l2:[90,-120] },
      B:{ an:"f", at:[52,90], t:-55, hd:-50, a:[-10,-10], a2:[130,130], l:[5.4,128.7], l2:[112.5,-160] }, pr:[FLOOR] },
  ],
  df: [
    { A:{ an:"p", at:[52,87], t:180, hd:180, a:[8,8], l:[0,0] }, B:{ an:"p", at:[52,87], t:180, hd:180, a:[8,8], l:[-88,-88] }, pr:[FLOOR] },
    { A:{ an:"s", at:[30,86], t:90, hd:180, a:[0,0], l:[-90,-90] }, pr:[FLOOR] },
    { A:DFA(95, [160,-70]), B:DFA(150, [215,-15]), pr:[FLOOR, BENCH] },
    { A:DFA(95, [-85,-85], [160,-70]), B:DFA(155, [-25,-25], [220,-15]), pr:[FLOOR, BENCH] },
    { A:DFA(95, [-85,-85]), B:DFA(168, [-12,-12]), pr:[FLOOR, BENCH], ic:"A" },
    { A:DFA(100, [-80,-80]), B:DFA(162, [-18,-18]), pr:[FLOOR, BENCH] },
  ],
  flag: [
    { A:{ an:"w", at:[30,90], t:204, a:[90,90], a2:[-90,-90], l:[24,24] }, pr:[FLOOR], front:true },
    { A:FLAG([-90,-90], undefined, 90, 112), pr:[FLOOR, POLE], front:true },
    { A:FLAG([215,40]), pr:[FLOOR, POLE], front:true },
    { A:FLAG([90,0]), pr:[FLOOR, POLE], front:true },
    { A:FLAG([-14,-14], [14,14]), pr:[FLOOR, POLE], front:true },
    { A:FLAG([0,0]), pr:[FLOOR, POLE], front:true },
  ],
  nordic: [
    { A:GB(180, [-55,80]), B:GB(144, [0,100]), pr:[FLOOR] },
    { A:GB(180, [-55,80], [-35,-35]), B:GB(144, [0,100], [-15,-15]), pr:[FLOOR] },
    { A:GB(144, [0,100]), B:GB(160, [12,25]), pr:[FLOOR] },
    { A:NK(0, [60,180]), B:NK(35, [70,20]), pr:[FLOOR, ANKLE] },
    { A:NK(0, [60,180]), B:NK(75, [100,60]), pr:[FLOOR, ANKLE], ic:"A" },
    { A:NK(0, [60,180]), B:NK(68, [100,60]), pr:[FLOOR, ANKLE] },
  ],
  pike: [
    { A:{ an:"f", at:[44,90], t:20, hd:65, a:[88,88], l:[90,90] }, pr:[FLOOR] },
    { A:{ an:"p", at:[36,86], t:-25, hd:-10, a:[15,10], l:[0,0] }, pr:[FLOOR] },
    { A:{ an:"p", at:[36,86], t:-55, hd:-40, a:[10,10], l:[0,0] }, B:{ an:"p", at:[36,86], t:-20, hd:-5, a:[12,8], l:[0,0] }, pr:[FLOOR] },
    { A:{ an:"p", at:[40,86], t:-95, hd:-90, a:[75,88], l:[0,0] }, B:{ an:"p", at:[40,86], t:-95, hd:-90, a:[75,88], l:[-12,-12] }, pr:[FLOOR] },
    { A:{ an:"p", at:[36,86], t:-8, hd:0, a:[5,5], l:[0,0] }, pr:[FLOOR] },
    { A:{ an:"w", at:[44,90], t:-80, hd:-80, a:[95,90], l:[0,0] }, B:{ an:"w", at:[44,90], t:-80, hd:-80, a:[95,90], l:[-18,-18] }, pr:[FLOOR] },
  ],
  bridge: [
    { A:{ an:"p", at:[52,87], t:-65, hd:-75, a:[90,90], l:[180,180] }, pr:[FLOOR] },
    { A:{ an:"f", at:[70,90], t:202, hd:190, a:[90,90], l:[0,90] }, pr:[FLOOR] },
    { A:{ an:"f", at:[72,90], t:170, hd:150, a:[168,168], l:[45,90] }, pr:[FLOOR, BOX(4,72,22,90)] },
    { A:{ an:"f", at:[72,90], t:150, hd:110, a:[140,140], l:[45,90] }, pr:[FLOOR] },
    { A:{ an:"f", at:[72,90], t:168, hd:120, a:[90,90], l:[60,90] }, pr:[FLOOR] },
    { A:{ an:"f", at:[72,90], t:150, hd:110, a:[140,140], l:[45,90], l2:[-70,-70] }, pr:[FLOOR] },
  ],
  shoulder: [
    { A:M(STAND, { a:[95,95] }), B:M(STAND, { a:[-88,-88] }), pr:[FLOOR, WALL(45)] },
    { A:{ an:"p", at:[40,74], t:20, hd:30, a:[20,5], l:[90,180] }, pr:[FLOOR] },
    { A:M(STAND, { a:[70,70] }), B:M(STAND, { a:[-250,-250] }), pr:[FLOOR] },
    { A:{ an:"p", at:[36,74], t:5, hd:15, a:[-40,-150], l:[90,180] }, pr:[FLOOR, BOX(64,68,92,90)] },
    { A:M(STAND, { a:[-100,-100] }), pr:[FLOOR, WALL(45)] },
    { A:M(STAND, { a:[70,70] }), B:M(STAND, { a:[-250,-250] }), pr:[FLOOR], ic:"A" },
  ],
  elbow: [
    { A:QUAD, B:M(QUAD, { a:[70,70] }), pr:[FLOOR] },
    { A:ELB(195, [22,22]), pr:[FLOOR] },
    { A:ELB(185, [0,0], { l2:[40,40] }), pr:[FLOOR] },
    { A:ELB(180, [150,30]), pr:[FLOOR] },
    { A:ELB(180, [0,0]), pr:[FLOOR] },
    { A:ELB(180, [0,0], { a2:[-140,-140] }), pr:[FLOOR] },
  ],
  head: [
    { A:TRI(125, [78,78]), pr:[FLOOR] },
    { A:TRI(100, [165,60]), pr:[FLOOR] },
    { A:TRI(90, [150,-60]), pr:[FLOOR] },
    { A:TRI(90, [-90,-90]), pr:[FLOOR, WALL(62)] },
    { A:TRI(90, [-90,-90]), pr:[FLOOR] },
    { A:{ an:"w", at:[36,90], t:90, hd:90, a:[90,180], l:[-90,-90] }, pr:[FLOOR] },
  ],
  tumble: [
    { A:M(SQB, { a:[150,150] }), B:{ an:"s", at:[40,84], t:125, hd:150, a:[90,90], l:[-20,110] }, pr:[FLOOR] },
    { A:{ an:"s", at:[40,84], t:125, hd:150, a:[-110,60], l:[-20,110] }, B:M(SQB, { a:[150,150] }), pr:[FLOOR], ic:"A" },
    { A:M(STAND, { a:[-80,-80], a2:[-100,-100] }), B:M(HS, { l:[-60,-60], l2:[-120,-120], a2:[90,90] }), pr:[FLOOR], front:true },
    { A:GB(180, [-55,80]), B:{ an:"s", at:[40,84], t:125, hd:170, a:[-110,60], l:[170,-70] }, pr:[FLOOR] },
    { A:{ an:"s", at:[40,84], t:125, hd:170, a:[-110,60], l:[170,-70] }, B:M(SQB, { a:[20,20] }), pr:[FLOOR] },
  ],
  bars: [
    { A:HANG, B:M(HANG, { l:[-5,90] }), pr:[BAR(10)] },
    { A:PTOP, pr:[BAR(10)] },
    { A:M(HANG, { l:[0,0] }), pr:[BAR(10)] },
    { A:HANG, B:M(HANG, { t:-115, hd:-100, l:[-65,-65] }), pr:[BAR(10)] },
    { A:PTOP, B:SUP(10), pr:[BAR(10)] },
  ],
  plank: [
    { A:KPLANK, pr:[FLOOR] },
    { A:FPLANK, pr:[FLOOR] },
    { A:M(PU_T, { a2:[90,90] }), B:M(PU_T, { a2:[150,-30] }), pr:[FLOOR] },
    { A:FPLANK, B:M(PU_T, { at:[22,90] }), pr:[FLOOR] },
    { A:LLPLANK, pr:[FLOOR] },
    { A:FPLANK, B:LLPLANK, pr:[FLOOR] },
  ],
  back: [
    { A:QUAD, B:M(QUAD, { a2:[188,188], l2:[-5,-5] }), pr:[FLOOR] },
    { A:PRONE(188, 195, -8), pr:[FLOOR] },
    { A:PRONE(180, 182, 0), B:PRONE(190, 198, -10), pr:[FLOOR] },
    { A:PRONE(194, 205, -14), pr:[FLOOR] },
    { A:M(PRONE(192, 200, -12), { a2:[170,170], l2:[-2,-2] }), B:M(PRONE(192, 200, -2), { a:[170,170], a2:[205,205], l2:[-14,-14] }), pr:[FLOOR] },
    { A:PRONE(192, 200, -12), B:M(PRONE(192, 200, -12), { a:[-15,-15] }), pr:[FLOOR] },
  ],
  dip: [
    { A:BDIP_T([150,90]), pr:[FLOOR, CHAIR] },
    { A:BDIP_T([160,90]), B:BDIP_B([150,80]), pr:[FLOOR, CHAIR] },
    { A:BDIP_T([168,168]), B:BDIP_B([158,158]), pr:[FLOOR, CHAIR] },
    { A:BDIP_T([182,182]), B:BDIP_B([172,172]), pr:[FLOOR, CHAIR, BOX(2,64,20,90)] },
    { A:M(BDIP_T([168,168]), { l2:[195,195] }), B:M(BDIP_B([158,158]), { l2:[185,185] }), pr:[FLOOR, CHAIR] },
  ],
  jump: [
    { A:M(STAND, { a:[95,95] }), B:M(STAND, { at:[50,86], a:[95,95] }), pr:[FLOOR, WALL(78)] },
    { A:M(SQB, { a:[30,30] }), B:M(STAND, { at:[50,72], a:[-75,-75] }), pr:[FLOOR] },
    { A:M(STAND, { a:[95,95], l2:[70,150] }), B:M(STAND, { at:[50,86], a:[95,95], l2:[70,150] }), pr:[FLOOR, WALL(78)] },
    { A:M(SQB, { a:[30,30] }), B:{ an:"p", at:[50,50], t:-95, hd:-95, a:[20,70], l:[-25,95] }, pr:[FLOOR] },
    { A:{ an:"f", at:[30,90], t:-45, hd:-40, a:[60,60], l:[-20,125] }, B:{ an:"p", at:[60,58], t:-60, hd:-50, a:[-35,-35], l:[20,110] }, pr:[FLOOR] },
    { A:M(SQB, { at:[28,90], a:[30,30] }), B:M(STAND, { at:[70,68], a:[60,60] }), pr:[FLOOR, BOX(56,68,92,90)] },
  ],
};

const RM = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
const DEG = Math.PI / 180;
const add = (o, a, len) => [o[0] + Math.cos(a * DEG) * len, o[1] + Math.sin(a * DEG) * len];
function joints(p, hip) {
  const S = add(hip, p.t, 24), H = add(S, p.hd ?? p.t, 8.5);
  const arm = a => { const E = add(S, a[0], 13); return [E, add(E, a[1], 12)]; };
  const leg = l => { const K = add(hip, l[0], 16); return [K, add(K, l[1], 16)]; };
  return { P: hip, S, H, A1: arm(p.a), L1: leg(p.l), A2: p.a2 ? arm(p.a2) : null, L2: p.l2 ? leg(p.l2) : null };
}
function hipOf(p) {
  const j = joints(p, [0, 0]);
  const ref = p.an === "w" ? j.A1[1] : p.an === "f" ? j.L1[1] : p.an === "s" ? j.S : j.P;
  return [p.at[0] - ref[0], p.at[1] - ref[1]];
}
const posed = p => joints(p, hipOf(p));
function between(A, B, u) {
  const m = (x, y) => x + (y - x) * u, mm = (x, y) => [m(x[0], y[0]), m(x[1], y[1])];
  const p = { t: m(A.t, B.t), hd: m(A.hd ?? A.t, B.hd ?? B.t), a: mm(A.a, B.a), l: mm(A.l, B.l) };
  if (A.a2 || B.a2) p.a2 = mm(A.a2 || A.a, B.a2 || B.a);
  if (A.l2 || B.l2) p.l2 = mm(A.l2 || A.l, B.l2 || B.l);
  if (A.an === B.an && A.at[0] === B.at[0] && A.at[1] === B.at[1]) { p.an = A.an; p.at = A.at; return posed(p); }
  return joints(p, mm(hipOf(A), hipOf(B)));
}
const ease = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
const r1 = n => Math.round(n * 10) / 10;
function figStep(tid, i, cls = "fig", anim = true) {
  const e = SP[tid] && SP[tid][i]; if (!e) return "";
  const moving = anim && !RM && e.B;
  const frames = moving ? Array.from({ length: 7 }, (_, k) => between(e.A, e.B, ease(k / 6)))
    : [posed(!anim && e.B && e.ic !== "A" ? e.B : e.A)];
  // fit a square viewBox around the figure and its props
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const grow = (p, r = 4) => { x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); };
  frames.forEach(j => { [j.S, j.P, ...j.A1, ...j.L1, ...(j.A2 || []), ...(j.L2 || [])].forEach(p => grow(p)); grow(j.H, 8); });
  const floor = e.pr.includes(FLOOR);
  const fx0 = x0 - 6, fx1 = x1 + 6;
  e.pr.forEach(p => { if (p !== FLOOR) { grow([p[1], p[2]], 3); grow([p[3], p[4]], 3); } });
  if (floor) grow([x0, 92], 0);
  const side = Math.max(x1 - x0, y1 - y0, 58) + 10, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const vb = [cx - side / 2, cy - side / 2, side, side].map(r1).join(" ");
  const seq = moving ? [0,0,1,2,3,4,5,6,6,5,4,3,2,1,0] : [0];
  const pts = f => f.map(p => r1(p[0]) + "," + r1(p[1])).join(" ");
  const line = (get, extra = "") => {
    const v = seq.map(k => pts(get(frames[k])));
    return `<polyline points="${v[0]}"${extra}>${moving ? `<animate attributeName="points" dur="3.2s" repeatCount="indefinite" values="${v.join(";")}"/>` : ""}</polyline>`;
  };
  const f0 = frames[0], far = e.front ? "" : ` opacity=".42"`;
  let body = "";
  if (f0.A2) body += line(j => [j.S, ...j.A2], far);
  if (f0.L2) body += line(j => [j.P, ...j.L2], far);
  body += line(j => [j.P, ...j.L1]) + line(j => [j.S, j.P]) + line(j => [j.S, ...j.A1]);
  const hx = seq.map(k => r1(frames[k].H[0])).join(";"), hy = seq.map(k => r1(frames[k].H[1])).join(";");
  const head = `<circle cx="${r1(f0.H[0])}" cy="${r1(f0.H[1])}" r="6.5" fill="var(--g)">${moving ? `<animate attributeName="cx" dur="3.2s" repeatCount="indefinite" values="${hx}"/><animate attributeName="cy" dur="3.2s" repeatCount="indefinite" values="${hy}"/>` : ""}</circle>`;
  let props = floor ? `<line x1="${r1(fx0)}" y1="91.5" x2="${r1(fx1)}" y2="91.5" stroke-width="2.5"/>` : "";
  e.pr.forEach(p => {
    if (p === FLOOR) return;
    if (p[0] === "l") props += `<line x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}" stroke-width="${p[5]}"/>`;
    if (p[0] === "r") props += `<rect x="${p[1]}" y="${p[2]}" width="${p[3] - p[1]}" height="${p[4] - p[2]}" rx="2" fill="var(--muted)" fill-opacity=".14" stroke-width="2"/>`;
  });
  return `<svg class="${cls}" viewBox="${vb}" aria-hidden="true"><g stroke="var(--muted)" stroke-linecap="round" fill="none" opacity=".7">${props}</g>
    <g stroke="var(--g)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g>${head}</svg>`;
}
// A ladder's icon is its final skill, drawn still
function fig(id, cls = "fig") { return figStep(id, T[id].steps.length - 1, cls, false); }

var PLAY = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>`;
// a YouTube search rather than one fixed video, so the link never goes dead
const watchUrl = name => "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " calisthenics tutorial");
const GROUPS = ["All","Push","Pull","Core","Legs","Balance","Mobility"];
const UNIT = { r:"reps", rs:"reps / side", s:"sec", ss:"sec / side" };
const UNIT_SHORT = { r:"reps", rs:"reps/side", s:"s", ss:"s/side" };
const T = Object.fromEntries(TRACKS.map(t => [t.id, t]));
const step = (tid, i) => { const s = T[tid].steps[i]; return { name:s[0], sets:s[1], target:s[2], unit:s[3], cues:s[4].split("|") }; };
const total = TRACKS.reduce((n, t) => n + t.steps.length, 0);
const RANKS = [["Novice",0],["Apprentice",.04],["Intermediate",.14],["Advanced",.32],["Elite",.55],["Master",.8]];

// ---- State
const LS = "skill-ladder-v1";
// done: when each step was mastered ({t, tr, st}), kept for the weekly summary
const blank = () => ({ levels:{}, routine:["push","pull","lsit","hs","legs"], logs:[], plan:null, done:[] });
let state = blank();
try { const s = JSON.parse(localStorage.getItem(LS)); if (s && s.levels) state = { ...blank(), ...s }; } catch (e) {}
const lvl = tid => state.levels[tid] || 0;
let view = "tree", filter = "All", sel = null, armed = null, justHit = null;
function wide() { return false; }

// ---- Persistence: per-person doc in db when available, localStorage always
let ref = null, saving = false, dirty = false, saveTimer = null;
function save() {
  try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {}
  if (!ref) return;
  dirty = true; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 600);
}
async function flush() {
  if (saving || !dirty || !ref) return;
  saving = true; dirty = false; setSync("Saving…");
  try { await ref.set(JSON.parse(JSON.stringify(state))); setSync("Synced to your account"); }
  catch (e) { const fatal = e && e.code === "invalid_argument"; setSync(fatal ? "Saved on this device" : "Couldn't sync, saved on this device"); if (fatal) ref = null; }
  saving = false; if (dirty) flush();
}
function setSync(t) { const el = document.getElementById("sync"); if (el) el.textContent = t; }
(async () => {
  if (!window.claude || !window.claude.use) return;
  try {
    const [db, user] = await Promise.all([claude.use("db"), claude.use("user")]);
    if (!db || !user) return;
    const uid = await user.id(); if (!uid) return;
    ref = db.doc("data/users/" + uid + "/progress");
    let first = true;
    ref.onSnapshot(snap => {
      if (snap.metadata.hasPendingWrites || saving || dirty) return;
      // snapshot data arrives frozen; copy it so later edits (mastering, logging) actually apply
      if (snap.exists) {
        // keep the higher level-up marks, so a stale copy from another device can't celebrate twice
        const seen = { lvSeen: state.lvSeen, rkSeen: state.rkSeen, chSeen: state.chSeen, tSeen: state.tSeen, games: state.games };
        state = { ...blank(), ...JSON.parse(JSON.stringify(snap.data())) };
        ["lvSeen", "rkSeen", "chSeen"].forEach(k => { if (seen[k] != null) state[k] = Math.max(seen[k], state[k] || 0); });
        if (seen.tSeen) state.tSeen = [...new Set([...(state.tSeen || []), ...seen.tSeen])];
        // game bests: the better score wins on each game (lower for reaction time)
        if (seen.games) { const g = { ...(state.games || {}) }; Object.entries(seen.games).forEach(([k, v]) => { g[k] = !g[k] ? v : k === "react" ? Math.min(g[k], v) : Math.max(g[k], v); }); state.games = g; }
        xpCheck(true); try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} render(); setSync("Synced to your account"); }
      else if (first && (state.logs.length || Object.keys(state.levels).length)) { dirty = true; flush(); }
      else setSync("Synced to your account");
      first = false;
    }, () => { setSync("Saved on this device"); });
  } catch (e) {}
})();

// ---- Helpers
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const fmtTarget = s => `${s.sets} × ${s.target}`;
const statusOf = (tid, i) => i < lvl(tid) ? "done" : i === lvl(tid) ? "cur" : "todo";
const dayKey = t => new Date(t).toLocaleDateString(undefined, { weekday:"long", month:"short", day:"numeric" });
const startOfDay = d => { const x = new Date(d); x.setHours(0,0,0,0); return x.getTime(); };
function best(tid, i) {
  let b = null;
  for (const l of state.logs) if (l.tr === tid && l.st === i) { const m = Math.max(...l.sets); if (b === null || m > b) b = m; }
  return b;
}
function hitTarget(tid, i, sets) { const s = step(tid, i); return sets.filter(v => v >= s.target).length >= s.sets; }

// ---- Mastery: what the step asks for, and how close your best session got
const isSide = u => u === "rs" || u === "ss";
function requirement(s) {
  const side = isSide(s.unit) ? " on each side" : "";
  if (isTime(s.unit)) return s.sets === 1 ? `Hold for <b>${s.target} seconds</b>${side} in one go.` : `Hold for <b>${s.target} seconds</b>${side}, <b>${s.sets} times</b> in one session.`;
  return s.sets === 1 ? `Do <b>${s.target} rep${s.target === 1 ? "" : "s"}</b>${side} with clean form.` : `Do <b>${s.sets} sets of ${s.target} reps</b>${side} in one session.`;
}
function mastery(tid, i) {
  const s = step(tid, i), unit = isTime(s.unit) ? "s" : " rep";
  let best = null, score = -1, when = 0, readyAt = 0, logged = 0;
  for (const l of state.logs) {
    if (l.tr !== tid || l.st !== i) continue;
    const top = [...l.sets].sort((a, b) => b - a).slice(0, s.sets), n = top.length;
    while (top.length < s.sets) top.push(0);
    const sc = top.reduce((n, v) => n + Math.min(v, s.target), 0) / (s.sets * s.target);
    if (sc >= 1 && !readyAt) readyAt = l.t;
    if (sc > score || (sc === score && l.t > when)) { score = sc; best = top; when = l.t; logged = n; }
  }
  if (!best) return { pct: 0, best: null, ready: false, msg: "Log a session and you'll see how close you are." };
  const ready = score >= 1, done = best.filter(v => v >= s.target).length;
  const plural = n => isTime(s.unit) ? `${n}s` : `${n}${unit}${n === 1 ? "" : "s"}`;
  const shorts = best.slice(0, logged).filter(v => v < s.target).map(v => plural(s.target - v));
  const missing = s.sets - logged;
  const msg = ready ? `You hit the target on ${new Date(readyAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}. Mark it as mastered to move up.`
    : s.sets === 1 ? `Your best is ${best[0]}${isTime(s.unit) ? "s" : ""}. ${plural(s.target - best[0])} to go.`
    : `${done} of ${s.sets} sets at target.` + (shorts.length ? ` ${shorts.length === 1 ? "One set was" : "Sets were"} short by ${shorts.join(", ").replace(/, ([^,]*)$/, " and $1")}.` : "")
      + (missing ? ` Do ${missing} more set${missing === 1 ? "" : "s"} in the same session.` : "");
  return { pct: Math.min(1, score), best, ready, msg };
}
// Today's small step: your last session of this step with the weakest set nudged up (one rep, or a few seconds),
// so there is always something to beat between "not started" and "mastered"
function nextTarget(tid, i) {
  const s = step(tid, i), last = [...state.logs].reverse().find(l => l.tr === tid && l.st === i);
  if (!last || !last.sets.length) return null;
  const top = [...last.sets].sort((a, b) => b - a).slice(0, s.sets);
  while (top.length < s.sets) top.push(top[top.length - 1]);   // sets you didn't get to count like your weakest one
  const prev = top.map(v => Math.min(v, s.target));
  if (prev.every(v => v >= s.target) && last.sets.length >= s.sets) return null;
  const goal = prev.slice(), k = goal.indexOf(Math.min(...goal));
  goal[k] = Math.min(s.target, goal[k] + (isTime(s.unit) ? Math.max(2, Math.round(s.target / 10)) : 1));
  return { last: last.sets.slice(), goal };
}
function masteryCard(tid, i) {
  const s = step(tid, i), m = mastery(tid, i), st = statusOf(tid, i);
  const pill = st === "done" ? `<span class="m-pill done">Mastered</span>` : m.ready ? `<span class="m-pill ready">Ready to master</span>`
    : m.best ? `<span class="m-pill">${Math.round(m.pct * 100)}% there</span>` : `<span class="m-pill">Not started</span>`;
  const bars = Array.from({ length: s.sets }, (_, k) => {
    const v = m.best ? m.best[k] : 0, w = Math.min(1, v / s.target) * 100;
    return `<div class="m-bar${v >= s.target ? " hit" : ""}"><i style="width:${w}%"></i><span>${s.sets > 1 ? `Set ${k + 1}` : "Best"}</span><b>${v}/${s.target}${isTime(s.unit) ? "s" : ""}</b></div>`;
  }).join("");
  return `<div class="mastery">
    <div class="m-head"><p class="h4">How to master this</p>${pill}</div>
    <p class="m-req">${requirement(s)} Keep good form the whole way (see the cues).</p>
    <div class="m-bars">${bars}</div>
    <p class="note${m.ready && st !== "done" ? " ok" : ""}">${st === "done" ? "You've mastered this step." : m.msg}</p>
    <p class="m-xp">${xpLine(tid, i)}</p>
  </div>`;
}
// what a step is worth, and how much of it you've earned
function xpLine(tid, i) {
  const v = stepXp(tid, i), st = statusOf(tid, i);
  if (st === "done") return `<b>${v} XP</b> earned`;
  if (st === "todo") return `Worth <b>${v} XP</b>`;
  const got = Math.round(PART * v * stepQ(tid, i));
  return `<b>${got} / ${v} XP</b> · beating your best earns the next ${Math.round(PART * v - got)}, mastering adds ${Math.round(v * (1 - PART))}`;
}
// ---- XP lives on the skills. A step is worth 50 × its difficulty level. The step you're on pays up to 80% of that
// as your best session closes in on its target, and mastering it pays the rest. Extra sets or days earn nothing:
// XP only moves when you get closer to a skill. Everything is derived from levels, logs and done, so edits,
// backups and syncing never need an XP ledger.
const PART = .8;
const stepXp = (tid, i) => 50 * LEVEL[tid][i];
function qOf(l) {
  const s = T[l.tr] && T[l.tr].steps[l.st]; if (!s || !l.sets.length) return 0;
  const top = [...l.sets].sort((a, b) => b - a).slice(0, s[1]);
  return Math.min(1, top.reduce((n, v) => n + Math.min(v, s[2]), 0) / (s[1] * s[2]));
}
function qualities(logs) { const q = {}; for (const l of logs) { const k = l.tr + ":" + l.st, v = qOf(l); if (!(q[k] >= v)) q[k] = v; } return q; }
function xpOf(levels, q, strengthOnly) {
  let x = 0;
  TRACKS.forEach(t => {
    if (strengthOnly && (t.mob || t.basic)) return;
    const L = Math.min(levels[t.id] || 0, t.steps.length);
    for (let i = 0; i < L; i++) x += stepXp(t.id, i);
    if (L < t.steps.length) x += PART * stepXp(t.id, L) * (q[t.id + ":" + L] || 0);
  });
  return Math.round(x);
}
// levels as they stood at time t: steps mastered since then are undone (placement and jumps count as already there)
function levelsAt(t) {
  const lv = { ...state.levels };
  (state.done || []).forEach(d => { if (d.t >= t && T[d.tr]) lv[d.tr] = Math.min(lv[d.tr] || 0, d.st); });
  return lv;
}
let xpCache = null;
function xpState() {
  const wk = startOfDay(Date.now()) - todayIdx() * 864e5, c = xpCache;
  if (c && c.logs === state.logs && c.levels === state.levels && c.done === state.done && c.wk === wk) return c;
  const q = qualities(state.logs), x = xpOf(state.levels, q);
  const at = t => xpOf(levelsAt(t), qualities(state.logs.filter(l => l.t < t)));
  const a0 = at(wk);
  return xpCache = { logs: state.logs, levels: state.levels, done: state.done, wk, q, x, strength: xpOf(state.levels, q, true), week: x - a0, lastWeek: a0 - at(wk - 7 * 864e5) };
}
const stepQ = (tid, i) => xpState().q[tid + ":" + i] || 0;
// what marking a step mastered still pays
const masterGain = (tid, i) => Math.round(stepXp(tid, i) * (1 - PART * stepQ(tid, i)));
// athlete level: each one costs 30 XP more than the last (120, 150, 180 …)
function athleteLevel(x) { let n = 1, need = 120; while (x >= need) { x -= need; n++; need = 120 + 30 * (n - 1); } return { n, into: x, need }; }
// ranks are measured against the strength ladders only, so adding mobility or beginner ladders never lowers anyone's rank
let strengthMax = 0;
function rankRaw(x) {
  strengthMax ||= xpOf(Object.fromEntries(TRACKS.map(t => [t.id, t.steps.length])), {}, true);
  let r = 0; RANKS.forEach((k, i) => { if (x / strengthMax >= k[1]) r = i; }); return r;
}
// the rank as XP used to work it out, so nobody's rank drops with the update
function oldRank() {
  const f = i => (i + 1) * 10; let x = 0, m = 0;
  TRACKS.filter(t => !t.mob && !t.basic).forEach(t => t.steps.forEach((_, i) => { m += f(i); if (i < lvl(t.id)) x += f(i); }));
  let r = 0; RANKS.forEach((k, i) => { if (x / m >= k[1]) r = i; }); return r;
}
function rankInfo() {
  const X = xpState(), r = Math.max(rankRaw(X.strength), state.rkSeen || 0);
  return { ...athleteLevel(X.x), x: X.x, week: X.week, r, name: RANKS[r][0] };
}
// high-water marks: a level-up is celebrated once and never on a drop; silent for placement, jumps, restores and syncs
function xpCheck(silent) {
  const X = xpState(), L = athleteLevel(X.x).n, r = rankRaw(X.strength);
  let changed = false;
  if (state.rkSeen == null) { state.rkSeen = Math.max(oldRank(), r); changed = true; }
  if (r > state.rkSeen) { state.rkSeen = r; changed = true; }
  if (state.lvSeen == null) { state.lvSeen = L; changed = true; }
  else if (L > state.lvSeen) { if (!silent) levelUp(L, state.lvSeen); state.lvSeen = L; changed = true; }
  if (changed) save();
  funCheck(silent);
}
// the current step closest to mastery among today's exercises (the plan's goals on a rest day, else your routine)
function nextUnlock() {
  const planned = planToday();
  let ids = state.routine, tag = "Closest to unlocking";
  if (planned && planned.length) { ids = planned.map(p => p.id); tag = "Today's best shot"; }
  else if (state.plan) { ids = state.plan.goals; tag = "Rest day · next up"; }
  const open = id => T[id] && lvl(id) < T[id].steps.length;
  let pick = ids.filter(open);
  if (!pick.length) pick = TRACKS.map(t => t.id).filter(open);
  pick.sort((a, b) => stepQ(b, lvl(b)) - stepQ(a, lvl(a)) || stepXp(b, lvl(b)) - stepXp(a, lvl(a)));
  // up to three, so you can flip through your nearest unlocks; one with nothing logged is a starting point, not a near miss
  return pick.slice(0, 3).map(tid => ({ tid, i: lvl(tid), tag: stepQ(tid, lvl(tid)) || tag !== "Closest to unlocking" ? tag : "Up next" }));
}
// live XP in guided mode: what this session has earned, what the current set adds, and what one more rep would add
function xpLive() {
  const s = step(fo.tid, fo.i), v = PART * stepXp(fo.tid, fo.i), q0 = fo.q0 || 0;
  const g = sets => Math.round(v * Math.max(0, qOf({ tr: fo.tid, st: fo.i, sets }) - q0));
  const cur = isTime(s.unit) ? elapsed() : fo.cur, done = g(fo.sets), now = cur ? g([...fo.sets, cur]) : done;
  const next = !isTime(s.unit) && fo.phase === "work" ? g([...fo.sets, cur + 1]) - now : 0;
  if (statusOf(fo.tid, fo.i) !== "cur") return "";
  if (now <= 0 && next <= 0) {
    const pct = Math.round(qOf({ tr: fo.tid, st: fo.i, sets: cur ? [...fo.sets, cur] : fo.sets }) * 100);
    return `This session: <b>${pct}%</b> of the target · pass your best (${Math.round(q0 * 100)}%) to earn XP`;
  }
  return `<b>+${now} XP</b> this session${now > done ? ` · this set +${now - done}` : ""}${next > 0 ? ` · next rep +${next}` : ""}`;
}
// the moment a set passes your best: a chime, a buzz and a flash, once per session
function updateXpLive() {
  const p = document.querySelector(".f-xp"); if (!p) return;
  p.innerHTML = xpLive();
  if (!fo.pb && /^\+[1-9]/.test(p.textContent)) {
    fo.pb = true; beep(); saveFo();
    p.classList.remove("pb"); void p.offsetWidth; p.classList.add("pb");
    const n = document.querySelector(".f-name"); if (n) { n.dataset.pb = "New best!"; n.classList.add("pb"); setTimeout(() => n.classList.remove("pb"), 1800); }
    const fx = document.querySelector(".focus"); if (fx) { const r = document.createElement("span"); r.className = "rep-pop"; r.innerHTML = repSvg("flex"); fx.appendChild(r); setTimeout(() => r.remove(), 1900); }
  }
}

// ---- Trophies and the weekly challenge: small goals that reward what XP rewards (beating your best, mastering,
// showing up). All of it is worked out from your logs; only what has been celebrated is saved.
function prList() {
  // every session that beat your previous best on its step
  const top = {}, out = [];
  [...state.logs].sort((a, b) => a.t - b.t).forEach(l => {
    const k = l.tr + ":" + l.st, q = qOf(l);
    if (top[k] != null && q > top[k] + 1e-9) out.push({ t: l.t, k });
    if (!(top[k] >= q)) top[k] = q;
  });
  return out;
}
// what got stronger in the last 4 weeks: steps mastered, then your best set now against your best before
function strengthCheck() {
  const from = Date.now() - 28 * 864e5, best = {};
  state.logs.forEach(l => {
    if (!T[l.tr] || !T[l.tr].steps[l.st] || !l.sets.length) return;
    const b = best[l.tr + ":" + l.st] ||= { tr: l.tr, st: l.st, old: 0, now: 0 }, v = Math.max(...l.sets), k = l.t < from ? "old" : "now";
    b[k] = Math.max(b[k], v);
  });
  const up = Object.values(best).filter(b => b.old && b.now > b.old).sort((a, b) => b.now / b.old - a.now / a.old).slice(0, 4);
  const done = (state.done || []).filter(d => d.t >= from && T[d.tr] && T[d.tr].steps[d.st]).slice(-4).reverse();
  const row = (tr, st, v) => `<li><span>${esc(step(tr, st).name)}</span><b>${v}</b></li>`;
  return `<div class="fuel"><p class="h4">Strength check · last 4 weeks</p>
    ${done.length || up.length ? `<ul>${done.map(d => row(d.tr, d.st, "Mastered ★")).join("")}${up.map(b => { const u = isTime(step(b.tr, b.st).unit) ? "s" : " reps"; return row(b.tr, b.st, `${b.old} → ${b.now}${u}`); }).join("")}</ul>
      <p class="note">Getting stronger is a good sign you're building muscle.</p>`
      : `<p class="note">Keep logging your sets. When your best set beats the one from over 4 weeks ago, or you master a step, it shows up here.</p>`}</div>`;
}
function longestStreak() {
  const days = [...new Set(state.logs.map(l => startOfDay(l.t)))].sort((a, b) => a - b);
  let best = 0, run = 0;
  days.forEach((d, k) => { run = k && Math.round((d - days[k - 1]) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); });
  return best;
}
const STRONG_GROUPS = ["Push", "Pull", "Core", "Legs", "Balance"];
const inRange = (a, b) => state.logs.filter(l => l.t >= a && l.t < b && T[l.tr]);
// weekly challenges rotate by week; each returns [have, need] for the week from a to b
const CHALLENGES = [
  ["Beat your best on 3 different skills", (a, b, F) => [new Set(F.prs.filter(p => p.t >= a && p.t < b).map(p => p.k)).size, 3]],
  ["Train on 3 different days", (a, b) => [new Set(inRange(a, b).map(l => startOfDay(l.t))).size, 3]],
  ["Train every group: Push, Pull, Core, Legs and Balance", (a, b) => [new Set(inRange(a, b).map(l => T[l.tr].group).filter(g => STRONG_GROUPS.includes(g))).size, 5]],
  ["Move one skill 25% closer to mastering it", (a, b) => {
    const q0 = qualities(state.logs.filter(l => l.t < a)), q1 = qualities(state.logs.filter(l => l.t < b));
    return [Math.round(Math.max(0, ...Object.keys(q1).map(k => q1[k] - (q0[k] || 0))) * 100), 25];
  }],
  ["Set 5 personal bests", (a, b, F) => [F.prs.filter(p => p.t >= a && p.t < b).length, 5]]
];
const WEEK = 7 * 864e5;
const challengeOf = wk => CHALLENGES[((Math.round(wk / WEEK) % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length];
// [id, icon, name, how to earn it, (F) => [have, need]]
const TROPHIES = [
  ["first", "👟", "First step", "Log your first session", F => [Math.min(1, state.logs.length), 1]],
  ["pb1", "⚡", "Personal best", "Beat your best on any step", F => [Math.min(1, F.prs.length), 1]],
  ["pb10", "🔥", "On a roll", "Set 10 personal bests", F => [Math.min(10, F.prs.length), 10]],
  ["pb50", "☄️", "Unstoppable", "Set 50 personal bests", F => [Math.min(50, F.prs.length), 50]],
  ["m1", "🪜", "Step up", "Master a step", F => [Math.min(1, F.mastered), 1]],
  ["m10", "🧗", "Climber", "Master 10 steps", F => [Math.min(10, F.mastered), 10]],
  ["m30", "🏔️", "Mountaineer", "Master 30 steps", F => [Math.min(30, F.mastered), 30]],
  ["hard", "💎", "Elite move", "Master a step of level 7 or harder", F => [F.hardest >= 7 ? 1 : 0, 1]],
  ["top", "🏁", "Summit", "Finish a whole ladder", F => [Math.min(1, F.complete), 1]],
  ["s3", "📅", "Three in a row", "Train 3 days in a row", F => [Math.min(3, F.streak), 3]],
  ["s7", "🗓️", "Week warrior", "Train 7 days in a row", F => [Math.min(7, F.streak), 7]],
  ["all", "🎯", "All-rounder", "Train all five groups in one week", F => [F.groupsWeek, 5]],
  ["mob", "🧘", "Bendy", "Log a mobility session", F => [Math.min(1, F.mob), 1]],
  ["hold", "⏱️", "Iron hold", "Hold one timed set for 60 seconds", F => [Math.min(60, F.hold), 60]],
  ["lv10", "🔟", "Double digits", "Reach level 10", F => [Math.min(10, F.level), 10]],
  ["ch3", "🏆", "Challenger", "Complete 3 weekly challenges", F => [Math.min(3, F.chDone), 3]],
  ["hop20", "🦘", "Hop star", "Score 20 in Rep Hop", F => [Math.min(20, gameBest("hop")), 20]],
  ["quiz10", "🧠", "Know your moves", "Get a streak of 10 in Name that move", F => [Math.min(10, gameBest("quiz")), 10]],
  ["fast", "🏎️", "Lightning reflex", "React in under 300 ms in Flex reflex", F => [gameBest("react") && gameBest("react") < 300 ? 1 : 0, 1]]
];
let funCache = null;
function funState() {
  const X = xpState(), c = funCache;
  if (c && c.X === X) return c;
  const F = { X, prs: prList(), streak: longestStreak(), level: athleteLevel(X.x).n };
  F.mastered = TRACKS.reduce((n, t) => n + Math.min(lvl(t.id), t.steps.length), 0);
  F.complete = TRACKS.filter(t => lvl(t.id) >= t.steps.length).length;
  F.hardest = Math.max(0, ...TRACKS.flatMap(t => t.steps.slice(0, lvl(t.id)).map((_, i) => LEVEL[t.id][i])));
  F.mob = state.logs.some(l => T[l.tr] && T[l.tr].mob) ? 1 : 0;
  F.hold = Math.max(0, ...state.logs.filter(l => T[l.tr] && T[l.tr].steps[l.st] && T[l.tr].steps[l.st][3] === "s").flatMap(l => l.sets));
  // best week for groups, and finished challenges, over the last 26 weeks
  F.groupsWeek = 0; F.chDone = 0;
  for (let k = 0; k < 26; k++) {
    const a = X.wk - k * WEEK, b = a + WEEK;
    F.groupsWeek = Math.max(F.groupsWeek, CHALLENGES[2][1](a, b, F)[0]);
    const [have, need] = challengeOf(a)[1](a, b, F); if (have >= need) F.chDone++;
  }
  const [name, fn] = challengeOf(X.wk), [have, need] = fn(X.wk, X.wk + WEEK, F);
  F.challenge = { name, have: Math.min(have, need), need, done: have >= need, left: Math.ceil((X.wk + WEEK - Date.now()) / 864e5) };
  F.earned = TROPHIES.filter(t => { const [h, n] = t[4](F); return h >= n; }).map(t => t[0]);
  return funCache = F;
}
// celebrate new trophies and a finished challenge once; the first run after the update stays quiet
function funCheck(silent) {
  const F = funState(); let changed = false;
  if (!Array.isArray(state.tSeen)) { state.tSeen = F.earned; state.chSeen = F.challenge.done ? F.X.wk : 0; return save(); }
  F.earned.filter(id => !state.tSeen.includes(id)).forEach(id => {
    const t = TROPHIES.find(x => x[0] === id);
    if (!silent) queueParty(`<span class="k">Trophy unlocked</span><span class="trophy-big">${t[1]}</span><b>${esc(t[2])}</b><span class="note" style="color:inherit;opacity:.75">${esc(t[3])}</span>`);
    state.tSeen = [...state.tSeen, id]; changed = true;
  });
  if (F.challenge.done && state.chSeen !== F.X.wk) {
    if (!silent) queueParty(`<span class="k">Weekly challenge done</span><span class="trophy-big">${icon("t-ch3")}</span><b>${esc(F.challenge.name)}</b><span class="note" style="color:inherit;opacity:.75">A new one starts Monday</span>`);
    state.chSeen = F.X.wk; changed = true;
  }
  if (changed) save();
}
function challengeCard() {
  const C = funState().challenge;
  return `<div class="challenge${C.done ? " done" : ""}">
    <div class="ch-ring">${ringSvg(C.have / C.need, 46, 5, C.done ? "#7BE0A4" : "var(--balance)")}<b>${C.done ? "✓" : `${C.have}/${C.need}`}</b></div>
    <div><span class="ch-k">This week's challenge · ${C.done ? "done!" : `${C.left} day${C.left === 1 ? "" : "s"} left`}</span><b class="ch-n">${esc(C.name)}</b></div></div>`;
}
let trophyPick = null;
function trophyShelf() {
  const F = funState();
  const pick = trophyPick && TROPHIES.find(t => t[0] === trophyPick);
  return `<div class="trophies"><div class="tr-h"><p class="h4">Trophies</p><span>${F.earned.length} of ${TROPHIES.length}</span></div>
    <div class="tr-grid">${TROPHIES.map(t => { const [h, n] = t[4](F), got = h >= n;
      return `<button type="button" class="tr${got ? " got" : ""}${trophyPick === t[0] ? " on" : ""}" data-trophy="${t[0]}" aria-label="${esc(t[2])}: ${got ? "earned" : `${h} of ${n}`}">
        <span class="tr-i">${t[1]}</span><span class="tr-n">${esc(t[2])}</span>${got ? "" : `<span class="tr-p"><i style="width:${(h / n * 100).toFixed(0)}%"></i></span>`}</button>`; }).join("")}</div>
    ${pick ? (() => { const [h, n] = pick[4](F); return `<p class="tr-d"><b>${pick[1]} ${esc(pick[2])}</b> · ${esc(pick[3])}${h >= n ? " · earned ✓" : ` · ${h} of ${n} so far`}</p>`; })() : `<p class="tr-d">Tap a trophy to see how to earn it.</p>`}</div>`;
}
// one toast when a session moved you closer to a skill; nothing when it didn't
function xpToast(before, q0, tid, i) {
  const d = xpState().x - before, q1 = stepQ(tid, i);
  if (d <= 0) return;
  const msg = `+${d} XP · ${step(tid, i).name} ${Math.round(q0 * 100)}% → ${Math.round(q1 * 100)}%`;
  // Rep announces it when the hero card is in view; otherwise a toast does
  const top = $("mascot") && $("mascot").getBoundingClientRect();
  if (top && top.bottom > 0 && top.top < innerHeight) repSay(`${msg}. Yes!`, q1 >= 1 ? "flex" : "cheer"); else toast(msg);
}
function trimLogs(logs) {
  if (logs.length <= 600) return logs;
  // never trim a step's best session: it holds that step's progress
  const top = new Map();
  logs.forEach(l => { const k = l.tr + ":" + l.st, v = qOf(l), b = top.get(k); if (!b || v > b.v) top.set(k, { l, v }); });
  const keep = new Set([...top.values()].map(b => b.l));
  let cut = logs.length - 600;
  return logs.filter(l => !(cut > 0 && !keep.has(l) && cut--));
}
function streak() {
  const days = new Set(state.logs.map(l => startOfDay(l.t)));
  let d = startOfDay(Date.now()), n = 0;
  if (!days.has(d)) d -= 864e5;
  while (days.has(d)) { n++; d = startOfDay(d - 864e5 + 3600e3 * 2); }
  return n;
}
function ringSvg(pct, size, sw, color, track = "var(--line)") {
  const r = (size - sw) / 2, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${track}" stroke-width="${sw}"/>
    <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}" transform="rotate(-90 ${size/2} ${size/2})" style="transition:stroke-dashoffset .6s"/></svg>`;
}

// ---- Training plan: a weekly schedule built around the skill you want most
// What each goal leans on: the ladders that build its strength, in order of importance
const GOAL_SUPPORT = {
  push: ["lsit", "legs"], pl: ["push", "hs", "lsit"], hspu: ["hs", "push", "lsit"], hs: ["push", "shoulder", "lsit"],
  lsit: ["df", "pike", "pull"], df: ["lsit", "pull"], flag: ["pull", "push", "lsit"], pull: ["df", "push"],
  mu: ["pull", "push", "lsit"], fl: ["pull", "df", "lsit"], bl: ["pull", "lsit", "shoulder"],
  legs: ["nordic", "lsit"], nordic: ["legs", "pike"],
  pike: ["lsit", "legs"], bridge: ["shoulder", "nordic"], shoulder: ["bridge", "hs"],
  elbow: ["plank", "push"], head: ["plank", "hs"], tumble: ["legs", "plank"], bars: ["pull", "lsit"],
  plank: ["back", "lsit"], back: ["plank", "bridge"], dip: ["push", "plank"], jump: ["legs", "nordic"],
};
const BALANCE = ["push", "pull", "legs", "lsit", "df", "nordic"];
// Equipment the plan can count on: hanging ladders need a bar or rings
const EQUIP = [["bar", "Pull-up bar"], ["rings", "Rings"], ["par", "Parallettes"], ["pole", "Vertical pole"]];
const NEEDS = { pull: ["bar", "rings"], mu: ["bar", "rings"], fl: ["bar", "rings"], bl: ["bar", "rings"], flag: ["pole"], bars: ["bar"] };
const NEED_TXT = { bar: "a pull-up bar", rings: "rings", pole: "a sturdy vertical pole" };
const needsText = id => `Needs ${NEEDS[id].map(k => NEED_TXT[k]).join(" or ")}`;
// plans made before the equipment question assume everything is at hand
const planEquip = plan => plan.equip || EQUIP.map(e => e[0]);
const canDo = (id, equip) => !NEEDS[id] || NEEDS[id].some(e => equip.includes(e));
const canHang = equip => equip.includes("bar") || equip.includes("rings");
// steps written for parallettes, with what to use instead
function parSwap(id, i) {
  if (id === "lsit" && i > 0) return "No parallettes: use two sturdy chairs or stacks of books, or press into the floor";
  if (id === "hspu" && i === 4) return "No parallettes: put your hands on two stacks of books or weight plates";
  return "";
}
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_SHORT = ["M", "T", "W", "T", "F", "S", "S"];
const DAY_PATTERNS = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
const SLOTS = { 30: 3, 45: 4, 60: 5 };
const todayIdx = () => (new Date().getDay() + 6) % 7;
const goalName = id => T[id].steps[T[id].steps.length - 1][0];
const lockedBy = id => { const p = T[id].prereq; return p && lvl(p[0]) <= p[1] && lvl(id) === 0 ? p : null; };
function restFor(id, i) {
  const s = step(id, i), L = LEVEL[id][i];
  return isTime(s.unit) ? (L >= 4 ? 120 : 60) : (L >= 5 ? 120 : 90);
}
function planItem(id, why, kind) {
  const i = Math.min(lvl(id), T[id].steps.length - 1), s = step(id, i);
  return { id, i, why, kind, sets: s.sets, target: s.target, unit: s.unit, rest: restFor(id, i) };
}
// Builds the week from current levels, so the plan moves up by itself as steps are mastered
function buildWeek(plan) {
  const slots = SLOTS[plan.minutes] || 4;
  const [g1, g2] = plan.goals;
  // ladders that must be climbed first to unlock a goal; one item even when it unlocks both goals
  const unlocks = [];
  plan.goals.forEach(g => {
    const lock = lockedBy(g); if (!lock) return;
    const have = unlocks.find(u => u.id === lock[0]);
    if (have) have.why += ` & ${T[g].name}`; else unlocks.push(planItem(lock[0], `Unlocks ${T[g].name}`, "unlock"));
  });
  const taken = new Set([...plan.goals, ...unlocks.map(u => u.id)]), eq = planEquip(plan);
  const pool = [...new Set(plan.goals.flatMap(g => GOAL_SUPPORT[g] || []).concat(BALANCE))].filter(id => !taken.has(id) && canDo(id, eq));
  const why = id => plan.goals.some(g => (GOAL_SUPPORT[g] || []).includes(id)) ? `Builds ${T[plan.goals.find(g => (GOAL_SUPPORT[g] || []).includes(id))].name}` : "Balance";
  const order = { goal: 0, unlock: 1, support: 2, balance: 3 };
  const tail = id => ["lsit", "df", "legs", "nordic"].includes(id) ? 1 : 0;
  let ptr = 0;
  const week = {};
  [...plan.days].sort((a, b) => a - b).forEach((d, k) => {
    // main goal every session; the second goal every session in long sessions, every other one otherwise
    const session = [planItem(g1, "Main goal", "goal"), ...unlocks];
    if (g2 && (slots >= 5 || k % 2 === 0 || plan.days.length <= 2)) session.splice(1, 0, planItem(g2, "Second goal", "goal"));
    // always leave at least one slot for supporting or balancing work
    while (session.length > slots - 1 && session.length > 1 && session[session.length - 1].kind === "unlock" && unlocks.length > 1) session.pop();
    const used = new Set(session.map(x => x.id));
    if (session.length >= slots) { session.length = Math.max(1, slots - 1); used.clear(); session.forEach(x => used.add(x.id)); }
    for (let n = 0; session.length < slots && n < pool.length * 2; n++) {
      const id = pool[ptr % pool.length]; ptr++;
      if (used.has(id)) continue;
      used.add(id);
      const w = why(id);
      session.push(planItem(id, w, w === "Balance" ? "balance" : "support"));
    }
    session.sort((a, b) => order[a.kind] - order[b.kind] || tail(a.id) - tail(b.id));
    week[d] = session;
  });
  return week;
}
// Time to the goal skill from where you are now, adjusted for how often the plan trains it
function goalEta(g, days) {
  const last = T[g].steps.length - 1;
  if (lvl(g) > last) return null;
  let sum = 0;
  const lock = lockedBy(g);
  if (lock) for (let k = lvl(lock[0]); k <= lock[1]; k++) sum += etaWeeks(lock[0], k);
  for (let k = lvl(g); k <= last; k++) sum += etaWeeks(g, k);
  const f = Math.min(1.4, Math.max(.75, Math.sqrt(3 / Math.max(1, days))));
  return fmtSpan(sum * f * .7, sum * f * 1.4);
}
function planToday() {
  if (!state.plan) return null;
  const d = todayIdx();
  return state.plan.days.includes(d) ? buildWeek(state.plan)[d] : [];
}
let planDraft = null, planDay = null, planArmed = false;
function renderPlan() {
  const host = $("plan");
  if (!state.plan || planDraft) {
    const dr = planDraft || (planDraft = { goals: [], days: [0, 2, 4], minutes: 45, equip: ["bar"] });
    host.innerHTML = `<div class="plan-setup">
      <div class="ps-step"><p class="h4">1 · What equipment do you have?</p><p class="note">Pick all that apply. With none, the plan sticks to floor exercises.</p>
        <div class="row">${EQUIP.map(([k, n]) => `<button type="button" class="chip" data-pequip="${k}" aria-pressed="${dr.equip.includes(k)}">${n}</button>`).join("")}</div></div>
      <div class="ps-step"><p class="h4">2 · What do you want to learn most?</p><p class="note">Pick up to two. The first one gets the most practice. Not sure what you can do yet? <button type="button" class="linkbtn" data-w="a-start">Find my level</button></p>
        <div class="goal-grid">${TRACKS.map(t => {
          const k = dr.goals.indexOf(t.id), done = lvl(t.id) >= t.steps.length, ok = canDo(t.id, dr.equip);
          return `<button type="button" class="goal g-${t.group}${k >= 0 ? " on" : ""}" data-goal="${t.id}" aria-pressed="${k >= 0}"${ok ? "" : " disabled"}>
            ${k >= 0 ? `<span class="goal-n">${k + 1}</span>` : ""}${fig(t.id)}<b>${esc(goalName(t.id))}</b><span>${!ok ? needsText(t.id) : done ? "Already mastered" : `${esc(t.name)} ladder`}</span></button>`;
        }).join("")}</div></div>
      <div class="ps-step"><p class="h4">3 · Which days can you train?</p>
        <div class="row"><span class="seg">${[2, 3, 4, 5, 6].map(n => `<button type="button" data-pdays="${n}" aria-pressed="${dr.days.length === n}">${n} days</button>`).join("")}</span></div>
        <div class="daypick">${DAY_SHORT.map((s, d) => `<button type="button" data-pday="${d}" aria-pressed="${dr.days.includes(d)}" aria-label="${DAY_NAMES[d]}">${s}</button>`).join("")}</div></div>
      <div class="ps-step"><p class="h4">4 · How long is each session?</p>
        <span class="seg">${[30, 45, 60].map(n => `<button type="button" data-pmin="${n}" aria-pressed="${dr.minutes === n}">${n} min</button>`).join("")}</span></div>
      <div class="row"><button type="button" class="btn go" data-plan="create"${dr.goals.length && dr.days.length ? "" : " disabled style=\"opacity:.5\""}>${state.plan ? "Update my plan" : "Create my plan"}</button>
        ${state.plan ? `<button type="button" class="btn alt" data-plan="cancel">Cancel</button>` : ""}</div>
      ${!dr.goals.length ? `<p class="note">Pick a goal to continue.</p>` : !dr.days.length ? `<p class="note">Pick at least one training day.</p>` : ""}
    </div>`;
    return;
  }
  const p = state.plan, week = buildWeek(p), td = todayIdx(), eq = planEquip(p);
  if (planDay === null || !p.days.includes(planDay)) planDay = p.days.includes(td) ? td : ([...p.days].sort((a, b) => a - b).find(d => d > td) ?? Math.min(...p.days));
  const goals = p.goals.map((g, k) => {
    const t = T[g], L = Math.min(lvl(g), t.steps.length), eta = goalEta(g, p.days.length), lock = lockedBy(g);
    return `<div class="goal-card g-${t.group}">${fig(g)}<div class="gc-body">
      <span class="eyebrow">${k === 0 ? "Main goal" : "Second goal"} · ${esc(t.name)}</span><h3>${esc(goalName(g))}</h3>
      <div class="m-track"><i style="width:${L / t.steps.length * 100}%"></i></div>
      <p class="note">${eta ? `${CLOCK} About <b>${eta}</b> from now, training ${p.days.length} days a week.` : "Mastered. Keep practising to hold on to it."}
        ${lock ? `<br>First, unlock it on the ${esc(T[lock[0]].name)} ladder (${esc(step(lock[0], lock[1]).name)}).` : L < t.steps.length ? `<br>Now working on: ${esc(step(g, L).name)}.` : ""}</p></div></div>`;
  }).join("");
  const strip = DAY_SHORT.map((s, d) => {
    const on = p.days.includes(d);
    return `<button type="button" class="wd${on ? " on" : ""}${d === td ? " today" : ""}${d === planDay ? " sel" : ""}" ${on ? `data-pday-view="${d}"` : "disabled"} aria-label="${DAY_NAMES[d]}${on ? ", training day" : ", rest day"}">
      <span>${s}</span><i>${on ? week[d].length : "–"}</i></button>`;
  }).join("");
  const sess = week[planDay] || [];
  const rows = sess.map(it => {
    const t = T[it.id], s = step(it.id, it.i), u = isTime(it.unit) ? "s" : " reps", side = isSide(it.unit) ? " per side" : "";
    const swap = eq.includes("par") ? "" : parSwap(it.id, it.i);
    return `<div class="prow g-${t.group}">${figStep(it.id, it.i, "fig", false)}<div class="prow-body">
      <span class="pwhy k-${it.kind}">${esc(it.why)}</span><b>${esc(s.name)}</b>
      <span class="note">${it.sets} × ${it.target}${u}${side} · rest ${it.rest}s · ${esc(t.name)} step ${it.i + 1}</span>
      ${swap ? `<span class="note swap">${swap}</span>` : ""}</div>
      <button type="button" class="btn go start" data-focus="${it.id}:${it.i}" aria-label="Start ${esc(s.name)}">${PLAY}</button></div>`;
  }).join("");
  host.innerHTML = `<div class="plan-view">
    <div class="goal-cards">${goals}</div>
    <div class="week"><div class="week-h"><p class="h4">Your week</p><span class="note">${p.days.length} days · ${p.minutes} min sessions · ${eq.length ? EQUIP.filter(e => eq.includes(e[0])).map(e => e[1]).join(", ") : "No equipment"}</span></div><div class="wstrip">${strip}</div>
      ${canHang(eq) ? "" : `<p class="note">No bar or rings, so the pulling ladders are left out. Rows under a sturdy table keep your back working until you get a bar.</p>`}</div>
    <div class="session">
      <div class="session-h"><h3>${DAY_NAMES[planDay]}${planDay === td ? " · today" : ""}</h3><span class="note">${sess.length} exercises · about ${p.minutes} min</span></div>
      <div class="warm warm-row"><p class="note">Warm up first (about ${flowMins("warm", sess.map(it => it.id))} min, picked for these exercises), then do them in this order.</p>
        <button type="button" class="linkbtn" data-w="warm" data-ids="${sess.map(it => it.id).join(",")}">Start warm-up</button></div>
      <div class="prows">${rows}</div>
      ${planDay === td ? `<button type="button" class="btn go" data-view="today" style="justify-content:center">Go to today's workout</button>` : ""}
    </div>
    ${remindCard()}
    <p class="note">The plan follows your progress: when you master a step, it switches to the next one automatically.</p>
    <div class="row"><button type="button" class="btn alt" data-plan="edit">Change plan</button>
      <button type="button" class="btn alt" data-plan="remove">${planArmed ? "Tap again to remove the plan" : "Remove plan"}</button></div>
  </div>`;
}
function planClick(el) {
  const dr = planDraft;
  if (el.dataset.goal && dr) {
    const id = el.dataset.goal, k = dr.goals.indexOf(id);
    if (k >= 0) dr.goals.splice(k, 1); else { if (dr.goals.length >= 2) dr.goals.pop(); dr.goals.push(id); }
  } else if (el.dataset.pdays && dr) dr.days = DAY_PATTERNS[+el.dataset.pdays].slice();
  else if (el.dataset.pday && dr) { const d = +el.dataset.pday; dr.days = dr.days.includes(d) ? dr.days.filter(x => x !== d) : [...dr.days, d].sort((a, b) => a - b); }
  else if (el.dataset.pmin && dr) dr.minutes = +el.dataset.pmin;
  else if (el.dataset.pequip && dr) {
    const k = el.dataset.pequip;
    dr.equip = dr.equip.includes(k) ? dr.equip.filter(x => x !== k) : [...dr.equip, k];
    dr.goals = dr.goals.filter(g => canDo(g, dr.equip));
  }
  else if (el.dataset.pdayView) planDay = +el.dataset.pdayView;
  else if (el.dataset.plan) {
    const a = el.dataset.plan;
    if (a === "create" && dr && dr.goals.length && dr.days.length) {
      state.plan = { goals: dr.goals.slice(), days: dr.days.slice(), minutes: dr.minutes, equip: dr.equip.slice(), created: Date.now() };
      planDraft = null; planDay = null; save(); toast(`Plan ready: ${goalName(state.plan.goals[0])} is your main goal`);
    } else if (a === "cancel") planDraft = null;
    else if (a === "edit") {
      planDraft = { goals: state.plan.goals.slice(), days: state.plan.days.slice(), minutes: state.plan.minutes, equip: planEquip(state.plan).slice() };
      // plans saved before an equipment option existed keep their goals selectable
      state.plan.goals.forEach(g => { if (!canDo(g, planDraft.equip)) planDraft.equip.push(NEEDS[g][0]); });
    }
    else if (a === "remove") { if (planArmed) { state.plan = null; planArmed = false; planDraft = null; save(); } else { planArmed = true; renderPlan(); return true; } }
  } else return false;
  planArmed = false;
  renderPlan();
  return true;
}

// ---- No-excuses mode: on planned days, from your training time on, the app stays locked until you log one set.
// Sick or hurt always lets you out and doesn't count as a miss. Settings live in state.train, skipped days in state.skips.
const trainCfg = () => ({ at: "17:00", lock: true, offFrom: "21:00", offTo: "04:00", ...(state.train || {}) });
const toMin = at => { const [h, m] = at.split(":").map(Number); return h * 60 + m; };
// off hours may run past midnight, like 21:00 to 04:00
const inOff = (n, c) => { const a = toMin(c.offFrom), b = toMin(c.offTo); return a === b ? false : a < b ? n >= a && n < b : n >= a || n < b; };
// photo passes: a gym photo counts today as trained elsewhere, an out photo pauses the lock for 2 hours
const GYM_MAX = 2, OUT_MS = 2 * 3600e3;
const passes = k => (state.passes || []).filter(p => p.k === k);
const gymLeft = () => Math.max(0, GYM_MAX - passes("gym").filter(p => p.t >= Date.now() - 7 * 864e5).length);
const outUntil = () => Math.max(0, ...passes("out").map(p => p.t + OUT_MS));
const outUsed = () => passes("out").some(p => startOfDay(p.t) === startOfDay(Date.now()));
function usePass(k) {
  const now = Date.now(), d = startOfDay(now);
  if (k === "gym" ? !gymLeft() : outUsed()) return;
  state.passes = [...(state.passes || []).filter(p => p.t > now - 30 * 864e5), { t: now, k }];
  if (k === "gym") state.skips = { ...(state.skips || {}), [d]: "gym" };
  save(); render();
  toast(k === "gym" ? "Gym day counted. Have a good session!" : `You're free until ${new Date(now + OUT_MS).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`);
}
// ---- Live camera. There is no file picker anywhere, so a saved picture can't be used. Photos are never stored.
let cam = null;
async function openCam(title, hint, onPhoto) {
  closeCam();
  const my = cam = { onPhoto, stream: null, shot: false };
  $("cam-host").innerHTML = `<div class="cam" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div><h2>${esc(title)}</h2><p id="cam-msg" role="status">${esc(hint)}</p></div>
    <div class="cam-view"><video id="cam-v" autoplay playsinline muted></video><canvas id="cam-c" hidden></canvas></div>
    <div class="row"><button type="button" class="f-alt" data-cam="x">Cancel</button><button type="button" class="f-alt" data-cam="again" hidden>Retake</button>
      <button type="button" class="f-main go" style="--g:#2E9E5B" data-cam="snap" disabled>Take photo</button></div></div>`;
  document.body.style.overflow = "hidden";
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    if (cam !== my) return st.getTracks().forEach(t => t.stop());
    my.stream = st;
    const v = $("cam-v"); v.srcObject = st; await v.play().catch(() => {});
    const b = document.querySelector('[data-cam="snap"]'); if (b) b.disabled = false;
  } catch (e) {
    if (cam === my) $("cam-msg").textContent = "The camera isn't available here. Allow it for this app in your phone or browser settings, then try again.";
  }
}
function closeCam() {
  if (cam && cam.stream) cam.stream.getTracks().forEach(t => t.stop());
  cam = null; $("cam-host").innerHTML = "";
  document.body.style.overflow = (fo && !fo.min) || wu || pa || arc || $("lock-host").innerHTML || (sel && !wide()) ? "hidden" : "";
}
function camAction(a) {
  if (a === "x" || !cam) return closeCam();
  const v = $("cam-v"), c = $("cam-c"), snap = document.querySelector('[data-cam="snap"]'), again = document.querySelector('[data-cam="again"]');
  if (a === "again") { cam.shot = false; c.hidden = true; again.hidden = true; snap.textContent = "Take photo"; return; }
  if (!cam.shot) {
    if (!cam.stream || !v.videoWidth) return;
    const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    c.width = v.videoWidth * k; c.height = v.videoHeight * k; c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
    cam.shot = true; c.hidden = false; again.hidden = false; snap.textContent = "Use photo"; return;
  }
  const done = cam.onPhoto; snap.disabled = true;
  c.toBlob(b => { closeCam(); if (b) done(b); }, "image/jpeg", .85);
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible" && cam && cam.stream) closeCam(); });

// ---- Food scanner: names the food and estimates its protein, on purpose without weight or body-fat numbers
const LEDGER = "https://claude.ai/artifact/3Bi1EEQymsA6Db1u9kewGy";
let askAI = null, fuelBusy = false;
(async () => {
  try { const x = window.claude && window.claude.use ? await window.claude.use("sample") : null; if (x && (await x.limits()).images) { askAI = x; if (view === "today") { renderToday(); restoreDrafts(); } } } catch (e) {}
})();
// entries without a protein number came from the old + Protein meal button
const fuelToday = () => ((state.fuel || {})[startOfDay(Date.now())] || []).filter(m => m.p != null);
function addFuel(n, p) {
  const d = startOfDay(Date.now()), keep = Object.entries(state.fuel || {}).filter(([k]) => +k > d - 30 * 864e5);
  state.fuel = { ...Object.fromEntries(keep), [d]: [...fuelToday(), { n: String(n).slice(0, 80), p }] };
  save();
}
function fuelCard() {
  const F = fuelToday();
  return `<div class="fuel"><p class="h4">Food scanner</p>
    ${F.length ? `<ul>${F.map((m, k) => `<li><span>${esc(m.n)}${Number.isFinite(m.p) ? ` · about ${m.p} g protein` : ""}</span><button type="button" class="x" data-fuel="del" data-k="${k}" aria-label="Remove ${esc(m.n)}">Remove</button></li>`).join("")}</ul>` : ""}
    ${askAI ? `<button type="button" class="btn go" style="--g:var(--accent)" data-fuel="scan"${fuelBusy ? " disabled" : ""}>${fuelBusy ? "Reading your food…" : "Scan food"}</button><p class="note">Take a live photo and Claude tells you what it is and about how much protein it has.</p>`
      : `<a class="btn go fuel-link" style="--g:var(--accent)" href="${LEDGER}" target="_blank" rel="noopener">Scan food</a><p class="note">Opens your food scanner in Claude, where you need to be signed in.</p>`}</div>`;
}
async function scanMeal(blob) {
  fuelBusy = true; renderToday(); restoreDrafts();
  try {
    const r = await askAI.json('This scanner is only for food and drink. If the photo mainly shows anything else, such as a person, pet, screen or object, treat it as no food. Otherwise estimate only its protein, using plate, cutlery or hand size for scale. Do not mention calories, weight or body shape. Reply with JSON only: {"name":"short meal name","protein_g":integer,"tip":"one friendly sentence: praise it, or name one easy food to add for more protein"}. If there is no food, reply {"name":"","protein_g":0,"tip":""}.', { images: [blob], cache: false });
    if (!r || !r.name || !Number.isFinite(+r.protein_g)) toast("No food found in that photo. Try a closer one.");
    else { addFuel(r.name, Math.max(0, Math.min(200, Math.round(+r.protein_g)))); toast(`${r.name}: about ${Math.round(+r.protein_g)} g protein. ${r.tip || ""}`); }
  } catch (e) { toast(e && e.code === "not_granted" ? "Meal scans need your permission to ask Claude." : e && e.code === "rate_limited" ? "Too many scans. Wait a minute and try again." : "Couldn't read that photo. Try another one."); }
  fuelBusy = false; if (view === "today") { renderToday(); restoreDrafts(); }
}
function fuelAction(a, el) {
  if (a === "scan") return askAI && openCam("Scan your food", "Get the whole plate in the picture.", scanMeal);
  if (a === "del") { const d = startOfDay(Date.now()); state.fuel = { ...state.fuel, [d]: fuelToday().filter((_, k) => k !== +el.dataset.k) }; save(); }
  renderToday(); restoreDrafts();
}
// ---- Android app: hand it the schedule so it can block other apps while Skill Ladder is closed (android/ in the repo)
const NATIVE = window.SkillNative || null;
function nativeSync() {
  if (!NATIVE) return;
  const c = trainCfg(), d = startOfDay(Date.now()), x = new Date();
  try { NATIVE.sync(JSON.stringify({ lock: c.lock && !!state.plan, days: state.plan ? state.plan.days : [], at: toMin(c.at), offFrom: toMin(c.offFrom), offTo: toMin(c.offTo), outUntil: outUntil(),
    clearedDay: trainedOn(d) || (state.skips || {})[d] ? x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate() : 0 })); } catch (e) {}
}
const trainedOn = d => state.logs.some(l => startOfDay(l.t) === d);
const fmtAt = at => { const [h, m] = at.split(":").map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
// planned days kept since the plan was made, over the last 4 weeks; today counts only once you've trained
function keptDays() {
  const today = startOfDay(Date.now()), from = startOfDay(state.plan.created || Date.now());
  let have = 0, need = 0;
  for (let k = 0; k < 28; k++) {
    const x = new Date(today); x.setDate(x.getDate() - k);
    const d = x.getTime(), did = trainedOn(d) || (state.skips || {})[d] === "gym";
    if (d < from) break;
    if (!state.plan.days.includes((x.getDay() + 6) % 7) || (state.skips || {})[d] === "sick" || (!k && !did)) continue;
    need++; if (did) have++;
  }
  return { have, need };
}
function lockDue() {
  const c = trainCfg(), p = planToday(), d = startOfDay(Date.now());
  if (!c.lock || !p || !p.length || trainedOn(d) || (state.skips || {})[d]) return false;
  const x = new Date(), n = x.getHours() * 60 + x.getMinutes();
  return n >= toMin(c.at) && !inOff(n, c) && Date.now() >= outUntil();
}
let lockSkip = 0, lockTimer = null;
function lockCheck() {
  nativeSync();
  const host = $("lock-host"), on = lockDue() && !fo && !wu && !pa;
  if (!on) {
    if (host.innerHTML) { host.innerHTML = ""; clearInterval(lockTimer); lockSkip = 0; document.body.style.overflow = (fo && !fo.min) || wu || pa || arc || (sel && !wide()) ? "hidden" : ""; }
    return;
  }
  if (!host.innerHTML) renderLock();
}
function renderLock() {
  const p = planToday(), first = p[0], K = keptDays(), left = Math.ceil((lockSkip - Date.now()) / 1000);
  document.body.style.overflow = "hidden";
  $("lock-host").innerHTML = `<div class="lock" role="dialog" aria-modal="true" aria-label="Training day"><div class="lock-in">
    <div class="lock-rep">${repSvg(lockSkip ? "sleepy" : "flex")}</div>
    ${lockSkip ? `<h2>Really skip?</h2><p>One set of ${esc(step(first.id, first.i).name)} takes about a minute, and it counts as showing up.</p>`
      : `<h2>No excuses. Train.</h2><p>The app unlocks when you log <b>one set</b>. Starting is the hard part.</p>
        <p class="lock-list">Today: ${p.map(it => esc(step(it.id, it.i).name)).join(" · ")}</p>`}
    ${K.need ? `<p class="lock-kept">You've kept ${K.have} of your last ${K.need} planned session${K.need === 1 ? "" : "s"}</p>` : ""}
    <button type="button" class="f-main go" style="--g:#2E9E5B" data-lk="go">${lockSkip ? "Fine, one set" : `Start: ${esc(step(first.id, first.i).name)}`}</button>
    ${lockSkip ? `<button type="button" class="f-alt" data-lk="skip"${left > 0 ? " disabled" : ""}>${left > 0 ? `Skip today (${left})` : "Skip today, count it as missed"}</button>`
      : `<button type="button" class="f-alt" data-lk="warm">Warm up first · ${flowMins("warm", p.map(it => it.id))} min</button>
        <button type="button" class="f-alt" data-lk="gym"${gymLeft() ? "" : " disabled"}>${gymLeft() ? `I'm at the gym · take a photo (${gymLeft()} left this week)` : "Gym photos used up this week"}</button>
        <button type="button" class="f-alt" data-lk="out"${outUsed() ? " disabled" : ""}>${outUsed() ? "Out pass used today" : "I'm out · photo for 2 hours off"}</button>
        <button type="button" class="lock-quiet" data-lk="ask">I don't feel like it</button>`}
    <button type="button" class="lock-quiet" data-lk="sick">I'm sick or hurt</button></div></div>`;
}
function lockAction(a) {
  const p = planToday();
  if (a === "toggle") { state.train = { ...trainCfg(), lock: !trainCfg().lock }; save(); return render(); }
  if (a === "sick" || (a === "skip" && lockSkip && Date.now() >= lockSkip)) {
    const old = Date.now() - 60 * 864e5, keep = Object.entries(state.skips || {}).filter(([d]) => +d > old);
    state.skips = { ...Object.fromEntries(keep), [startOfDay(Date.now())]: a === "sick" ? "sick" : "skip" };
    save(); render();
    return toast(a === "sick" ? "Rest up. Today won't count as a miss." : "Skipped. Rep will be back on your next training day.");
  }
  if (a === "blocker") return NATIVE && NATIVE.openBlocker();
  if (a === "gym") return gymLeft() && openCam("Show me the gym", "Take it live: bars, weights or machines. Gallery photos don't work.", () => usePass("gym"));
  if (a === "out") return !outUsed() && openCam("Where are you?", "Take a live photo of where you are for 2 hours off. Once a day.", () => usePass("out"));
  if (!p || !p.length) return lockCheck();
  if (a === "ask") {
    lockSkip = Date.now() + 15000; renderLock(); clearInterval(lockTimer);
    lockTimer = setInterval(() => {
      const b = document.querySelector('[data-lk="skip"]'), left = Math.ceil((lockSkip - Date.now()) / 1000);
      if (!b || left <= 0) clearInterval(lockTimer);
      if (b) { b.disabled = left > 0; b.textContent = left > 0 ? `Skip today (${left})` : "Skip today, count it as missed"; }
    }, 250);
    return;
  }
  if (a === "warm") startFlow("warm", p.map(it => it.id));
  if (a === "go") startFocus(p[0].id, p[0].i);
  lockCheck();
}
// a weekly repeating event, filled in and ready to save in Google Calendar: the alert that reaches you when the app is closed
function calendarUrl() {
  const p = state.plan, [h, m] = trainCfg().at.split(":").map(Number), a = new Date();
  a.setHours(h, m, 0, 0);
  while (!p.days.includes((a.getDay() + 6) % 7) || a <= new Date()) { a.setDate(a.getDate() + 1); a.setHours(h, m, 0, 0); }
  const z = n => String(n).padStart(2, "0"), f = d => `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}T${z(d.getHours())}${z(d.getMinutes())}00`;
  const q = { action: "TEMPLATE", text: "Train: " + goalName(p.goals[0]), dates: f(a) + "/" + f(new Date(+a + p.minutes * 6e4)),
    recur: "RRULE:FREQ=WEEKLY;BYDAY=" + p.days.map(d => ["MO", "TU", "WE", "TH", "FR", "SA", "SU"][d]).join(","),
    details: "One set counts. Open Skill Ladder: https://bluex7710.github.io/skill-ladder/#today" };
  try { q.ctz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  return "https://calendar.google.com/calendar/render?" + Object.entries(q).filter(e => e[1]).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
}
function remindCard() {
  const c = trainCfg(), K = keptDays();
  return `<div class="remind"><div class="row"><p class="h4">Make me train</p>${K.need ? `<span class="note">Kept ${K.have} of last ${K.need}</span>` : ""}</div>
    <div class="row"><label for="train-at">Training time</label><input type="time" id="train-at" value="${c.at}"></div>
    <div class="row"><span>Never lock between</span><span class="row"><input type="time" id="train-off-a" aria-label="Off hours start" value="${c.offFrom}"><input type="time" id="train-off-b" aria-label="Off hours end" value="${c.offTo}"></span></div>
    <div class="row"><span>No-excuses mode</span><button type="button" class="chip" data-lk="toggle" aria-pressed="${c.lock}">${c.lock ? "On" : "Off"}</button></div>
    <p class="note">${c.lock ? `${inOff(toMin(c.at), c) ? "Your training time is inside your off hours, so the lock won't start. Change one of them." : `On training days the app locks at ${fmtAt(c.at)} until you log one set, and never between ${fmtAt(c.offFrom)} and ${fmtAt(c.offTo)}.`} Being sick or hurt always lets you out.` : "The app won't lock on training days."}</p>
    ${NATIVE ? `<button type="button" class="btn alt" data-lk="blocker">Choose apps to block</button>` : `<p class="note">Blocking social media needs the Skill Ladder Android app. A web page can't block other apps.</p>`}
    <a class="btn alt" id="train-cal" href="${esc(calendarUrl())}" target="_blank" rel="noopener">Add to Google Calendar</a>
    <p class="note">The app can't alert you while it's closed, but your calendar can. If you change your days or time, delete the old event and add it again.</p></div>`;
}
document.addEventListener("change", e => {
  const k = { "train-at": "at", "train-off-a": "offFrom", "train-off-b": "offTo" }[e.target.id];
  if (!k || !e.target.value) return;
  state.train = { ...trainCfg(), [k]: e.target.value }; save(); render();
});
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") lockCheck(); });
setInterval(() => lockCheck(), 30000);

// ---- Render
function render() {
  document.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-selected", b.dataset.view === view));
  ["tree","today","plan","log"].forEach(v => $("view-" + v).hidden = v !== view);
  renderHero();
  if (view === "tree") { renderRings(); renderTree(); renderPanel(); }
  if (view === "today") renderToday();
  if (view === "plan") renderPlan();
  if (view === "log") renderLog();
  restoreDrafts();
  lockCheck();
}

let xpOpen = false, unlockK = 0, heroShown = null;
function countUp(el, a, b) {
  if (!el || a === b) return;
  const t0 = performance.now(), run = now => { const k = Math.min(1, (now - t0) / 700); el.textContent = Math.round(a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
}
// where your XP comes from: every ladder with what you've earned of it, biggest first; tap one to open its step
function xpSheet() {
  const rows = TRACKS.map(t => {
    let got = 0, all = 0;
    t.steps.forEach((_, i) => { const v = stepXp(t.id, i); all += v; if (i < lvl(t.id)) got += v; else if (i === lvl(t.id)) got += PART * v * stepQ(t.id, i); });
    return { t, got: Math.round(got), all: Math.round(all) };
  }).sort((a, b) => b.got - a.got || a.all - b.all);
  return `<div class="xp-sheet">
    <p class="xs-how"><b>How XP works:</b> every step is worth 50 × its difficulty level. Beating your best session on the step you're on earns up to 80% of it, and mastering it earns the rest. Extra sets don't count, so rest days never cost you.</p>
    ${rows.map(({ t, got, all }) => `<button type="button" class="xs-row g-${t.group}" data-open="${t.id}">
      <span class="xs-n">${esc(t.name)}</span><span class="xs-v">${got} / ${all}</span>
      <span class="xs-bar"><i style="width:${(got / all * 100).toFixed(1)}%"></i></span></button>`).join("")}</div>`;
}
function renderHero() {
  const R = rankInfo();
  const mastered = TRACKS.reduce((n, t) => n + Math.min(lvl(t.id), t.steps.length), 0);
  const weekAgo = Date.now() - 7 * 864e5, week = state.logs.filter(l => l.t > weekAgo);
  xpCheck(); renderRep();
  // a week with no new XP shows the effort instead of a bare +0
  const sessions = new Set(state.logs.filter(l => l.t >= xpState().wk).map(l => startOfDay(l.t))).size;
  const wkLine = R.week > 0 ? `<b>+${R.week} XP</b> this week`
    : sessions ? `${sessions} session${sessions === 1 ? "" : "s"} this week · XP comes when a set beats your best` : "No training yet this week";
  const list = nextUnlock() || [], N = list[unlockK % (list.length || 1)];
  let unlock = "";
  if (N) {
    const t = T[N.tid], q = stepQ(N.tid, N.i), nx = N.i + 1 < t.steps.length ? `unlocks ${esc(step(N.tid, N.i + 1).name)}` : `completes ${esc(t.name)}`;
    unlock = `<div class="unlock-wrap"><button type="button" class="unlock g-${t.group}" data-open="${N.tid}">
      <span class="u-k">${N.tag}</span>
      <span class="u-top"><b>${esc(step(N.tid, N.i).name)}</b><em>${Math.round(q * 100)}%</em></span>
      <span class="u-bar"><i style="width:${(q * 100).toFixed(1)}%"></i></span>
      <span class="u-sub">+${masterGain(N.tid, N.i)} XP more to master · ${nx}</span></button>
      ${list.length > 1 ? `<button type="button" class="u-flip" data-unlock aria-label="Show another skill close to unlocking">${list.map((_, k) => `<i class="${k === unlockK % list.length ? "on" : ""}"></i>`).join("")}<span>›</span></button>` : ""}</div>`;
  }
  // gains since the last draw glide in: the bar starts where it was and the number counts up
  const prev = heroShown, pct = R.into / R.need, grew = prev && R.x > prev.x;
  const from = grew && prev.n === R.n ? prev.into / prev.need : grew ? 0 : pct;
  $("rank").innerHTML = `
    <button type="button" class="badge" data-xp aria-expanded="${xpOpen}" aria-label="Level ${R.n}. Show where your XP comes from">${ringSvg(from, 62, 5, "var(--balance)", "rgba(255,255,255,.14)")}<b>${R.n}</b>
      ${grew ? `<span class="xp-fly">+${R.x - prev.x}</span>` : ""}</button>
    <button type="button" class="rank-main" data-xp aria-expanded="${xpOpen}"><span class="rank-name">Level ${R.n} · ${R.name}</span>
      <span class="rank-sub"><span class="xp-into">${grew && prev.n === R.n ? prev.into : R.into}</span> / ${R.need} XP to level ${R.n + 1} <em>${xpOpen ? "Hide" : "Details"} ›</em></span>
      <span class="xpbar"><i style="width:${(from * 100).toFixed(1)}%"></i></span>
      <span class="rank-wk">${wkLine}</span></button>${xpOpen ? xpSheet() : ""}${unlock}`;
  heroShown = { x: R.x, n: R.n, into: R.into, need: R.need };
  if (from !== pct) requestAnimationFrame(() => requestAnimationFrame(() => {
    const bar = document.querySelector(".xpbar i"), ring = document.querySelector(".badge svg circle:last-child");
    if (bar) bar.style.width = (pct * 100).toFixed(1) + "%";
    if (ring) ring.style.strokeDashoffset = ring.getAttribute("stroke-dasharray") * (1 - pct);
    countUp(document.querySelector(".xp-into"), grew && prev.n === R.n ? prev.into : 0, R.into);
  }));
  $("stats").innerHTML = `
    <div class="hstat"><b>${mastered}</b><span>of ${total} steps</span></div>
    <div class="hstat"><b>${streak()}</b><span>day streak</span></div>
    <div class="hstat"><b>${new Set(week.map(l => startOfDay(l.t))).size}</b><span>days / wk</span></div>
    <div class="hstat"><b>${week.reduce((n, l) => n + l.sets.length, 0)}</b><span>sets / wk</span></div>`;
}

function renderRings() {
  // new here: a big invitation to the level check; afterwards just a small link to redo it
  const fresh = !Object.keys(state.levels).length && !state.logs.length;
  $("assess-cta").innerHTML = fresh
    ? `<div class="plan-banner assess"><span><b>New here?</b> Answer a few yes/no questions and every ladder starts at your level. Takes about 2 minutes.</span><button type="button" class="btn go" data-w="a-start">Find my level</button></div>`
    : `<p class="note assess-again">Levels look off? <button type="button" class="linkbtn" data-w="a-start">Find my level again</button></p>`;
  $("rings").innerHTML = TRACKS.map(t => {
    const L = Math.min(lvl(t.id), t.steps.length), pct = L / t.steps.length;
    return `<button class="ring g-${t.group}${pct >= 1 ? " complete" : ""}" data-ring="${t.id}" aria-label="${esc(t.name)}: ${L} of ${t.steps.length} steps mastered">
      <div class="rg">${ringSvg(pct, 72, 6, "var(--g)")}${fig(t.id)}</div>
      <div class="nm">${esc(t.name)}</div><div class="ct">${pct >= 1 ? "Complete" : `${L}/${t.steps.length}`}</div></button>`;
  }).join("");
}

// ---- Skill tree map: each ladder is a branch; advanced ladders sprout from the step that unlocks them
var LOCK = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`;
const TREE_COLS = ["dip","push","pl","hspu","elbow","head","tumble","hs","plank","back","lsit","df","flag","bars","pull","mu","fl","bl","jump","legs","nordic","pike","bridge","shoulder"];
const TG = { colW: 88, unit: 172, minGap: 86, padL: 70, padR: 16, hubY: 70, row0: 210 };
// Difficulty of every step on one shared 1–10 scale (roughly the levels coaches use); the tree places each node this far from Start
const LEVEL = {
  push: [1, 1.5, 2, 2.5, 3.5, 5, 5.5, 7],
  pull: [1, 1.5, 2, 2.5, 3.5, 4.5, 6, 7.5, 9.5],
  mu:   [2, 2.5, 3.5, 4, 5, 5.5, 6.5],
  hs:   [1, 2, 3, 3.5, 4, 5, 6.5, 8],
  hspu: [3.5, 4.5, 5, 6, 7, 9],
  lsit: [1.5, 2, 2.5, 3.5, 4.5, 6, 8],
  fl:   [3, 4, 5, 6.5, 8, 9],
  bl:   [2.5, 3, 3.5, 4.5, 6, 7],
  pl:   [3, 3.5, 5, 6.5, 8.5, 10],
  legs: [1, 1.5, 2, 3, 3.5, 4, 5, 6],
  df:   [1.5, 2.5, 4, 5, 6, 7],
  flag: [1.5, 4, 5.5, 6.5, 7.5, 8.5],
  nordic: [1, 2, 3, 4, 5.5, 7.5],
  pike: [1, 1.5, 2, 3, 4, 5],
  bridge: [1, 1.5, 2.5, 3.5, 5, 6],
  shoulder: [1, 1.5, 2, 2.5, 3.5, 4.5],
  elbow: [2, 2.5, 3, 3.5, 4, 6],
  head: [2, 2.5, 3, 3.5, 4.5, 5.5],
  tumble: [1.5, 2, 3, 3.5, 5],
  bars: [1.5, 2, 2.5, 3.5, 4.5],
  plank: [1, 1, 1.5, 2, 2.5, 3],
  back: [1, 1, 1.5, 2, 2.5, 3],
  dip: [1, 1.5, 2, 2.5, 3],
  jump: [1, 1.5, 2, 2.5, 3, 3.5],
};
const TIERS = [[1, "Beginner"], [3, "Novice"], [5, "Intermediate"], [7, "Advanced"], [9, "Elite"]];
const tierOf = L => TIERS.reduce((n, t) => L >= t[0] ? t[1] : n, "Beginner");
// Estimated time to learn a step, training about 3× a week. Harder levels take exponentially longer,
// scaled by the size of the jump from the step before (calibrated so a first pull-up ≈ 2 months, muscle-up ≈ 4, full planche ≈ 1 year).
function etaWeeks(tid, i) {
  const L = LEVEL[tid][i], pre = T[tid].prereq;
  const prevL = i ? LEVEL[tid][i - 1] : pre ? LEVEL[pre[0]][pre[1]] : L - .5;
  return Math.max(.5, L - prevL) * 3.57 * Math.exp(.231 * L);
}
function fmtSpan(lo, hi) {
  const r = n => Math.max(1, Math.round(n));
  if (hi < 14) return `${r(lo)}–${r(hi)} weeks`;
  if (hi < 100) return `${r(lo / 4.35)}–${r(hi / 4.35)} months`;
  const y = n => (Math.round(n / 52 * 2) / 2).toString();
  return lo < 52 ? `${r(lo / 4.35)} months–${y(hi)} years` : `${y(lo)}–${y(hi)} years`;
}
const etaText = (tid, i) => { const m = etaWeeks(tid, i); return fmtSpan(m * .6, m * 1.6); };
function etaFromCurrent(tid, i) {
  const L = lvl(tid); if (i <= L) return null;
  let sum = 0; for (let k = L; k <= i; k++) sum += etaWeeks(tid, k);
  return fmtSpan(sum * .7, sum * 1.4);
}
var CLOCK = `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 4.5V8l2.5 1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
let treeMode = "tree";
try { treeMode = localStorage.getItem("skill-ladder-mode") || "tree"; } catch (e) {}
function renderSkillTree() {
  liveEnd();
  const host = $("lanes"), prev = host.querySelector(".tree-scroll"), keepX = prev ? prev.scrollLeft : null, keepY = prev ? prev.scrollTop : 0;
  const colX = c => TG.padL + c * TG.colW + TG.colW / 2, levelY = L => TG.row0 + (L - 1) * TG.unit;
  // place parents before the branches that sprout from them
  const order = TREE_COLS.filter(id => !T[id].prereq).concat(TREE_COLS.filter(id => T[id].prereq));
  const pos = {};
  order.forEach(id => {
    const c = TREE_COLS.indexOf(id), pre = T[id].prereq;
    let last = -Infinity;
    pos[id] = T[id].steps.map((_, i) => {
      let y = levelY(LEVEL[id][i]);
      if (i === 0 && pre) y = Math.max(y, pos[pre[0]][pre[1]][1] + 96);
      y = Math.max(y, last + TG.minGap); last = y;
      return [colX(c), y];
    });
  });
  const W = TG.padL + TG.padR + TREE_COLS.length * TG.colW;
  const H = Math.max(...TREE_COLS.map(id => pos[id][pos[id].length - 1][1]), levelY(10)) + 80;
  const hubX = colX((TREE_COLS.length - 1) / 2);
  const dimmed = id => filter !== "All" && T[id].group !== filter;
  let edges = "", nodes = "", labels = "";
  // difficulty bands: one per level, labelled on the left, tier names where a tier begins
  for (let L = 1; L <= 10; L++) {
    const top = levelY(L) - TG.unit / 2, tier = TIERS.find(t => t[0] === L);
    edges += `<rect class="band${L % 2 ? "" : " alt"}" x="0" y="${top}" width="${W}" height="${TG.unit}"/>`;
    if (tier) edges += `<line class="tierline" x1="0" x2="${W}" y1="${top}" y2="${top}"/>`;
    labels += `<div class="tlv" style="top:${levelY(L)}px">${tier ? `<b>${tier[1]}</b>` : ""}<span>Lv ${L}</span></div>`;
  }
  // group headers across their columns
  const groups = [];
  TREE_COLS.forEach((id, c) => { const g = T[id].group, last = groups[groups.length - 1]; if (last && last.g === g) last.c1 = c; else groups.push({ g, c0: c, c1: c }); });
  groups.forEach(({ g, c0, c1 }) => { labels += `<div class="tgroup g-${g}${filter !== "All" && g !== filter ? " dim" : ""}" style="left:${colX(c0) - TG.colW / 2 + 6}px;width:${(c1 - c0 + 1) * TG.colW - 12}px">${g}</div>`; });
  TREE_COLS.forEach(id => {
    const t = T[id], P = pos[id], L = lvl(id), dim = dimmed(id) ? " dim" : "";
    const [x0, y0] = P[0];
    // branch label above the first node
    labels += `<div class="tlabel g-${t.group}${dim}" style="left:${x0}px;top:${y0 - 62}px" title="${esc(t.name)}">${id === "hspu" ? "HSPU" : esc(t.name)}<span>${Math.min(L, t.steps.length)}/${t.steps.length}</span></div>`;
    // link into the branch: from the hub, or from the step that unlocks it
    if (t.prereq) {
      const [px, py] = pos[t.prereq[0]][t.prereq[1]], on = lvl(t.prereq[0]) > t.prereq[1];
      const sx = px + (x0 > px ? 24 : -24);
      edges += `<path class="g-${t.group}${on ? " on" : ""}${dim}" d="M${sx},${py} C${x0},${py} ${x0},${py} ${x0},${y0 - 66}"/>`;
      if (on) edges += `<circle class="g-${t.group} spark${dim}" r="4" cx="${sx}" cy="${py}"/>`;
    } else {
      edges += `<path class="g-${t.group} on${dim}" d="M${hubX},${TG.hubY + 32} C${hubX},${TG.hubY + 80} ${x0},${TG.hubY + 60} ${x0},${y0 - 66}"/>`;
    }
    // trunk between steps
    for (let i = 0; i + 1 < P.length; i++) edges += `<line class="g-${t.group}${i < L ? " on" : ""}${dim}" x1="${P[i][0]}" y1="${P[i][1] + 26}" x2="${P[i + 1][0]}" y2="${P[i + 1][1] - 26}"/>`;
    // nodes
    const locked = t.prereq && lvl(t.prereq[0]) <= t.prereq[1] && L === 0;
    t.steps.forEach((s, i) => {
      const st = statusOf(id, i), ready = st === "cur" && mastery(id, i).ready, isSel = sel && sel.t === id && sel.i === i, final = i === t.steps.length - 1;
      const icon = st === "done" ? "✓" : locked && i === 0 ? LOCK : final ? "★" : i + 1;
      nodes += `<button class="tn g-${t.group} ${st}${ready ? " ready" : ""}${final ? " final" : ""}${locked ? " locked" : ""}${isSel ? " sel" : ""}${dim}" style="left:${P[i][0]}px;top:${P[i][1]}px"
        data-t="${id}" data-i="${i}" aria-label="${esc(t.name)}: ${esc(s[0])}, ${st === "done" ? "mastered" : st === "cur" ? "current step" : "upcoming"}">
        <span class="tdot"><span>${icon}</span></span><span class="tnm">${esc(s[0])}</span></button>`;
    });
  });
  const R = rankInfo();
  const z = treeZoom;
  host.innerHTML = `<div class="zoombar" role="group" aria-label="Zoom">
      <button data-zoom="out" aria-label="Zoom out">−</button><span id="zoom-pct">${Math.round(z * 100)}%</span><button data-zoom="in" aria-label="Zoom in">+</button>
      <button data-zoom="fit" class="zt">Fit all</button><button data-zoom="reset" class="zt">Actual size</button></div>
    <div class="tree-scroll"><div class="tree-sizer" data-w="${W}" data-h="${H}" style="width:${W * z}px;height:${H * z}px">
    <div class="tree" style="width:${W}px;height:${H}px;transform:scale(${z})">
    <svg class="edges" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${edges}</svg>
    <div class="thub" style="left:${hubX}px;top:${TG.hubY}px"><b>Start</b><span>${R.name}</span></div>
    ${labels}${nodes}</div></div></div><p class="note tree-tip">Swipe to move around, pinch to zoom. Tap any node for details.</p><p class="note tree-tip-desk">Drag to move around, scroll inside the map to zoom. Click any node for details.</p>`;
  const sc = host.querySelector(".tree-scroll");
  // keep the view where it was: from the last render, or from the previous visit
  let saved = null;
  if (keepX === null) { try { saved = JSON.parse(localStorage.getItem("skill-ladder-pan")); } catch (e) {} }
  if (keepX !== null) { sc.scrollLeft = keepX; sc.scrollTop = keepY; }
  else if (saved) { sc.scrollLeft = saved.x; sc.scrollTop = saved.y; }
  else if (sc.scrollWidth > sc.clientWidth) sc.scrollLeft = Math.max(0, hubX * z - sc.clientWidth / 2);
  bindZoomGestures(sc);
}

// ---- Tree map: wheel or pinch to zoom, drag or swipe to move
var ZMIN = .2, ZMAX = 1.6;
let treeZoom = 1;
try { treeZoom = Math.min(ZMAX, Math.max(ZMIN, +localStorage.getItem("skill-ladder-zoom") || 1)); } catch (e) {}
// While a pinch, wheel or zoom button is moving the map, only a GPU transform changes, so every frame is cheap.
// The real size and scroll position are set once, when the gesture ends; the map looks the same before and after.
let zLive = null, zRaf = 0, zSettle = null, zAnim = 0;
function liveStart() {
  if (zLive) return zLive;
  const sc = document.querySelector(".tree-scroll"); if (!sc) return null;
  const sizer = sc.querySelector(".tree-sizer");
  sc.classList.add("zooming");
  return zLive = { sc, sizer, tree: sc.querySelector(".tree"), z: treeZoom, goal: treeZoom, tx: 0, ty: 0, ox: sizer.offsetLeft, oy: sizer.offsetTop,
    sx: sc.scrollLeft, sy: sc.scrollTop, w: +sizer.dataset.w, h: +sizer.dataset.h, cw: sc.clientWidth, ch: sc.clientHeight, r: sc.getBoundingClientRect() };
}
// the map point under a position in the map box, at the zoom shown right now
const liveAt = (L, px, py) => [(px - L.ox + L.sx - L.tx) / L.z, (py - L.oy + L.sy - L.ty) / L.z];
function liveDraw() {
  zRaf = 0; if (!zLive) return;
  zLive.tree.style.transform = `translate(${zLive.tx}px,${zLive.ty}px) scale(${zLive.z})`;
  const pct = $("zoom-pct"); if (pct) pct.textContent = Math.round(zLive.z * 100) + "%";
}
// zoom to z with map point (cx, cy) under (px, py), clamped to where the map can actually scroll
function liveSet(L, z, cx, cy, px, py, now) {
  z = Math.min(ZMAX, Math.max(ZMIN, z));
  const ox = Math.max(0, (L.cw - L.w * z) / 2);
  const sx = Math.min(Math.max(0, L.w * z - L.cw), Math.max(0, ox + cx * z - px));
  const sy = Math.min(Math.max(0, L.h * z - L.ch), Math.max(0, L.oy + cy * z - py));
  L.z = z; L.tx = ox - sx - L.ox + L.sx; L.ty = L.sy - sy;
  if (now) liveDraw(); else if (!zRaf) zRaf = requestAnimationFrame(liveDraw);
}
function liveEnd() {
  const L = zLive; if (!L) return;
  zLive = null; cancelAnimationFrame(zRaf); zRaf = 0; cancelAnimationFrame(zAnim); zAnim = 0; clearTimeout(zSettle);
  treeZoom = L.z;
  L.sizer.style.width = L.w * L.z + "px"; L.sizer.style.height = L.h * L.z + "px";
  L.tree.style.transform = `scale(${L.z})`;
  L.sc.scrollLeft = L.sizer.offsetLeft - L.ox - L.tx + L.sx;
  L.sc.scrollTop = L.sizer.offsetTop - L.oy - L.ty + L.sy;
  L.sc.classList.remove("zooming");
  const pct = $("zoom-pct"); if (pct) pct.textContent = Math.round(L.z * 100) + "%";
  try { localStorage.setItem("skill-ladder-zoom", String(Math.round(L.z * 100) / 100)); } catch (e) {}
}
// zoom buttons glide to the new level around the middle of the map; "Fit all" glides so the top-left corner ends in view
function zoomTo(z, fit) {
  const L = liveStart(); if (!L) return;
  cancelAnimationFrame(zAnim); zAnim = 0;
  z = Math.min(ZMAX, Math.max(ZMIN, z)); L.goal = z;
  const z0 = L.z;
  let px = L.cw / 2, py = L.ch / 2, cx, cy;
  if (fit && Math.abs(z - z0) > .001) {
    // the one map point that stays put on the way from here to zoom z at scroll 0, 0
    const ox = Math.max(0, (L.cw - L.w * z) / 2);
    cx = (L.ox + L.tx - L.sx - ox) / (z - z0); cy = (L.ty - L.sy) / (z - z0);
    px = ox + cx * z; py = L.oy + cy * z;
  } else if (fit) { liveEnd(); return L.sc.scrollTo({ left: 0, top: 0, behavior: RM ? "auto" : "smooth" }); }
  else [cx, cy] = liveAt(L, px, py);
  const t0 = performance.now(), dur = RM ? 0 : 260;
  const step = now => {
    const u = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - u, 3);
    liveSet(L, z0 * Math.pow(z / z0, e), cx, cy, px, py, true);
    if (u < 1) zAnim = requestAnimationFrame(step); else liveEnd();
  };
  zAnim = requestAnimationFrame(step);
}
const zoomGoal = () => zLive ? zLive.goal : treeZoom;
function fitZoom() {
  const sc = document.querySelector(".tree-scroll"); if (!sc) return;
  const sz = sc.querySelector(".tree-sizer");
  zoomTo(Math.min((sc.clientWidth - 8) / +sz.dataset.w, (sc.clientHeight - 8) / +sz.dataset.h), true);
}
let panSaveTimer = null;
// mouse drag to move the map; a drag never counts as a click on a node
let treeDrag = null;
window.addEventListener("pointermove", e => {
  const d = treeDrag; if (!d) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!d.moved && Math.hypot(dx, dy) > 5) { d.moved = true; d.sc.classList.add("dragging"); }
  if (d.moved) { d.sc.scrollLeft = d.l - dx; d.sc.scrollTop = d.t - dy; e.preventDefault(); }
});
window.addEventListener("pointerup", () => {
  const d = treeDrag; if (!d) return;
  treeDrag = null; d.sc.classList.remove("dragging");
  if (d.moved) {
    const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
    d.sc.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => d.sc.removeEventListener("click", stop, true), 60);
  }
});
function bindZoomGestures(sc) {
  sc.addEventListener("scroll", () => {
    clearTimeout(panSaveTimer);
    panSaveTimer = setTimeout(() => { try { localStorage.setItem("skill-ladder-pan", JSON.stringify({ x: Math.round(sc.scrollLeft), y: Math.round(sc.scrollTop) })); } catch (e) {} }, 300);
  }, { passive: true });
  sc.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    liveEnd();
    treeDrag = { sc, x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false };
  });
  let pinch = null;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const mid = (t, L) => [(t[0].clientX + t[1].clientX) / 2 - L.r.left, (t[0].clientY + t[1].clientY) / 2 - L.r.top];
  // the map point between the fingers stays between them, so a pinch can zoom and move the map at once
  sc.addEventListener("touchstart", e => {
    if (e.touches.length !== 2) return;
    const L = liveStart(); if (!L) return;
    cancelAnimationFrame(zAnim); zAnim = 0;
    const [px, py] = mid(e.touches, L);
    pinch = { d: dist(e.touches), z: L.z, c: liveAt(L, px, py) };
  }, { passive: true });
  sc.addEventListener("touchmove", e => {
    if (!pinch || e.touches.length !== 2 || !zLive) return;
    e.preventDefault();
    const [px, py] = mid(e.touches, zLive);
    liveSet(zLive, pinch.z * dist(e.touches) / pinch.d, pinch.c[0], pinch.c[1], px, py);
  }, { passive: false });
  const pinchEnd = e => { if (pinch && e.touches.length < 2) { pinch = null; liveEnd(); } };
  sc.addEventListener("touchend", pinchEnd);
  sc.addEventListener("touchcancel", pinchEnd);
  // wheel inside the map zooms around the cursor (pinch on a trackpad too); the size is applied once the wheel stops
  sc.addEventListener("wheel", e => {
    e.preventDefault();
    const L = liveStart(); if (!L) return;
    cancelAnimationFrame(zAnim); zAnim = 0;
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY, px = e.clientX - L.r.left, py = e.clientY - L.r.top, [cx, cy] = liveAt(L, px, py);
    liveSet(L, L.z * Math.exp(-d * (e.ctrlKey ? .01 : .0013)), cx, cy, px, py);
    L.goal = L.z;
    clearTimeout(zSettle); zSettle = setTimeout(liveEnd, 180);
  }, { passive: false });
}

// picking or closing a step only moves the highlight; redrawing the whole map would drop frames and reset each ladder's scroll
function markSel() {
  document.querySelectorAll(".tn.sel, .node.sel").forEach(n => n.classList.remove("sel"));
  if (sel) document.querySelectorAll(`.tn[data-t="${sel.t}"][data-i="${sel.i}"], .node[data-t="${sel.t}"][data-i="${sel.i}"]`).forEach(n => n.classList.add("sel"));
}
function renderTree() {
  $("tree-hint").innerHTML = `<span class="seg" role="group" aria-label="Layout"><button data-mode="tree" aria-pressed="${treeMode === "tree"}">Tree</button><button data-mode="list" aria-pressed="${treeMode === "list"}">List</button></span>`;
  $("filters").innerHTML = GROUPS.map(g => `<button class="chip g-${g}" aria-pressed="${g === filter}" data-filter="${g}">${g === "All" ? "" : `<span class="sw"></span>`}${g}</button>`).join("");
  if (treeMode === "tree") return renderSkillTree();
  $("lanes").innerHTML = TRACKS.filter(t => filter === "All" || t.group === filter).map(t => {
    const L = lvl(t.id), done = L >= t.steps.length;
    const pre = t.prereq && lvl(t.prereq[0]) < t.prereq[1] + 1 && L === 0
      ? `<div class="prereq">Best started after ${esc(step(t.prereq[0], t.prereq[1]).name)} on the ${esc(T[t.prereq[0]].name)} ladder</div>` : "";
    return `<section class="lane g-${t.group}" id="lane-${t.id}">
      <div class="lane-h"><div class="lf">${fig(t.id)}</div><div><div class="tag">${t.group}</div><h3>${esc(t.name)}</h3></div>
        <div class="count">${done ? "Complete" : `${L} / ${t.steps.length}`}<div class="mini"><i style="width:${Math.min(1, L / t.steps.length) * 100}%"></i></div></div></div>
      ${pre}
      <div class="rail-scroll"><ol class="rail">${t.steps.map((s, i) => {
        const st = statusOf(t.id, i), isSel = sel && sel.t === t.id && sel.i === i;
        return `<li class="${st}${st === "cur" && mastery(t.id, i).ready ? " ready" : ""}"><button class="node${isSel ? " sel" : ""}" data-t="${t.id}" data-i="${i}" aria-label="${esc(s[0])}, ${st === "done" ? "mastered" : st === "cur" ? "current step" : "upcoming"}">
          <span class="dot">${st === "done" ? "✓" : i + 1}</span><span class="nm">${esc(s[0])}</span></button></li>`;
      }).join("")}</ol></div>
    </section>`;
  }).join("");
  // keep the current step in view on each ladder
  document.querySelectorAll(".lane").forEach(lane => {
    const cur = lane.querySelector("li.cur"), sc = lane.querySelector(".rail-scroll");
    if (cur && sc) sc.scrollLeft = Math.max(0, cur.offsetLeft - 20);
  });
}

function setInputs(tid, i, prefix) {
  const s = step(tid, i);
  return `<div class="sets" data-sets="${prefix}">${Array.from({ length: s.sets }, (_, k) =>
    `<label for="${prefix}-${k}">Set ${k + 1}<input id="${prefix}-${k}" type="number" inputmode="numeric" pattern="[0-9]*" min="0" placeholder="${s.target}"></label>`).join("")}
    <button class="addset rm" type="button" data-rmset="${prefix}" data-min="${s.sets}" aria-label="Remove the last set" hidden>−</button><button class="addset" type="button" data-add="${prefix}" aria-label="Add a set">+</button></div>
    ${quickFill(tid, i, prefix)}`;
}
// "All 15" fills every set with the target; "Same as last time" copies your last session of this step
function quickFill(tid, i, prefix) {
  const s = step(tid, i), u = isTime(s.unit) ? "s" : "";
  const last = [...state.logs].reverse().find(l => l.tr === tid && l.st === i), nt = nextTarget(tid, i);
  return `<div class="qfill"><button type="button" class="chip" data-fill="${prefix}" data-vals="${Array(s.sets).fill(s.target).join(",")}">All ${s.target}${u}</button>${nt ?
    `<button type="button" class="chip" data-fill="${prefix}" data-vals="${nt.goal.join(",")}">Today's aim: ${nt.goal.join(" · ")}</button>` : ""}${last ?
    `<button type="button" class="chip" data-fill="${prefix}" data-vals="${last.sets.join(",")}">Same as last time: ${last.sets.join(" · ")}</button>` : ""}</div>`;
}

function sparkline(tid, i) {
  const pts = state.logs.filter(l => l.tr === tid && l.st === i).slice(-12).map(l => Math.max(...l.sets));
  if (pts.length < 2) return "";
  const target = step(tid, i).target, max = Math.max(target, ...pts) * 1.1, W = 300, H = 46;
  const xy = pts.map((v, k) => [k * (W - 8) / (pts.length - 1) + 4, H - 4 - v / max * (H - 8)]);
  const ty = H - 4 - target / max * (H - 8), last = xy[xy.length - 1];
  return `<div><p class="h4">Best set per session</p><svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
    <line x1="0" x2="${W}" y1="${ty}" y2="${ty}" stroke="var(--good)" stroke-dasharray="4 4" stroke-width="1.5"/>
    <polygon points="4,${H} ${xy.map(p => p.join(",")).join(" ")} ${last[0]},${H}" fill="var(--g)" opacity=".14"/>
    <polyline points="${xy.map(p => p.join(",")).join(" ")}" fill="none" stroke="var(--g)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="var(--g)"/></svg>
    <p class="note">Dashed line is the target (${target} ${UNIT_SHORT[step(tid, i).unit]})</p></div>`;
}

function renderPanel() {
  const host = $("panel-host");
  if (!sel) { host.innerHTML = ""; document.body.style.overflow = ""; return; }
  const { t: tid, i } = sel, s = step(tid, i), st = statusOf(tid, i), b = best(tid, i), track = T[tid];
  const statusTxt = { done:"Mastered", cur:"Current step", todo:"Upcoming" }[st];
  const hit = (justHit && justHit.t === tid && justHit.i === i) || mastery(tid, i).ready;
  let actions = "";
  if (st === "cur") actions = `<button class="btn ${hit ? "good" : "alt"}" data-act="master">${hit ? "Mark as mastered" : "I've mastered it already"} · +${masterGain(tid, i)} XP</button>`;
  if (st === "todo") actions = `<button class="btn alt" data-act="jump">I can already do the steps before this</button>`;
  if (st === "done") actions = `<button class="btn alt" data-act="jump">Go back to this step</button>`;
  host.innerHTML = `${wide() ? "" : `<div class="scrim" data-act="close"></div>`}
  <aside class="panel g-${track.group}" role="dialog" aria-label="${esc(s.name)}">
    <div class="panel-band"><span class="handle"></span>
      <div><div class="eyebrow">${esc(track.name)} · Step ${i + 1} of ${track.steps.length}</div><h2>${esc(s.name)}</h2><span class="status ${st}">${statusTxt}</span> <span class="status lvl">Lv ${LEVEL[tid][i]} · ${tierOf(LEVEL[tid][i])}</span></div>
      ${figStep(tid, i)}
      <button class="close" data-act="close" aria-label="Close">✕</button>
    </div>
    <div class="panel-body">
      <div class="eta">${CLOCK}<div><b>${st === "done" ? "Usually takes" : "Estimated time to learn:"} ${etaText(tid, i)}</b>
        <span>${etaFromCurrent(tid, i) ? `From your current step: about ${etaFromCurrent(tid, i)}. ` : ""}Based on training about 3 times a week; everyone progresses at their own pace.</span></div></div>
      ${masteryCard(tid, i)}
      ${st === "cur" && hit ? `<div class="row">${actions}</div><p class="note">Next up: ${i + 1 < track.steps.length ? esc(step(tid, i + 1).name) : "nothing, this is the top of the ladder"}.</p>` : ""}
      <button class="btn go start" data-focus="${tid}:${i}" style="justify-content:center">${PLAY}Start exercise</button>
      <div><p class="h4" style="margin-bottom:8px">Form cues</p><ol class="cues">${s.cues.map(c => `<li>${esc(c)}</li>`).join("")}</ol>
        <a class="linkbtn watch" href="${watchUrl(s.name)}" target="_blank" rel="noopener">${PLAY}Watch how on YouTube</a></div>
      ${sparkline(tid, i)}
      <form class="logform" data-form="panel" data-t="${tid}" data-i="${i}">
        <p class="h4">Or log a session by hand</p>
        ${setInputs(tid, i, "p")}
        <div class="row"><button class="btn alt" type="submit">Log sets</button></div>
      </form>
      ${st === "cur" && hit ? "" : `<div class="row">${actions}</div>`}
    </div>
  </aside>`;
  document.body.style.overflow = wide() ? "" : "hidden";
  restoreDrafts();
}

// ---- Timer
let tick = null, clock = { mode:null, start:0, dur:0 };
function clockSecs() {
  if (clock.mode === "rest") return Math.max(0, Math.ceil((clock.start + clock.dur - Date.now()) / 1000));
  if (clock.mode === "hold") return Math.floor((Date.now() - clock.start) / 1000);
  return 0;
}
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
function clockPct() { return clock.mode === "rest" ? Math.max(0, (clock.start + clock.dur - Date.now()) / clock.dur) : clock.mode === "hold" ? (clockSecs() % 60) / 60 : 0; }
function renderTimer() {
  const label = clock.mode === "rest" ? "Resting" : clock.mode === "hold" ? "Holding" : "Rest timer";
  if (!$("timer")) return;
  $("timer").innerHTML = `<div class="face"><div class="tring">${ringSvg(clockPct(), 46, 5, "var(--balance)", "rgba(255,255,255,.14)")}</div>
      <div><div class="lbl">${label}</div><div class="clock">${mmss(clockSecs())}</div></div></div>
    <div class="row">
      ${[60, 90, 120, 180].map(d => `<button data-rest="${d}" class="${clock.mode === "rest" && clock.dur === d * 1000 ? "on" : ""}">${d}s</button>`).join("")}
      <button data-hold class="${clock.mode === "hold" ? "on" : ""}">${clock.mode === "hold" ? "Stop" : "Time a hold"}</button>
      ${clock.mode ? `<button data-stop>Reset</button>` : ""}
    </div>`;
}
// Update only the digits and ring so buttons aren't replaced mid-tap
function renderTimerFace() {
  const c = document.querySelector("#timer .clock"), r = document.querySelector("#timer .tring");
  if (c) c.textContent = mmss(clockSecs());
  if (r) r.innerHTML = ringSvg(clockPct(), 46, 5, "var(--balance)", "rgba(255,255,255,.14)");
}
// Phones only allow sound after a tap, so the audio is unlocked on the first tap and reused for every chime
let audioCtx = null;
function unlockAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) {}
}
document.addEventListener("pointerdown", unlockAudio, { capture: true, passive: true });
document.addEventListener("keydown", unlockAudio, { capture: true });
function tone(freq, at, len, vol) {
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = "sine"; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g); g.connect(audioCtx.destination); o.start(at); o.stop(at + len + .05);
}
// "rest": rising three-note chime played twice (rest is over). "hold": two quick notes (hold target reached).
function beep(kind = "hold") {
  try {
    unlockAudio();
    if (audioCtx) {
      const t = audioCtx.currentTime + .05;
      if (kind === "rest") [0, .9].forEach(r => [[784, 0], [988, .16], [1319, .32]].forEach(([f, d]) => tone(f, t + r + d, .45, .35)));
      else [[880, 0], [1175, .18]].forEach(([f, d]) => tone(f, t + d, .3, .3));
    }
  } catch (e) {}
  try { navigator.vibrate && navigator.vibrate(kind === "rest" ? [300, 120, 300, 120, 500] : [150, 80, 150]); } catch (e) {}
}
// In the installed app: a system notification when rest ends while the app is in the background
const canNotify = () => { try { return "Notification" in window && window.isSecureContext && window.self === window.top; } catch (e) { return false; } };
function restOver(text) {
  beep("rest");
  if (!canNotify() || Notification.permission !== "granted" || document.visibilityState === "visible") return;
  const opts = { body: text, tag: "rest", renotify: true, vibrate: [300, 120, 300], icon: "icon-192.png", badge: "icon-192.png" };
  try {
    (navigator.serviceWorker ? navigator.serviceWorker.getRegistration() : Promise.resolve(null))
      .then(r => r ? r.showNotification("Rest is over", opts) : new Notification("Rest is over", opts)).catch(() => {});
  } catch (e) {}
}
function runClock() {
  clearInterval(tick);
  renderTimer();
  if (!clock.mode) return;
  tick = setInterval(() => {
    if (clock.mode === "rest" && Date.now() >= clock.start + clock.dur) { clock = { mode:null }; restOver("Time for your next set."); clearInterval(tick); if (view === "today") renderTimer(); return; }
    if (view === "today") renderTimerFace();
  }, 250);
}

// Reset workout: back to the plan's ladders (or the starter routine) and clears numbers typed but not logged; logged sets stay
let wkArmed = false, wkTimer = null;
function workoutDefault() {
  if (!state.plan) return blank().routine;
  const inPlan = new Set(state.plan.days.flatMap(d => buildWeek(state.plan)[d].map(it => it.id)));
  return TRACKS.filter(t => inPlan.has(t.id)).map(t => t.id);
}
function resetWorkout() {
  clearTimeout(wkTimer);
  if (!wkArmed) {
    wkArmed = true;
    wkTimer = setTimeout(() => { wkArmed = false; renderToday(); restoreDrafts(); }, 4000);
    renderToday();
    return restoreDrafts();
  }
  wkArmed = false;
  const planned = planToday();
  if (!(planned && planned.length)) state.routine = workoutDefault();
  Object.keys(drafts).forEach(k => { if (k.startsWith("today:")) delete drafts[k]; });
  saveDrafts(); save(); renderToday();
  const names = todayIds().map(id => T[id].name).filter((n, i, a) => a.indexOf(n) === i).join(", ");
  toast(`Workout reset${state.plan ? " to your plan" : ""}: ${names}. Logged sets are kept.`);
}
function renderToday() {
  renderTimer();
  // with a plan, today's session comes from it; on rest days (or without a plan) you pick ladders yourself
  const planned = planToday(), usePlan = planned && planned.length;
  const chips = TRACKS.map(t => `<button class="chip g-${t.group}" aria-pressed="${state.routine.includes(t.id)}" data-routine="${t.id}"><span class="sw"></span>${esc(t.name)}</button>`).join("");
  let banner = "";
  if (usePlan) {
    $("today-hint").textContent = `From your plan · ${DAY_NAMES[todayIdx()]}`;
    banner = `<div class="plan-banner"><span>Today's session for <b>${esc(goalName(state.plan.goals[0]))}</b>: do these in order, about ${state.plan.minutes} min.</span><button type="button" class="linkbtn" data-view="plan">See week</button></div>`;
  } else if (state.plan) {
    const next = [...state.plan.days].sort((a, b) => a - b).find(d => d > todayIdx()) ?? Math.min(...state.plan.days);
    $("today-hint").textContent = "Rest day in your plan";
    banner = `<div class="plan-banner"><span>Rest day. Your next planned session is <b>${DAY_NAMES[next]}</b>. Want to train anyway? Pick ladders below.</span><button type="button" class="linkbtn" data-view="plan">See week</button></div>`;
  } else {
    $("today-hint").textContent = `${state.routine.length} ladder${state.routine.length === 1 ? "" : "s"} in your routine`;
    banner = `<div class="plan-banner"><span>Keep forgetting to train? Make a plan and Rep will hold you to it.</span><button type="button" class="linkbtn" data-view="plan">Make a plan</button></div>`;
  }
  const ids = todayIds();
  banner += `<div class="flow-row"><button type="button" class="btn alt" data-w="warm">Warm up · about ${flowMins("warm", ids)} min</button>
    <button type="button" class="btn alt" data-w="cool">Cool down · ${flowMins("cool", ids)} min</button>
    <button type="button" class="btn alt" data-wreset>${wkArmed ? "Tap again to reset" : "Reset workout"}</button></div>`;
  $("routine").innerHTML = challengeCard() + fuelCard() + arcadeCard() + banner + (usePlan ? "" : chips);
  const list = usePlan ? planned.map(it => T[it.id]) : TRACKS.filter(t => state.routine.includes(t.id));
  if (!list.length) { $("today").innerHTML = `<div class="empty">Tap ladders above to add them to today's workout.</div>`; return; }
  $("today").innerHTML = list.map(t => {
    const L = lvl(t.id);
    if (L >= t.steps.length) return `<div class="card g-${t.group} donecard">${fig(t.id)}<h3>${esc(t.name)}</h3><p class="note ok">Ladder complete. Keep it sharp with regular practice.</p></div>`;
    const s = step(t.id, L), m = mastery(t.id, L), hit = m.ready, nt = !hit && nextTarget(t.id, L), u = isTime(s.unit) ? "s" : "";
    return `<form class="card g-${t.group}" data-form="today" data-t="${t.id}" data-i="${L}">
      <div class="card-h">${figStep(t.id, L)}<div><div class="sub">${esc(t.name)} · step ${L + 1} of ${t.steps.length}</div><h3>${esc(s.name)}</h3></div>
        <button type="button" class="linkbtn" data-open="${t.id}">Details</button></div>
      <div class="m-mini${hit ? " ready" : ""}">
        <div class="m-mini-top"><span>To master: <b>${requirement(s)}</b></span><b class="m-pct">${hit ? "Ready ★" : `${Math.round(m.pct * 100)}%`}</b></div>
        <p class="m-xp">${xpLine(t.id, L)}</p>
        <div class="m-track"><i style="width:${m.pct * 100}%"></i></div>
        <p class="note${hit ? " ok" : ""}">${m.msg}</p>
        ${nt ? `<p class="aim"><span>Today's aim</span><b>${nt.goal.map(v => v + u).join(" · ")}</b><em>last time ${nt.last.map(v => v + u).join(" · ")}</em></p>` : ""}
        <p class="note eta-mini">${CLOCK} Usually takes ${etaText(t.id, L)}</p>
      </div>
      ${setInputs(t.id, L, "d-" + t.id)}
      <div class="row"><button type="button" class="btn go start" data-focus="${t.id}:${L}">${PLAY}Start exercise</button>
        <button class="btn alt" type="submit">Log sets</button>
        ${hit ? `<button type="button" class="btn good" data-master="${t.id}">Mark as mastered · +${masterGain(t.id, L)} XP</button>` : ""}</div>
    </form>`;
  }).join("");
}

function heatmap() {
  const counts = {};
  state.logs.forEach(l => { const d = startOfDay(l.t); counts[d] = (counts[d] || 0) + l.sets.length; });
  const today = new Date(); today.setHours(0,0,0,0);
  const end = new Date(today); end.setDate(end.getDate() + (6 - end.getDay()));
  const start = new Date(end); start.setDate(start.getDate() - 16 * 7 + 1);
  let cells = "", active = 0;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const k = d.getTime(), n = counts[k] || 0, future = k > today.getTime();
    if (n) active++;
    const lv = n === 0 ? "" : n < 4 ? "l1" : n < 8 ? "l2" : n < 13 ? "l3" : "l4";
    cells += `<i class="${lv}${k === today.getTime() ? " today" : ""}" style="${future ? "visibility:hidden" : ""}" title="${d.toLocaleDateString()}: ${n} sets"></i>`;
  }
  return `<div class="heat-wrap"><div class="heat">${cells}</div>
    <div class="heat-foot"><span>${active} training day${active === 1 ? "" : "s"} in 16 weeks</span><span>Darker squares mean more sets</span></div></div>`;
}

let logEditing = null;
// ---- Backup & restore: move progress between the Claude version and the apps (or to a new phone)
const BACKUP_PREFIX = "SKILLLADDER1:";
function makeBackup() {
  const data = { v: 1, at: Date.now(), levels: state.levels, routine: state.routine, logs: state.logs, plan: state.plan || null, done: state.done || [], train: state.train || null, skips: state.skips || {}, passes: state.passes || [], fuel: state.fuel || {} };
  return BACKUP_PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function readBackup(text) {
  const t = (text || "").trim(), i = t.indexOf(BACKUP_PREFIX);
  if (i < 0) throw new Error("That doesn't look like a Skill Ladder backup. Copy the whole code, starting with SKILLLADDER1.");
  const data = JSON.parse(decodeURIComponent(escape(atob(t.slice(i + BACKUP_PREFIX.length).replace(/\s+/g, "")))));
  if (!data || typeof data.levels !== "object" || !Array.isArray(data.logs)) throw new Error("The backup code is incomplete. Copy it again and paste the whole thing.");
  return data;
}
// Restoring merges instead of overwriting: the higher level wins on each ladder and logs from both are kept
function mergeBackup(data) {
  const levels = { ...state.levels };
  Object.entries(data.levels).forEach(([k, v]) => { if (T[k] && Number.isFinite(v)) levels[k] = Math.max(levels[k] || 0, Math.min(v, T[k].steps.length)); });
  const seen = new Set(state.logs.map(l => l.id));
  const logs = state.logs.concat(data.logs.filter(l => l && l.id && !seen.has(l.id) && T[l.tr] && Array.isArray(l.sets))).sort((a, b) => a.t - b.t);
  const added = logs.length - state.logs.length;
  const have = new Set((state.done || []).map(d => d.tr + ":" + d.st));
  const done = (state.done || []).concat((Array.isArray(data.done) ? data.done : []).filter(d => d && T[d.tr] && !have.has(d.tr + ":" + d.st))).sort((a, b) => a.t - b.t);
  state = { ...state, levels, logs: trimLogs(logs), done, routine: state.routine.length ? state.routine : (data.routine || state.routine), plan: state.plan || data.plan || null,
    train: state.train || data.train || null, skips: { ...(data.skips || {}), ...(state.skips || {}) },
    passes: state.passes || data.passes || [], fuel: { ...(data.fuel || {}), ...(state.fuel || {}) } };
  save(); xpCheck(true);
  return added;
}
let backupOpen = false, backupMsg = "";
function backupHTML() {
  return `<div class="backup">
    <div class="backup-h"><p class="h4">Backup &amp; restore</p><span class="note">Move your progress to another version of Skill Ladder or a new phone.</span></div>
    <div class="row"><button type="button" class="btn alt" data-backup="copy">Copy backup</button>
      <button type="button" class="btn alt" data-backup="open" aria-expanded="${backupOpen}">Restore from backup</button></div>
    <textarea id="backup-out" class="backup-text" readonly hidden aria-label="Your backup code"></textarea>
    ${backupOpen ? `<div class="backup-in"><label for="backup-in" class="note">Paste a backup code from the other version, then tap Restore. Your current progress is kept and combined with it.</label>
      <textarea id="backup-in" class="backup-text" placeholder="SKILLLADDER1:…"></textarea>
      <div class="row"><button type="button" class="btn go" data-backup="restore">Restore</button><button type="button" class="btn alt" data-backup="close">Cancel</button></div></div>` : ""}
    ${backupMsg ? `<p class="note ${backupMsg.startsWith("!") ? "bad" : "ok"}">${esc(backupMsg.replace(/^!/, ""))}</p>` : ""}
  </div>`;
}
function backupClick(a) {
  if (a === "copy") {
    const code = makeBackup(), out = document.getElementById("backup-out");
    const fallback = () => { out.hidden = false; out.value = code; out.focus(); out.select(); backupMsg = "Copy the code below (it's selected), then paste it into the other version."; showMsg(); };
    try { navigator.clipboard.writeText(code).then(() => { backupMsg = `Backup copied: ${Object.keys(state.levels).length} ladders and ${state.logs.length} logged sessions. Paste it into the other version's Restore box.`; showMsg(); }, fallback); }
    catch (e) { fallback(); }
    return;
  }
  if (a === "open") { backupOpen = !backupOpen; backupMsg = ""; return render(); }
  if (a === "close") { backupOpen = false; backupMsg = ""; return render(); }
  if (a === "restore") {
    try {
      const added = mergeBackup(readBackup(document.getElementById("backup-in").value));
      backupOpen = false; backupMsg = `Restored. Added ${added} logged session${added === 1 ? "" : "s"} and updated your levels.`;
    } catch (e) { backupMsg = "!" + (e && e.message && !/atob|JSON|URI/i.test(e.message) ? e.message : "That code couldn't be read. Copy the whole backup again and paste it."); }
    return render();
  }
}
function showMsg() {
  const el = document.querySelector(".backup"); if (!el) return;
  let p = el.querySelector("p.note.ok, p.note.bad");
  if (!p) { p = document.createElement("p"); el.appendChild(p); }
  p.className = "note ok"; p.textContent = backupMsg;
}
// This week (from Monday) next to last week: days, sets, reps, hold time and steps mastered
function weekSummary() {
  const start = startOfDay(Date.now()) - todayIdx() * 864e5, prevStart = start - 7 * 864e5;
  const tally = (a, b) => {
    const ls = state.logs.filter(l => l.t >= a && l.t < b && T[l.tr] && T[l.tr].steps[l.st]);
    let reps = 0, secs = 0;
    ls.forEach(l => { const sum = l.sets.reduce((n, v) => n + v, 0); if (isTime(T[l.tr].steps[l.st][3])) secs += sum; else reps += sum; });
    return { days: new Set(ls.map(l => startOfDay(l.t))).size, sets: ls.reduce((n, l) => n + l.sets.length, 0), reps, secs,
      steps: (state.done || []).filter(d => d.t >= a && d.t < b).length };
  };
  const now = tally(start, Infinity), prev = tally(prevStart, start), X = xpState();
  now.xp = Math.max(0, X.week); prev.xp = Math.max(0, X.lastWeek);
  const fmtS = s => s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
  const tile = (label, k, fmt = String) => {
    const d = now[k] - prev[k], [one, many] = label.split("|");
    return `<div class="wk-tile"><b>${fmt(now[k])}</b><span>${now[k] === 1 ? one : many ?? one}</span><i class="${d > 0 ? "up" : d < 0 ? "down" : ""}">${d === 0 ? "same as last week" : `${d > 0 ? "+" : "−"}${fmt(Math.abs(d))} vs last week`}</i></div>`;
  };
  return `<div class="wk"><p class="h4">This week</p><div class="wk-grid">
    ${tile("day trained|days trained", "days")}${tile("set|sets", "sets")}${tile("rep|reps", "reps")}${tile("time in holds", "secs", fmtS)}${tile("step mastered|steps mastered", "steps")}${tile("XP earned", "xp")}</div></div>`;
}
function renderLog() {
  let html = weekSummary() + strengthCheck() + trophyShelf() + heatmap();
  if (!state.logs.length) { $("log").innerHTML = html + `<div class="empty">No sessions yet. Log sets from a skill or from today's workout and they show up here.</div>` + backupHTML(); return; }
  const byDay = {};
  [...state.logs].sort((a, b) => b.t - a.t).slice(0, 150).forEach(l => (byDay[dayKey(l.t)] ||= []).push(l));
  html += Object.entries(byDay).map(([d, ls]) => `<div class="day"><h3>${esc(d)}</h3>${ls.map(l => {
    const t = T[l.tr]; if (!t || !t.steps[l.st]) return "";
    const s = step(l.tr, l.st), ok = hitTarget(l.tr, l.st, l.sets);
    return `<div class="entry g-${t.group}"><span class="bar"></span><div class="what"><b>${esc(s.name)}</b><span>${esc(t.name)} · target ${fmtTarget(s)} ${UNIT_SHORT[s.unit]}</span></div>
      ${logEditing === l.id
        ? `<div class="vals edit" data-logbox="${l.id}">${l.sets.map((v, k) => `<input type="number" inputmode="numeric" min="0" value="${v}" aria-label="Set ${k + 1}">`).join("")}<input type="number" inputmode="numeric" min="0" placeholder="+" aria-label="Add a set"></div>
          <span class="logbtns"><button class="x" data-logsave="${l.id}">Save</button><button class="x" data-logcancel>Cancel</button></span>`
        : `<button type="button" class="vals tapedit ${ok ? "hit" : ""}" data-logedit="${l.id}" aria-label="Edit sets: ${l.sets.join(", ")}">${l.sets.join(" · ")}${ok ? " ✓" : ""}</button>
          <span class="logbtns"><button class="x${armed === l.id ? " arm" : ""}" data-del="${l.id}">${armed === l.id ? "Delete?" : "Remove"}</button></span>`}</div>`;
  }).join("")}</div>`).join("");
  html += backupHTML();
  html += `<div class="danger"><button class="btn alt" data-reset>${armed === "reset" ? "Tap again to erase all progress and logs" : "Reset all progress"}</button></div>`;
  $("log").innerHTML = html;
}

// ---- Celebration
function celebrate(tid, i, gain) {
  const t = T[tid], colors = ["var(--push)","var(--pull)","var(--core)","var(--legs)","var(--balance)"];
  const bits = Array.from({ length: 28 }, (_, k) => {
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 160;
    return `<i style="background:${colors[k % 5]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--r:${Math.random() * 720}deg"></i>`;
  }).join("");
  $("party-host").innerHTML = `<div class="party g-${t.group}" role="status">${bits}<div class="party-card">${fig(tid)}
    <span class="k">Step mastered</span><b>${esc(step(tid, i).name)}</b><span class="xp">+${gain} XP</span>
    ${i + 1 < t.steps.length ? `<span class="note" style="color:inherit;opacity:.75">Next up: ${esc(step(tid, i + 1).name)}</span>` : `<span class="note" style="color:inherit;opacity:.75">${esc(t.name)} ladder complete</span>`}</div></div>`;
  const el = $("party-host").firstChild;
  setTimeout(() => el && el.classList.add("out"), 2200);
  setTimeout(() => { $("party-host").innerHTML = ""; }, 2550);
}
function master(tid, i) {
  const gain = masterGain(tid, i);
  state.levels = { ...state.levels, [tid]: i + 1 }; justHit = null;
  state.done = [...(state.done || []), { t: Date.now(), tr: tid, st: i }].slice(-300);
  save(); celebrate(tid, i, gain);
}
// waits for a mastery card that is still showing
function levelUp(n, prev = n - 1) {
  queueParty(`<span class="k">Level up</span><b>Level ${n}</b>
    <span class="note" style="color:inherit;opacity:.75">${esc(rankInfo().name)} · next level in ${athleteLevel(xpState().x).need} XP</span>`);
  // crossing a stage: Rep shows off the new body
  const s = repStage(n);
  if (s > repStage(prev)) queueParty(`<span class="k">Rep got stronger!</span>${repSvg("flex", "rep rep-glow", s)}<b>${REP_STAGES[s][1]} Rep</b>
    <span class="note" style="color:inherit;opacity:.75">${s + 1 < REP_STAGES.length ? `Next glow-up at level ${REP_STAGES[s + 1][0]}` : "Maximum gains reached"}</span>`, true);
}
// level-ups, trophies and challenges take turns, after any mastery card that is still showing
let partyQ = [];
function queueParty(inner, own) { partyQ.push({ inner, own }); if (partyQ.length === 1) setTimeout(nextParty, $("party-host").innerHTML ? 2600 : 0); }
function nextParty() {
  if (!partyQ.length) return;
  $("party-host").innerHTML = `<div class="party" role="status"><div class="party-card">${partyQ[0].own ? "" : repSvg("flex", "rep rep-party")}${partyQ[0].inner}</div></div>`;
  const el = $("party-host").firstChild;
  setTimeout(() => el && el.classList.add("out"), 2200);
  setTimeout(() => { if ($("party-host").firstChild === el) $("party-host").innerHTML = ""; partyQ.shift(); nextParty(); }, 2550);
}

// ---- Guided exercise mode
let fo = null, foTick = null, wake = null;
const isTime = u => u === "s" || u === "ss";
const RING_W = 270;
function lockWake() { try { navigator.wakeLock && navigator.wakeLock.request("screen").then(w => { wake = w; }).catch(() => {}); } catch (e) {} }
// The running session is saved on every change, so closing the app or switching away never loses it
const SESSION_KEY = "skill-ladder-session";
function saveFo() { try { fo ? localStorage.setItem(SESSION_KEY, JSON.stringify(fo)) : localStorage.removeItem(SESSION_KEY); } catch (e) {} }
function logSession(tid, i, sets) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  state.logs = [...state.logs, { id, t: Date.now(), tr: tid, st: i, sets: sets.slice() }];
  state.logs = trimLogs(state.logs);
  save();
  return id;
}
// keep a saved session's log entry in step with edits made afterwards
function syncLogged() {
  if (!fo || !fo.loggedId) return;
  state.logs = fo.sets.length ? state.logs.map(l => l.id === fo.loggedId ? { ...l, sets: fo.sets.slice() } : l) : state.logs.filter(l => l.id !== fo.loggedId);
  if (!fo.sets.length) fo.loggedId = null;
  fo.hit = hitTarget(fo.tid, fo.i, fo.sets);
  save();
}
function toast(msg) {
  const el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = msg;
  document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
}
function startFocus(tid, i) {
  // same exercise already running: just bring it back
  if (fo && fo.tid === tid && fo.i === i) { fo.min = false; document.body.style.overflow = "hidden"; lockWake(); return renderFocus(); }
  // another exercise in progress: keep its sets by saving them to the log first
  if (fo && fo.sets.length && fo.phase !== "saved") { logSession(fo.tid, fo.i, fo.sets); toast(`Saved ${fo.sets.length} set${fo.sets.length === 1 ? "" : "s"} of ${step(fo.tid, fo.i).name} to your log`); }
  fo = { tid, i, aim: nextTarget(tid, i), sets: [], cur: 0, phase: "work", running: false, t0: 0, acc: 0, beeped: false, restDur: 90, restStart: 0, arm: false, hit: false, min: false, started: Date.now(), xp0: xpState().x, q0: stepQ(tid, i) };
  sel = null; renderPanel(); clock = { mode:null }; clearInterval(tick);
  document.body.style.overflow = "hidden"; lockWake(); renderFocus();
  clearInterval(foTick); foTick = setInterval(focusTick, 200);
}
function exitFocus() {
  if (fo && fo.xp0 != null) xpToast(fo.xp0, fo.q0, fo.tid, fo.i);
  fo = null; saveFo(); clearInterval(foTick); try { wake && wake.release(); } catch (e) {} wake = null;
  $("focus-host").innerHTML = ""; document.body.style.overflow = ""; render();
}
function pillStatus() {
  const s = step(fo.tid, fo.i), n = fo.sets.length;
  if (fo.phase === "rest") return `Resting · ${mmss(restLeft())} · next set ${n + 1} of ${s.sets}`;
  if (fo.phase === "work" && fo.running) return `Holding · ${mmss(elapsed())} · set ${n + 1} of ${Math.max(s.sets, n + 1)}`;
  if (fo.phase === "done") return `${n} sets done · tap to save`;
  if (fo.phase === "saved") return "Saved · tap to finish";
  return `Set ${n + 1} of ${Math.max(s.sets, n + 1)}${fo.cur ? ` · ${fo.cur} reps so far` : ""}`;
}
const elapsed = () => Math.floor((fo.acc + (fo.running ? Date.now() - fo.t0 : 0)) / 1000);
const restLeft = () => Math.max(0, Math.ceil((fo.restStart + fo.restDur * 1000 - Date.now()) / 1000));
function focusRing(pct, color = "#F2F5F3") { return ringSvg(Math.max(0, Math.min(1, pct)), RING_W, 12, color, "rgba(255,255,255,.14)"); }
function focusTick() {
  if (!fo) return;
  const s = step(fo.tid, fo.i);
  if (fo.min) {
    if (fo.phase === "work" && fo.running && !fo.beeped && elapsed() >= s.target) { fo.beeped = true; beep(); saveFo(); }
    if (fo.phase === "rest" && restLeft() <= 0) { restOver(`Next: set ${fo.sets.length + 1} of ${step(fo.tid, fo.i).name}.`); fo.phase = "work"; return renderFocus(); }
    const p = document.querySelector(".f-pill-status"); if (p) p.textContent = pillStatus();
    return;
  }
  if (fo.phase === "work" && fo.running) {
    const e = elapsed();
    if (!fo.beeped && e >= s.target) { fo.beeped = true; beep(); }
    const b = document.querySelector(".f-num b"), r = document.querySelector(".f-ring");
    if (b) b.textContent = mmss(e);
    updateXpLive();
    if (r) r.firstElementChild.outerHTML = focusRing(e / s.target, e >= s.target ? "#7BE0A4" : "#F2F5F3");
  }
  if (fo.phase === "rest") {
    const left = restLeft();
    if (left <= 0) { restOver(`Next: set ${fo.sets.length + 1} of ${step(fo.tid, fo.i).name}.`); fo.phase = "work"; return renderFocus(); }
    const b = document.querySelector(".f-num b"), r = document.querySelector(".f-ring");
    if (b) b.textContent = mmss(left);
    if (r) r.firstElementChild.outerHTML = focusRing(left / fo.restDur);
  }
}
function focusFig() { return figStep(fo.tid, fo.i, "fig f-fig" + (SP[fo.tid][fo.i].B ? "" : " still")); }
function renderFocus() {
  if (!fo) return;
  saveFo();
  const t = T[fo.tid], s = step(fo.tid, fo.i), timed = isTime(s.unit), n = fo.sets.length;
  if (fo.min) {
    // minimized: a floating bar that keeps the session running while you look around
    $("focus-host").innerHTML = `<button class="f-pill g-${t.group}" data-f="resume" aria-label="Resume ${esc(s.name)} session">
      ${figStep(fo.tid, fo.i, "fig", false)}<span class="f-pill-text"><b>${esc(s.name)}</b><span class="f-pill-status">${pillStatus()}</span></span><span class="f-pill-go">Resume</span></button>`;
    document.body.style.overflow = "";
    return;
  }
  document.body.style.overflow = "hidden";
  const side = s.unit === "rs" || s.unit === "ss" ? " per side" : "";
  const pills = Array.from({ length: Math.max(s.sets, n + (fo.phase === "work" ? 1 : 0)) }, (_, k) =>
    k < n ? `<button type="button" class="d${fo.sets[k] >= s.target ? " hit" : ""}" data-f="editset" data-k="${k}" aria-label="Edit set ${k + 1}: ${fo.sets[k]}">${fo.sets[k]}</button>` : `<i class="${k === n && fo.phase === "work" ? "c" : ""}">${k + 1}</i>`).join("");
  const setLbl = fo.phase === "work" ? `Set ${n + 1} of ${Math.max(s.sets, n + 1)}` : fo.phase === "rest" ? `Rest · ${n} of ${s.sets} done` : `${n} sets`;
  let mid = "";
  const aimV = fo.aim && fo.aim.goal[n], aim = aimV ? `<p class="f-hint f-aim">Aim for <b>${aimV}${timed ? "s" : " reps"}</b> this set${fo.aim.last[n] != null ? ` · last time ${fo.aim.last[n]}${timed ? "s" : ""}` : ""}</p>` : "";
  if (fo.phase === "work") {
    if (timed) {
      const e = elapsed();
      mid = `<h2 class="f-name">${esc(s.name)}</h2>${focusFig()}
        <button class="f-ring" data-f="go" aria-label="${fo.running ? "Stop hold" : "Start hold"}">${focusRing(e / s.target, e >= s.target ? "#7BE0A4" : "#F2F5F3")}
          <span class="f-num"><b>${mmss(e)}</b><span>Target ${s.target}s${side}</span></span></button>
        <p class="f-hint">${fo.running ? "Tap the ring or Stop when you come down" : e ? "Adjust if needed, then finish the set" : "Get in position, then tap Start"}</p>
        ${aim}<p class="f-hint f-xp">${xpLive()}</p><div class="f-sets">${pills}</div>
        <div class="f-ctrl">
          ${fo.running ? "" : `<button class="f-round" data-f="tminus" aria-label="Minus one second">−</button>`}
          ${fo.running ? `<button class="f-main" data-f="go">Stop</button>`
            : e ? `<button class="f-main go" data-f="done">Finish set</button>` : `<button class="f-main go" data-f="go">Start hold</button>`}
          ${fo.running ? "" : `<button class="f-round" data-f="tplus" aria-label="Plus one second">+</button>`}
        </div>
        ${!fo.running && e ? `<button class="f-alt" data-f="go">Resume timer</button>` : ""}`;
    } else {
      const lo = Math.max(1, s.target - 4), quick = Array.from({ length: 7 }, (_, k) => lo + k);
      mid = `<h2 class="f-name">${esc(s.name)}</h2>
        <button class="f-tapzone" data-f="plus" aria-label="Count a rep. ${fo.cur} of ${s.target} so far">
          ${focusFig()}
          <span class="f-ring">${focusRing(fo.cur / s.target, fo.cur >= s.target ? "#7BE0A4" : "#F2F5F3")}
            <span class="f-num"><b>${fo.cur}</b><span>of ${s.target} reps${side}</span></span></span>
          <span class="f-hint">Tap anywhere here after each rep</span>
        </button>
        ${aim}<p class="f-hint f-xp">${xpLive()}</p><div class="f-sets">${pills}</div>
        <div class="f-ctrl">
          <button class="f-round" data-f="minus" aria-label="Remove a rep">−</button>
          <button class="f-main go" data-f="done"${fo.cur ? "" : " disabled"}>${fo.cur ? `Finish set · ${fo.cur} reps` : "Finish set"}</button>
          <button class="f-round" data-f="plus" aria-label="Add a rep">+</button>
        </div>
        <div class="f-quick"><span>Or tap how many you did</span>
          <div class="f-chips">${quick.map(n => `<button data-f="quick" data-v="${n}" class="${n === s.target ? "on" : ""}">${n}</button>`).join("")}</div></div>`;
    }
  } else if (fo.phase === "rest") {
    const left = restLeft();
    mid = `<h2 class="f-name">Rest</h2>
      <div class="f-ring" role="timer">${focusRing(left / fo.restDur)}<span class="f-num"><b>${mmss(left)}</b><span>Next: set ${n + 1} · ${s.target}${timed ? "s" : " reps"}${side}</span></span></div>
      <div class="f-sets">${pills}</div>
      <div class="f-chips">${[60, 90, 120, 180].map(d => `<button data-f="rest" data-d="${d}" class="${fo.restDur === d ? "on" : ""}">${d}s</button>`).join("")}<button data-f="rest30">+30s</button></div>
      <div class="f-ctrl"><button class="f-main" data-f="skip">Start next set</button></div>
      <button class="f-alt" data-g="open" data-rest="1">Play a game while you rest</button>
      <button class="f-alt" data-f="undo">Undo last set (${fo.sets[fo.sets.length - 1]}${timed ? "s" : ""})</button>
      ${canNotify() && Notification.permission === "default" ? `<button class="f-alt" data-f="notify">Alert me when rest ends, even if I switch apps</button>` : ""}`;
  } else if (fo.phase === "done") {
    const hit = hitTarget(fo.tid, fo.i, fo.sets);
    mid = `${focusFig()}<h2 class="f-name">${hit ? "Target hit" : "Session done"}</h2>
      <div class="f-sets">${pills}</div>
      <p class="f-msg ${hit ? "ok" : ""}">${hit ? `Every set reached ${s.target}${timed ? "s" : ""}. Save it and you can mark this step as mastered.` : (() => {
        const shorts = [...fo.sets].sort((a, b) => b - a).slice(0, s.sets).filter(v => v < s.target).map(v => s.target - v);
        const missing = Math.max(0, s.sets - fo.sets.length);
        return `To master: ${requirement(s).replace(/<\/?b>/g, "")} ${shorts.length ? `Today you were short by ${shorts.join(", ")}${timed ? "s" : " reps"}.` : ""}${missing ? ` ${missing} more set${missing === 1 ? "" : "s"} needed.` : ""}`;
      })()}</p>
      <p class="f-hint f-xp">${xpLive()}</p>
      <div class="f-ctrl"><button class="f-main go" data-f="save">Save to log</button></div>
      <button class="f-alt" data-f="more">Add another set</button>`;
  } else if (fo.phase === "saved") {
    const canMaster = fo.hit && statusOf(fo.tid, fo.i) === "cur";
    mid = `${focusFig()}<h2 class="f-name">Saved</h2>
      <div class="f-sets">${pills}</div>
      <p class="f-msg ${canMaster ? "ok" : ""}">${canMaster ? `Ready to move up to ${fo.i + 1 < t.steps.length ? esc(step(fo.tid, fo.i + 1).name) : "the top of the ladder"}?` : "Logged. See it in your training log."}</p>
      <div class="f-ctrl">${canMaster ? `<button class="f-main go" data-f="master">Mark as mastered · +${masterGain(fo.tid, fo.i)} XP</button>` : `<button class="f-main" data-f="close">Done</button>`}</div>
      ${canMaster ? `<button class="f-alt" data-f="close">Not yet</button>` : ""}`;
  }
  const unsaved = fo.sets.length && fo.phase !== "saved";
  const fresh = !document.querySelector(".focus");
  $("focus-host").innerHTML = `<div class="focus g-${t.group}${fresh ? " enter" : ""}" role="dialog" aria-label="${esc(s.name)} session">
    <div class="f-top"><button class="f-x" data-f="min" aria-label="Minimize, keep the session running" title="Minimize"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button class="f-x${fo.arm ? " arm" : ""}" data-f="exit" aria-label="End session">${fo.arm ? "Discard sets?" : "✕"}</button>
      <div class="f-eyebrow">${esc(t.name)}<br>Step ${fo.i + 1} of ${t.steps.length}</div>
      <button class="f-cuebtn" data-f="cues" aria-expanded="${!!fo.cues}">Cues</button><span class="f-setlbl">${setLbl}</span>
      ${fo.cues ? `<div class="f-cuebox" role="region" aria-label="Form cues"><p>Form cues</p><ol>${s.cues.map(c => `<li>${esc(c)}</li>`).join("")}</ol>
        <a class="f-watch" href="${watchUrl(s.name)}" target="_blank" rel="noopener">${PLAY}Watch how on YouTube</a></div>` : ""}</div>
    <div class="f-inner">${mid}</div>
    ${sheetHTML(s, timed, n)}
  </div>`;
  if (!unsaved) fo.arm = false;
}
function repTick(hitTarget) {
  if (hitTarget) return beep();
  try { unlockAudio(); if (audioCtx) tone(1500, audioCtx.currentTime + .01, .07, .18); } catch (e) {}
  try { navigator.vibrate && navigator.vibrate(18); } catch (e) {}
}
function sheetHTML(s, timed, n) {
  const u = timed ? "s" : " reps", side = isSide(s.unit) ? " per side" : "";
  const stepper = (v, minus, plus) => `<div class="sh-num"><button type="button" class="f-round" data-f="${minus}" aria-label="Less">−</button>
    <b>${v}<small>${u}${side}</small></b><button type="button" class="f-round" data-f="${plus}" aria-label="More">+</button></div>`;
  if (fo.pending != null) return `<div class="f-scrim"></div><div class="f-sheet" role="dialog" aria-label="Confirm set">
    <p class="sh-k">Set ${n + 1} of ${Math.max(s.sets, n + 1)}</p><h3>Did you do this set?</h3>
    ${stepper(fo.pending, "pend-minus", "pend-plus")}
    <p class="sh-note">${fo.pending >= s.target ? "That hits the target." : `Target is ${s.target}${u}.`} Change the number if it's not right.</p>
    <div class="sh-row"><button type="button" class="f-main go" data-f="pend-ok"${fo.pending ? "" : " disabled"}>Yes, log ${fo.pending}${u}</button>
      <button type="button" class="f-alt" data-f="pend-cancel">Not yet</button></div></div>`;
  if (fo.edit != null) return `<div class="f-scrim" data-f="edit-cancel"></div><div class="f-sheet" role="dialog" aria-label="Edit set">
    <p class="sh-k">${fo.loggedId ? "Already saved · changes update your log" : "Finished set"}</p><h3>Edit set ${fo.edit + 1}</h3>
    ${stepper(fo.editV, "edit-minus", "edit-plus")}
    <div class="sh-row"><button type="button" class="f-main go" data-f="edit-save"${fo.editV ? "" : " disabled"}>Save</button>
      <button type="button" class="f-alt" data-f="edit-cancel">Cancel</button></div>
    <button type="button" class="sh-del" data-f="edit-del">${fo.delArm ? "Tap again to erase this set" : "Erase this set"}</button></div>`;
  return "";
}
function updateReps() {
  const s = step(fo.tid, fo.i), hit = fo.cur >= s.target;
  const b = document.querySelector(".f-num b"), ring = document.querySelector(".f-tapzone .f-ring"), fin = document.querySelector('.focus [data-f="done"]');
  if (b) b.textContent = fo.cur;
  if (ring) ring.firstElementChild.outerHTML = focusRing(fo.cur / s.target, hit ? "#7BE0A4" : "#F2F5F3");
  if (fin) { fin.disabled = !fo.cur; fin.textContent = fo.cur ? `Finish set · ${fo.cur} reps` : "Finish set"; }
  const z = document.querySelector(".f-tapzone"); if (z) z.setAttribute("aria-label", `Count a rep. ${fo.cur} of ${s.target} so far`);
  updateXpLive();
  saveFo();
}
// update the open panel's number in place
function updateSheet() {
  const s = step(fo.tid, fo.i), timed = isTime(s.unit), u = timed ? "s" : " reps";
  const v = fo.pending != null ? fo.pending : fo.editV;
  const num = document.querySelector(".sh-num b"); if (num) num.firstChild.textContent = v;
  const ok = document.querySelector('[data-f="pend-ok"], [data-f="edit-save"]');
  if (ok) { ok.disabled = !v; if (fo.pending != null) ok.textContent = `Yes, log ${v}${u}`; }
  const note = document.querySelector(".sh-note");
  if (note) note.textContent = `${v >= s.target ? "That hits the target." : `Target is ${s.target}${u}.`} Change the number if it's not right.`;
  saveFo();
}
let sheetClosing = false;
function focusAction(a, el) {
  const s = step(fo.tid, fo.i);
  // closing the panel: let it slide away, then apply the choice
  const closes = ["pend-ok", "pend-cancel", "edit-save", "edit-cancel"].includes(a) || (a === "edit-del" && fo.delArm);
  if (closes && !sheetClosing) {
    const sh = document.querySelector(".f-sheet");
    if (sh) {
      if (sh.classList.contains("leaving")) return;
      sh.classList.add("leaving"); document.querySelector(".f-scrim")?.classList.add("leaving");
      setTimeout(() => { sheetClosing = true; try { if (fo) focusAction(a, el); } finally { sheetClosing = false; } }, 170);
      return;
    }
  }
  if (a !== "exit") fo.arm = false;
  switch (a) {
    case "plus": fo.cur++; repTick(fo.cur === s.target); return updateReps();
    case "minus": fo.cur = Math.max(0, fo.cur - 1); return updateReps();
    case "quick": fo.cur = +el.dataset.v; fo.pending = fo.cur; break;
    case "undo": { const v = fo.sets.pop(); if (v == null) break; if (isTime(s.unit)) fo.acc = v * 1000; else fo.cur = v; fo.phase = "work"; break; }
    case "go":
      if (fo.running) { fo.acc += Date.now() - fo.t0; fo.running = false; }
      else { fo.t0 = Date.now(); fo.running = true; }
      break;
    case "tminus": fo.acc = Math.max(0, fo.acc - 1000); break;
    case "tplus": fo.acc += 1000; break;
    case "done": {
      if (fo.running) { fo.acc += Date.now() - fo.t0; fo.running = false; }
      const v = isTime(s.unit) ? Math.floor(fo.acc / 1000) : fo.cur;
      if (!v) break;
      fo.pending = v;   // ask first; nothing is recorded until confirmed
      break;
    }
    case "pend-minus": fo.pending = Math.max(0, fo.pending - 1); return updateSheet();
    case "pend-plus": fo.pending++; return updateSheet();
    case "pend-cancel": if (isTime(s.unit)) fo.acc = fo.pending * 1000; else fo.cur = fo.pending; fo.pending = null; break;
    case "pend-ok": {
      const v = fo.pending; fo.pending = null; if (!v) break;
      fo.sets.push(v); fo.cur = 0; fo.acc = 0; fo.beeped = false;
      if (fo.sets.length >= s.sets) fo.phase = "done";
      else { fo.phase = "rest"; fo.restStart = Date.now(); }
      break;
    }
    case "editset": fo.edit = +el.dataset.k; fo.editV = fo.sets[fo.edit]; fo.delArm = false; break;
    case "edit-minus": fo.editV = Math.max(0, fo.editV - 1); return updateSheet();
    case "edit-plus": fo.editV++; return updateSheet();
    case "edit-cancel": fo.edit = null; fo.delArm = false; break;
    case "edit-save": if (fo.editV) { fo.sets[fo.edit] = fo.editV; syncLogged(); } fo.edit = null; break;
    case "edit-del":
      if (!fo.delArm) { fo.delArm = true; break; }
      fo.sets.splice(fo.edit, 1); fo.edit = null; fo.delArm = false;
      if (fo.phase === "done" && fo.sets.length < s.sets) fo.phase = "work";
      syncLogged();
      break;
    case "rest": fo.restDur = +el.dataset.d; break;
    case "rest30": fo.restDur += 30; break;
    case "skip": case "more": fo.phase = "work"; break;
    case "save":
      fo.loggedId = logSession(fo.tid, fo.i, fo.sets);
      fo.hit = hitTarget(fo.tid, fo.i, fo.sets); fo.phase = "saved";
      break;
    case "min": fo.min = true; renderFocus(); return render();
    case "resume": fo.min = false; lockWake(); break;
    case "cues": fo.cues = !fo.cues; break;
    case "notify": try { Notification.requestPermission().then(() => renderFocus()); } catch (e) {} return;
    case "master": { const { tid, i } = fo; exitFocus(); master(tid, i); return render(); }
    case "close": return exitFocus();
    case "exit":
      if (fo.sets.length && fo.phase !== "saved" && !fo.arm) { fo.arm = true; break; }
      return exitFocus();
  }
  renderFocus();
}

// ---- Warm-up, cool-down and Find my level: full-screen flows with the guided-mode look
// Drills: [name, seconds, cue, stick figure as [ladder, step]]
const DRILLS = {
  arms: ["Arm circles", 30, "Big, slow circles, forwards then backwards"],
  wrists: ["Wrist circles and rocks", 45, "Circle both ways, then rock gently on hands and knees, fingers forward, then back"],
  scapPush: ["Scapular push-ups", 30, "Arms straight in a plank; let the chest sink between the shoulders, then push it away", ["push", 3]],
  wallPush: ["Easy wall push-ups", 30, "Slow and smooth through the full range", ["push", 0]],
  hang: ["Dead hang", 20, "Relax into the bar and breathe", ["pull", 0]],
  scapPull: ["Scapular pulls", 30, "From a hang, pull the shoulders down without bending the arms", ["pull", 1]],
  ytw: ["Prone Y-T-W raises", 40, "Lie face down; lift the arms into a Y, a T, then a W, squeezing the shoulder blades"],
  hollow: ["Hollow body hold", 20, "Lower back pressed into the floor", ["lsit", 0]],
  squat: ["Bodyweight squats", 30, "Easy pace, full depth", ["legs", 1]],
  glute: ["Glute bridges", 30, "Drive through the heels and squeeze at the top", ["nordic", 0]],
  chest: ["Doorway chest stretch", 40, "Forearm on a door frame, step through until the chest opens; switch sides halfway"],
  lats: ["Lat stretch", 40, "Hold a rail or door frame with straight arms and sink the hips back"],
  wristStretch: ["Wrist stretch", 40, "Kneel, palms down with fingers toward the knees and lean back gently; then flip the hands over"],
  fold: ["Seated forward fold", 40, "Legs straight, reach for the toes and breathe slowly", ["pike", 1]],
  hip: ["Hip flexor stretch", 40, "Half-kneeling lunge, tuck the hips under and lean forward; switch sides halfway"],
  puppy: ["Puppy pose", 40, "Hips over the knees, walk the hands forward and sink the chest", ["shoulder", 1]],
  child: ["Child's pose", 40, "Knees wide, arms long, sink the hips to the heels and breathe"],
};
// the drills today's ladders need: wrists and shoulder blades for pushing and balance, a hang for pulling, and so on
function drillsFor(kind, ids) {
  if (!ids.length) ids = TRACKS.filter(t => !t.mob).map(t => t.id);
  const g = new Set(ids.map(id => T[id] && T[id].group)), has = (...x) => ids.some(id => x.includes(id));
  const pushy = g.has("Push") || g.has("Balance") || has("lsit", "flag"), pully = g.has("Pull") || has("flag");
  const list = [];
  if (kind === "warm") {
    list.push("arms");
    if (pushy) list.push("wrists", "scapPush");
    if (pully) list.push(...(canHang(state.plan ? planEquip(state.plan) : ["bar"]) ? ["hang", "scapPull"] : ["ytw"]));
    if (g.has("Core") || g.has("Mobility")) list.push("hollow");
    if (g.has("Legs")) list.push("squat", "glute");
    if (pushy) list.push("wallPush");
    if (list.length < 4) list.push("squat", "hollow");
  } else {
    if (pushy) list.push("chest", "wristStretch");
    if (pully) list.push("lats");
    if (pushy || pully) list.push("puppy");
    if (g.has("Core") || g.has("Legs") || g.has("Mobility")) list.push("fold", "hip");
    list.push("child");
  }
  return [...new Set(list)];
}
const todayIds = () => { const p = planToday(); return p && p.length ? p.map(it => it.id) : state.routine.slice(); };
const flowMins = (kind, ids) => Math.max(1, Math.round(drillsFor(kind, ids).reduce((n, k) => n + DRILLS[k][1], 0) / 60));
let wu = null, pa = null, flowTimer = null;
function flowOpen() { document.body.style.overflow = "hidden"; lockWake(); }
function flowClose() {
  wu = null; pa = null; clearInterval(flowTimer); $("flow-host").innerHTML = "";
  if (!fo || fo.min) document.body.style.overflow = "";
  if (!fo) { try { wake && wake.release(); } catch (e) {} wake = null; }
  lockCheck();
}
function startFlow(kind, ids) {
  pa = null; wu = { kind, list: drillsFor(kind, ids), k: 0, acc: 0, t0: 0, running: false, done: false };
  flowOpen(); renderWarm();
  clearInterval(flowTimer); flowTimer = setInterval(warmTick, 200);
}
const wuLeft = () => Math.max(0, DRILLS[wu.list[wu.k]][1] - (wu.acc + (wu.running ? Date.now() - wu.t0 : 0)) / 1000);
const wuTotal = () => wuLeft() + wu.list.slice(wu.k + 1).reduce((n, k) => n + DRILLS[k][1], 0);
// each drill flows into the next with a chime, so you never have to touch the phone mid-warm-up
function warmTick() {
  if (!wu || !wu.running || wu.done) return;
  const left = wuLeft();
  if (left <= 0) { beep("hold"); return warmGo(wu.k + 1); }
  const b = document.querySelector("#flow-host .f-num b"), r = document.querySelector("#flow-host .f-ring"), tot = document.querySelector("#flow-host .f-setlbl");
  if (b) b.textContent = mmss(Math.ceil(left));
  if (r) r.firstElementChild.outerHTML = focusRing(left / DRILLS[wu.list[wu.k]][1]);
  if (tot) tot.textContent = mmss(Math.ceil(wuTotal())) + " left";
}
function warmGo(k) {
  wu.acc = 0; wu.t0 = Date.now();
  if (k >= wu.list.length) { wu.done = true; wu.running = false; } else wu.k = Math.max(0, k);
  renderWarm();
}
function renderWarm() {
  const warm = wu.kind === "warm", title = warm ? "Warm-up" : "Cool-down", tint = warm ? "Legs" : "Mobility";
  if (wu.done) {
    $("flow-host").innerHTML = `<div class="focus g-${tint}" role="dialog" aria-label="${title} done">
      <div class="f-top"><button class="f-x" data-w="close" aria-label="Close">✕</button></div>
      <div class="f-inner"><h2 class="f-name">${warm ? "Warmed up" : "All done"}</h2>
        <p class="f-msg ok">${warm ? "You're ready. Start with the first exercise on today's list." : "Nice work. That's the session finished."}</p>
        <div class="f-ctrl"><button class="f-main go" data-w="${warm ? "towork" : "close"}">${warm ? "Go to today's workout" : "Done"}</button></div></div></div>`;
    return;
  }
  const [name, dur, cue, f] = DRILLS[wu.list[wu.k]], left = wuLeft(), next = wu.list[wu.k + 1], started = wu.running || wu.acc || wu.k;
  $("flow-host").innerHTML = `<div class="focus g-${tint}" role="dialog" aria-label="${title}">
    <div class="f-top"><button class="f-x" data-w="close" aria-label="End the ${title.toLowerCase()}">✕</button>
      <div class="f-eyebrow">${title}<br>${wu.k + 1} of ${wu.list.length}</div><span class="f-setlbl" style="margin-left:auto">${mmss(Math.ceil(wuTotal()))} left</span></div>
    <div class="f-inner"><h2 class="f-name">${esc(name)}</h2>
      ${f ? figStep(f[0], f[1], "fig f-fig" + (SP[f[0]][f[1]].B ? "" : " still")) : ""}
      <button class="f-ring" data-w="pause" aria-label="${wu.running ? "Pause" : "Start"}">${focusRing(left / dur)}
        <span class="f-num"><b>${mmss(Math.ceil(left))}</b><span>${wu.running ? "Tap to pause" : started ? "Paused" : "Tap to start"}</span></span></button>
      <p class="f-hint">${esc(cue)}</p>
      <div class="f-ctrl"><button class="f-round" data-w="prev" aria-label="Previous drill"${wu.k ? "" : " disabled"}>‹</button>
        <button class="f-main${wu.running ? "" : " go"}" data-w="pause">${wu.running ? "Pause" : started ? "Resume" : "Start"}</button>
        <button class="f-round" data-w="next" aria-label="Next drill">›</button></div>
      <p class="f-hint">${next ? `Next: ${esc(DRILLS[next][0])}` : "Last one"}</p></div></div>`;
}

// Find my level: a few yes/no questions per ladder (a binary search over its steps). A ladder that an earlier
// answer leaves locked is set to the start without asking, so the whole thing takes a couple of minutes.
function startAssess() { wu = null; clearInterval(flowTimer); pa = { res: {} }; flowOpen(); assessLadder(0); }
function assessLadder(k) {
  pa.k = k; pa.end = k >= TRACKS.length;
  if (!pa.end) {
    const t = TRACKS[k], pre = t.prereq;
    if (pre && (pa.res[pre[0]] ?? lvl(pre[0])) <= pre[1]) { pa.res[t.id] = 0; return assessLadder(k + 1); }
    pa.lo = 0; pa.hi = t.steps.length;
  }
  renderAssess();
}
function assessAnswer(yes) {
  const mid = Math.ceil((pa.lo + pa.hi) / 2);
  if (yes) pa.lo = mid; else pa.hi = mid - 1;
  if (pa.lo >= pa.hi) { pa.res[TRACKS[pa.k].id] = pa.lo; return assessLadder(pa.k + 1); }
  renderAssess();
}
function renderAssess() {
  if (pa.end) {
    const rows = TRACKS.map(t => {
      const n = t.steps.length, L = pa.res[t.id] ?? lvl(t.id), was = lvl(t.id);
      return `<li class="g-${t.group}"><b>${esc(t.name)}</b><span>${L >= n ? "Ladder complete" : `Step ${L + 1} · ${esc(step(t.id, L).name)}`}</span>
        ${L !== was ? `<em>was ${was >= n ? "complete" : `step ${was + 1}`}</em>` : ""}</li>`;
    }).join("");
    $("flow-host").innerHTML = `<div class="focus g-Pull" role="dialog" aria-label="Your levels">
      <div class="f-top"><button class="f-x" data-w="close" aria-label="Close without saving">✕</button><div class="f-eyebrow">Find my level<br>Results</div></div>
      <div class="f-inner"><h2 class="f-name">Your levels</h2><p class="f-hint">Each ladder starts at the first step you can't do yet.</p>
        <ul class="pa-list">${rows}</ul>
        <div class="f-ctrl"><button class="f-main go" data-w="a-save">Save my levels</button></div>
        <button class="f-alt" data-w="close">Cancel</button></div></div>`;
    return;
  }
  const t = TRACKS[pa.k], i = Math.ceil((pa.lo + pa.hi) / 2) - 1, s = step(t.id, i);
  $("flow-host").innerHTML = `<div class="focus g-${t.group}" role="dialog" aria-label="Find my level">
    <div class="f-top"><button class="f-x" data-w="close" aria-label="Stop">✕</button>
      <div class="f-eyebrow">Find my level · ${pa.k + 1} of ${TRACKS.length}<br>${esc(t.name)}</div></div>
    <div class="f-inner"><div class="pa-bar"><i style="width:${pa.k / TRACKS.length * 100}%"></i></div>
      <h2 class="f-name">${esc(s.name)}</h2>${figStep(t.id, i, "fig f-fig" + (SP[t.id][i].B ? "" : " still"))}
      <p class="f-msg">Can you do this today, with good form?</p>
      <p class="f-hint">${requirement(s).replace(/<\/?b>/g, "")}</p>
      <div class="f-ctrl"><button class="f-main go" data-w="a-yes">Yes</button><button class="f-main" data-w="a-no">No</button></div>
      <div class="f-chips"><button data-w="a-never">I haven't trained this</button><button data-w="a-skip">Skip, keep my level</button></div></div></div>`;
}
function flowAction(a, el) {
  if (a === "warm" || a === "cool") return startFlow(a, el.dataset.ids ? el.dataset.ids.split(",") : todayIds());
  if (a === "a-start") return startAssess();
  if (a === "close") return flowClose();
  if (a === "towork") { flowClose(); view = "today"; try { localStorage.setItem("skill-ladder-view", view); history.replaceState(null, "", "#today"); } catch (x) {} window.scrollTo(0, 0); return render(); }
  if (wu) {
    if (a === "pause") { if (wu.running) { wu.acc += Date.now() - wu.t0; wu.running = false; } else { wu.t0 = Date.now(); wu.running = true; } return renderWarm(); }
    if (a === "next") return warmGo(wu.k + 1);
    if (a === "prev") return warmGo(wu.k - 1);
  }
  if (pa) {
    if (a === "a-yes" || a === "a-no") return assessAnswer(a === "a-yes");
    if (a === "a-never") { pa.res[TRACKS[pa.k].id] = 0; return assessLadder(pa.k + 1); }
    if (a === "a-skip") { pa.res[TRACKS[pa.k].id] = lvl(TRACKS[pa.k].id); return assessLadder(pa.k + 1); }
    if (a === "a-save") { state.levels = { ...state.levels, ...pa.res }; save(); xpCheck(true); flowClose(); render(); toast("Levels saved. Every ladder now starts where you are."); }
  }
}

// ---- Set boxes you've typed into but not logged yet survive re-renders and closing the app
const DRAFT_KEY = "skill-ladder-drafts";
let drafts = {};
try { drafts = JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}; } catch (e) {}
const draftKey = (f, k) => `${f.dataset.form}:${f.dataset.t}:${f.dataset.i}:${k}`;
function saveDrafts() { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts)); } catch (e) {} }
function restoreDrafts() {
  document.querySelectorAll("form[data-form]").forEach(f => f.querySelectorAll("input").forEach((inp, k) => {
    const v = drafts[draftKey(f, k)]; if (v != null && inp.value === "") inp.value = v;
  }));
}
function clearDrafts(f) { Object.keys(drafts).forEach(key => { if (key.startsWith(`${f.dataset.form}:${f.dataset.t}:${f.dataset.i}:`)) delete drafts[key]; }); saveDrafts(); }
document.addEventListener("input", e => {
  const f = e.target.closest("form[data-form]"); if (!f || e.target.tagName !== "INPUT") return;
  const k = [...f.querySelectorAll("input")].indexOf(e.target);
  if (e.target.value === "") delete drafts[draftKey(f, k)]; else drafts[draftKey(f, k)] = e.target.value;
  saveDrafts();
});
// ask the browser to keep this app's saved data even when the phone is low on space
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}

// ---- Events
document.addEventListener("click", e => {
  const el = e.target.closest("button, .scrim"); if (!el) return;
  if (el.dataset.g) return arcAction(el.dataset.g, el);
  if (el.dataset.cam) return camAction(el.dataset.cam);
  if (el.dataset.fuel) return fuelAction(el.dataset.fuel, el);
  if (el.dataset.lk) return lockAction(el.dataset.lk);
  if (el.dataset.f && fo) return focusAction(el.dataset.f, el);
  if (el.dataset.w) return flowAction(el.dataset.w, el);
  if ((el.dataset.goal || el.dataset.pdays || el.dataset.pday || el.dataset.pmin || el.dataset.pequip || el.dataset.pdayView || el.dataset.plan) && planClick(el)) return;
  if (el.dataset.focus) { const [tid, i] = el.dataset.focus.split(":"); return startFocus(tid, +i); }
  if (el.dataset.view) { view = el.dataset.view; armed = null; try { localStorage.setItem("skill-ladder-view", view); } catch (x) {} sel = wide() ? sel : null; try { history.replaceState(null, "", "#" + view); } catch (x) {} window.scrollTo(0, 0); return render(); }
  if (el.dataset.filter) { filter = el.dataset.filter; return renderTree(); }
  if (el.dataset.mode) { treeMode = el.dataset.mode; try { localStorage.setItem("skill-ladder-mode", treeMode); } catch (x) {} return renderTree(); }
  if (el.dataset.zoom) { const k = el.dataset.zoom;
    if (k === "in") zoomTo(zoomGoal() * 1.25); else if (k === "out") zoomTo(zoomGoal() / 1.25);
    else if (k === "fit") fitZoom(); else zoomTo(1); return; }
  if (el.classList.contains("tn")) { sel = { t: el.dataset.t, i: +el.dataset.i }; justHit = null; markSel(); return renderPanel(); }
  if (el.dataset.ring) { const id = el.dataset.ring; filter = "All"; sel = { t: id, i: Math.min(lvl(id), T[id].steps.length - 1) }; justHit = null; renderTree(); renderPanel();
    const lane = $("lane-" + id); if (lane && wide()) lane.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  if (el.dataset.t && el.classList.contains("node")) { sel = { t: el.dataset.t, i: +el.dataset.i }; justHit = null; markSel(); return renderPanel(); }
  if (el.dataset.fill) {
    const box = document.querySelector(`[data-sets="${el.dataset.fill}"]`), vals = el.dataset.vals.split(",");
    while (box.querySelectorAll("input").length < vals.length) box.querySelector("[data-add]").click();
    box.querySelectorAll("input").forEach((inp, k) => { inp.value = vals[Math.min(k, vals.length - 1)]; inp.dispatchEvent(new Event("input", { bubbles: true })); });
    return;
  }
  if (el.dataset.add) { const box = document.querySelector(`[data-sets="${el.dataset.add}"]`), n = box.querySelectorAll("input").length;
    box.querySelector("[data-rmset]").insertAdjacentHTML("beforebegin", `<label for="${el.dataset.add}-${n}">Set ${n + 1}<input id="${el.dataset.add}-${n}" type="number" inputmode="numeric" pattern="[0-9]*" min="0"></label>`);
    box.querySelector("[data-rmset]").hidden = false;
    return box.querySelectorAll("input")[n].focus(); }
  if (el.dataset.rmset) {
    const box = document.querySelector(`[data-sets="${el.dataset.rmset}"]`), labels = box.querySelectorAll("label"), min = +el.dataset.min;
    if (labels.length > min) {
      const inp = labels[labels.length - 1].querySelector("input"), f = box.closest("form[data-form]");
      if (f) { delete drafts[draftKey(f, labels.length - 1)]; saveDrafts(); }
      labels[labels.length - 1].remove(); void inp;
    }
    el.hidden = box.querySelectorAll("label").length <= min;
    return;
  }
  const act = el.dataset.act;
  if (act === "close") { sel = null; markSel(); return renderPanel(); }
  if (act === "master") { const { t, i } = sel; master(t, i);
    if (i + 1 < T[t].steps.length) sel = { t, i: i + 1 }; return render(); }
  if (act === "jump") { state.levels = { ...state.levels, [sel.t]: sel.i }; justHit = null; save(); xpCheck(true); return render(); }
  if (el.dataset.master) { const tid = el.dataset.master; master(tid, lvl(tid)); return render(); }
  if (el.hasAttribute("data-xp")) { xpOpen = !xpOpen; return renderHero(); }
  if (el.hasAttribute("data-unlock")) { unlockK++; return renderHero(); }
  if (el.hasAttribute("data-mascot")) return repTap();
  if (el.dataset.trophy) { trophyPick = trophyPick === el.dataset.trophy ? null : el.dataset.trophy; return renderLog(); }
  if (el.dataset.open) { const id = el.dataset.open; sel = { t: id, i: Math.min(lvl(id), T[id].steps.length - 1) }; justHit = null; return renderPanel(); }
  if (el.hasAttribute("data-wreset")) return resetWorkout();
  if (el.dataset.routine) { const id = el.dataset.routine; state.routine = state.routine.includes(id) ? state.routine.filter(x => x !== id) : [...state.routine, id]; save(); renderToday(); return restoreDrafts(); }
  if (el.dataset.rest) { clock = { mode:"rest", start: Date.now(), dur: +el.dataset.rest * 1000 }; return runClock(); }
  if (el.hasAttribute("data-hold")) { clock = clock.mode === "hold" ? { mode:null } : { mode:"hold", start: Date.now() }; return runClock(); }
  if (el.hasAttribute("data-stop")) { clock = { mode:null }; return runClock(); }
  if (el.dataset.logedit) { logEditing = el.dataset.logedit; armed = null; render(); const b = document.querySelector(`[data-logbox="${logEditing}"] input`); if (b) { b.focus(); b.select(); } return; }
  if (el.hasAttribute("data-logcancel")) { logEditing = null; return render(); }
  if (el.dataset.logsave) {
    const id = el.dataset.logsave, box = document.querySelector(`[data-logbox="${id}"]`);
    const sets = [...box.querySelectorAll("input")].map(x => x.value.trim()).filter(v => v !== "").map(Number).filter(n => n > 0);
    // clearing every box erases the whole entry
    state.logs = sets.length ? state.logs.map(l => l.id === id ? { ...l, sets } : l) : state.logs.filter(l => l.id !== id);
    logEditing = null; save(); toast(sets.length ? "Sets updated" : "Entry erased"); return render();
  }
  if (el.dataset.del) { const id = el.dataset.del;
    if (armed === id) { state.logs = state.logs.filter(l => l.id !== id); armed = null; save(); } else armed = id; return render(); }
  if (el.dataset.backup) return backupClick(el.dataset.backup);
  if (el.hasAttribute("data-reset")) { if (armed === "reset") { state = blank(); armed = null; sel = null; save(); } else armed = "reset"; return render(); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && sel && !wide() && !fo) { sel = null; markSel(); renderPanel(); } });
document.addEventListener("visibilitychange", () => { if (fo && document.visibilityState === "visible") lockWake(); });

document.addEventListener("submit", e => {
  const f = e.target.closest("form[data-form]"); if (!f) return;
  e.preventDefault();
  const tid = f.dataset.t, i = +f.dataset.i;
  const sets = [...f.querySelectorAll("input")].map(x => x.value.trim()).filter(v => v !== "").map(Number).filter(n => n >= 0);
  if (!sets.length) { const first = f.querySelector("input"); first && first.focus(); return; }
  const xp0 = xpState().x, q0 = stepQ(tid, i);
  state.logs =[...state.logs, { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now(), tr: tid, st: i, sets }];
  state.logs = trimLogs(state.logs);
  justHit = hitTarget(tid, i, sets) && statusOf(tid, i) === "cur" ? { t: tid, i } : null;
  clearDrafts(f);
  save(); render(); xpToast(xp0, q0, tid, i);
});

let lastWide = wide();
window.addEventListener("resize", () => { if (wide() !== lastWide) { lastWide = wide(); if (view === "tree") renderPanel(); } });

// ---- Rep, the mascot: a little gold buddy in a sweatband who reacts to your training and tells you what's next.
// Moods: happy (default), cheer (arms up, bounces), flex (big win), sleepy (no training for 3+ days), think (tapped)
// Rep gets buffer as you level up: wider shoulders, thicker arms, then biceps, brows, abs and finally a glow
const REP_STAGES = [[1, "Sprout"], [5, "Toned"], [9, "Strong"], [14, "Buff"], [20, "Beast"]];
const repStage = (n = athleteLevel(xpState().x).n) => REP_STAGES.reduce((s, [at], k) => n >= at ? k : s, 0);
function repSvg(mood = "happy", cls = "rep", s = repStage()) {
  const w = 38 + 3 * s, y0 = 18 - 3 * s, xl = 32 - w / 2, xr = 32 + w / 2, arm = 4.5 + 2 * s, fist = 3 + .8 * s, bi = 1.8 + 1.1 * s;
  const arms = (l, r) => `<path d="${l}" style="stroke-width:${arm}"/><path d="${r}" style="stroke-width:${arm}"/>`;
  return `<svg class="${cls} m-${mood} st-${s}" viewBox="-6 -6 76 72" aria-hidden="true">
    ${s >= 4 ? `<circle class="r-aura" cx="32" cy="36" r="31"/>` : ""}
    <ellipse class="r-shadow" cx="32" cy="60" rx="${15 + 2 * s}" ry="2.5"/>
    <g class="r-body">
      <g class="r-arms-down">${arms(`M${xl + 2} 38 Q${xl - 4} 44 ${xl - 2} 51`, `M${xr - 2} 38 Q${xr + 4} 44 ${xr + 2} 51`)}
        ${s >= 1 ? `<circle cx="${xl - 3}" cy="43" r="${bi}" class="r-bi"/><circle cx="${xr + 3}" cy="43" r="${bi}" class="r-bi"/>` : ""}</g>
      <g class="r-arms-up">${arms(`M${xl + 2} 34 Q${xl - 6 - s} ${26 - s} ${xl - 3 - s} ${y0 - 2}`, `M${xr - 2} 34 Q${xr + 6 + s} ${26 - s} ${xr + 3 + s} ${y0 - 2}`)}
        <circle cx="${xl - 3 - s}" cy="${y0 - 3}" r="${fist}"/><circle cx="${xr + 3 + s}" cy="${y0 - 3}" r="${fist}"/>
        ${s >= 1 ? `<circle cx="${xl - 5.5 - s}" cy="${26 - s}" r="${bi}" class="r-bi"/><circle cx="${xr + 5.5 + s}" cy="${26 - s}" r="${bi}" class="r-bi"/>` : ""}</g>
      <rect x="${xl}" y="${y0}" width="${w}" height="${58 - y0}" rx="18" class="r-skin"/>
      ${s >= 3 ? `<path class="r-line" d="M24 52.5 q4 2 8 0 q4 2 8 0"/><path class="r-line" d="M32 53 v4"/>` : ""}
      <rect x="${xl}" y="${y0 + 7}" width="${w}" height="6" class="r-band"/><path d="M${xr - 2} ${y0 + 9} l7 -3 l-2 6 z" class="r-band"/>
      ${s >= 4 ? `<path class="r-star" d="M32 ${y0 + 7.6} l1.2 2.2 2.4.3-1.8 1.6.5 2.4-2.3-1.2-2.3 1.2.5-2.4-1.8-1.6 2.4-.3z"/>` : ""}
      ${s >= 3 ? `<path class="r-brow" d="M21 33.5 l7 1.8"/><path class="r-brow" d="M43 33.5 l-7 1.8"/>` : ""}
      <g class="r-eyes-open"><circle cx="25" cy="38" r="3.2"/><circle cx="39" cy="38" r="3.2"/><circle cx="26" cy="37" r="1" class="r-shine"/><circle cx="40" cy="37" r="1" class="r-shine"/></g>
      <g class="r-eyes-shut"><path d="M21.5 38.5 q3.5 2.5 7 0"/><path d="M35.5 38.5 q3.5 2.5 7 0"/></g>
      <g class="r-eyes-happy"><path d="M21.5 39 q3.5 -4 7 0"/><path d="M35.5 39 q3.5 -4 7 0"/></g>
      <circle cx="19" cy="45" r="3" class="r-blush"/><circle cx="45" cy="45" r="3" class="r-blush"/>
      <path class="r-mouth-smile" d="M27 46 q5 5 10 0"/>
      <path class="r-mouth-open" d="M27 45 q5 8 10 0 z"/>
      <path class="r-mouth-flat" d="M28.5 47.5 h7"/>
    </g>
    ${mood === "sleepy" ? '<g class="r-zzz"><text x="50" y="16">z</text><text x="56" y="9">z</text></g>' : ""}
  </svg>`;
}
let repLines = [], repK = 0, repTimer = 0;
function repMood() {
  const last = state.logs.reduce((m, l) => Math.max(m, l.t), 0);
  return state.logs.length && Date.now() - last > 3 * 864e5 ? "sleepy" : "happy";
}
// what Rep has to say right now, most useful first
function repTalk() {
  const out = [], F = funState(), C = F.challenge, last = state.logs.reduce((m, l) => Math.max(m, l.t), 0);
  const today = state.logs.some(l => l.t >= startOfDay(Date.now())), idle = last ? Math.floor((Date.now() - last) / 864e5) : 0;
  const N = (nextUnlock() || [])[0];
  if (!state.logs.length && !Object.keys(state.levels).length) out.push(["Hi, I'm Rep! Tap Find my level and I'll work out where you should start.", "cheer"]);
  else if (!state.logs.length) out.push(["Hi, I'm Rep! Log your first session and I'll start tracking your bests.", "cheer"]);
  if (idle >= 3) out.push([`It's been ${idle} days… my muscles are getting floppy. One short session?`, "sleepy"]);
  if (today) out.push(["Great work today! Muscles grow while you rest, so sleep well.", "flex"]);
  if (N) { const q = Math.round(stepQ(N.tid, N.i) * 100);
    out.push([q >= 70 ? `${step(N.tid, N.i).name} is ${q}% there. So close, I can feel it!` : q ? `${step(N.tid, N.i).name} is at ${q}%. Beat your best and we climb!` : `Next up: ${step(N.tid, N.i).name}. Log a set and I'll show how close you are.`, q >= 70 ? "cheer" : "happy"]); }
  out.push([C.done ? `Challenge done this week: ${C.name}. You legend!` : `This week's challenge: ${C.name}. ${C.have} of ${C.need} so far!`, C.done ? "flex" : "happy"]);
  const R = rankInfo(); out.push([`Level ${R.n}! ${R.need - R.into} XP to level ${R.n + 1}. Only better sets count, so quality beats quantity.`, "happy"]);
  const s = repStage();
  out.push([s + 1 < REP_STAGES.length ? `I'm ${REP_STAGES[s][1]} Rep right now. Reach level ${REP_STAGES[s + 1][0]} and I get even buffer!` : "Beast mode! You made me as buff as I can get.", "flex"]);
  out.push(["Tip: stop a rep or two before failure. Clean reps build skills faster.", "think"]);
  out.push(["Need a break? Rep's Arcade is on the Today tab, and you can play it during rest too.", "cheer"]);
  out.push([`${F.earned.length} of ${TROPHIES.length} trophies. The shelf is on the Log tab!`, "happy"]);
  return out;
}
function repSay(text, mood = "cheer", ms = 4200) {
  const m = $("mascot"), b = $("m-bubble"); if (!m || !b) return;
  m.innerHTML = repSvg(mood); b.textContent = text; b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
  clearTimeout(repTimer);
  repTimer = setTimeout(() => { b.classList.remove("show"); m.innerHTML = repSvg(repMood()); }, ms);
}
function repTap() {
  if (repK % (repLines.length || 1) === 0) { repLines = repTalk(); repK = 0; }
  const [t, mood] = repLines[repK % repLines.length]; repK++;
  repSay(t, mood, 5200);
}
function renderRep() { const m = $("mascot"); if (m && !$("m-bubble").classList.contains("show")) m.innerHTML = repSvg(repMood()); }

// ---- Rep's Arcade: three quick games built from the app's own drawings, so they work offline like the rest of it.
// Rep Hop (jump the gym gear; buffer Rep jumps higher), Name that move (a form quiz) and Flex reflex (reaction time).
// Opened from a rest screen, it shows the countdown and stops when rest is over.
const blip = (f, len = .08, v = .15) => { try { unlockAudio(); if (audioCtx) tone(f, audioCtx.currentTime + .01, len, v); } catch (e) {} };
const GAMES = [
  ["hop", "Rep Hop", "Tap to jump the gym gear. The buffer Rep is, the higher Rep jumps.", b => b ? `Best ${b} hops` : "No score yet"],
  ["quiz", "Name that move", "Which exercise is this? One miss ends the run.", b => b ? `Best streak ${b}` : "No score yet"],
  ["react", "Flex reflex", "Tap the moment Rep flexes. Too early doesn't count.", b => b ? `Best ${b} ms` : "No score yet"]
];
let arc = null, arcTimer = 0;
const gameBest = k => (state.games || {})[k] || 0;
// react is timed, so lower is better there
function setBest(k, v, lower) {
  const g = { ...(state.games || {}) }, old = g[k];
  if (old && (lower ? v >= old : v <= old)) return false;
  if (!v) return false;
  g[k] = v; state.games = g; save(); funCache = null; funCheck(); return true;
}
function arcOpen(fromRest) {
  arc = { fromRest: !!(fromRest && fo && fo.phase === "rest"), game: null };
  document.body.style.overflow = "hidden";
  $("arcade-host").innerHTML = `<div class="arc" role="dialog" aria-label="Rep's Arcade">
    <div class="f-top"><button class="f-x" data-g="x" aria-label="Close the arcade">${icon("close")}</button><div class="f-eyebrow" id="arc-title">Rep's Arcade</div>
      <span class="f-setlbl" id="arc-rest" style="margin-left:auto"${arc.fromRest ? "" : " hidden"}></span></div>
    <div class="arc-body" id="arc-body"></div></div>`;
  arcMenu(); clearInterval(arcTimer); arcTimer = setInterval(arcTick, 250); arcTick();
}
function arcStop() { if (!arc) return; if (arc.react) clearTimeout(arc.react.timer); arc.game = null; }
function arcClose() {
  arcStop(); arc = null; clearInterval(arcTimer); $("arcade-host").innerHTML = "";
  document.body.style.overflow = fo && !fo.min ? "hidden" : sel && !wide() ? "hidden" : "";
}
function arcTick() {
  if (!arc || !arc.fromRest) return;
  if (fo && fo.phase === "rest") { const r = $("arc-rest"); if (r) r.textContent = `Rest ${mmss(restLeft())}`; return; }
  // rest is over: stop the game and send you back to your set
  arcStop(); arc.fromRest = false; $("arc-rest").hidden = true;
  $("arc-body").innerHTML = `<div class="arc-rep big">${repSvg("flex")}</div><h2 class="f-name">Rest's over!</h2>
    <p class="f-msg">${fo ? `Next: set ${fo.sets.length + 1} of ${esc(step(fo.tid, fo.i).name)}` : "Time for your next set"}</p>
    <div class="f-ctrl"><button class="f-main go" data-g="x">Back to my set</button></div>`;
}
function arcMenu() {
  arcStop(); $("arc-title").innerHTML = "Rep's Arcade";
  $("arc-body").innerHTML = `<div class="arc-rep">${repSvg("cheer")}</div>
    <p class="f-hint">Pick a game${arc.fromRest ? " while you rest" : ""}. They all work offline.</p>
    <div class="arc-list">${GAMES.map(([k, n, d, b]) => `<button type="button" class="arc-card" data-g="${k}"><b>${n}</b><span>${d}</span><em>${b(gameBest(k))}</em></button>`).join("")}</div>`;
}
function arcAction(g, el) {
  if (g === "open") return arcOpen(el.dataset.rest === "1");
  if (!arc) return;
  if (g === "x") return arcClose();
  if (g === "menu") return arcMenu();
  if (g === "hop") return hopStart();
  if (g === "quiz") return quizStart();
  if (g === "react") return reactStart();
  if (g === "qa") return quizAnswer(el);
}

// Rep Hop: an endless runner. Gear scrolls in faster and faster; tap to jump it.
var HOP_GEAR = [
  [26, 36, `<svg viewBox="0 0 26 36"><rect x="1" y="3" width="24" height="6" rx="2" fill="#E8544E"/><rect x="3" y="3" width="3.5" height="33" fill="#CFE3EA"/><rect x="19.5" y="3" width="3.5" height="33" fill="#CFE3EA"/></svg>`],
  [44, 22, `<svg viewBox="0 0 44 22"><rect x="6" y="9" width="32" height="4" fill="#CFE3EA"/><rect x="2" y="2" width="8" height="18" rx="2" fill="#6F96FF"/><rect x="34" y="2" width="8" height="18" rx="2" fill="#6F96FF"/></svg>`],
  [28, 30, `<svg viewBox="0 0 28 30"><path d="M8 9a6 6 0 0 1 12 0" fill="none" stroke="#CFE3EA" stroke-width="3.5"/><circle cx="14" cy="19" r="11" fill="#45CFC6"/></svg>`]
];
function hopStart() {
  arcStop(); arc.game = "hop"; $("arc-title").innerHTML = "Rep's Arcade<br>Rep Hop";
  $("arc-body").innerHTML = `<div class="hop-hud"><b id="hop-n">0</b><span>Best ${gameBest("hop")}</span><button type="button" class="f-alt" data-g="menu">Games</button></div>
    <div class="hop-field" id="hop-field"><div class="hop-ground" id="hop-ground"></div><div class="hop-rep" id="hop-rep">${repSvg("happy")}</div>
      <p class="hop-msg" id="hop-msg">Tap to jump</p></div>`;
  arc.hop = { y: 0, vy: 0, obs: [], t: 0, next: 1, score: 0, run: false, over: false, last: 0, off: 0, jump: 620 + 25 * repStage() };
  $("hop-field").addEventListener("pointerdown", e => { e.preventDefault(); hopTap(); });
}
function hopTap() {
  const h = arc && arc.game === "hop" && arc.hop; if (!h) return;
  if (h.over) { if (performance.now() - h.overAt > 450) { hopStart(); hopTap(); } return; }
  if (!h.run) { h.run = true; h.last = performance.now(); $("hop-msg").textContent = ""; $("hop-rep").innerHTML = repSvg("cheer"); requestAnimationFrame(hopFrame); }
  if (h.y <= 0) { h.vy = h.jump; blip(660); }
}
function hopFrame(now) {
  const h = arc && arc.game === "hop" && arc.hop, fld = $("hop-field"); if (!h || !h.run || h.over || !fld) return;
  const dt = Math.min(.04, (now - h.last) / 1000), speed = 230 + h.t * 9; h.last = now; h.t += dt;
  h.vy -= 1900 * dt; h.y = Math.max(0, h.y + h.vy * dt); if (!h.y && h.vy < 0) h.vy = 0;
  if ((h.next -= dt) <= 0) {
    const [w, ht, svg] = HOP_GEAR[Math.floor(Math.random() * HOP_GEAR.length)], el = document.createElement("div");
    el.className = "hop-ob"; el.style.width = w + "px"; el.style.height = ht + "px"; el.innerHTML = svg; fld.appendChild(el);
    h.obs.push({ x: fld.clientWidth + 10, w, h: ht, el });
    h.next = Math.max(.75, .9 + Math.random() * .9 - h.t * .006);
  }
  const RX = 44, RW = 60;
  for (const o of h.obs) {
    o.x -= speed * dt; o.el.style.transform = `translateX(${o.x}px)`;
    if (!o.passed && o.x + o.w < RX + 14) { o.passed = true; h.score++; $("hop-n").textContent = h.score; if (h.score % 10 === 0) blip(990, .12); }
    // a forgiving hitbox: only Rep's middle counts
    if (o.x < RX + RW - 16 && o.x + o.w > RX + 16 && h.y < o.h - 6) return hopOver();
  }
  h.obs = h.obs.filter(o => o.x > -60 || (o.el.remove(), false));
  h.off = (h.off + speed * dt) % 40;
  $("hop-ground").style.backgroundPositionX = -h.off + "px";
  $("hop-rep").style.transform = `translateY(${-h.y}px)`;
  requestAnimationFrame(hopFrame);
}
function hopOver() {
  const h = arc.hop; h.over = true; h.run = false; h.overAt = performance.now();
  try { navigator.vibrate && navigator.vibrate(80); } catch (e) {}
  blip(180, .25, .2);
  const best = setBest("hop", h.score);
  $("hop-rep").innerHTML = repSvg(best ? "flex" : "think");
  $("hop-msg").innerHTML = `${best ? "<b>New best!</b> " : ""}${h.score} hop${h.score === 1 ? "" : "s"} · tap to go again`;
}

// Name that move: a stick figure from the app, four names to pick from; wrong answers mostly come from the same group
function quizStart() { arcStop(); arc.game = "quiz"; arc.quiz = { n: 0, seen: new Set() }; $("arc-title").innerHTML = "Rep's Arcade<br>Name that move"; quizNext(); }
function quizNext() {
  const q = arc.quiz, all = TRACKS.flatMap(t => t.steps.map((_, i) => [t.id, i])), name = s => T[s[0]].steps[s[1]][0];
  let pick; do { pick = all[Math.floor(Math.random() * all.length)]; } while (q.seen.has(pick.join()) && q.seen.size < all.length - 1);
  q.seen.add(pick.join());
  const same = all.filter(s => T[s[0]].group === T[pick[0]].group && name(s) !== name(pick)), opts = [pick];
  while (opts.length < 4) { const pool = opts.length < 3 && same.length > 3 ? same : all, s = pool[Math.floor(Math.random() * pool.length)]; if (!opts.some(o => name(o) === name(s))) opts.push(s); }
  opts.sort(() => Math.random() - .5);
  q.answer = name(pick); q.locked = false;
  $("arc-body").innerHTML = `<div class="hop-hud"><b>${q.n}</b><span>Best streak ${gameBest("quiz")}</span><button type="button" class="f-alt" data-g="menu">Games</button></div>
    <div class="quiz-fig">${figStep(pick[0], pick[1], "fig f-fig")}</div>
    <p class="f-msg">Which move is this?</p>
    <div class="quiz-opts">${opts.map(o => `<button type="button" class="quiz-opt" data-g="qa" data-v="${esc(name(o))}">${esc(name(o))}</button>`).join("")}</div>`;
}
function quizAnswer(el) {
  const q = arc.quiz; if (!q || q.locked) return; q.locked = true;
  document.querySelectorAll(".quiz-opt").forEach(b => { if (b.dataset.v === q.answer) b.classList.add("right"); });
  if (el.dataset.v === q.answer) { q.n++; blip(880); setTimeout(() => arc && arc.game === "quiz" && quizNext(), 650); return; }
  el.classList.add("wrong"); blip(200, .25, .2);
  const best = setBest("quiz", q.n);
  setTimeout(() => {
    if (!arc || arc.game !== "quiz") return;
    $("arc-body").insertAdjacentHTML("beforeend", `<div class="arc-end"><div class="arc-rep">${repSvg(best ? "flex" : "think")}</div>
      <p class="f-msg">${best ? "New best! " : ""}Streak of ${q.n}. That one was <b>${esc(q.answer)}</b>.</p>
      <div class="f-ctrl"><button type="button" class="f-main go" data-g="quiz">Play again</button><button type="button" class="f-alt" data-g="menu">Games</button></div></div>`);
    document.querySelector(".arc-end").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "nearest" });
  }, 700);
}

// Flex reflex: Rep waits a random moment, then flexes; five tries, the fastest counts
function reactStart() {
  arcStop(); arc.game = "react"; arc.react = { tries: [], state: "wait" }; $("arc-title").innerHTML = "Rep's Arcade<br>Flex reflex";
  const b = gameBest("react");
  $("arc-body").innerHTML = `<div class="hop-hud"><b id="re-n">–</b><span>Best ${b ? b + " ms" : "–"}</span><button type="button" class="f-alt" data-g="menu">Games</button></div>
    <div class="re-pad" id="re-pad"><div class="arc-rep big" id="re-rep">${repSvg("happy")}</div><p class="f-msg" id="re-msg">Tap here to start, then wait for Rep to flex</p></div>
    <p class="f-hint" id="re-list">5 tries · your fastest counts</p>`;
  $("re-pad").addEventListener("pointerdown", e => { e.preventDefault(); reactTap(); });
}
function reactArm() {
  const r = arc.react; r.state = "armed"; $("re-pad").className = "re-pad"; $("re-rep").innerHTML = repSvg("think"); $("re-msg").textContent = "Wait for it…";
  clearTimeout(r.timer);
  r.timer = setTimeout(() => {
    if (!arc || arc.game !== "react") return;
    r.state = "go"; r.t0 = performance.now(); $("re-pad").className = "re-pad go"; $("re-rep").innerHTML = repSvg("flex"); $("re-msg").textContent = "TAP!";
  }, 1200 + Math.random() * 2600);
}
function reactTap() {
  const r = arc && arc.game === "react" && arc.react; if (!r) return;
  if (r.state === "done") return reactStart();
  if (r.state === "wait") return reactArm();
  if (r.state === "armed") {
    clearTimeout(r.timer); r.state = "wait"; blip(200, .2);
    $("re-rep").innerHTML = repSvg("sleepy"); $("re-msg").textContent = "Too soon! Rep wasn't flexing yet. Tap to try again."; return;
  }
  const ms = Math.round(performance.now() - r.t0); r.tries.push(ms); blip(880);
  $("re-n").textContent = ms + " ms"; $("re-list").textContent = r.tries.map(t => t + " ms").join(" · ");
  $("re-pad").className = "re-pad";
  if (r.tries.length < 5) { r.state = "wait"; $("re-rep").innerHTML = repSvg("cheer"); $("re-msg").textContent = `${ms} ms! Tap for try ${r.tries.length + 1} of 5.`; return; }
  const b = Math.min(...r.tries), best = setBest("react", b, true);
  r.state = "done"; $("re-rep").innerHTML = repSvg(best ? "flex" : "cheer");
  $("re-msg").innerHTML = `${best ? "<b>New best!</b> " : ""}Fastest ${b} ms, average ${Math.round(r.tries.reduce((a, c) => a + c, 0) / r.tries.length)} ms. Tap to play again.`;
}
document.addEventListener("keydown", e => {
  if (!arc || !(e.key === " " || e.key === "ArrowUp")) return;
  if (arc.game === "hop") { e.preventDefault(); hopTap(); } else if (arc.game === "react") { e.preventDefault(); reactTap(); }
});
function arcadeCard() {
  return `<button type="button" class="arc-entry" data-g="open"><span class="arc-entry-rep">${repSvg("cheer")}</span>
    <span><b>Rep's Arcade</b><span>3 quick games · works offline</span></span><em>Play ›</em></button>`;
}

