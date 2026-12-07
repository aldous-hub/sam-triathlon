/* Sam Tri: stick figures and session content */
const L=(a,b,o)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"${o?' opacity=".42"':''}/>`;
function body(d,ghost){
  const g=ghost?' opacity=".3"':'';
  let s=`<g${g} fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">`;
  s+=L(d.n,d.a[0][0],1)+L(d.a[0][0],d.a[0][1],1)+L(d.p,d.l[0][0],1)+L(d.l[0][0],d.l[0][1],1);
  s+=L(d.n,d.p)+L(d.p,d.l[1][0])+L(d.l[1][0],d.l[1][1])+L(d.n,d.a[1][0])+L(d.a[1][0],d.a[1][1]);
  s+=`<circle cx="${d.h[0]}" cy="${d.h[1]}" r="7" fill="var(--card)"/>`;
  if(d.eye)s+=`<circle cx="${d.eye[0]}" cy="${d.eye[1]}" r="1.6" fill="currentColor" stroke="none"/>`;
  return s+'</g>';
}
const AR='<defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--bike)"/></marker></defs>';
const GND='<line x1="4" y1="88" x2="116" y2="88" stroke="var(--mute)" stroke-width="1.5" opacity=".5"/>';
const SH='<ellipse cx="60" cy="89" rx="16" ry="2.5" fill="var(--mute)" opacity=".35"/>';
const arrow=d=>`<path d="${d}" fill="none" stroke="var(--bike)" stroke-width="2.5" marker-end="url(#ah)"/>`;
const WATER=y=>`<rect x="0" y="${y}" width="120" height="${96-y}" fill="var(--swim)" opacity=".28"/><path d="M0 ${y}q7.5 -3 15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0" fill="none" stroke="var(--swim)" stroke-width="2"/>`;
const BIKE=t=>`<g${t?` transform="${t}"`:''} fill="none" stroke="var(--bike)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="72" r="14"/><circle cx="90" cy="72" r="14"/><path d="M30 72L50 50L84 50L90 72M50 50L58 72L30 72M58 72L84 50L80 40M76 40H88M44 44H56M50 50V44"/></g>`;
const HELMET=(x,y)=>`<path d="M${x-7} ${y}a7 7 0 0 1 14 0z" fill="var(--sun)" stroke="none"/>`;

const F={
 jog:{h:[62,16],n:[60,26],p:[56,52],a:[[[50,38],[42,46]],[[68,38],[76,30]]],l:[[[50,70],[38,86]],[[70,62],[68,78]]],pre:GND},
 sprint:{h:[66,16],n:[63,25],p:[56,50],a:[[[52,37],[45,46]],[[70,35],[76,27]]],l:[[[48,64],[34,62]],[[70,60],[68,86]]],pre:GND,post:'<path d="M12 32h16M8 44h20M14 56h12" stroke="var(--bike)" stroke-width="2.5" stroke-linecap="round"/>'},
 cyclist:{h:[68,17],n:[62,25],p:[50,40],a:[[[72,32],[81,40]],[[72,33],[81,41]]],l:[[[66,52],[61,70]],[[55,60],[55,74]]],pre:GND+BIKE(),post:HELMET(68,17)},
 trans:{h:[26,20],n:[26,30],p:[26,58],a:[[[20,42],[18,54]],[[32,40],[34,24]]],l:[[[24,73],[24,88]],[[29,73],[32,88]]],pre:GND+BIKE('translate(36 20) scale(.78)'),post:HELMET(26,20)},
 swim:{h:[22,44],n:[31,46],p:[66,48],a:[[[44,32],[52,42]],[[18,50],[7,48]]],l:[[[84,50],[103,48]],[[84,46],[103,42]]],pre:'',post:WATER(42)},
 kick:{h:[32,44],n:[41,46],p:[72,48],a:[[[28,48],[14,46]],[[28,50],[14,48]]],l:[[[88,49],[106,47]],[[88,45],[106,38]]],pre:'',post:WATER(42)+'<rect x="2" y="42" width="14" height="7" rx="2" fill="var(--bike)"/>'},
 catchup:{h:[26,44],n:[35,46],p:[68,48],a:[[[20,49],[5,49]],[[24,50],[10,51]]],l:[[[86,50],[105,48]],[[86,46],[105,42]]],pre:'',post:WATER(42)+arrow('M44 28H70')},
 sight:{h:[24,34],n:[32,42],p:[66,48],a:[[[44,32],[52,42]],[[18,52],[8,50]]],l:[[[84,50],[103,48]],[[84,46],[103,42]]],eye:[20,32],pre:'',post:WATER(42)+arrow('M32 24L12 20')},
 ow:{h:[22,44],n:[31,46],p:[66,48],a:[[[44,32],[52,42]],[[18,50],[7,48]]],l:[[[84,50],[103,48]],[[84,46],[103,42]]],pre:'',post:WATER(42)+'<ellipse cx="112" cy="42" rx="6" ry="4" fill="var(--bike)"/><path d="M82 48Q102 52 108 44" fill="none" stroke="var(--bike)" stroke-width="1.5"/>'},
 squat:{h:[60,12],n:[60,22],p:[60,48],a:[[[54,14],[50,3]],[[66,14],[70,3]]],l:[[[57,63],[56,78]],[[63,63],[64,78]]],pre:GND+SH,post:arrow('M96 76V44')},
 lunge:{h:[56,14],n:[56,24],p:[56,54],a:[[[46,40],[54,54]],[[66,40],[58,54]]],l:[[[42,80],[28,86]],[[74,56],[74,88]]],pre:GND},
 bridgeLeg:{h:[16,80],n:[25,83],p:[58,66],a:[[[36,86],[48,88]],[[37,87],[49,88]]],l:[[[74,62],[80,88]],[[76,58],[98,48]]],pre:GND},
 plank:{h:[20,64],n:[28,68],p:[66,76],a:[[[28,84],[42,86]],[[27,84],[41,86]]],l:[[[84,82],[102,87]],[[84,83],[102,88]]],pre:GND},
 arch:{h:[28,70],n:[37,76],p:[62,84],a:[[[25,70],[12,63]],[[25,72],[12,65]]],l:[[[82,79],[103,69]],[[82,80],[103,71]]],eye:[28,75],pre:GND},
 calf:{h:[58,16],n:[58,26],p:[58,54],a:[[[52,40],[54,52]],[[72,32],[90,34]]],l:[[[61,70],[48,72]],[[58,70],[58,84]]],pre:GND+'<rect x="92" y="0" width="28" height="88" fill="var(--mute)" opacity=".18"/>',post:arrow('M70 88V72')},
 quad:{h:[50,14],n:[50,24],p:[50,52],a:[[[44,34],[40,44]],[[56,40],[62,56]]],l:[[[50,70],[50,88]],[[48,70],[62,58]]],pre:GND},
 ham:{h:[52,48],n:[42,56],p:[30,82],a:[[[60,64],[78,78]],[[58,66],[76,80]]],l:[[[58,84],[84,84]],[[58,85],[84,86]]],pre:GND},
 calfwall:{h:[72,22],n:[68,30],p:[54,56],a:[[[82,32],[96,34]],[[82,34],[96,36]]],l:[[[68,70],[66,88]],[[44,72],[32,88]]],pre:GND+'<rect x="98" y="0" width="22" height="88" fill="var(--mute)" opacity=".18"/>'},
 chest:{h:[60,14],n:[60,24],p:[60,54],a:[[[56,38],[70,34]],[[70,36],[50,32]]],l:[[[56,71],[54,88]],[[64,71],[66,88]]],pre:GND}
};
const svg=k=>{const d=F[k];return `<svg viewBox="0 0 120 96" role="img" aria-label="stick figure">${AR}${d.pre||''}${d.ghost?body(d.ghost,1):''}${body(d)}${d.post||''}</svg>`};

/* Each exercise: [figure, name, reps by phase (3), how, why, tags]
   Phases: 0 = Weeks 1-2, 1 = Weeks 3-5, 2 = Weeks 6-8 */
const SESS={
 swim:{t:'Swim',when:'Monday · 45 min',tip:'Count in metres. The home pool is 8 m, so one length is 8 m. 25 m is about 3 lengths, 50 m about 6 and 100 m about 12. Rest on the wall for the time shown. Stop and rest if you get tired. Someone must be home and know you are swimming. Test weeks: the 200 m test (25 lengths) replaces the main set. Turns slow you down in a small pool, so only compare test times with your own.',x:[
  ['swim','Easy swim warm-up',['150 m','200 m','200 m'],'Swim freestyle (front crawl), nice and relaxed. Any stroke is fine if you need a break.','Warms up your shoulders and settles your breathing.','swim'],
  ['kick','Kick with a board',['4 × 25 m','6 × 25 m','6 × 25 m'],'Hold the board out in front. Kick with straight legs and pointed toes. Small, fast kicks from the hips. Rest 20 seconds between each.','Strong legs keep you flat on top of the water.','swim'],
  ['catchup','Catch-up drill',['4 × 50 m','4 × 50 m','6 × 50 m'],'Freestyle, but one arm waits out front until the other hand touches it. Then swap. Breathe to both sides. Rest 20 seconds.','Slows you down so your stroke gets smooth and long.','swim skill'],
  ['swim','Main set',['6 × 50 m','8 × 50 m','5 × 100 m'],'Swim freestyle at a pace you could hold in a race. Rest 20 seconds on the wall after each one. Try to swim every one in about the same time.','Builds the fitness for the swim leg.','swim'],
  ['sight','Sighting practice',['4 × 25 m','4 × 25 m','6 × 25 m'],'Freestyle. Every 4th stroke, lift your eyes forward for a quick look, then face back in. Pick a spot on the far wall.','In open water there is no black line. You need to see where you are going.','swim skill']]},
 run:{t:'Run and strength',when:'Wednesday · 45 min',tip:'Easy means you can talk in full sentences. Treadmill is fine for the easy run on hot or wet days. Do the strength moves as rounds if you like: one set of each, then go round again. Good form beats extra reps. Stop a set when your form gets messy. Test weeks: the 3 km test replaces the easy run.',x:[
  ['jog','Easy run',['12 min','16 min','20 min'],'Run at a pace where you can chat. Flat route, park or footpath. Walk if you need to.','Builds your aerobic base. This is the engine for all three sports.','run'],
  ['sprint','Strides',['4 × 20 s fast','5 × 20 s fast','6 × 20 s fast'],'Run fast but relaxed for 20 seconds. Walk back for 40 seconds. Tall body, quick feet. Not an all-out sprint.','Teaches quick, smooth running.','run'],
  ['squat','Squats',['2 × 10','3 × 12','3 × 15'],'Feet shoulder-width apart. Sit back and down like sitting on a chair, then stand up. Knees follow your toes. Weeks 6 to 8: hold a light dumbbell at your chest if it feels easy.','Strong legs for biking and running.','strength'],
  ['lunge','Lunges',['2 × 8 each leg','2 × 10 each leg','3 × 10 each leg'],'Big step forward. Back knee goes down towards the floor. Push back up. Keep your body tall.','Balance and leg strength, one leg at a time.','strength'],
  ['bridgeLeg','Single-leg bridge',['2 × 8 each','3 × 8 each','3 × 10 each'],'Lie on your back. One foot on the floor, the other leg straight. Push your hips up high. Pause for 1 second.','Strong bum and hamstrings. These power your run and your pedals.','strength'],
  ['plank','Plank',['3 × 20 s','3 × 30 s','3 × 40 s'],'On your forearms and toes. Body in one straight line. Squeeze your tummy. Do not let your hips sag.','A strong middle keeps you tall and efficient in all three sports.','strength'],
  ['arch','Swimmer Y raises',['2 × 8','3 × 8','3 × 10'],'Lie face down, arms forward in a Y shape. Lift your arms and chest a little. Hold 2 seconds. Lower slowly.','Keeps your shoulders healthy for swimming.','strength swim']]},
 bike:{t:'Bike',when:'Friday · 45 min',tip:'Ride on bike paths or quiet streets. Helmet on and buckled before you touch the bike. Tell an adult your route and when you will be back. Ride with a buddy or an adult. Wet roads or over 30°C? Use the 20 min version instead. Test weeks: the 5 km test replaces the steady ride.',x:[
  ['cyclist','Bike check',['2 min','2 min','2 min'],'Tyres firm? Brakes work? Chain smooth? Wheels tight? Helmet fits and clips? Lights on if it is dim. Tell an adult if anything is wrong.','A quick check keeps you safe.','bike skill'],
  ['cyclist','Easy spin warm-up',['5 min','5 min','5 min'],'Ride easy in a light gear. Spin your legs round smoothly.','Warms up your legs before the effort.','bike'],
  ['cyclist','Bike skills',['5 min: braking and tight turns','5 min: look back and signal','5 min: gears and cornering'],'In a car park or quiet path. Practise the skill shown. Go slow and stay in control. Look where you want to go, not at the ground.','Good skills make you safe and fast on race day.','bike skill'],
  ['cyclist','Steady ride with fast pedals',['18 min + 4 × 1 min fast legs','22 min + 5 × 1 min fast legs','26 min + 6 × 1 min fast legs'],'Ride steady and smooth. Every few minutes, spin your legs fast for 1 minute in an easy gear, then settle back down. Drink water as you ride.','Builds the legs and the aerobic base for the bike leg.','bike'],
  ['squat','Squat jumps',['2 × 6','3 × 6','3 × 8'],'Squat down, then jump up. Land softly with bent knees. Reset before each jump.','Strong, springy legs.','strength']]},
 brick:{t:'Brick and transitions',when:'Saturday · 45 min',tip:'A brick is bike then straight into a run. Your legs feel wobbly at first. That is normal and it fades. Do this on a flat, safe area like a park, a driveway or a quiet path with an adult close by. Walk the bike in and out of the transition area. Never ride in it.',x:[
  ['trans','Set up transition',['2 min','2 min','2 min'],'Lay a towel by the bike. On it: helmet with the straps open, shoes, socks and a drink. Same spots every time.','Racing is easier when everything is in the same place.','skill'],
  ['trans','T1 practice (swim to bike)',['3 times','4 times','4 times'],'Start 10 m from the bike. Run to it. Helmet on and buckled first. Shoes on. Walk the bike to the mount line, then ride off.','Helmet first is a race rule and a safe habit.','skill'],
  ['cyclist','Bike leg',['10 min steady','14 min steady','18 min steady'],'Ride steady and smooth. Keep your legs spinning, not grinding. Finish back at your transition spot.','Gets your legs working before the run.','bike'],
  ['trans','T2 practice (bike to run)',['3 × (aim under 60 s)','4 × (aim under 45 s)','4 × (aim under 40 s)'],'Roll in, hop off at the line, rack the bike. Then helmet off, run shoes on, and run 10 big steps. Walk back and go again.','A smooth T2 saves free seconds.','skill'],
  ['jog','Run off the bike',['5 min easy','8 min easy','10 min easy'],'Run. Your legs will feel wobbly for the first 2 or 3 minutes. Take short, quick steps. Then settle in.','Learning to run on tired legs is the hardest part of triathlon.','run']]},
 stretch:{t:'Cool-down stretches',when:'End of every session · 5 min',tip:'Hold each stretch still. No bouncing. It should feel like a pull, not a sharp pain. Do these again on rest days if you like.',x:[
  ['quad','Quad stretch',['20 s each leg','30 s each leg','30 s each leg'],'Stand on one leg. Hold the other foot behind you and gently pull your heel to your bum. Keep your knees together.','Loosens the front of your thigh after biking and running.','strength'],
  ['ham','Hamstring stretch',['20 s each side','30 s each side','30 s each side'],'Sit with legs straight out. Reach for your toes with a flat back. Stop when you feel a pull.','Loosens the back of your legs.','strength'],
  ['calfwall','Calf stretch',['20 s each leg','30 s each leg','30 s each leg'],'Hands on a wall. One leg back, straight, with the heel on the floor. Lean forward.','Calves get tight from running and cycling.','strength'],
  ['lunge','Hip flexor stretch',['20 s each side','30 s each side','30 s each side'],'Kneel on one knee. Push your hips gently forward. Stay tall.','Hips get tight from cycling.','strength'],
  ['chest','Shoulder stretch',['20 s each arm','30 s each arm','30 s each arm'],'Pull one arm across your chest with the other hand. Keep your shoulders low.','Helps shoulders after swimming.','swim']]}
};

/* 20 min versions for travel or bad weather. No pool, no bike, no gear. */
const TRAVEL={
 swim:{t:'Swim day: 20 min dry-land version',tip:'No pool today? This builds the same muscles. Do the warm-up first.',x:[
  ['arch','Floor flutter kick',['3 × 20 s','3 × 25 s','3 × 30 s'],'Lie face down, arms stretched out front. Lift legs and arms a little. Kick small and fast.','Same muscles as the pool kick.','swim strength'],
  ['swim','Standing swim arms',['3 × 20 strokes','3 × 25 strokes','3 × 30 strokes'],'Bend forward at the hips. Do slow freestyle arms. Reach long, pull past your hip.','Keeps your stroke feel while you are away.','swim skill'],
  ['arch','Swimmer Y raises',['2 × 8','3 × 8','3 × 10'],'Lie face down, arms forward in a Y. Lift arms and chest a little. Hold 2 seconds.','Healthy shoulders.','strength swim'],
  ['plank','Plank',['3 × 20 s','3 × 30 s','3 × 30 s'],'Forearms and toes. Straight line from head to heels.','A strong middle.','strength'],
  ['squat','Squats',['2 × 10','3 × 12','3 × 15'],'Sit back and down, then stand up.','Leg strength.','strength']]},
 run:{t:'Run day: 20 min version',tip:'Any safe place works: park, footpath, a hotel gym or the home treadmill. Warm up first.',x:[
  ['jog','Easy run',['10 min','12 min','15 min'],'Easy pace where you can chat.','Keeps your aerobic base ticking.','run'],
  ['squat','Squat jumps',['2 × 6','3 × 6','3 × 8'],'Squat down, jump up, land soft.','Springy legs.','strength'],
  ['lunge','Lunges',['2 × 8 each','2 × 10 each','3 × 10 each'],'Big step forward, back knee towards the floor.','Leg strength.','strength'],
  ['plank','Plank',['3 × 20 s','3 × 30 s','3 × 30 s'],'Straight line from head to heels.','A strong middle.','strength']]},
 bike:{t:'Bike day: 20 min no-bike version',tip:'No bike, or the roads are wet or too hot? Do this instead. The treadmill works for the run-walk. Warm up first.',x:[
  ['jog','Run-walk',['6 × (1 min run, 1 min walk)','6 × (2 min run, 1 min walk)','5 × (3 min run, 1 min walk)'],'Easy run for the time shown, then walk.','Keeps your legs and lungs working.','run bike'],
  ['calf','Calf raises',['2 × 10 each','3 × 12 each','3 × 15 each'],'Hold a wall. Rise up on one foot, lower slowly.','Strong calves and ankles.','strength'],
  ['squat','Squat jumps',['2 × 6','3 × 6','3 × 8'],'Squat down, jump up, land soft.','Pedal power.','strength bike'],
  ['bridgeLeg','Single-leg bridge',['2 × 8 each','3 × 8 each','3 × 10 each'],'One foot down, other leg straight. Push hips up.','Powers your pedal stroke.','strength']]},
 brick:{t:'Brick day: 20 min version',tip:'No bike? Practise the run and the quick change. Warm up first.',x:[
  ['jog','Run-walk intervals',['4 × (2 min run, 1 min walk)','5 × (2 min run, 1 min walk)','5 × (3 min run, 1 min walk)'],'Run easy for the time shown, then walk.','Practises running on tired legs.','run'],
  ['sprint','Squat then run',['4 times','5 times','6 times'],'Do 8 squats, then run 10 big steps straight away. Walk back and repeat.','Feels like the bike to run change.','run strength skill'],
  ['plank','Plank',['3 × 20 s','3 × 30 s','3 × 30 s'],'Straight line from head to heels.','A strong middle.','strength'],
  ['lunge','Lunges',['2 × 8 each','2 × 10 each','3 × 10 each'],'Big step forward. Back knee towards the floor.','Leg strength.','strength']]}
};

/* Test day (Week 1 and Week 8) */
const TEST_INFO={
 swim:{name:'Test: 200 m swim',skip:3,how:'After your easy warm-up. Swim 200 m freestyle at a hard but steady pace. An adult times you. Write the time (m:ss) on the Progress tab.'},
 run:{name:'Test: 3 km run and plank',skip:0,how:'Run 3 km on a flat route (a park loop is fine) as fast as you can keep steady. Time it. Then hold a plank as long as you can with good form. Write both on the Progress tab.'},
 bike:{name:'Test: 5 km bike time trial',skip:3,how:'Flat bike path or quiet street with an adult. Measure 5 km with a bike computer or phone. Ride hard but steady. Time it. Helmet on. Write the time on the Progress tab.'}
};
