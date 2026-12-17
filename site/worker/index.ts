import {roadInsights} from "./insights62";
import signInPage from "../signin.html?raw";
import { playerId, saves } from "./saves";
import sourceHTML from "../game.html?raw";
import { packEntry } from "../scripts/pack-entry.mjs";
import { nicePreview } from "./nice";
import { leagues } from "./leagues";
import { rooms } from "./rooms";
import { leaderboard } from "./leaderboard";
import { cityWeather } from "./weather";
import { counters } from "./counters";
import { inBudget } from "./protection";
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const game = import.meta.env.DEV ? sourceHTML : packEntry(sourceHTML).html;

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/')) {
      if (request.url.length>2048) return new Response(null,{status:414});
      if (path!=='/api/save' && Number(request.headers.get('content-length'))>4096) return new Response(null,{status:413});
      if (!await inBudget(request,'api')) return Response.json({error:'Too many requests. Retry shortly.'},{status:429,headers:{'Retry-After':'10','Cache-Control':'no-store'}});
    }
    if(path==='/api/insights')return roadInsights(request,env);
    if (path === '/api/save') return saves(request,env);
    // Dispatch validates the session. Room and league seat checks still apply.
    if (['/api/leagues','/api/room','/api/leaderboard'].includes(path) && !playerId(request)) {
      return Response.json({error:'Sign in to race.'},{status:401,headers:{'Cache-Control':'no-store'}})
    }
    if (path === '/api/nice-preview') return nicePreview(request,env);
    if (path === '/api/leagues') return leagues(request,env,playerId(request)||undefined);
    if (path === '/api/room') return rooms(request,env);
    if (path === '/api/leaderboard') return leaderboard(request,env);
    if (path === '/api/weather') return cityWeather(request);
    if (path === '/api/traffic') return counters(request,env);
    if (path === '/' || path === '/index.html') {
      if (!['GET','HEAD'].includes(request.method))
        return new Response(null, {status:405,headers:{Allow:'GET, HEAD'}});
      const isDriver=!!playerId(request);
      // Never put a driver's save in an anonymous response or a shared cache.
      const options = new URL(request.url).searchParams;
      const score = Number(options.get('beat'));
      const clock = (n:number) => String(n).padStart(2,'0');
      const duration = clock(Math.floor(score/6000))+':'+clock(Math.floor(score/100)%60)+'.'+clock(score%100);
      const heading = options.get('race') === 'silk-board' ? 'Beat 00:58.34 to Silk Board'
        : options.has('league') || options.get('play') === 'league' ? 'Office League · Race your crew'
        : options.get('play') === 'arcade' ? 'Gate Rush · Beat the 12-gate sprint'
        : options.get('play') === 'events' ? 'Seasonal events · The Great Indian Road Trip'
        : options.get('play') === 'cup' ? 'City Cup · Race Bengaluru, Kolkata and Delhi'
        : options.get('play') === 'food' ? 'Bengaluru food picks from Sahil Khan’s blog'
        : options.has('daily') ? (Number.isSafeInteger(score) && score>100 && score<=240000 ? 'Can you beat '+duration+'?' : 'Race today’s Bengaluru commute')
        : '';
      const entry = '<script src="game.js"></script>';
      // Use the matching artwork for a shared city invitation. Only known
      // local assets can appear in this page, never a query value.
      const city = options.get('city')?.toLowerCase(), event = options.get('race');
      const cover = city==='kolkata'||(!city&&['pujo','biryani','stadium'].includes(event||'')) ? ['Kolkata','kolkata-city']
        : city==='delhi'||(!city&&['baraat','q7','diya'].includes(event||'')) ? ['Delhi','del'] : null;
      const needsAccount = options.has('room') || options.has('league') ||
        ['signin','online','league','wars'].includes(options.get('play')||'');
      const base = !isDriver && !needsAccount ? game : isDriver && game.includes(entry)
        ? game.replace(entry, '<script src="account52.js"></script>') : cover
          ? signInPage.replace('data-city="Bengaluru"','data-city="'+cover[0]+'"').replace('/art/blr.webp','/art/'+cover[1]+'.webp') : signInPage;
      const html = heading ? base.replace('property="og:title" content="Highway Rush"', 'property="og:title" content="'+heading+' · Highway Rush"') : base;
      // Keep returning players from mixing cached physics and a newer entrypoint.
      const versioned = html.replace(/"([a-zA-Z0-9_/-]+\.(?:js|css))"/g, '"$1?v=rush-v100-afterhours1"');
      return new Response(request.method==='HEAD'?null:versioned, {headers: {
        'Content-Type':'text/html; charset=utf-8',
        'Cache-Control':'private, no-store',
        'Vary':'Cookie',
        'Referrer-Policy':'no-referrer',
        'X-Content-Type-Options':'nosniff',
        'Permissions-Policy':'camera=(), microphone=(), payment=(), usb=(), geolocation=(self)',
        // The shared HTML carries the asset policy on both hosts. Framing
        // restrictions can only be added by the host serving HTTP headers.
        'Content-Security-Policy':"default-src 'self'; script-src 'self'; base-uri 'none'; object-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; connect-src 'self' https://api.reclaim.city https://api.open-meteo.com https://rajarshichakraborti.github.io; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com"
      }});
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    return runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
  },
};

export default worker;
