# BLR Highway Rush

A single-player driving game for phones and laptops. Pick a pre-owned car, a tune and a stretch of road. Race a Club or Pro rival, chase a solo personal best or switch traffic off for a quiet drive.

[Race the Silk Board ghost](https://ring-rush-india.raj-chakraborti.chatgpt.site/?race=silk-board) · [Daily challenge](https://rajarshichakraborti.github.io/blr-highway-rush/?daily=today)

## Beat the commute

Take the same car, weather and traffic as your friends. The daily challenge changes at midnight in Bengaluru. A collision costs three seconds and a red light costs five. Dodge potholes for 25 points each. Points are separate from your finishing time. Brake before the gravel, then accelerate as grip returns.

After finishing, tap **Challenge a friend**. The link includes your time and, for runs up to 20 minutes, a compressed ghost replay. Your friend can drive through the ghost. Older challenges keep the original course. Shared times are for friendly competition and can be edited. Personal records stay in this browser.

## Play

Open index.html from the extracted folder in a modern browser, or serve the folder with a static web server. The project has no build step, API key or runtime package dependency. It can run under a GitHub Pages project subdirectory.

- Select one of 12 cars, including the Macan, Cayenne and both the 1.4 petrol and 2.0 diesel Jeep Compass. Tap the price to see the original listing, or tap the sliders to change the engine tune.
- Open Maps to browse 20 routes, choose a start and finish, and switch between a sprint and a long drive. Copy link shares a setup when the game is hosted online.
- Tap the dial for Comfort, Auto or Dynamic, chase or cockpit view, lighting, weather, sprint difficulty, traffic and automatic acceleration. Select Monsoon for road reflections, rain and working cockpit wipers.
- Start the drive and hold the accelerator after the countdown. Brake into turns. Clean overtakes recharge Speed Mode.
- Press the map during a drive to pause and inspect upcoming checkpoints. The blue line shows completed distance.
- On a phone, hold the steering and pedal buttons together. Landscape gives the widest road view.

| Action | Keyboard |
| --- | --- |
| Accelerate / brake | W / S or up / down |
| Steer | A / D or left / right |
| Speed Mode | Space or Shift |
| Change drive mode | M |
| Change camera | C |
| Map | Tab |
| Radio / next track | R / N |
| Pause | P or Esc |

## Routes and vehicles

The maps, bends, structures, traffic and distances are stylized for play. The Outer Ring Road lap is also split into four sectors. Satellite Ring Road follows the northern arc. STRR Future Loop is a fictional extension. Chico Square is a fictional neighbourhood circuit. These maps are unsuitable for real-world navigation.

Classified prices and odometers are snapshots. Availability can change. Vehicle performance is simulated. The tune setup screen includes reference links where applicable. No manufacturer, seller, tuner or music service is affiliated with this game.

The Compass models share body artwork. The front-drive petrol has seven gears and the 4×4 diesel shifts through six automatically. The Code6 and Wolf Moto profiles are simulations. The tune menu links to engine-family references and identifies estimates and overseas configurations.

## City driving

Drive from Cooke Town to Koramangala and continue along Hosur Road to Electronic City. In Missions, take the guest list to Bar Spirit Forward, deliver vinyl to The Reservoire or get the sound equipment to SOL55. Each job has its own finish requirements.

The clock uses your device time unless you pick a replay hour. When available, the browser requests [Reclaim City](https://api.reclaim.city/docs/#traffic) corridor bus speeds. Recent readings and seven-day hourly profiles inform traffic density. An offline estimate uses hour, day and junction. Signal locations draw on historic Bangalore Traffic Police data from OpenCity. Signal timings and vehicle movements are simulated. Daily races use fixed conditions.

## Sprint races

Your rival has a blue marker and can pass through your car. Traffic and barriers still cost speed. The gap display tracks the distance between you on the road. Long drives are always solo. The same route, weather, difficulty and car can be shared using Copy link. Race wins and personal bests stay on your device.

## Game activity

The two official releases share aggregate page visits, plays and finishes from 15 December 2026. Tap the count next to Select car to see the totals. A new drive counts when the car gets moving. Resuming a saved drive never adds a play. Totals include repeats, tests and reloads. No per-person tracking is used. Only the event type is sent to the game’s statistics service. Offline and self-hosted copies play without that service.

## Sound and saved games

The three in-game stations use original Web Audio compositions. You can play your own local files during a session. Streaming picks open the relevant service and may require a separate account. Commercial recordings are excluded from this distribution.

Personal records, settings and the most recent long drive are saved in browser storage when available. Storage is local to the site on the current device. Setup links include game choices. Challenge links also include race results and replay data. The game does not upload local audio or use your GPS.

Font licenses are included in the fonts directory.


## Tests

From the repository root with Node.js 22 or later, run the following commands.

```sh
node tests/qa-city.cjs
node tests/sections-city.cjs
node tests/daily-invite-e2e.cjs
```

The tests run the game scripts with a simulated clock, browser and inputs. They cover handling, route links, missions and daily replays. They do not contact the public counters or send invitations.
