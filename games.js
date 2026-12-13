// games.js - every game, skill and coach on the site. This is the ONE place to add or change them.
//
// Each game has: key (letters and digits, 2-12), name, short (2-4 letters for the small previews),
// page (its training page), video (a short looping clip in the Video folder, or null),
// image (a picture to show instead of, or while loading, the video; or null),
// color (the card color when there is no video or picture) and a list of skills.
//
// The clip for each game must be named exactly as its video line says. Until the file exists,
// the card shows its picture or its color, so nothing looks broken.
// Each skill has: name (letters only, 2-20), text (the paragraph on the training page) and its coaches.
// Each coach has: id (2-6 lowercase letters or digits, never used twice), name, role, bio,
// price (pesos, per session), days (0 = Sunday ... 6 = Saturday) and from/to (hours, 24-hour clock).
//
// To ADD A COACH or SKILL: add it below, upload this file, then open Admin -> Coaches and press Save
// so the database learns the new coach's price.
// To ADD A GAME: add it below, copy val.html to a new page (change data-game and the file name),
// then open Admin -> Coaches and press Save.

var GAMES = [
    {
        key: "Valorant",
        name: "Valorant",
        short: "VAL",
        page: "val.html",
        video: "Video/Valorant.mp4",
        image: null,
        color: "#3a2024",
        skills: [
            {
                name: "Aim",
                text: "Good aim in Valorant starts with crosshair placement, not fast flicks. Keep your crosshair at head height and aimed at the spots where an enemy is most likely to appear, so you only need small adjustments when you see someone. Use a lower sensitivity so you can control your movements precisely, and aim with your whole arm rather than just your wrist. Before you shoot, stop moving. Your shots are only accurate when you’re standing still or counter-strafing, which means tapping the opposite movement key to stop instantly. Then pick the right shooting style for the range: a single tap or short burst at long distance, and a full spray only up close. A good routine is to warm up in the Range or an aim trainer for 10 to 15 minutes, then focus on one thing at a time, such as headshot rate or counter-strafing, instead of trying to improve everything at once.",
                coaches: [
                {"id": "a1", "name": "Mika", "role": "Duelist main", "bio": "Crosshair placement and first-bullet accuracy.", "price": 500, "days": [1, 2, 3, 4, 5], "from": 17, "to": 21},
                {"id": "a2", "name": "Dante", "role": "Sentinel main", "bio": "Spray control and holding angles.", "price": 450, "days": [0, 2, 4, 6], "from": 10, "to": 16},
                {"id": "a3", "name": "Ayla", "role": "Flex player", "bio": "Warm-up routines and fixing bad habits.", "price": 400, "days": [1, 3, 5, 6], "from": 14, "to": 20}
                ]
            },
            {
                name: "Movement",
                text: "Movement in Valorant is about staying hard to hit while keeping your own shots accurate. Since you can’t shoot accurately while moving, the key skill is peeking: step out to see an enemy, stop, shoot, and step back. Strafing side to side while you peek makes you harder to hit, and counter-strafing lets you stop on the exact frame you want to shoot. Walk (hold Shift) when you don’t want to make noise, because running makes sounds that nearby enemies can hear. When you hold an angle, take one at a time instead of rushing out into several, and avoid jumping into fights unless you have a reason to. Jumping makes you very inaccurate, so it’s mostly useful for dodging shots in a pinch. As you improve, learn the movement abilities your agents have, like dashes and jumps, and think about when to use them.",
                coaches: [
                {"id": "m1", "name": "Juno", "role": "Initiator main", "bio": "Shoulder peeks, jiggles and counter-strafing.", "price": 450, "days": [1, 2, 3, 4], "from": 18, "to": 22},
                {"id": "m2", "name": "Rex", "role": "Duelist main", "bio": "Wide swings, trades and crossfires.", "price": 500, "days": [0, 5, 6], "from": 9, "to": 15},
                {"id": "m3", "name": "Sol", "role": "Controller main", "bio": "Positioning and quiet rotations.", "price": 400, "days": [2, 3, 4, 5], "from": 15, "to": 19}
                ]
            },
            {
                name: "Gamesense",
                text: "Game sense is your ability to make good decisions using the information you have, and it’s often what separates a good player from a great one. Start by tracking the basics: the round timer, how many enemies are alive, where the spike is, and what your team’s economy looks like. Listen for footsteps, abilities, and reloads, and watch the minimap and kill feed, because they tell you where enemies are and what they’re doing. From there, think about what the enemy is likely to do next. If you’ve seen two players go to one site, the rest of their team might be somewhere else. Position yourself for the situation, not just for where you feel comfortable, and avoid repeating the same plays so you’re harder to predict. Use your utility to gain information or take space instead of using it as soon as it’s ready, and communicate what you learn to your team with short, clear callouts. Reviewing your own replays is one of the best ways to build game sense, because you can see the mistakes you didn’t notice in the moment.",
                coaches: [
                {"id": "g1", "name": "Nova", "role": "In-game leader", "bio": "Round reads, calls and team economy.", "price": 600, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "g2", "name": "Kai", "role": "Controller main", "bio": "Utility timing and site retakes.", "price": 500, "days": [0, 2, 4, 6], "from": 11, "to": 17},
                {"id": "g3", "name": "Wren", "role": "Analyst", "bio": "Replay reviews and decision making.", "price": 450, "days": [1, 2, 3, 4, 5], "from": 19, "to": 22}
                ]
            },
            {
                name: "Utility",
                text: "Utility is what turns good aim into a won round. Learn what each of your abilities is for, and use them with a plan: smoke to cut a sightline, flash for a teammate who is about to swing, or a trap to hold a flank. Don’t spend abilities just because they’re ready. Save the ones that decide fights. Practice a few reliable setups on each map, and always ask what your ability does for the team before you use it.",
                coaches: [
                {"id": "vu1", "name": "Ren", "role": "Controller main", "bio": "Smokes, flashes and timing your abilities.", "price": 450, "days": [1, 2, 4, 5], "from": 17, "to": 21},
                {"id": "vu2", "name": "Zara", "role": "Initiator main", "bio": "Recon and flash setups that win entries.", "price": 500, "days": [0, 3, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Positioning",
                text: "Where you stand decides most fights before the first shot. Hold angles from a spot where you can see one enemy at a time and have a way to fall back. Avoid standing in the open where several enemies can see you. Use cover, take off-angles to surprise a repeated push, and move before the enemy has time to prepare. After taking a fight, change your spot so the next peek isn’t predictable.",
                coaches: [
                {"id": "vp1", "name": "Ozzy", "role": "Sentinel main", "bio": "Holding sites and playing off teammates.", "price": 450, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "vp2", "name": "Lira", "role": "Flex player", "bio": "Off-angles, fallbacks and safe repositioning.", "price": 400, "days": [0, 2, 4, 6], "from": 10, "to": 16}
                ]
            },
            {
                name: "Teamplay",
                text: "Valorant is a team game, and the best players make the people around them better. Give short, clear callouts: where the enemy is, how many, and what they have. Stay close enough to your team to trade a kill when someone falls, and plan your abilities together. Agree on a plan before each round, adapt when it fails, and stay calm after a lost round. A positive team wins more rounds than a team with a little more aim.",
                coaches: [
                {"id": "vt1", "name": "Cade", "role": "In-game leader", "bio": "Comms, trades and calling the round.", "price": 550, "days": [2, 3, 4], "from": 18, "to": 22},
                {"id": "vt2", "name": "Mei", "role": "Support main", "bio": "Playing for your team and trading kills.", "price": 450, "days": [0, 1, 5, 6], "from": 13, "to": 19}
                ]
            }
        ]
    },
    {
        key: "LoL",
        name: "League of Legends",
        short: "LoL",
        page: "lol.html",
        video: "Video/League of Legends.mp4",
        image: null,
        color: "#2a2a3a",
        skills: [
            {
                name: "Laning",
                text: "The laning phase is where most games are quietly won or lost. Focus on last-hitting minions first, because gold and experience from farming matter more than early kills. Learn wave management: freezing the wave near your tower keeps you safe, while pushing it lets you recall or roam. Trade with your opponent when their key ability is on cooldown, and back off when your health or mana is low. Keep an eye on the minimap for the enemy jungler, and buy a control ward so you aren’t caught off guard. If you want to improve one thing at a time, start with your minion count at ten minutes.",
                coaches: [
                {"id": "ln1", "name": "Bram", "role": "Mid laner", "bio": "Last-hitting, trading and wave control.", "price": 500, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "ln2", "name": "Cleo", "role": "ADC main", "bio": "Bot lane spacing and farming under pressure.", "price": 450, "days": [0, 3, 5, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Macro",
                text: "Macro is what you do when you’re not fighting: where you go, when you go, and why. Check the minimap every few seconds, and ask yourself where the enemy team is before you commit to a plan. After winning a fight or a lane, turn the advantage into something permanent, like a tower, Dragon or Baron, instead of wandering back to base. Rotate with your wave pushed so you arrive at an objective with pressure. Ward the areas where enemies will approach, and recall at moments when you can afford the lost time. A good habit is to give every minute a goal: farm, vision, objective or reset.",
                coaches: [
                {"id": "mc1", "name": "Hana", "role": "Jungler", "bio": "Pathing, objectives and tempo.", "price": 500, "days": [1, 2, 4, 5], "from": 18, "to": 22},
                {"id": "mc2", "name": "Dmitri", "role": "Support main", "bio": "Vision control and rotations.", "price": 400, "days": [0, 2, 6], "from": 10, "to": 16}
                ]
            },
            {
                name: "Teamfights",
                text: "Teamfights are decided by positioning and decisions more than raw mechanics. Know your role in the fight: a carry should stay safe and hit the closest target, while a tank should start fights and protect the team. Track key enemy cooldowns, like their ultimates and flash, and fight when they’re down. Don’t chase kills into the fog, because it often leaves your team outnumbered. Focus on the target your team can reach safely, and use your abilities when they’ll hit multiple enemies. After each fight, check what happened, because the winner is usually the team that played around its objectives and vision.",
                coaches: [
                {"id": "tf1", "name": "Tala", "role": "Top laner", "bio": "Engage timing and peeling for your carries.", "price": 450, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "tf2", "name": "Reuben", "role": "ADC main", "bio": "Positioning and target priority.", "price": 500, "days": [0, 2, 4, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Mechanics",
                text: "Mechanics are how well you control your champion. Practice last-hitting without looking down, hitting skill shots, and moving between auto attacks so you deal damage while staying safe. Learn the combos and timings of your main champions in the practice tool before you play them in a game. Smooth mechanics only help if they’re used at the right moment, so also learn when to trade and when to step back.",
                coaches: [
                {"id": "lm1", "name": "Soren", "role": "Mid laner", "bio": "Animation canceling and skill shots.", "price": 450, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "lm2", "name": "Imani", "role": "ADC main", "bio": "Kiting, spacing and clean combos.", "price": 450, "days": [0, 3, 5, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Vision",
                text: "Vision decides where fights happen and who wins them. Place wards where they show enemies approaching, not only in your own base, and buy control wards often. Clear the enemy’s vision before a fight or objective so they can’t see your setup. Check the minimap every few seconds, and notice when an enemy disappears from it. Knowing where the enemy isn’t is as useful as knowing where they are.",
                coaches: [
                {"id": "lv1", "name": "Pascal", "role": "Support main", "bio": "Ward placement and clearing enemy vision.", "price": 400, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "lv2", "name": "Yuki", "role": "Jungler", "bio": "Vision around objectives and fog fights.", "price": 450, "days": [0, 2, 4, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Jungling",
                text: "The jungler controls the pace of the game. Learn an efficient clear path for your champion, so you reach level three quickly and without losing health. Track the enemy jungler and use that information to gank lanes that are pushed out or to counter their path. Keep objective timers in mind, such as Dragon, Herald and Baron, and arrive early with vision. Help the lane that is closest to winning, not the one that is losing hardest.",
                coaches: [
                {"id": "lj1", "name": "Kofi", "role": "Jungler", "bio": "Clear paths, ganks and tracking the enemy.", "price": 500, "days": [1, 2, 4, 5], "from": 18, "to": 22},
                {"id": "lj2", "name": "Tess", "role": "Jungle main", "bio": "Objective timers and invading safely.", "price": 500, "days": [0, 3, 6], "from": 10, "to": 16}
                ]
            }
        ]
    },
    {
        key: "CS2",
        name: "Counter-Strike 2",
        short: "CS2",
        page: "cs2.html",
        video: "Video/CS2.mp4",
        image: null,
        color: "#3a3020",
        skills: [
            {
                name: "Aim",
                text: "Aim in Counter-Strike 2 is built on crosshair placement. Keep your crosshair at head height and pointed at the angles where enemies will appear, so you only make tiny corrections when you see someone. Learn the spray pattern of your main rifles and practice pulling down against it, but use short bursts at range instead of holding the trigger. Your shots are only accurate when you’re standing still, so stop with a counter-strafe before you fire. Warm up with a few minutes of deathmatch or an aim map before you queue, and focus on one habit at a time.",
                coaches: [
                {"id": "ca1", "name": "Tomas", "role": "Entry fragger", "bio": "Crosshair placement and spray control.", "price": 450, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "ca2", "name": "Lena", "role": "AWPer", "bio": "Holding angles and flick consistency.", "price": 500, "days": [0, 3, 5, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Movement",
                text: "Good movement in Counter-Strike 2 means stopping at the right moment. Counter-strafe by tapping the opposite movement key so you stop instantly and shoot accurately. Walk with Shift when you don’t want to be heard, and avoid running through areas where an enemy could be listening. Peek in a way that gives you information safely: a quick jiggle to bait a shot, a shoulder peek to check an angle, or a wide swing when you have the advantage. Clear angles one at a time instead of exposing yourself to several, and learn the standard jump spots on your favorite maps.",
                coaches: [
                {"id": "cm1", "name": "Viktor", "role": "Rifler", "bio": "Counter-strafing and clean peeks.", "price": 400, "days": [1, 2, 4, 5], "from": 18, "to": 22},
                {"id": "cm2", "name": "Pia", "role": "Lurker", "bio": "Quiet movement and map timings.", "price": 450, "days": [0, 2, 6], "from": 10, "to": 16}
                ]
            },
            {
                name: "Gamesense",
                text: "Gamesense in Counter-Strike 2 starts with the economy. Know when your team should buy, save or force, and avoid buying alone when everyone else is saving. Use your grenades with a purpose, like a smoke to block a lane, a flash for a teammate’s entry, or a molotov to clear a corner. Listen for footsteps and utility, and think about where the rest of the enemy team could be based on what you’ve seen. Pay attention to the bomb timer, take trades with your teammates, and mix up your positions so opponents can’t predict you. Reviewing your demos is one of the fastest ways to find the mistakes you miss live.",
                coaches: [
                {"id": "cg1", "name": "Ivo", "role": "In-game leader", "bio": "Economy, defaults and mid-round calls.", "price": 600, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "cg2", "name": "Sana", "role": "Support", "bio": "Utility usage, trades and demo reviews.", "price": 500, "days": [0, 2, 4, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Utility",
                text: "Grenades win rounds in Counter-Strike 2. Learn the standard smokes, flashes and molotovs for your favorite maps, so you can use them quickly and reliably. A smoke blocks a sightline, a flash gives your team a free peek, and a molotov forces enemies out of a corner. Throw utility with a purpose and coordinate it with a teammate. A strong lineup is useless if it’s thrown at the wrong time.",
                coaches: [
                {"id": "cu1", "name": "Marek", "role": "Support", "bio": "Smokes, flashes and molotovs that clear angles.", "price": 450, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "cu2", "name": "Jana", "role": "Lurker", "bio": "Lineups and utility trades on every map.", "price": 500, "days": [0, 4, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Positioning",
                text: "Good positioning gives you the first shot and a way out. Pick angles where you can see only one lane at a time, and avoid standing where a flash or an AWP can punish you. Use cover and the edges of walls so only a small part of you is visible. Change your position between rounds so enemies can’t predict you, and always know where your teammate is so you can trade.",
                coaches: [
                {"id": "cp1", "name": "Oleg", "role": "Rifler", "bio": "Crosshair and body position on common angles.", "price": 450, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "cp2", "name": "Rina", "role": "AWPer", "bio": "Holding long angles and safe repositioning.", "price": 500, "days": [0, 2, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Teamplay",
                text: "Counter-Strike 2 is won by teams who play together. Stay near a teammate so a death can be traded, call enemy positions and utility as soon as you see them, and agree on a plan for each side. Learn to execute a site together: smokes first, then flashes, then the entry. If a plan fails, make a quick second call instead of splitting up. Short, calm communication beats long explanations.",
                coaches: [
                {"id": "ct1", "name": "Dario", "role": "In-game leader", "bio": "Executes, defaults and mid-round calls.", "price": 550, "days": [2, 4, 5], "from": 18, "to": 22},
                {"id": "ct2", "name": "Nell", "role": "Entry fragger", "bio": "Entries, trades and refrag timing.", "price": 450, "days": [0, 1, 3, 6], "from": 13, "to": 19}
                ]
            }
        ]
    },
    {
        key: "Dota2",
        name: "Dota 2",
        short: "D2",
        page: "dota2.html",
        video: "Video/Dota2.mp4",
        image: null,
        color: "#3b1f1f",
        skills: [
            {
                name: "Laning",
                text: "The first ten minutes set up the rest of the game. Learn to last-hit your own creeps and deny them when the enemy is about to hit them. Control the creep wave so it fights near your tower, which keeps you safe and denies experience to your opponent. Use your regeneration and a few trades, not constant fights. Pull the camp when the wave is in a good spot, and always know where the enemy support is.",
                coaches: [
                {"id": "dl1", "name": "Boris", "role": "Offlaner", "bio": "Last hitting, denies and lane control.", "price": 400, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "dl2", "name": "Aiko", "role": "Safe lane carry", "bio": "Trading, creep equilibrium and stacking.", "price": 450, "days": [0, 3, 5, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Farming",
                text: "Gold and experience decide how strong you become, so farm with a plan. Know how long each camp takes you to clear, and combine jungle camps with lane waves so you never walk without earning. Stack camps before they respawn, and use your first items to speed up your farm. Watch the minimap to avoid ganks, and stop farming when the team needs you for a fight or an objective.",
                coaches: [
                {"id": "df1", "name": "Mateo", "role": "Carry", "bio": "Efficient jungle routes and farm priority.", "price": 450, "days": [1, 2, 4, 5], "from": 18, "to": 22},
                {"id": "df2", "name": "Nadia", "role": "Midlaner", "bio": "Stacking, pulling and timing your items.", "price": 450, "days": [0, 2, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Teamfights",
                text: "Dota 2 fights are decided by the first few seconds. Know your role: initiators start the fight, carries deal damage from a safe place, and supports protect them. Use your key spells at the right time and on the right targets, and don’t waste them on a hero who is about to die. Stay together, avoid being picked off before the fight starts, and retreat when your most important spells are gone.",
                coaches: [
                {"id": "dt1", "name": "Viktor", "role": "Captain", "bio": "Initiation, spell timing and target choice.", "price": 500, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "dt2", "name": "Hana", "role": "Support", "bio": "Positioning, saves and protecting carries.", "price": 450, "days": [0, 2, 4, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Drafting",
                text: "A good draft gives your team a clear plan before the game starts. Pick heroes that work together, with a mix of early pressure, damage and control. Look at what the enemy can do to you, and pick heroes that counter their strongest ones. Make sure every role is covered, including a hero who can start fights. Decide in the draft how you want to win, and play toward that plan for the whole game.",
                coaches: [
                {"id": "dd1", "name": "Luka", "role": "Strategist", "bio": "Hero picks, counters and team balance.", "price": 500, "days": [2, 3, 4], "from": 17, "to": 21},
                {"id": "dd2", "name": "Selin", "role": "Analyst", "bio": "Reading the draft and planning around it.", "price": 450, "days": [0, 1, 5, 6], "from": 13, "to": 19}
                ]
            }
        ]
    },
    {
        key: "Apex",
        name: "Apex Legends",
        short: "APEX",
        page: "apex.html",
        video: "Video/Apex.mp4",
        image: null,
        color: "#3a1e1e",
        skills: [
            {
                name: "Aim",
                text: "Aiming in Apex Legends is mostly about tracking, because fights are fast and everyone is moving. Keep your crosshair on the target while you move, and pull down against your weapon’s recoil. Choose a sensitivity that lets you make small and large movements smoothly. Practice in the firing range with moving targets and several weapons, and learn which guns you shoot best at short, medium and long range.",
                coaches: [
                {"id": "xa1", "name": "Rowan", "role": "Assault main", "bio": "Tracking, recoil and weapon swaps.", "price": 400, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "xa2", "name": "Kira", "role": "Recon main", "bio": "Close-range tracking and first-shot aim.", "price": 400, "days": [0, 3, 5, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Movement",
                text: "Movement makes you hard to hit and helps you take or leave a fight. Learn to strafe left and right while you shoot, slide to keep your speed, and use jumps and walls to change your angle quickly. Tap-strafing takes practice, so use the firing range. Use movement with a purpose: to close the distance, to dodge shots, or to reach cover, not just to look fast.",
                coaches: [
                {"id": "xm1", "name": "Dax", "role": "Skirmisher main", "bio": "Strafing, sliding and tap-strafe basics.", "price": 450, "days": [1, 2, 4, 5], "from": 18, "to": 22},
                {"id": "xm2", "name": "Ilse", "role": "Flex player", "bio": "Movement in fights and getting away safely.", "price": 450, "days": [0, 2, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Positioning",
                text: "Where you fight matters as much as how you fight. Take the high ground when you can, stay close to cover, and avoid open areas where several squads can see you. Think about the ring and move to a good spot early, before other squads fill it. Choose your fights: a squad that is being shot from two directions is in trouble, so avoid being the squad that is third-partied.",
                coaches: [
                {"id": "xp1", "name": "Ward", "role": "Support main", "bio": "High ground, cover and ring positions.", "price": 400, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "xp2", "name": "Salma", "role": "Controller", "bio": "Choosing fights and holding good spots.", "price": 450, "days": [0, 2, 4, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Teamplay",
                text: "Apex Legends is a squad game, and squads who stay together win more fights. Call enemies, their health and their position, and ping loot and locations for your team. Push and retreat together, so nobody is alone when a fight starts. Cover your teammates while they heal or revive, and share ammo and healing items. Agree on a plan before you land, and talk about where you will go next.",
                coaches: [
                {"id": "xt1", "name": "Brenn", "role": "Squad leader", "bio": "Comms, pushing together and third parties.", "price": 500, "days": [2, 3, 4], "from": 17, "to": 21},
                {"id": "xt2", "name": "Faye", "role": "Support", "bio": "Reviving, healing and covering teammates.", "price": 450, "days": [0, 1, 5, 6], "from": 13, "to": 19}
                ]
            }
        ]
    },
    {
        key: "Fortnite",
        name: "Fortnite",
        short: "FN",
        page: "fortnite.html",
        video: "Video/Fortnite.mp4",
        image: null,
        color: "#1f2a3b",
        skills: [
            {
                name: "Building",
                text: "Building is how you take height, block shots and move across the map. Start with the basics: walls, floors, ramps and cones, and practice placing them without looking down. A ramp and wall give you cover while you climb, and a box protects you when you are healing. Build only when it helps you, because building too much wastes time and materials. Practice in a build course until the movements feel automatic.",
                coaches: [
                {"id": "fb1", "name": "Cole", "role": "Builder", "bio": "Fast builds, ramps and defensive boxes.", "price": 400, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "fb2", "name": "Priya", "role": "Piece control", "bio": "Building under pressure and taking height.", "price": 450, "days": [0, 3, 5, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Aim",
                text: "Aim in Fortnite has to work while you are building and moving. Keep your crosshair at head height, track enemies instead of flicking, and learn the bullet drop and speed of each weapon. Shotguns need good timing and close range, while rifles reward steady tracking. Warm up in a creative aim map before you play, and review how you lost fights to see whether you missed the shots or took a bad fight.",
                coaches: [
                {"id": "fa1", "name": "Toby", "role": "Shotgun main", "bio": "Close-range aim and shotgun timing.", "price": 400, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "fa2", "name": "Veda", "role": "Sniper", "bio": "Tracking and long-range accuracy.", "price": 450, "days": [0, 2, 4, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Editing",
                text: "Editing lets you change a wall, floor or ramp in an instant. Learn the default edit keys and make them comfortable for your hands. Practice the common edits: a window to shoot through, a door to move through, and a ramp edit to change direction. Fast edits catch enemies off guard, but only if you edit and then confirm cleanly. Use an edit course for ten minutes before you play.",
                coaches: [
                {"id": "fe1", "name": "Quin", "role": "Editor", "bio": "Edit speed, resets and edit plays.", "price": 450, "days": [2, 3, 4, 5], "from": 18, "to": 22},
                {"id": "fe2", "name": "Hugo", "role": "Piece control", "bio": "Safe edits and clean confirmations.", "price": 400, "days": [0, 1, 6], "from": 10, "to": 16}
                ]
            },
            {
                name: "Rotations",
                text: "A rotation is how you move to the next safe zone. Plan your route early, before the storm closes, and choose a path with cover and high ground. Look for the zone’s center and where most players will go, and avoid walking into a crowded area. Use movement items and vehicles when they save time. Move early to take a strong position, and be ready to fight when others arrive late.",
                coaches: [
                {"id": "fr1", "name": "Ines", "role": "In-game leader", "bio": "Zone reads, rotations and storm surge.", "price": 450, "days": [1, 2, 5], "from": 17, "to": 21},
                {"id": "fr2", "name": "Wade", "role": "Zone fighter", "bio": "Moving early, picking fights and safe routes.", "price": 400, "days": [0, 3, 4, 6], "from": 12, "to": 18}
                ]
            }
        ]
    },
    {
        key: "MLBB",
        name: "Mobile Legends",
        short: "MLBB",
        page: "mlbb.html",
        video: "Video/MLBB.mp4",
        image: null,
        color: "#2b1f3b",
        skills: [
            {
                name: "Mechanics",
                text: "Mechanics are how well you control your hero. Practice basic attacks and skill combos in the training mode until they feel natural, and learn the range and speed of your abilities. Aim your skills where an enemy will be, not where they are. Learn to cancel and cast quickly, to dodge enemy skills, and to retreat with your own abilities. Clean mechanics let you win fights even when the numbers are equal.",
                coaches: [
                {"id": "bm1", "name": "Rico", "role": "Marksman main", "bio": "Hero control, skill shots and combos.", "price": 350, "days": [1, 2, 3, 4], "from": 17, "to": 21},
                {"id": "bm2", "name": "Dyna", "role": "Mage main", "bio": "Aiming skills and using your abilities well.", "price": 350, "days": [0, 3, 5, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Rotations",
                text: "A rotation is how your team moves around the map. After a fight, push a turret instead of walking back, and rotate to the lane that needs help. Watch the minimap to see where the enemy is missing, and move to protect your side. Use Turtle and Lord timings: arrive with vision and the team before the fight begins. A good roamer opens space for the whole team by rotating early.",
                coaches: [
                {"id": "br1", "name": "Anton", "role": "Jungler", "bio": "Lane pushes, turrets and timing.", "price": 400, "days": [1, 2, 4, 5], "from": 18, "to": 22},
                {"id": "br2", "name": "Mara", "role": "Roamer", "bio": "Roaming, vision and helping other lanes.", "price": 400, "days": [0, 2, 6], "from": 11, "to": 17}
                ]
            },
            {
                name: "Teamfights",
                text: "Team fights are decided by who starts well and who stays alive. Decide your role: tanks start the fight, marksmen and mages deal damage from behind, and support heroes protect them. Use your most important skills on the right target, and avoid wasting them when the enemy can dodge. Stay together, retreat when your key skills are used, and focus the enemy heroes who are easiest to reach.",
                coaches: [
                {"id": "bt1", "name": "Jun", "role": "Tank main", "bio": "Starting fights and protecting carries.", "price": 400, "days": [1, 3, 5], "from": 16, "to": 21},
                {"id": "bt2", "name": "Luz", "role": "Support", "bio": "Target choice and spell timing.", "price": 350, "days": [0, 2, 4, 6], "from": 12, "to": 18}
                ]
            },
            {
                name: "Itemization",
                text: "Your items change how strong you are in a match, so build for the match you are in. Start with the build that suits your role, then change it when the enemy has strong healing, heavy armor or high damage. Buy defensive items when you are behind and damage items when you are ahead, and finish important items before an objective fight. Learn the effects of items, so you can choose the one that helps your team most.",
                coaches: [
                {"id": "bi1", "name": "Gian", "role": "Analyst", "bio": "Builds that match the match you are in.", "price": 350, "days": [2, 3, 4], "from": 17, "to": 21},
                {"id": "bi2", "name": "Cora", "role": "Coach", "bio": "Item timing and countering the enemy team.", "price": 350, "days": [0, 1, 5, 6], "from": 13, "to": 19}
                ]
            }
        ]
    }
];
