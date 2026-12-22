# How far apart should the bus stops be?

I’ve driven past enough BMTC stops to have a strong opinion about a bus cutting into my lane. Ask me where to put the next stop in a driving game and I’d be guessing.

I vibe coded Highway Rush with Astra. I could describe how I wanted Bengaluru to feel. For this part of the road, I needed a number.

![A wet night drive past Thom’s Bakery](gameplay.jpg)

## A small piece of the real city

There are 28 stops in one direction of route 210-N in [this Bengaluru transport sample](https://github.com/traffic-kowshik/traffic-data-bengaluru/blob/main/data/bmtc/samples/06_route_details.json). Subtract each stop’s distance along the route from the next one. That leaves 27 gaps. Sort them and take the 14th. It comes to roughly **464 metres**.

I liked the median because one unusually long stretch of road has little influence on it. I also liked how easy it was to explain the limitation. This describes one route in one dataset. I wouldn’t use it to plan a bus network.

The [traffic simulation](../site/public/trafficflow.js) uses 464 metres as a starting interval and avoids junctions and roadworks. The road geometry is a separate decision. NICE Road follows a simplified real route. The Cooke Town drive compresses a much longer journey.

## What I’d ask Astra to show me

> Pick a single stretch of road. Mark the proposed stops. Draw a bus pulling in and leaving. Then show me which stops you skipped and why.

That last question matters. The same distance that looks reasonable on a map can put a bus in the middle of a junction.

Run `node tests/bmtc-stops.cjs` from the repository root to exercise the [stop placement checks](../tests/bmtc-stops.cjs). Then drive the road. I still want to know whether I saw the bus early enough to do something about it.

[Read the full story on Medium](https://medium.com/@the_Bong_one/i-vibe-coded-three-browser-games-with-astra-why-did-227-km-h-feel-so-slow-4b081705b307) · [Back to the game](../README.md)
