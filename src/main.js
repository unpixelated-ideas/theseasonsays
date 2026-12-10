import {createItemCatalog} from './lib/items.js';
import {createItemPages} from './components/item-page.js';
import {timelineView} from './components/timeline.js';
import {updateLog,bindUpdateLog} from './components/update-log.js';
import {aboutContent} from './components/about.js';
import {legalContent} from './components/legal.js';
import {bindAllowedOverlaps} from './components/allowed-overlaps.js';
import {formatTimeZone,intlLocale} from './lib/formatting.js';
import {languageNotice,bindLanguageNotice} from './components/language-notice.js';
import {site,locales,supportedLanguages,languageFromPath,languagePath,applicationBaseURL,canonicalURL} from './config/site.js';
import {messages} from './i18n/messages.js';
import {localDate,key,fromKey,addDays,difference,daysInYear} from './lib/dates.js';
import {parseColors,paletteFor} from './lib/csv.js';
import {parseCalendar,parseAnnual,activeOn,nextChange,timelineForYear} from './lib/calendar.js';
import {escapeHTML as e,formatDate,currentCard,upcomingCard} from './components/views.js';
const app=document.querySelector('#app');
const closeAllowedOverlaps=bindAllowedOverlaps(app);
function stored(k,fallback){try{return localStorage.getItem(k)||fallback;}catch{return fallback;}}
function persist(k,v){try{localStorage.setItem(k,v);}catch{/* Preferences still work in memory. */}}
let language=languageFromPath(location.pathname);
let appearance=stored('guide-appearance','system');if(!['system','light','dark'].includes(appearance))appearance='system';
let actualNow=new Date(),today=localDate(actualNow.getFullYear(),actualNow.getMonth()+1,actualNow.getDate()),selectedDate=today,followingToday=true;
const system=matchMedia('(prefers-color-scheme: dark)');
let timelineYear=today.getFullYear();
let rows=[],annual=new Map(),colors=new Map(),renderItem;
const t=()=>messages[language];
function theme(){const mode=appearance==='system'?(system.matches?'dark':'light'):appearance;document.documentElement.dataset.theme=mode;const palette=paletteFor(colors,selectedDate,mode,site.fallbackPalette);const style=document.documentElement.style;style.backgroundColor=palette.background;style.setProperty('--ink',palette.text);style.setProperty('--muted',palette.text);style.setProperty('--slider-accent',palette.slider);}
function metadata(){
 document.documentElement.lang=language;document.title=site.productName[language];
 for(const [selector,value] of [
  ['meta[name="description"]',site.metadataDescription[language]],
  ['meta[property="og:title"]',site.productName[language]],
  ['meta[property="og:site_name"]',site.productName[language]],
  ['meta[property="og:description"]',site.metadataDescription[language]],
  ['meta[property="og:url"]',canonicalURL(language)],
  ['meta[name="twitter:title"]',site.productName[language]],
  ['meta[name="twitter:description"]',site.metadataDescription[language]],
 ])document.querySelector(selector).content=value;
 document.querySelector('link[rel="canonical"]').href=canonicalURL(language);
}
const dateIcon='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/></svg>';
function route(){return location.hash.slice(1).split('?')[0]||'home';}
function choose(date){if(!date||date.getFullYear()<site.minYear||date.getFullYear()>site.maxYear)return;if(route()==='home'&&location.hash.includes('?'))history.replaceState(null,'','#home');selectedDate=date;followingToday=key(date)===key(today);theme();updateDateContent();}
function render(){closeAllowedOverlaps();metadata();theme();const m=t();app.innerHTML=`<header class="controls"><label><span>${m.language}</span><select id="language" aria-label="${m.language}">${supportedLanguages.map(lang=>`<option value="${lang}" lang="${lang}" ${language===lang?'selected':''}>${e(locales[lang].nativeName)}</option>`).join('')}</select></label><label><span>${m.appearance}</span><select id="appearance" aria-label="${m.appearance}">${['system','light','dark'].map(x=>`<option value="${x}" ${appearance===x?'selected':''}>${m[x]}</option>`).join('')}</select></label><div class="date-control"><button id="calendar-button" aria-label="${m.calendar}" aria-expanded="false">${dateIcon}</button><div class="date-popover" id="date-popover" hidden><label for="calendar-date">${m.calendar}</label><input id="calendar-date" type="date" min="${site.minYear}-01-01" max="${site.maxYear}-12-31" value="${key(selectedDate)}"></div></div>${languageNotice(language)}</header><main tabindex="-1"><div class="masthead${route().startsWith('item/')?' masthead-compact':''}"><a href="#home" class="brand">${e(site.productName[language])}</a><p>${e(site.tagline[language])}</p></div><div id="page"></div></main><footer><div class="footer-links">${['about','privacy','terms','feedback','complete'].map(x=>`<a href="${x==='feedback'?e(site.feedbackForms[language]):'#'+x}"${x==='feedback'?' target="_blank" rel="noopener noreferrer"':''}${x!=='feedback'&&route()===x?' aria-current="page"':''}>${m[x]}</a>`).join('')}${updateLog(language,m)}</div></footer>`;
 bindUpdateLog();
 bindLanguageNotice();
 document.querySelector('#language').onchange=event=>{language=event.target.value;const url=new URL(languagePath(language),applicationBaseURL);url.search=location.search;url.hash=location.hash;if(url.href!==location.href)history.pushState(null,'',url);persist('guide-language',language);render();document.querySelector('#language').focus({preventScroll:true});};
 document.querySelector('#appearance').onchange=event=>{appearance=event.target.value;persist('guide-appearance',appearance);theme();};
 const button=document.querySelector('#calendar-button'),popover=document.querySelector('#date-popover');button.onclick=()=>{popover.hidden=!popover.hidden;button.setAttribute('aria-expanded',String(!popover.hidden));if(!popover.hidden)document.querySelector('#calendar-date').focus();};
 document.querySelector('#calendar-date').oninput=event=>{choose(fromKey(event.target.value));if(route()!=='home')location.hash='home';};
 renderPage();}
function renderPage(){closeAllowedOverlaps();const m=t(),page=document.querySelector('#page'),r=route();if(r==='home'){const linked=fromKey(new URLSearchParams(location.hash.split('?')[1]||'').get('date')||'');if(linked){selectedDate=linked;followingToday=key(linked)===key(today);theme();}page.innerHTML=`<section class="date-section" aria-label="${m.currentDate}"><div class="date-state" id="date-state"></div><h1 id="full-date"></h1><p class="clock" id="clock"></p><p class="timezone" id="timezone"></p><div class="slider-wrap"><div class="slider-labels"><span id="year-start"></span><span id="slider-year"></span><span id="year-end"></span></div><div class="slider-control"><div class="slider-track" aria-hidden="true"><div class="slider-fill"></div></div><input id="date-slider" type="range" min="0" step="1" aria-label="${m.range}" aria-describedby="slider-help"></div><div class="slider-footer"><button id="previous-year" type="button" hidden></button><p id="slider-help">${m.sliderHelp}</p><button id="next-year" type="button" hidden></button></div></div></section><p class="intro">${m.intro}</p><div id="seasonal-content"></div>`;document.querySelector('#date-slider').oninput=event=>choose(addDays(localDate(selectedDate.getFullYear(),1,1),Number(event.target.value)));document.querySelector('#previous-year').onclick=()=>{choose(addDays(selectedDate,-1));document.querySelector('#date-slider').focus();};document.querySelector('#next-year').onclick=()=>{choose(addDays(selectedDate,1));document.querySelector('#date-slider').focus();};updateDateContent();}else if(r==='complete'){page.innerHTML=`<a class="back" href="#home">← ${m.back}</a>`+timelineView(timelineForYear(rows,annual,timelineYear),timelineYear,language,m,today,colors);
 const changeYear=(year,focus)=>{if(year<site.minYear||year>site.maxYear)return;timelineYear=year;renderPage();const control=document.querySelector(focus);(control.disabled?document.querySelector('#year'):control).focus();};
 document.querySelector('#year').onchange=event=>changeYear(Number(event.target.value),'#year');
 document.querySelector('#timeline-previous').onclick=()=>changeYear(timelineYear-1,'#timeline-previous');
 document.querySelector('#timeline-next').onclick=()=>changeYear(timelineYear+1,'#timeline-next');
 document.querySelector('#timeline-current').onclick=()=>changeYear(today.getFullYear(),'#timeline-current');
 }else if(r.startsWith('item/')){renderItem(page,r.slice(5),language,m,today);}else if(r==='about'){page.innerHTML=`<div class="about-page"><a class="back" href="#home">← ${m.back}</a>${aboutContent(language)}</div>`;}else{const valid=['about','privacy','terms','feedback'].includes(r);page.innerHTML=`<a class="back" href="#home">← ${m.back}</a><section class="card information"><p class="eyebrow">${e(site.productName[language])}</p><h1>${valid?m[r]:m.notFound}</h1>${['privacy','terms'].includes(r)?legalContent(r,language):valid?`<p>${m[r+'Text']}</p>${r==='feedback'?`<p><a href="${e(site.feedbackForms[language])}" target="_blank" rel="noopener noreferrer">${e(m.feedbackLink)}</a></p>`:''}`:''}</section>`;}}
function updateDateContent(){closeAllowedOverlaps();const m=t(),d=selectedDate;if(!document.querySelector('#full-date'))return;document.querySelector('#full-date').textContent=formatDate(d,m,true);document.querySelector('#date-state').innerHTML=followingToday?`<span class="live-dot"></span>${m.today}`:`${m.exploring}<button id="return-today">${m.today} ↗</button>`;document.querySelector('#return-today')?.addEventListener('click',()=>{choose(today);});const slider=document.querySelector('#date-slider');slider.max=daysInYear(d.getFullYear())-1;slider.value=difference(d,localDate(d.getFullYear(),1,1));slider.parentElement.style.setProperty('--slider-progress',`${Number(slider.value)/Number(slider.max)*100}%`);slider.setAttribute('aria-valuetext',formatDate(d,m,true));document.querySelector('#year-start').textContent=formatDate(localDate(d.getFullYear(),1,1),m);document.querySelector('#year-end').textContent=formatDate(localDate(d.getFullYear(),12,31),m);document.querySelector('#slider-year').textContent=d.getFullYear();const previous=document.querySelector('#previous-year'),next=document.querySelector('#next-year');previous.hidden=Number(slider.value)!==0||d.getFullYear()<=site.minYear;next.hidden=Number(slider.value)!==Number(slider.max)||d.getFullYear()>=site.maxYear;previous.textContent=`← ${d.getFullYear()-1}`;next.textContent=`${d.getFullYear()+1} →`;document.querySelector('#calendar-date').value=key(d);document.querySelector('#seasonal-content').innerHTML=(d.getFullYear()<site.minYear||d.getFullYear()>site.maxYear?`<p>${m.unavailable}</p>`:'')+currentCard(activeOn(rows,annual,d),language,m,difference(d,today),followingToday?null:d)+upcomingCard(nextChange(rows,annual,d),language,m);updateClock();}
function updateClock(){const clock=document.querySelector('#clock');if(!clock)return;const m=t();clock.textContent=new Intl.DateTimeFormat(intlLocale(m.locale),{hour:'numeric',minute:'2-digit',second:'2-digit'}).format(actualNow);const zone=document.querySelector('#timezone');zone.textContent=formatTimeZone(actualNow,m.locale);for(const element of [clock,zone]){element.style.visibility=key(selectedDate)===key(today)?'visible':'hidden';}}
function tick(){actualNow=new Date();const newToday=localDate(actualNow.getFullYear(),actualNow.getMonth()+1,actualNow.getDate());if(key(newToday)!==key(today)){today=newToday;if(followingToday){selectedDate=today;theme();renderPage();}else{if(route()==='complete'||route().startsWith('item/'))renderPage();else updateDateContent();}}updateClock();}
// Pointer events cover both mouse clicks and taps outside the picker.
document.addEventListener('pointerdown', event => {
  const control = document.querySelector('.date-control');
  const popover = document.querySelector('#date-popover');
  if (!popover || popover.hidden || control.contains(event.target)) return;
  if (popover.contains(document.activeElement)) document.activeElement.blur();
  popover.hidden = true;
  document.querySelector('#calendar-button').setAttribute('aria-expanded', 'false');
});
window.addEventListener('popstate',()=>{language=languageFromPath(location.pathname);persist('guide-language',language);render();});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);document.querySelector('main').focus({preventScroll:true});});system.addEventListener('change',theme);document.addEventListener('visibilitychange',tick);document.addEventListener('keydown',event=>{if(event.key==='Escape'){const p=document.querySelector('#date-popover');if(p&&!p.hidden){p.hidden=true;document.querySelector('#calendar-button').setAttribute('aria-expanded','false');document.querySelector('#calendar-button').focus();}}});
metadata();
app.textContent=t().loading;
try{const files=await Promise.all(['calendar.csv','annual-dates.csv','daily-colors.csv'].map(async file=>{const response=await fetch(new URL(`./data/${file}`,import.meta.url));if(!response.ok)throw Error(file);return response.text();}));rows=parseCalendar(files[0]);annual=parseAnnual(files[1]);colors=parseColors(files[2]);renderItem=createItemPages(rows,annual,createItemCatalog(rows,annual));render();setInterval(tick,1000);}catch(error){console.error(error);app.textContent=t().error;}
