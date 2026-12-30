# Highway Rush · India After Hours

[Play in the monsoon](https://ring-rush-india.raj-chakraborti.chatgpt.site/?play=monsoon) · [Race today's three sprints](https://ring-rush-india.raj-chakraborti.chatgpt.site/?play=quick) · [Read the build story](https://medium.com/@the_Bong_one/i-vibe-coded-three-browser-games-with-astra-why-did-227-km-h-feel-so-slow-4b081705b307)

Drive through Bengaluru in the rain, dodge a bus near a junction and watch the lights of Thom’s Bakery ripple across the road. Highway Rush runs in a browser with keyboard, touch or tilt controls. Solo play starts as a guest.

![A white sedan follows a bus past Thom’s Bakery on the wet Cooke Town route in Highway Rush](docs/gameplay.jpg)

**Build notes** · [How far apart should the bus stops be?](docs/build-notes.md)

**27 race routes across three cities · 7 Free Roam cities · 15 cars · 75 setups**

I vibe coded Highway Rush with Astra. I chose the roads and the driving feel, tested playable builds and sent feedback. Astra wrote and revised the code. One of my favourite decisions came from a very Bengaluru question. How far apart should the bus stops be? A sample of 28 stops on BMTC route 210-N gave us a median gap of 464 metres, the starting point for [simulated bus stops](site/public/trafficflow.js).

## Take the wheel

Hold **W** or **↑** to accelerate. Steer with **A/D** or **←/→**, brake with **S** or **↓**, and press **Space** for boost. On a phone, use the joystick or opt into tilt. Press **I** during a drive to see the full controls.

- **Monsoon** starts a 9 pm drive on the selected route. Watch the rear glass and bodywork as you pass the shops, then try the same bend in dry weather.
- **Quick Play** rotates three sprints at midnight IST, one each in Bengaluru, Kolkata and Delhi. Finish all three for 100 bonus XP. Replay a sprint against your personal best.
- **Quick Match** pairs signed-in drivers in the same stock car. Private rooms still use an invitation. Sign in on the hosted site for cloud saves and multiplayer.
- **Replay** can export a 15-second portrait video after eligible solo drives on browsers with recording support. The export uses the recorded driving line and its own soundtrack.

## Local banter

Open [Monsoon](https://ring-rush-india.raj-chakraborti.chatgpt.site/?play=monsoon) on the Cooke Town route. When the road is clear, your passenger has an urgent question about egg puffs at Thom’s. Try Moolchand for paranthas or Allen Kitchen for a cutlet. The reactions follow the last stop you passed, even on reversed routes. Finishing Rain Line earns a reply, too.

Press **B** or switch to **Full controls** with **I** and tap **Slang** for a comeback. Four taps before the meter expires trigger a 22-second Thar chase. Press **X** to reset. Three quick honks get a shorter reply. Choose **Driver banter** in settings for Mix, Kannada, Hinglish, Bangla, English, Tamil or Off. Only manual Slang taps fill the chase meter. No dialogue is sent to another driver.

## Inside the game

| Design question | Where to look |
| --- | --- |
| What makes the steering feel different in rain? | [Vehicle handling](site/public/handling.js) and [wet-road simulation](site/public/monsoon.js) |
| What makes a road look local? | [Route geometry](site/public/routes.js), [street scenery](site/public/scenic1000.js) and [vehicle reflections](site/public/a4model.js) |
| How do the daily races stay comparable? | [Daily sections and scoring](site/public/quick1000.js), [ghost recordings](site/public/ghost.js) and [regression tests](tests/quick-play.cjs) |
| What happens when a browser skips a frame? | [Simulation loop](site/public/game.js) and [timing checks](tests/pace1000.cjs) |
| How are strangers paired for a race? | [Room worker](site/worker/rooms.ts) and [local matchmaking test](site/scripts/quickroom1000.cjs) |

The graphics use Three.js and WebGL 2 with a Canvas fallback. NICE Road follows simplified [OpenStreetMap](https://www.openstreetmap.org/copyright) geometry routed through OSRM. Other courses condense recognisable locations. Free Roam districts are fictional.

[Full player guide](PLAYER_GUIDE.md) · [Changelog](CHANGELOG.md) · [Credits](#credits-and-earlier-versions)

## Source and builds

The [application source](site/) includes the [client](site/public/), [entry page](site/game.html), [worker](site/worker/), [database schema](site/db/), [migrations](site/drizzle/) and [test scripts](site/scripts/). Edit the application there first. The root contains the static browser export, the Silk Board invitation and the independent [billboard feed](billboards.json).

### Run the static game

From the repository root, serve the files with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost:8000](http://localhost:8000/). Use Node 24 and Bash to export changes and run the regression checks.

```sh
node scripts/sync-pages.mjs
bash tests/check.sh
```

The export refreshes the static assets, packs the scripts in load order and generates cache-stamped versions of both HTML entry points. The check verifies that the export matches the source. Real WebGL coverage runs when Chrome or Chromium is available.

### Play Rain Line in Monsoon

Serve the static game and open [Monsoon on localhost](http://127.0.0.1:8000/?play=monsoon). The car starts at 64 km/h and cruises at 96 km/h. Steer with **A** or **D**. Cruise alone earns no points. Press **W**, **S** or **Space**, or tap a pedal, to take over.

Keep the speedometer between **70 and 100 km/h** for 240 metres. Try easing off at 92 and tapping the accelerator again around 80. Each clean 80 metres earns more style points, from 100 to 200 to 300. A collision, running a red light or leaving the speed range resets the streak. All three sections earn **600 points**. Once you finish the challenge, the score is yours for the rest of the drive.

Pause to see your best streak or turn Rain Line off for this drive. Style points stay separate from race times, XP and saved trips. Run `node tests/monsoon-drive.cjs` from the repository root to replay the challenge with simulated keyboard and touch controls.

### Build the application and test the server

```sh
cd site
npm run install:ci
npm run build
bash scripts/check.sh
```

See the [application setup notes](site/README.md) for development and database setup. The repository has a placeholder project binding. Live player records, hosting credentials and database contents are excluded.

The official GitHub Pages URL forwards to the hosted game with its query and fragment. Local static copies remain available for development without a production login or cloud saves. Deploy the worker behind the Sites identity boundary, with the DB binding and ordered migrations, to enable protected play. Client-supplied identity headers must never be trusted on a standalone public server.

Older browser saves cannot be read across origins. The import prompt reads eligible progress from the original hosted game in the same browser. The original local copy remains in place.

## Credits and earlier versions

The engine, drift and boost samples in the Monsoon update come from [ElevenLabs](https://elevenlabs.io/sound-effects). The recorded vehicle sound banks are credited separately below.

[Audio sources and licensing](audio/CREDITS.txt) · [Font licences](fonts/) · [Earlier player guide and screenshots](https://github.com/rajarshichakraborti/blr-highway-rush/blob/5842308e63b95d6e2f0ecd8e1726fb45f791e4c3/README.md)

- The WebGL 2 renderer bundles [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) under its [MIT licence](three-license.txt). The local script was bundled with esbuild from the official minified core and module exports. No remote script or CDN is required.
- Browsers without WebGL 2 automatically use a lighter Canvas projection of the cars and streets. Some lighting and materials are simplified. The [Hello 3D World](https://github.com/mithi/hello-3d-world) demo uses Mithi’s [BareMinimum3D](https://github.com/mithi/bare-minimum-3d/tree/f938cc6baa8ff38a7cec438c73d1f9723394dbdd). Selected projection and matrix functions are adapted in bare3d.js.
- Steering during brake-induced slip adapts [STREET-RACER’s 60 Hz response](https://github.com/QSOLKCB/STREET-RACER/blob/03c038c401b3dada8646aa0c5791617d09683b00/shared/racer/sim-endurance.js) to the time step and two-axle model in handling.js. Both adaptations use the [Apache 2.0 license](bare3d-license.txt). [Stintegy EVO](https://github.com/MoYuSOwO/stintegy-evo) was a reference for tyre slip concepts.
- The 3D surface uses the CC0 [Asphalt 003 colour map](https://ambientcg.com/a/Asphalt003) from [this pinned copy](https://github.com/zuujis-cc0/ambientcg-materials-asphalt/tree/0b3aaed053f6d3e0f4cdd450841546e9e6c470a7). The airport, Hebbal and Mysuru panoramas and two new car cutouts are generated illustrations.
- [2019 Rapid Style 1.6 MPI](https://www.olx.in/item/cars-c84-used-skoda-rapid-in-muniswamy-gowda-layout-bengaluru-iid-1855937918) and [2018 City V i-VTEC](https://www.olx.in/item/cars-c84-used-honda-city-in-hsr-layout-bengaluru-iid-1863036104) are based on OLX listing snapshots. Availability can change. Game paint and tuning are illustrative.

- The [MY14 Audi specification sheet](https://www.team-bhp.com/forum/attachments/long-term-ownership-reviews/1195219d1390424041-my-white-knight-14-audi-a4-tdi-177-bhp-drive-select-audi-product-reckoner-my14_ver-2.0.pdf#page=4), [Team-BHP A4 guide](https://www.team-bhp.com/forum/luxury-imports-niche/282603-used-buying-guide-audi-a4-b8-b8-5-2008-2016-a.html) and [Compass review](https://www.team-bhp.com/forum/official-new-car-reviews/189786-jeep-compass-official-review.html) informed the model. Other references included descriptions of [Multitronic driving](https://www.youtube.com/watch?v=ybdppq22Mlo) and [valved exhaust audio](https://www.youtube.com/watch?v=Ps09mRiHNEs). Tuning and shift behaviour are approximations.
- [Justin Gaudelli’s engine sound library](https://github.com/justinagaudelli-eng/supercar-engine-sound/tree/3a3875f33f4025b05472bc1312eba1b3e0debac7/public/samples) supplied the audio packs. [ELITE MOTORS](https://github.com/krrish5235/ELITE-MOTORS-) inspired the preview control. [Awesome Mobile Graphics](https://github.com/shihchinw/awesome-mobile-graphics) was a rendering reference.
- [Traffic Data Bengaluru](https://github.com/traffic-kowshik/traffic-data-bengaluru/blob/main/data/bmtc/samples/06_route_details.json) informed the nominal bus stop spacing. Destination signs draw on archived routes in [OpenBangalore](https://github.com/openbangalore/bmtc/tree/master/data). Stops and queues are simulated. [Drives](https://github.com/venkanna37/Drives) documents historic mapping coverage and supplies no live traffic.

## Public play statistics

**31 December 2026 (IST):** [Browsergame.si](https://browsergame.si/games/highway-rush) displays **223 plays this week** and **1 vote**. These are directory counters, not verified unique players, completed games or first-party game analytics.

[Full game portfolio statistics](https://github.com/rajarshichakraborti/no-meter-no-mercy/blob/main/GAME-STATS.md).
