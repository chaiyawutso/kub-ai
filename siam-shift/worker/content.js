const residents = [
  {name:'Saen',role:'Architect',bio:'Raised above a shop in Sam Yan, Saen collects old floor plans. He wants to put every walk to school in the shade.',quote:'Look up a floor. The old shop signs are still there.'},
  {name:'Khim',role:'Station officer',bio:'Khim knows each train by ear. After her shift she helps first-time visitors find shortcuts through Siam.',quote:'Which exit? A good meeting spot needs a number.'},
  {name:'Namhom',role:'Dancer',bio:'Namhom practiced in shop windows after closing time. Now she leads a dance circle for people afraid of the stage.',quote:'Miss a step? Smile. The chorus comes back around.'},
  {name:'Mek',role:'Inventor',bio:'Mek salvages motors from broken fans. His latest cart turns pedal power into bowls of shaved ice.',quote:'If it still spins, give me one more go.'},
  {name:'June',role:'Electronics engineer',bio:'June builds lights that dance to live music. A tiny river winds through every circuit board she designs.',quote:'Clap twice and watch the colors change.'},
  {name:'Maprang',role:'Botanist',bio:'Maprang started counting street trees in college. She carries a leaf press and a pencil worn down to a stub.',quote:'See the bite marks? There’s a caterpillar nearby.'},
  {name:'Run',role:'Bike courier',bio:'Run delivers small parcels around Pathum Wan. He knows each alley by the smell of its bakeries.',quote:'I smell butter. One more turn.'},
  {name:'Tul',role:'Futsal striker',bio:'Once a ball boy, Tul now coaches a neighborhood team. On match days he plays up front for the market vendors.',quote:'One goal will do if everyone gets a touch.'},
  {name:'Fai',role:'Illustrator',bio:'Fai draws faces on used train tickets. Together they form a portrait map of the neighborhood.',quote:'Lend me a smile. I’ll draw it right back.'},
  {name:'Odd',role:'Shadow puppeteer',bio:'Odd cuts puppets from snack boxes. His star is a nervous ghost who always boards the wrong train.',quote:'Will our ghost get home tonight? Stick around.'},
  {name:'Pim',role:'Volunteer nurse',bio:'Pim runs a rest stop for athletes. Her pocket map marks every free water refill along the running route.',quote:'Bottle running low? Follow me.'},
  {name:'Phai',role:'Film photographer',bio:'With his father’s camera, Phai shoots the same corner every week to see what the city has changed.',quote:'Wait a second. The train shadow is almost here.'},
  {name:'Mali',role:'Ceramic artist',bio:'Mali makes cups like the ones in her grandmother’s rice shop. Every base bears the paw print of the shop cat.',quote:'Check underneath. Ginger signed it too.'},
  {name:'Sun',role:'Astronomer',bio:'Sun shares his telescope with strangers. Each month he catches the moon between two towers for his calendar.',quote:'If the clouds clear, come see the craters.'},
  {name:'Peck',role:'Robot mechanic',bio:'Peck turns old toys into ball collectors. His first robot still chases meatballs whenever a food cart passes.',quote:'See tiny wheels headed for the noodles? Call me.'},
  {name:'Kan',role:'Aquarium diver',bio:'Kan tends a giant reef tank and teaches people to draw fish from memory. She is illustrating a guide to Thai reefs.',quote:'Look closely. Each fish wears a different pattern.'},
  {name:'Dej',role:'Jazz pianist',bio:'Dej plays open-air sets around Siam. He slips street sounds into each new tune and lets the crowd guess the source.',quote:'Hear that spoon on the glass? That’s my next beat.'},
  {name:'Dao',role:'Calligrapher',bio:'Dao paints names on red paper for family shops. She keeps the first brush her mother ever made her.',quote:'Let the brush breathe before the last stroke.'},
  {name:'Kit',role:'Noodle chef',bio:'Kit runs a noodle cart with his sister. Every winter he tries to match the broth their father made on rainy nights.',quote:'Taste it before you reach for the chili.'},
  {name:'Mint',role:'Tea blender',bio:'Mint trades tasting notes with tea sellers across Yaowarat. Her house blend smells of toasted rice and jasmine.',quote:'The second cup tells you more.'},
  {name:'Poh',role:'Greengrocer',bio:'Poh started with a basket of limes. Today he supplies three blocks of kitchens and saves the ripest fruit for his neighbors.',quote:'That mango needs one more sleep.'},
  {name:'Pimdao',role:'Goldsmith',bio:'Pimdao repairs heirloom bracelets at a bench facing the street. She remembers each family by the clasp they chose.',quote:'Your grandmother picked the little lotus, right?'},
  {name:'Han',role:'Walking guide',bio:'Han leads tiny tours through the old trading lanes. He begins each walk with a story from a shopkeeper.',quote:'We have time for one more alley.'},
  {name:'Fah',role:'Festival drummer',bio:'Fah directs a drum crew that rehearses on padded stools. She saves the big drum for the parade.',quote:'Listen for three quick taps. That’s your cue.'},
  {name:'Niran',role:'Art conservator',bio:'Niran restores painted doors and photographs the faded layers underneath. He can date a storefront by its shade of green.',quote:'The oldest color is hiding under the hinge.'},
  {name:'Bee',role:'Printmaker',bio:'Bee carves market scenes into wood blocks. She trades fresh prints for stories from the morning vendors.',quote:'The first print always goes to the stall owner.'},
  {name:'Chai',role:'Sprinter',bio:'Chai trained by racing his brothers to breakfast. Now he keeps their handwritten times inside his spike bag.',quote:'One lap to warm up. Then we race.'},
  {name:'Fern',role:'Relay coach',bio:'Fern coaches a relay squad drawn from four schools. She paints a tiny stripe on the baton for each clean handoff.',quote:'Eyes ahead. Trust that hand behind you.'},
  {name:'Tao',role:'Museum curator',bio:'Tao archives sports memorabilia, from signed medals to ticket stubs. His favorite exhibit is a pair of shoes worn flat.',quote:'These soles have a whole season in them.'},
  {name:'Nam',role:'Street skater',bio:'Nam films single-take skate runs. She chalks little stars beside the smoothest stretches of pavement.',quote:'The trick starts before you leave the ground.'},
  {name:'Oak',role:'Team tailor',bio:'Oak sews custom jerseys in a narrow shop near the stadium. He stitches a good-luck thread into every collar.',quote:'Which number should I sew on the back?'},
  {name:'Prae',role:'Sports announcer',bio:'Prae learned to call races on a toy microphone. She checks every athlete’s name with their family before going live.',quote:'Tell me how your fans say it.'},
  {name:'Yim',role:'Florist',bio:'Yim strings jasmine garlands with her aunt. A different flower from the morning delivery goes in her hair each day.',quote:'Smell the jasmine before the sun gets too high.'},
  {name:'Boon',role:'Conductor',bio:'Boon leads a lunchtime orchestra of office workers. He taps out the tempo with a pencil from his first music lesson.',quote:'Let the last note hang in the air.'},
  {name:'Nook',role:'Pastry baker',bio:'Nook bakes pandan buns before the first train. She saves the ones shaped like clouds for the station crew.',quote:'Tear it open while the middle is warm.'},
  {name:'Kiet',role:'Watchmaker',bio:'Kiet repairs watches with his grandfather’s tools. On Sundays he records the uneven ticks of clocks around the city.',quote:'Give it a listen. That little skip is gone.'},
  {name:'Pearl',role:'Fashion stylist',bio:'Pearl dresses window displays in looks inspired by commuters. She keeps a sketchbook of favorite color combinations.',quote:'That umbrella would make a great skirt.'},
  {name:'Ton',role:'Stage technician',bio:'Ton builds small stages for pop-up shows. A roll of bright tape and a folding ruler live in his back pocket.',quote:'The pink mark is dead center.'},
  {name:'Aom',role:'Local reporter',bio:'Aom runs a neighborhood bulletin from a café table. Her most popular column follows a cat that rides the skywalk.',quote:'Have you seen a tabby with one white sock?'},
  {name:'Sin',role:'Perfumer',bio:'Sin bottles memories of the district, from pavement after rain to the orange peel at a juice stand.',quote:'Close your eyes. Which corner are you on?'},
  {name:'Lin',role:'Librarian',bio:'Lin runs a book swap in the park. She leaves tiny sketches of leaves between the pages of her favorite novels.',quote:'Found a fern? You’ve picked a good one.'},
  {name:'Sky',role:'Rowing instructor',bio:'Sky teaches first-time rowers on the lake. He can take a boat around the reeds without waking the ducks.',quote:'Easy on the oars. Our passengers are sleeping.'},
  {name:'Nok',role:'Birdwatcher',bio:'Nok learned bird calls from her father. She is recording a sound map of the lake one dawn at a time.',quote:'Hear the whistle after the traffic fades?'},
  {name:'Pat',role:'Gardener',bio:'Pat grows cuttings on a kitchen windowsill before planting them out. He names each seed tray after a street.',quote:'Wireless Road just sprouted its first leaves.'},
  {name:'Joy',role:'Yoga instructor',bio:'Joy teaches on a patch of grass beside the pavilion. Her class ends when the park musicians start tuning up.',quote:'Leave a little room for the late arrivals.'},
  {name:'Wit',role:'Park ranger',bio:'Wit checks paths and signs at first light. He keeps a lost-and-found ledger full of hats, keys and one lone fin.',quote:'Tell me the color. I might have it right here.'},
  {name:'May',role:'Violinist',bio:'May practices by the lake to hear the echo under the pavilion roof. She takes one request from a passerby each day.',quote:'Hum the first few bars for me.'},
  {name:'Sand',role:'Cartographer',bio:'Sand maps quiet routes through the park. His hand-drawn maps include drinking fountains and benches with good shade.',quote:'A map should tell you where to sit, too.'},
  {name:'Lek',role:'Marionette artist',bio:'Lek builds birds from bamboo and fishing line. His traveling puppet booth folds down to the size of a suitcase.',quote:'Watch the wings when I loosen the string.'},
  {name:'Rose',role:'Sky photographer',bio:'Rose tracks the changing colors of the sky above the park. She makes postcards from her longest exposures.',quote:'The best blue comes just after sunset.'}
];

const jobs = [
  {name:'Siam in Focus',desc:'Borrow Phai’s camera and catch the train reflected in Paragon’s glass.',from:0,to:1,npc:11,icon:'camera',action:'Framing the train',bonus:'Frame two trains in one shot',express:'Cut through the station arcade'},
  {name:'Jasmine Express',desc:'Carry Mint’s jasmine tea from Sampeng to a tasting on Song Wat Road.',from:13,to:14,npc:19,icon:'cup',action:'Pouring the tea',bonus:'Serve a second pot of oolong',express:'Slip through the fabric stalls'},
  {name:'Relay Rush',desc:'Pick up Fern’s team baton at the station and take it to the track.',from:17,to:15,npc:27,icon:'flag',action:'Passing the baton',bonus:'Run a practice lap with the team',express:'Use the athletes’ entrance'},
  {name:'Neon Encore',desc:'Take June’s light board to the CentralWorld stage for a sound check.',from:22,to:20,npc:4,icon:'chip',action:'Testing the lights',bonus:'Sync every light to the bass',express:'Take the skywalk to the stage'},
  {name:'Moon over Water',desc:'Bring Sun’s telescope from the library to the pier for a moon watch.',from:29,to:26,npc:13,icon:'star',action:'Focusing the lens',bonus:'Sketch three lunar craters',express:'Follow the lakeside path'},
  {name:'Sidewalk Shuffle',desc:'Collect Namhom’s new dance mix and play it for the crew in Siam Square.',from:8,to:2,npc:2,icon:'music',action:'Playing the mix',bonus:'Teach the crowd the final step',express:'Cross through the covered plaza'},
  {name:'Paw Print Parcel',desc:'Bring Mali’s hand-thrown cups to a dessert shop on Yaowarat Road.',from:14,to:11,npc:12,icon:'box',action:'Unpacking the cups',bonus:'Arrange the cups by paw size',express:'Take the handcart down the lane'},
  {name:'Robot on the Run',desc:'Pick up Peck’s remote and rescue his robot from a noodle stall.',from:15,to:18,npc:14,icon:'chip',action:'Recalling the bot',bonus:'Calibrate the ball sensor',express:'Ride a bike past the food carts'},
  {name:'First Light',desc:'Collect fresh flowers from Yim and deliver a garland to Erawan Shrine.',from:24,to:21,npc:32,icon:'leaf',action:'Laying the garland',bonus:'Weave an extra lotus garland',express:'Walk through the hotel garden'},
  {name:'A Song for May',desc:'Take a score from the park library to May’s rehearsal at the pavilion.',from:29,to:27,npc:46,icon:'music',action:'Turning the pages',bonus:'Record a clean take of the duet',express:'Cut across the reading lawn'},
  {name:'Leaf Detective',desc:'Borrow Maprang’s field notes and find a heart-shaped leaf in the park.',from:5,to:6,npc:5,icon:'leaf',action:'Matching leaf veins',bonus:'Identify a second tree species',express:'Cycle through the campus lanes'},
  {name:'Red Letter Day',desc:'Bring Dao’s painted banners from the market to Chinatown Gate.',from:13,to:10,npc:17,icon:'flag',action:'Hanging the banners',bonus:'Paint a matching welcome sign',express:'Use the lantern makers’ alley'},
  {name:'A Winning Number',desc:'Take Oak’s vintage jersey to Tao for the sports museum exhibition.',from:18,to:16,npc:30,icon:'star',action:'Mounting the jersey',bonus:'Stitch the captain’s badge on',express:'Follow the team bus route'},
  {name:'Pandan Run',desc:'Deliver a tray of Nook’s warm buns to the crew at Chit Lom Station.',from:20,to:23,npc:34,icon:'food',action:'Sharing the buns',bonus:'Pack a box for the next shift',express:'Hop on the bakery delivery bike'},
  {name:'Dawn Chorus',desc:'Collect Nok’s recorder and capture the birds singing near the water.',from:28,to:26,npc:42,icon:'music',action:'Recording birdsong',bonus:'Isolate three different calls',express:'Take the path past the reeds'},
  {name:'Ticket to Siam',desc:'Gather used tickets for Fai’s portrait wall at the art center.',from:0,to:3,npc:8,icon:'train',action:'Pinning up tickets',bonus:'Finish a row of five portraits',express:'Ride one stop toward the gallery'},
  {name:'Lost in Ink',desc:'Carry Bee’s carved blocks from Song Wat to a print fair near Wat Traimit.',from:14,to:12,npc:25,icon:'book',action:'Pulling a print',bonus:'Make a signed two-color print',express:'Take the old warehouse passage'},
  {name:'Water Break',desc:'Pick up water on Rama I Road and refill Pim’s coolers at the stadium.',from:19,to:15,npc:10,icon:'heart',action:'Filling coolers',bonus:'Stock the visiting team bench',express:'Roll the cart through the side gate'},
  {name:'One White Sock',desc:'Follow Aom’s tip from Chit Lom and photograph the tabby near Gaysorn.',from:23,to:22,npc:38,icon:'camera',action:'Taking a cat photo',bonus:'Catch the cat waving its white paw',express:'Follow the paw prints upstairs'},
  {name:'Book Picnic',desc:'Sort donated books in the park and return them to Lin at the library.',from:25,to:29,npc:40,icon:'book',action:'Shelving the books',bonus:'Index the new poetry collection',express:'Use the garden service path'}
];

// Each row gives the resident's home area, two work stops and two personal stops.
// All five stops stay in the same district, including around midnight.
const localPlans = [
  [9,[5,'Teaching drafting'],[2,'Measuring awnings'],[3,'Sketching façades'],[6,'Planning a shaded walk']],
  [2,[0,'Checking platforms'],[1,'Inspecting the link'],[8,'Guiding visitors'],[7,'Learning sign language']],
  [7,[8,'Practicing the chorus'],[2,'Leading a dance circle'],[1,'Picking a stage look'],[6,'Training balance']],
  [9,[4,'Fixing fan motors'],[9,'Testing the ice cart'],[5,'Meeting inventors'],[3,'Studying moving art']],
  [24,[22,'Wiring a light board'],[20,'Tuning stage lights'],[23,'Recording train beats'],[21,'Sketching color ideas']],
  [5,[6,'Pressing leaves'],[5,'Cataloging trees'],[9,'Trading seeds'],[2,'Counting street trees']],
  [9,[7,'Collecting parcels'],[2,'Delivering packages'],[6,'Cycling a park loop'],[4,'Checking tire pressure']],
  [18,[15,'Practicing penalties'],[19,'Leading a team run'],[18,'Meeting the vendors'],[16,'Studying old matches']],
  [2,[3,'Hanging portraits'],[0,'Drawing commuters'],[8,'Designing postcards'],[6,'Sketching park cats']],
  [4,[3,'Rehearsing shadows'],[2,'Telling ghost stories'],[9,'Saving snack boxes'],[7,'Writing a puppet play']],
  [19,[15,'Staffing a rest stop'],[16,'Training volunteers'],[18,'Mapping refill points'],[17,'Meeting new runners']],
  [2,[0,'Chasing train shadows'],[3,'Printing negatives'],[1,'Testing reflections'],[4,'Hunting vintage film']],
  [14,[14,'Throwing clay cups'],[11,'Selling ceramics'],[13,'Choosing glazes'],[10,'Sketching patterns']],
  [28,[29,'Studying star charts'],[27,'Teaching astronomy'],[26,'Checking the sky'],[25,'Tracking the moon']],
  [18,[15,'Testing a ball robot'],[18,'Building a tiny motor'],[16,'Studying ball sizes'],[19,'Chasing a stray robot']],
  [2,[1,'Feeding reef fish'],[3,'Teaching fish drawing'],[5,'Meeting other divers'],[7,'Writing a reef guide']],
  [7,[8,'Playing open-air jazz'],[7,'Arranging a new tune'],[0,'Sampling train sounds'],[9,'Tapping a coffee cup']],
  [11,[13,'Painting shop names'],[14,'Teaching brushwork'],[10,'Copying old lettering'],[12,'Sketching temple tiles']],
  [11,[11,'Cooking noodle broth'],[13,'Picking green onions'],[14,'Trading family recipes'],[10,'Meeting his sister']],
  [14,[13,'Blending tea leaves'],[14,'Hosting a tea tasting'],[11,'Sampling roasted rice'],[10,'Meeting tea sellers']],
  [13,[13,'Stacking mangoes'],[11,'Delivering fresh limes'],[10,'Swapping fruit tips'],[14,'Sharing ripe fruit']],
  [11,[11,'Repairing bracelets'],[14,'Polishing gold clasps'],[13,'Browsing silk cords'],[12,'Drawing lotus buds']],
  [14,[10,'Greeting a tour group'],[12,'Leading a history walk'],[11,'Hearing shop stories'],[13,'Scouting new alleys']],
  [13,[10,'Leading drum practice'],[11,'Calling parade beats'],[14,'Wrapping drumsticks'],[13,'Shopping for ribbons']],
  [14,[12,'Restoring old paint'],[14,'Photographing doors'],[11,'Dating shop signs'],[10,'Matching pigments']],
  [11,[14,'Carving wood blocks'],[12,'Printing at the fair'],[13,'Trading market tales'],[10,'Drawing the arch']],
  [18,[15,'Running sprint drills'],[19,'Timing relay starts'],[17,'Meeting his brothers'],[18,'Sharing race times']],
  [19,[15,'Coaching handoffs'],[16,'Reviewing race film'],[18,'Marking the baton'],[17,'Greeting the squad']],
  [18,[16,'Labeling old medals'],[15,'Collecting match kits'],[17,'Finding ticket stubs'],[19,'Interviewing runners']],
  [19,[19,'Filming a skate run'],[15,'Teaching new skaters'],[18,'Chalking smooth spots'],[17,'Checking wheel wear']],
  [18,[18,'Sewing team shirts'],[15,'Fitting the players'],[16,'Studying jersey cuts'],[19,'Choosing team colors']],
  [19,[15,'Calling a race'],[16,'Recording interviews'],[17,'Learning team names'],[18,'Practicing voice drills']],
  [24,[24,'Stringing jasmine'],[21,'Delivering garlands'],[23,'Meeting flower growers'],[20,'Drawing flower stalls']],
  [24,[20,'Conducting a concert'],[22,'Rehearsing strings'],[23,'Timing a new piece'],[24,'Marking sheet music']],
  [24,[20,'Baking pandan buns'],[23,'Delivering warm buns'],[22,'Sketching pastry shapes'],[21,'Sharing a snack']],
  [22,[22,'Repairing watches'],[20,'Fitting watch bands'],[23,'Checking station time'],[24,'Recording old clocks']],
  [24,[22,'Styling a window'],[20,'Choosing fabrics'],[23,'Sketching commuters'],[24,'Matching swatches']],
  [24,[20,'Building a stage'],[22,'Marking the floor'],[23,'Meeting the crew'],[21,'Taking a quiet walk']],
  [22,[23,'Interviewing riders'],[20,'Editing the bulletin'],[22,'Tracking a tabby'],[24,'Looking for headlines']],
  [24,[22,'Blending perfume'],[20,'Testing new scents'],[21,'Smelling fresh jasmine'],[24,'Collecting citrus peel']],
  [28,[29,'Shelving returns'],[25,'Hosting a book swap'],[27,'Drawing bookmarks'],[26,'Reading by the lake']],
  [28,[26,'Teaching rowing'],[27,'Explaining oar grips'],[25,'Watching the ducks'],[28,'Walking to the lake']],
  [28,[26,'Recording bird calls'],[29,'Labeling field tapes'],[25,'Counting herons'],[27,'Practicing whistles']],
  [28,[25,'Planting cuttings'],[27,'Watering the beds'],[26,'Inspecting reeds'],[28,'Naming seed trays']],
  [28,[27,'Leading a yoga class'],[25,'Teaching stretches'],[26,'Listening to the lake'],[28,'Meeting new students']],
  [28,[25,'Checking paths'],[27,'Sorting lost items'],[28,'Reading trail signs'],[26,'Counting life jackets']],
  [28,[27,'Playing violin'],[26,'Testing the echo'],[25,'Taking song requests'],[29,'Studying a new score']],
  [28,[29,'Drawing trail maps'],[25,'Mapping shady seats'],[26,'Tracing the shoreline'],[27,'Measuring walking time']],
  [28,[27,'Flying bamboo birds'],[25,'Running a puppet booth'],[26,'Studying wing beats'],[28,'Packing his suitcase']],
  [28,[26,'Shooting the skyline'],[29,'Making postcards'],[25,'Tracking the clouds'],[27,'Planning a long shot']]
];

const neighborhoodLunch = [
  [[9,'Eating at the market'],[2,'Trying a new café'],[7,'Lunching with friends'],[4,'Visiting the food court'],[6,'Opening a picnic box']],
  [[10,'Meeting for dumplings'],[11,'Sharing a noodle bowl'],[13,'Buying steamed buns'],[14,'Having tea and toast']],
  [[15,'Sharing a team lunch'],[17,'Picking up a rice box'],[18,'Queuing for noodles'],[19,'Taking a curry break']],
  [[20,'Visiting the food court'],[22,'Having a café lunch'],[23,'Collecting a lunch box'],[24,'Buying grilled chicken']],
  [[25,'Enjoying a picnic'],[26,'Eating by the lake'],[27,'Sharing fresh fruit'],[28,'Picking up fried rice']]
];

function routine(id, day) {
  const [home,a,b,c,d] = localPlans[id];
  const week = Math.floor(day / 7), weekday = day % 7;
  let state = Math.imul(week + 1, 0x9e3779b1) ^ Math.imul(id + 1, 0x85ebca6b);
  function pick(n) {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * n);
  }
  // Everyone on the same in-game week shares the same roster, even after a reload.
  const shift = pick(3), hobby = pick(2), swap = pick(2);
  state ^= Math.imul(weekday + 1, 0x27d4eb2d);
  const [first,second] = (swap + weekday) % 2 ? [a,b] : [b,a];
  const [early,late] = (hobby + pick(3)) % 2 ? [c,d] : [d,c];
  const area = home < 10 ? 0 : Math.floor(home / 5) - 1;
  const meals = neighborhoodLunch[area].filter(([place]) => place !== first[0] && place !== second[0]);
  const slot = (hour,[place,action]) => ({hour,place,action});
  return [
    slot(0,[home,'Sleeping at home']),
    slot(6 + pick(2), early),
    slot(8 + shift, first),
    slot(12 + pick(2), meals[pick(meals.length)]),
    slot(14 + pick(2), second),
    slot(17 + pick(3), late),
    slot(21 + pick(3), [home,'Resting at home'])
  ];
}
