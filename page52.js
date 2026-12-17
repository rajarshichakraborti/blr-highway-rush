'use strict';
// GitHub Pages is static. Send its public entry points to the same authenticated
// game so that invitations, personal records and the garage work across devices.
const rushPagesMoved=(()=>{
 if(typeof location==='undefined'||location.hostname!=='rajarshichakraborti.github.io'||!location.pathname.startsWith('/blr-highway-rush/'))return false;
 const preset=location.pathname.endsWith('/silk-board.html')?'#route=double&car=a4&tune=1&drive=2&view=chase&light=route&traffic=normal&opponent=club&rain=0':'';
 document.documentElement.hidden=true;
 location.replace('https://ring-rush-india.raj-chakraborti.chatgpt.site/'+location.search+(location.hash||preset));
 return true
})();
