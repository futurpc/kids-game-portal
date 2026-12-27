/* Little Grill Masters — recipe & cut data.
   The cooking simulation lives in index.html; everything you'd add to make
   a new cut, recipe or level lives here.

   Temperatures are °C. Targets for poultry / fish / ground meat / whole cuts
   follow USDA minimums (74 / 63 / 71 / 63 °C). "Steakhouse" rare and
   medium-rare are a pretend-restaurant preference (see the grown-up screen).
   Smoker numbers are approximate recipe milestones, not safety numbers. */
(function(){
'use strict';

/* Doneness targets. bands are drawn on the thermometer, each with an icon.
   min = serve button stays locked until a thermometer reading reaches it. */
const TARGETS = {
  steak:   {max:80,  bands:[['notyet',0,50],['rare',50,55],['mrare',55,60],['over',60,80]]},
  whole:   {max:90,  min:63, good:[63,72], bands:[['notyet',0,63],['star',63,72],['over',72,90]]},
  poultry: {max:100, min:74, good:[74,88], bands:[['notyet',0,74],['star',74,88],['over',88,100]]},
  fish:    {max:90,  min:63, good:[63,74], bands:[['notyet',0,63],['star',63,74],['over',74,90]]},
  ground:  {max:95,  min:71, good:[71,82], bands:[['notyet',0,71],['star',71,82],['over',82,95]]},
  gpoultry:{max:100, min:74, good:[74,86], bands:[['notyet',0,74],['star',74,86],['over',86,100]]},
  tender:  {max:110, tender:93, bands:[['notyet',0,88],['almost',88,93],['tender',93,110]]},
  brisket: {max:110, tender:93, bands:[['notyet',0,70],['wrap',70,78],['notyet',78,88],['almost',88,93],['tender',93,110]]}
};

/* What each band icon is called out loud. */
const BAND_SAY = {
  notyet:'Not ready yet', rare:'Red heart. Rare!', mrare:'Pink flower. Medium-rare!',
  over:'Gray cloud. Too done', star:'Green star! Ready!', wrap:'Paper! Wrap time',
  almost:'Almost tender', tender:'Purple feather! Tender time'
};

/* Cooking profiles: which station, which buttons, how fast it heats.
   k = heating speed, multiplied by each cut's th (thin cuts > 1, thick < 1). */
const PROFILES = {
  steak:   {target:'steak',  stations:['grill','skillet'], heat:3, k:.0062, acts:['season','flip','thermo','serve'], tech:'flip', steakhouse:true, rest:2},
  chop:    {target:'whole',  stations:['grill','skillet'], heat:3, k:.0075, acts:['season','flip','thermo','serve'], tech:'flip', rest:2},
  thinrib: {target:'whole',  stations:['grill'],           heat:3, k:.0075, acts:['season','flip','thermo','serve'], tech:'flip', rest:2},
  roast:   {target:'whole',  stations:['oven'],            heat:2, k:.0085, acts:['season','baste','thermo','serve'], tech:'baste', rest:3},
  poultry: {target:'poultry',stations:['grill','skillet'], heat:2, k:.0105, acts:['season','flip','thermo','serve'], tech:'flip'},
  wing:    {target:'poultry',stations:['grill'],           heat:2, k:.0105, acts:['season','flip','thermo','sauce','serve'], tech:'sauce'},
  bird:    {target:'poultry',stations:['oven','grill'],    heat:2, k:.0095, acts:['season','baste','thermo','serve'], tech:'baste'},
  slowduck:{target:'poultry',stations:['oven'],            heat:1, k:.0120, acts:['season','baste','thermo','serve'], tech:'baste'},
  duckbreast:{target:'poultry',stations:['skillet'],       heat:1, k:.0140, acts:['season','press','flip','thermo','serve'], tech:'render'},
  burger:  {target:'ground', stations:['grill','skillet'], heat:2, k:.0100, acts:['season','flip','thermo','serve'], tech:'flip'},
  gburger: {target:'gpoultry',stations:['grill','skillet'],heat:2, k:.0100, acts:['season','flip','thermo','serve'], tech:'flip'},
  fillet:  {target:'fish',   stations:['skillet','grill'], heat:2, k:.0110, acts:['season','gentle','thermo','serve'], tech:'gentle'},
  portion: {target:'fish',   stations:['skillet','oven'],  heat:2, k:.0095, acts:['season','gentle','thermo','serve'], tech:'gentle'},
  fishsteak:{target:'fish',  stations:['grill','skillet'], heat:2, k:.0070, acts:['season','flip','thermo','serve'], tech:'flip'},
  wholefish:{target:'fish',  stations:['grill','oven'],    heat:2, k:.0068, acts:['season','gentle','thermo','serve'], tech:'gentle'},
  braise:  {target:'tender', stations:['oven'],            heat:1, k:.0170, acts:['season','thermo','tender','serve'], tech:'season'},
  ribs:    {target:'tender', stations:['smoker'],          heat:0, k:.0360, acts:['season','thermo','tender','serve'], tech:'season'},
  brisket: {target:'brisket',stations:['smoker'],          heat:0, k:.0340, acts:['season','wrap','thermo','tender','rest','slice'], tech:'rest', wrap:true, barkT:34, rest:15}
};

const STATIONS = {
  grill:  {name:'Grill',  say:'The grill! Hot and sizzly.', hot:200, heat:['Low','Medium','High'], approx:['~180°C','~230°C','~290°C'], approxF:['~350°F','~450°F','~550°F']},
  skillet:{name:'Pan',    say:'The frying pan!', hot:200, heat:['Low','Medium','High'], approx:['~150°C','~190°C','~230°C'], approxF:['~300°F','~375°F','~450°F']},
  oven:   {name:'Oven',   say:'The oven! Warm all around.', hot:165, heat:['Low','Medium','High'], approx:['~150°C','~180°C','~220°C'], approxF:['~300°F','~350°F','~425°F']},
  smoker: {name:'Smoker', say:'The smoker! Low and slow.', hot:112, heat:null, approx:['~110°C'], approxF:['~225°F']}
};

/* Raw / cooked surface colours by group. */
const COLORS = {
  beef:   {raw:'#c8323c', cooked:'#7a4630', fat:'#f6e3cf', bone:'#f3ead8'},
  lamb:   {raw:'#cf5466', cooked:'#86563c', fat:'#f8ead8', bone:'#f3ead8'},
  chicken:{raw:'#f5c1b4', cooked:'#d9963f', fat:'#fbe6c4', bone:'#f3ead8'},
  duck:   {raw:'#b2404a', cooked:'#8a5032', fat:'#f3d9c4', bone:'#f3ead8'},
  gchicken:{raw:'#f3c9bd', cooked:'#c99a62', fat:'#fbe6c4', bone:'#f3ead8'}
};
const FISH = {
  salmon:   {name:'Salmon',   raw:'#ff8a65', cooked:'#ffbe9e', skin:'#8a96a8', fact:'Salmon swim from the sea up rivers.'},
  trout:    {name:'Trout',    raw:'#ff9f88', cooked:'#ffd2bf', skin:'#8fa37f', spots:1, fact:'Trout have tiny spots and live in cold streams.'},
  cod:      {name:'Cod',      raw:'#efe7e1', cooked:'#fffcf5', skin:'#8c8a7e', fact:'Cod is a big white fish that flakes into chunks.'},
  halibut:  {name:'Halibut',  raw:'#f2ece4', cooked:'#fffef8', skin:'#6f6a60', fact:'Halibut is a giant flat fish with both eyes on one side!'},
  tuna:     {name:'Tuna',     raw:'#c22f45', cooked:'#c6a796', skin:'#2c3e50', fact:'Tuna are super fast swimmers.'},
  swordfish:{name:'Swordfish',raw:'#f2d6cb', cooked:'#f7ede2', skin:'#555b66', fact:'A swordfish has a long nose like a sword.'},
  mahi:     {name:'Mahi-mahi',raw:'#efd0c4', cooked:'#faefe3', skin:'#c9b53a', fact:'Mahi-mahi are bright green and gold in the sea.'},
  snapper:  {name:'Snapper',  raw:'#f5ddd6', cooked:'#fff7f0', skin:'#e05a4a', fact:'Red snapper has bright red skin.'},
  seabass:  {name:'Sea bass', raw:'#f1eae5', cooked:'#fffaf4', skin:'#7d8a99', fact:'Sea bass has crispy silver skin.'},
  mackerel: {name:'Mackerel', raw:'#d8a49e', cooked:'#e9d3c4', skin:'#4a6fa5', stripes:1, fact:'Mackerel have wavy blue stripes.'},
  sardine:  {name:'Sardine',  raw:'#c98f8a', cooked:'#e2c9b8', skin:'#a7b7c9', fact:'Sardines are tiny fish that swim in huge groups.'},
  tilapia:  {name:'Tilapia',  raw:'#f0dfd9', cooked:'#fff8f1', skin:'#8f9488', fact:'Tilapia is a mild, gentle fish.'}
};

/* The sticker book. shape = which drawing; m = drawing details.
   th = heating speed (thin cuts cook faster). */
const C = (id,name,group,shape,profile,th,fact,m={}) => ({id,name,group,shape,profile,th,fact,m});
const CUTS = [
  // ---- beef
  C('b-ribeye','Ribeye steak','beef','steak','steak',1,'Ribeye has a juicy fat eye in the middle.',{mark:'eye'}),
  C('b-strip','Strip steak','beef','steak','steak',1.05,'A strip steak has a fat stripe along one side.',{mark:'edge'}),
  C('b-filet','Filet mignon','beef','round','steak',.85,'Filet mignon is tall, round and super tender.'),
  C('b-sirloin','Sirloin steak','beef','steak','steak',1.1,'Sirloin comes from near the cow’s hip.',{mark:'corner'}),
  C('b-tbone','T-bone steak','beef','steak','steak',1,'A T-bone has a bone shaped like the letter T.',{mark:'tbone'}),
  C('b-porter','Porterhouse steak','beef','steak','steak',.9,'A porterhouse is a giant T-bone with a big tender side.',{mark:'porter'}),
  C('b-flatiron','Flat iron steak','beef','long','steak',1.35,'A flat iron steak is shaped like an old-fashioned iron.',{L:150,W:66,mid:1}),
  C('b-hanger','Hanger steak','beef','long','steak',1.35,'A hanger steak hangs in the middle of the cow.',{L:168,W:46,mid:1}),
  C('b-skirt','Skirt steak','beef','long','steak',1.7,'Skirt steak is long and thin, so it cooks super fast!',{L:186,W:38,grain:60}),
  C('b-flank','Flank steak','beef','long','steak',1.5,'Flank steak is flat with long lines called the grain.',{L:164,W:72,grain:0}),
  C('b-tritip','Tri-tip','beef','tri','steak',.85,'Tri-tip is shaped like a triangle.'),
  C('b-picanha','Picanha','beef','cap','steak',1,'Picanha wears a cozy fat cap on top.'),
  C('b-chuck','Chuck roast','beef','roast','braise',1,'Chuck roast cooks slowly until it falls apart.'),
  C('b-flat','Brisket flat','beef','brisket','brisket',1,'The brisket flat is the long, lean part.'),
  C('b-point','Brisket point','beef','brisket','brisket',.95,'The brisket point is the thick, juicy part.',{point:1}),
  C('b-plate','Plate short ribs','beef','ribs','brisket',1.35,'Plate short ribs are giant dinosaur bones!',{n:3,fat:1,rest:8}),
  C('b-flanken','Flanken short ribs','beef','flanken','thinrib',1.7,'Flanken ribs are cut across the bones, thin and quick.'),
  C('b-back','Beef back ribs','beef','ribs','ribs',1,'Back ribs come from right behind the ribeye.',{n:6}),
  C('b-shank','Beef shank','beef','shank','braise',.9,'A shank has a round bone with yummy marrow inside.'),
  C('b-oxtail','Oxtail','beef','oxtail','braise',1.05,'Oxtail comes from the cow’s tail!',{n:3}),
  C('b-burger','Beef burger','beef','patty','burger',1,'Burgers are made from ground beef.'),
  // ---- lamb
  C('l-rib','Lamb rib chop','lamb','lchop','chop',1.1,'A lamb rib chop has a little bone handle.'),
  C('l-loin','Lamb loin chop','lamb','tchop','chop',1.05,'A lamb loin chop looks like a tiny T-bone.'),
  C('l-shoulder','Lamb shoulder chop','lamb','schop','chop',.95,'A shoulder chop has a small round bone.'),
  C('l-rack','Rack of lamb','lamb','rack','roast',1.4,'A rack of lamb has a row of bones like a little fence.'),
  C('l-leg','Leg of lamb','lamb','leg','roast',.8,'A leg of lamb is a big roast for a party.'),
  C('l-loinroast','Lamb loin roast','lamb','roast','roast',1.05,'A loin roast is tied with string to stay round.',{small:1}),
  C('l-rump','Lamb rump','lamb','cap','roast',1.3,'Lamb rump is a small, tasty roast.',{small:1}),
  C('l-breast','Lamb breast','lamb','ribs','ribs',1.1,'Lamb breast is thin and gets crispy in the smoker.',{n:7,thin:1}),
  C('l-shank','Lamb shank','lamb','shank','braise',1,'Lamb shanks cook slowly until super soft.',{small:1}),
  C('l-spare','Lamb spare ribs','lamb','ribs','ribs',1.15,'Lamb ribs are little and sticky.',{n:5}),
  C('l-neck','Lamb neck slices','lamb','oxtail','braise',1.1,'Neck slices are round with a bone in the middle.',{n:2}),
  C('l-burger','Lamb burger','lamb','patty','burger',1,'Lamb burgers are made from ground lamb.'),
  // ---- chicken
  C('c-whole','Whole chicken','chicken','bird','bird',.8,'A whole chicken roasts until it is golden.'),
  C('c-spatch','Spatchcocked chicken','chicken','flatbird','bird',1.35,'Spatchcocked means opened up flat, so it cooks faster.'),
  C('c-breast','Chicken breast','chicken','breast','poultry',1,'Chicken breast is the big white meat.'),
  C('c-tender','Chicken tenderloin','chicken','tenders','poultry',1.8,'Tenderloins are little strips hiding under the breast.'),
  C('c-thighbl','Boneless chicken thigh','chicken','thigh','poultry',1.25,'Thighs are extra juicy dark meat.'),
  C('c-thighb','Bone-in chicken thigh','chicken','thighb','poultry',.85,'A bone-in thigh takes a bit longer to cook.'),
  C('c-drum','Chicken drumstick','chicken','drum','poultry',.9,'A drumstick has a bone handle to hold.'),
  C('c-quarter','Chicken leg quarter','chicken','quarter','poultry',.75,'A leg quarter is the thigh and drumstick together.'),
  C('c-flat','Chicken wing flat','chicken','wflat','wing',1.6,'A wing flat has two skinny bones.'),
  C('c-drumette','Chicken drumette','chicken','drumette','wing',1.5,'A drumette looks like a tiny drumstick.'),
  C('c-burger','Chicken burger','gchicken','patty','gburger',1,'Chicken burgers need the green star too.'),
  // ---- duck
  C('d-whole','Whole duck','duck','bird','bird',.75,'Ducks have a cozy layer of fat under the skin.',{duck:1}),
  C('d-breast','Duck breast','duck','dbreast','duckbreast',1,'Duck breast cooks skin side down first, to make it crispy.'),
  C('d-leg','Duck leg','duck','quarter','slowduck',1,'Duck legs roast low and slow until super tender.',{duck:1}),
  C('d-thigh','Duck thigh','duck','thighb','slowduck',1.1,'A duck thigh is rich, dark meat.',{duck:1}),
  C('d-drum','Duck drumstick','duck','drum','slowduck',1.15,'A duck drumstick is a little handle of meat.',{duck:1}),
  C('d-wing','Duck wing','duck','wflat','wing',1.4,'Duck wings are perfect for sticky sauce.',{duck:1}),
  C('d-burger','Duck burger','duck','patty','gburger',1,'Duck burgers use the poultry green star.')
];
// ---- fish: species x form
const FORMS = {
  fillet:{shape:'fillet',profile:'fillet',name:'fillet',th:1},
  steak:{shape:'fsteak',profile:'fishsteak',name:'steak',th:1},
  portion:{shape:'portion',profile:'portion',name:'portion',th:1},
  whole:{shape:'fwhole',profile:'wholefish',name:'whole',th:1}
};
const FISH_FORMS = {salmon:['fillet','steak'],trout:['fillet','whole'],cod:['fillet','portion'],halibut:['fillet','steak'],
  tuna:['steak'],swordfish:['steak'],mahi:['fillet','portion'],snapper:['fillet','whole'],seabass:['fillet','whole'],
  mackerel:['fillet','whole'],sardine:['whole'],tilapia:['fillet','whole']};
const FORM_FACT = {fillet:'A fillet is a boneless side of the fish.',steak:'A fish steak is cut straight across, with a bone in the middle.',
  portion:'A portion is a thick, neat block of fish.',whole:'A whole fish still has its head and tail!'};
for(const sp in FISH_FORMS) for(const f of FISH_FORMS[sp]){
  const F=FORMS[f], S=FISH[sp];
  CUTS.push({id:'f-'+sp+'-'+f, name:f==='whole'?'Whole '+S.name.toLowerCase():S.name+' '+F.name, species:S.name, form:F.name,
    group:'fish', fish:sp, shape:F.shape, profile:F.profile, th:F.th*(sp==='sardine'?2:sp==='mackerel'||sp==='trout'?1.3:sp==='tilapia'?1.2:1),
    fact:S.fact+' '+FORM_FACT[f], m:{}});
}

const GROUPS = [
  {id:'beef', name:'Beef', animal:'cow', say:'Beef comes from cows.'},
  {id:'lamb', name:'Lamb', animal:'sheep', say:'Lamb comes from sheep.'},
  {id:'chicken', name:'Chicken', animal:'chicken', say:'Chicken!'},
  {id:'duck', name:'Duck', animal:'duck', say:'Duck!'},
  {id:'fish', name:'Fish', animal:'fish', say:'Fish from the sea and rivers.'}
];
const groupOf = c => c.group==='gchicken'?'chicken':c.group;

/* Customers (never the same animal as the food!). */
const CUSTOMERS = ['bear','bunny','fox','frog','owl','hippo','cat','dog'];
const CUST_NAME = {bear:'Bear',bunny:'Bunny',fox:'Fox',frog:'Frog',owl:'Owl',hippo:'Hippo',cat:'Kitty',dog:'Puppy'};

/* Campaign. pick = cards shown on the counter (first = the order).
   stations = which station buttons appear. nums = show numbers on the thermometer. */
const LEVELS = [
  {id:'sizzle', name:'First Sizzle', color:'#ff8a1f', stations:['grill'], presetHeat:true, nums:false,
   intro:"Hi! I'm Chef Rocco. Let's cook our very first order together!",
   orders:[{cut:'c-thighbl', cust:'bunny', pick:['c-thighbl'], tut:true},
           {cut:'c-drum', cust:'bear', pick:['c-drum','c-thighbl']}]},
  {id:'steak', name:'Steakhouse', color:'#e8392f', stations:['grill','smoker'], presetHeat:false, nums:false,
   intro:'Welcome to the pretend steakhouse! Customers want rare, with a red heart, or medium-rare, with a pink flower.',
   orders:[{cut:'b-ribeye', done:'mrare', cust:'fox', pick:['b-ribeye','b-strip','b-tbone']},
           {cut:'b-filet', done:'rare', cust:'hippo', pick:['b-filet','b-sirloin','b-ribeye']},
           {cut:'b-skirt', done:'mrare', cust:'owl', pick:['b-skirt','b-flank','b-hanger'], tip:'Skirt steak is thin, so it cooks fast. Check early!'},
           {cut:'b-picanha', done:'rare', cust:'cat', pick:['b-picanha','b-tritip','b-strip']}]},
  {id:'fish', name:'Fish Dock', color:'#2f9bff', stations:['grill','skillet','smoker'], presetHeat:false, nums:true,
   intro:'Fish dock! Fish is gentle, so we flip it gently. And we check the thickest part.',
   orders:[{cut:'f-salmon-fillet', cust:'bear', pick:['f-salmon-fillet','f-trout-fillet','f-salmon-steak']},
           {cut:'f-swordfish-steak', cust:'cat', pick:['f-swordfish-steak','f-halibut-steak','f-tuna-steak']},
           {cut:'f-trout-whole', cust:'owl', pick:['f-trout-whole','f-snapper-whole','f-mackerel-whole']}]},
  {id:'farm', name:'Farm Feast', color:'#2fbf4a', stations:['grill','skillet','oven','smoker'], presetHeat:false, nums:true,
   intro:'Farm feast! Lamb, chicken and duck. Each one has its own thermometer target.',
   orders:[{cut:'l-rib', cust:'dog', pick:['l-rib','l-loin','l-shoulder']},
           {cut:'c-spatch', cust:'fox', pick:['c-spatch','c-whole','d-whole']},
           {cut:'d-breast', cust:'hippo', pick:['d-breast','c-breast','f-salmon-fillet']},
           {memory:true}]},
  {id:'smoke', name:'Smokehouse', color:'#8a5a3c', stations:['grill','oven','smoker'], presetHeat:false, nums:true,
   intro:'The smokehouse! Low and slow. We watch for bark, wrap it up, poke for tender, and let it rest.',
   orders:[{cut:'b-plate', cust:'bear', pick:['b-plate','b-back','l-spare']},
           {cut:'b-flat', cust:'bunny', pick:['b-flat','b-point','b-chuck'], table:true}]},
  {id:'party', name:'BBQ Party', color:'#b07cff', stations:['grill','skillet','oven','smoker'], presetHeat:false, nums:true, party:true,
   intro:"It's party day! Smoke a brisket, and while it rests, cook a burger for Frog.",
   orders:[{cut:'b-point', cust:'hippo', pick:['b-point','b-flat','b-plate']},
           {cut:'b-burger', cust:'frog', pick:['b-burger','l-burger','c-burger'], after:'rest'}]}
];

/* Memory game for Farm Feast: [picture A, picture B] pairs. */
const MEMORY = [
  [['cut','l-rib'],['animal','sheep']], [['cut','c-drum'],['animal','chicken']], [['cut','d-breast'],['animal','duck']]
];
const MEMORY2 = [
  [['cut','b-flat'],['station','smoker']], [['cut','c-whole'],['station','oven']], [['cut','b-ribeye'],['station','grill']]
];

window.GM = {TARGETS,BAND_SAY,PROFILES,STATIONS,COLORS,FISH,CUTS,GROUPS,groupOf,CUSTOMERS,CUST_NAME,LEVELS,MEMORY,MEMORY2};
})();
