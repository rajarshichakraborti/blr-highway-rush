// Keep classic script execution order. Three.js stays independent for caching.
// The worker and the static build share this exact grouping.
export function packEntry(source) {
  const groups = new Map();
  const css = 'rush-ui.css';
  const boundaries = new Map([
    ['data.js','rush-road.js'], ['music.js','rush-art.js'],
    ['carprofile.js','rush-render.js'], ['bengaluru-lofi.js','rush-sound.js'],
    ['adaptive.js','rush-routes.js'], ['grid.js','rush-traffic.js'],
    ['three-r180.js',null], ['original.js','rush-models.js'],
    ['cityscape.js','rush-scene.js'], ['welcome.js','rush-menu.js'],
    ['game.js',null]
  ]);
  let part;
  function group(match, name, bundle) {
    if (!bundle) return match;
    if (groups.has(bundle)) { groups.get(bundle).push(name); return ''; }
    groups.set(bundle,[name]);
    return match.replace(name, bundle);
  }
  const html = source
    .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g,(m,n)=>group(m,n,css))
    .replace(/<script src="([\w-]+\.js)"><\/script>/g,(m,n)=>{
      if (boundaries.has(n)) part=boundaries.get(n);
      return group(m,n,part)
    });
  return { html,groups }
}
