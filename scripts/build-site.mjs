import {readFile,mkdir,writeFile,cp,rm,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {KEY_FILE,readKey} from './indexnow.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=async file=>JSON.parse(await readFile(path.join(root,file),'utf8'));
const languages=await read('content/site-copy.json');
const native=await read('content/ui-native.json');
const extra=await read('content/ui-extra.json');
const seoCopy=await read('content/seo.json');
const appCopy=await read('content/app-intro.json');
const landingCopy=await read('content/landing-copy.json');
const site='https://ghost-draw.luopeike.com',app='https://apps.apple.com/app/id6773654307';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const href=(language,page='index')=>`${site}/${language.path?language.path+'/':''}${page==='index'?'':page}`;

const out=path.join(root,'dist');
await rm(out,{recursive:true,force:true});
await mkdir(path.join(out,'assets'),{recursive:true});
await build({entryPoints:[path.join(root,'src/app.js')],bundle:true,minify:true,format:'esm',outfile:path.join(out,'assets/app.js')});
await cp(path.join(root,'src/play.css'),path.join(out,'assets/play.css'));
await cp(path.join(root,'src/no-js.css'),path.join(out,'assets/no-js.css'));
// Keep a returning browser's JS and styles aligned with the published markup.
const assetVersion=createHash('sha256').update(await readFile(path.join(out,'assets/app.js'))).update(await readFile(path.join(out,'assets/play.css'))).digest('hex').slice(0,12);
await cp(path.join(root,'images'),path.join(out,'images'),{recursive:true});
await cp(path.join(root,'favicon/app-icon.png'),path.join(out,'favicon.png'));
await cp(path.join(root,'favicon'),path.join(out,'favicon'),{recursive:true});
for(const file of await readdir(root))if(/^google[a-f0-9]+\.html$/.test(file))await cp(path.join(root,file),path.join(out,file));
await readKey(root);
await cp(path.join(root,KEY_FILE),path.join(out,KEY_FILE));
await cp(path.join(root,'content'),path.join(out,'content'),{recursive:true});

function stepIllustration(kind,c){
  if(kind==='blind'){
    return `<div class="step-visual step-visual-blind" aria-hidden="true">
      <div class="mini-paper">
        <svg class="mini-svg" viewBox="0 0 220 132" fill="none">
          <path d="M44 96 C62 34, 118 22, 146 66 C162 90, 140 108, 174 82" stroke="#17c8e8" stroke-opacity="0.34" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 9"/>
          <circle cx="174" cy="82" r="14" fill="#17c8e8" fill-opacity="0.20"/>
          <circle cx="174" cy="82" r="5.5" fill="#ffffff" stroke="#006579" stroke-width="2.5"/>
        </svg>
        <span class="mini-chip">${esc(c.hiddenInk)}</span>
      </div>
    </div>`;
  }
  if(kind==='reveal'){
    return `<div class="step-visual step-visual-reveal" aria-hidden="true">
      <div class="mini-paper">
        <div class="mini-progress"><span></span></div>
        <svg class="mini-svg" viewBox="0 0 220 132" fill="none">
          <path d="M74 102 L74 54 C74 28, 142 28, 142 54 L142 102 L130 92 L118 102 L108 92 L96 102 L85 92 Z" stroke="#17c8e8" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M94 58 L98 54 L103 58" stroke="#6366f1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M116 58 L120 54 L125 58" stroke="#6366f1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M97 74 Q108 84 121 74" stroke="#ec4899" stroke-width="4" stroke-linecap="round"/>
          <circle cx="155" cy="40" r="9" fill="#17c8e8" stroke="#0b1220" stroke-width="1.5"/>
          <circle cx="152" cy="39" r="1.4" fill="#0b1220"/>
          <circle cx="158" cy="39" r="1.4" fill="#0b1220"/>
        </svg>
        <span class="mini-chip mini-chip-accent">${esc(c.revealing)}</span>
      </div>
    </div>`;
  }
  return `<div class="step-visual step-visual-share" aria-hidden="true">
    <div class="mini-share-card">
      <div class="mini-share-art">
        <svg class="mini-svg" viewBox="0 0 180 84" fill="none">
          <path d="M40 60 C55 24, 92 22, 108 54 C118 72, 134 30, 148 48" stroke="#a855f7" stroke-width="5" stroke-linecap="round"/>
          <circle cx="72" cy="42" r="12" stroke="#17c8e8" stroke-width="4"/>
          <circle cx="122" cy="34" r="6" fill="#facc15"/>
        </svg>
      </div>
      <div class="mini-share-row">
        <span class="mini-pill mini-pill-accent">${esc(c.shareLink)}</span>
        <span class="mini-pill">${esc(c.challenge)}</span>
      </div>
    </div>
  </div>`;
}

function partyBentoVisual(L){
  const faces=[
    `<path d="M24 68 L24 34 C24 14, 66 14, 66 34 L66 68 L58 60 L50 68 L42 60 L34 68 Z" stroke="#0b1220" stroke-width="3.2" stroke-linejoin="round"/><circle cx="38" cy="36" r="2.4" fill="#0b1220"/><circle cx="52" cy="36" r="2.4" fill="#0b1220"/><path d="M40 48 L51 45" stroke="#0b1220" stroke-width="2.6" stroke-linecap="round"/>`,
    `<path d="M22 68 L26 32 C28 14, 68 14, 68 34 L64 68 L55 59 L46 68 L36 59 Z" stroke="#0b1220" stroke-width="3.2" stroke-linejoin="round"/><path d="M35 33 L42 40 M42 33 L35 40 M50 33 L57 40 M57 33 L50 40" stroke="#0b1220" stroke-width="2.4" stroke-linecap="round"/><path d="M39 51 L46 44 L54 52" stroke="#0b1220" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M26 68 L26 35 C26 16, 64 16, 64 35 L64 68 L56 61 L46 68 L36 61 Z" stroke="#0b1220" stroke-width="3.2" stroke-linejoin="round"/><path d="M18 46 L10 38 M72 46 L80 38" stroke="#0b1220" stroke-width="2.8" stroke-linecap="round"/><path d="M37 37 Q41 33 45 37 M50 37 Q54 33 58 37" stroke="#0b1220" stroke-width="2.4" stroke-linecap="round"/><path d="M38 48 Q46 56 54 47" stroke="#0b1220" stroke-width="2.6" stroke-linecap="round"/>`
  ];
  return `<div class="bento-ui bento-ui-party" aria-hidden="true">
    <div class="bento-party-grid">
      ${faces.map((svg,i)=>`<div class="bento-party-tile">
        <div class="bento-mini-paper"><svg viewBox="0 0 90 82" fill="none">${svg}</svg></div>
        <div class="bento-party-meta"><span class="bento-party-dot"></span><span>0${i+1}</span></div>
      </div>`).join('')}
    </div>
  </div>`;
}

function twistsBentoVisual(L){
  return `<div class="bento-ui bento-ui-twists" aria-hidden="true">
    <div class="bento-chip-cloud">${L.appBand.twists.map((t,i)=>`<span class="bento-chip${i<2?' is-lit':''}">${esc(t)}</span>`).join('')}</div>
    <div class="bento-voice-bar">${L.appBand.voices.map((v,i)=>`<span class="bento-voice${i===1?' is-active':''}">${esc(v)}</span>`).join('')}</div>
  </div>`;
}

function shareBentoVisual(L,c){
  return `<div class="bento-ui bento-ui-share" aria-hidden="true">
    <div class="bento-share-stage">
      <div class="bento-video-card">
        <div class="bento-video-top"><span class="bento-mode-pill is-on">${esc(L.appBand.doodleBadge)}</span><span class="bento-time-pill">${esc(L.appBand.videoBadge)}</span></div>
        <div class="bento-video-canvas">
          <svg viewBox="0 0 240 124" fill="none">
            <path d="M40 84 C64 26, 118 22, 136 68 C150 100, 180 34, 204 62" stroke="#17c8e8" stroke-opacity="0.28" stroke-width="18" stroke-linecap="round"/>
            <path d="M40 84 C64 26, 118 22, 136 68 C150 100, 180 34, 204 62" stroke="#17c8e8" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M40 84 C64 26, 118 22, 136 68 C150 100, 180 34, 204 62" stroke="#34d399" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="198" cy="36" r="10" stroke="#ec4899" stroke-width="3.5"/>
          </svg>
        </div>
        <div class="bento-timeline"><span class="bento-timeline-fill"></span></div>
      </div>
      <div class="bento-badge-row">
        <span class="bento-meta-pill"><span data-icon="cloud"></span>${esc(L.appBand.iCloudBadge)}</span>
        <span class="bento-meta-pill"><span data-icon="share"></span>${esc(c.shareImage)}</span>
      </div>
    </div>
  </div>`;
}

const llms=[];
for(const language of languages){
  const {code,data:d}=language,seo=seoCopy[code],appInfo=appCopy[code],L=landingCopy[code];
  if(!native[code]||!extra[code]||!seo||!appInfo||!L)throw new Error('Missing locale '+code);
  for(const key of ['heading','intro','availability'])if(typeof appInfo[key]!=='string'||!appInfo[key].trim())throw new Error(`Missing ${code} App field: ${key}`);
  for(const [key,count]of [['features',3],['faq',2]])if(!Array.isArray(appInfo[key])||appInfo[key].length!==count||appInfo[key].some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(text=>typeof text!=='string'||!text.trim())))throw new Error(`Invalid ${code} App field: ${key}`);
  const c={...native[code],...extra[code],seoTitle:seo.homeTitle,seoDescription:seo.homeDescription,faq:[...extra[code].faq,...seo.faq,...appInfo.faq],landing:L};
  for(const key of Object.keys(seoCopy.en))if(seo[key]===undefined)throw new Error(`Missing ${code} SEO field: ${key}`);
  for(const key of Object.keys(extra.en))if(c[key]===undefined)throw new Error(`${code}: ${key}`);

  const config={locale:code,version:'1.2.5',build:'20261212',appName:d.app_name,siteURL:href(language),
    uploadEndpoint:'https://ghostdraw-api.luopeike.com/api/replays',analyticsEndpoint:'https://ghostdraw-api.luopeike.com/api/analytics/events',analyticsDeleteEndpoint:'https://ghostdraw-api.luopeike.com/api/analytics/delete'};
  const sep=['zh-Hans','zh-Hant','ja'].includes(code)?'':' ';
  const makeSelector=page=>`<label class="language-label"><span data-icon="globe"></span><select id="language" aria-label="${esc(d.language)}">${languages.map(l=>`<option value="${esc(href(l,page))}" ${l.code===code?'selected':''}>${esc(l.label)}</option>`).join('')}</select></label>`;

  const makeHeader=(isHome,page)=>`<header class="site-header"><div class="header-inner"><a class="brand" href="${href(language)}"><img src="/favicon.png" width="36" height="36" alt=""><span>${esc(d.app_name)}</span></a>${isHome
    ?`<nav class="site-nav" aria-label="${esc(d.index_nav_label)}"><span class="nav-indicator" aria-hidden="true"></span><a href="#play-studio">${esc(L.nav.play)}</a><a href="#how-it-works">${esc(L.nav.howItWorks)}</a><a href="#ios-app">${esc(L.nav.iosApp)}</a><a href="#showcase">${esc(L.nav.featured)}</a><a href="#faq">${esc(L.nav.faq)}</a></nav>`
    :`<nav class="site-nav" aria-label="${esc(d.index_nav_label)}"><a href="${href(language)}">${esc(c.draw)}</a><a href="${href(language,'help')}">${esc(d.nav_help)}</a><a href="${href(language,'support')}">${esc(d.nav_support)}</a><a href="${href(language,'privacy-policy')}">${esc(d.nav_privacy)}</a></nav>`
  }<div class="header-actions">${makeSelector(page)}${isHome?`<a class="header-cta" href="#play-studio"><span>${esc(L.nav.play)}</span><span data-icon="arrowDown"></span></a>`:''}</div></div></header>`;

  const footer=`<footer class="site-footer"><div class="footer-inner"><button type="button" class="back-top-pill" data-scroll-top><span data-icon="arrowUp"></span><span>${esc(L.closing.backToTop)}</span></button><nav class="footer-links" aria-label="${esc(d.index_nav_label)}"><a href="${href(language)}">${esc(c.draw)}</a><a href="${href(language,'help')}">${esc(d.nav_help)}</a><a href="${href(language,'support')}">${esc(d.nav_support)}</a><a href="${href(language,'privacy-policy')}">${esc(d.nav_privacy)}</a><button id="privacy-button" class="text-button" type="button">${esc(c.privacyStats)}</button></nav><details class="language-links"><summary>${esc(d.language)}</summary><nav aria-label="${esc(d.language)}">${languages.map(l=>`<a href="${href(l)}" lang="${l.code}" hreflang="${l.code}">${esc(l.label)}</a>`).join('')}</nav></details></div></footer>`;

  const scrollTopFab=`<button type="button" class="scroll-top-btn" data-scroll-top aria-label="${esc(L.closing.backToTop)}" data-visible="false"><svg viewBox="0 0 48 48" aria-hidden="true"><circle class="scroll-top-track" cx="24" cy="24" r="21"/><circle class="scroll-top-ring" cx="24" cy="24" r="21" pathLength="1"/></svg><span class="scroll-top-icon" data-icon="arrowUp"></span></button>`;

  const downloadPill=`<a class="pill-cta pill-light store-button" data-store-link href="${app}" rel="external"><img src="/images/app-store-icon.svg" width="22" height="22" alt="App Store"><span>${esc(d.download_app_store)}</span></a>`;
  const downloadDarkPill=`<a class="pill-cta pill-dark store-button" data-store-link href="${app}" rel="external"><img src="/images/app-store-icon.svg" width="22" height="22" alt="App Store"><span>${esc(d.download_app_store)}</span></a>`;

  const appSection=`<section class="band band-tint app-intro" id="ios-app" aria-labelledby="app-heading"><div class="section-inner">
    <div class="app-intro-header" data-reveal>
      <div><p class="eyebrow">${esc(L.appBand.eyebrow)}</p><h2 id="app-heading">${esc(appInfo.heading)}</h2><p class="band-lede">${esc(appInfo.intro)}</p></div>
      <div class="app-cta-stack">${downloadDarkPill}<span class="app-badge-note">${esc(L.appBand.badge)}</span></div>
    </div>
    <div class="app-features bento-grid">
      <article class="bento-card bento-party" data-reveal>
        <div class="bento-top"><span class="bento-icon-chip" data-icon="users" aria-hidden="true"></span><div class="bento-pills"><span>${esc(L.appBand.playersBadge)}</span><span>${esc(L.appBand.turnBadge)}</span></div></div>
        <h3>${esc(appInfo.features[0][0])}</h3>
        <p>${esc(appInfo.features[0][1])}</p>
        ${partyBentoVisual(L)}
      </article>
      <article class="bento-card bento-twists" data-reveal>
        <div class="bento-top"><span class="bento-icon-chip" data-icon="wand" aria-hidden="true"></span><div class="bento-pills"><span>${esc(L.appBand.twistsBadge)}</span></div></div>
        <h3>${esc(appInfo.features[1][0])}</h3>
        <p>${esc(appInfo.features[1][1])}</p>
        ${twistsBentoVisual(L)}
      </article>
      <article class="bento-card bento-share" data-reveal>
        <div class="bento-share-copy">
          <div class="bento-top"><span class="bento-icon-chip" data-icon="film" aria-hidden="true"></span><div class="bento-pills"><span>${esc(L.appBand.videoBadge)}</span></div></div>
          <h3>${esc(appInfo.features[2][0])}</h3>
          <p>${esc(appInfo.features[2][1])}</p>
        </div>
        ${shareBentoVisual(L,c)}
      </article>
    </div>
    <p class="app-availability" data-reveal>${esc(appInfo.availability)}</p>
  </div></section>`;

  const appSummary=`## ${appInfo.heading}\n\n${appInfo.intro}\n\n${appInfo.features.map(([heading,text])=>`### ${heading}\n\n${text}`).join('\n\n')}\n\n${appInfo.availability}`;
  const faq=c.faq.map(([q,a])=>`<details class="faq-card"><summary><span>${esc(q)}</span><span class="faq-chevron" data-icon="chevronDown" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('');

  for(const page of ['index','help','support','privacy-policy']){
    const game=page==='index',privacy=page==='privacy-policy';
    const title=game?`${d.app_name} | ${c.seoTitle}`:page==='help'?seo.helpTitle:page==='support'?seo.supportTitle:d.privacy_title;
    const description=game?c.seoDescription:page==='help'?seo.helpDescription:privacy?seo.privacyDescription:seo.supportDescription;
    const structured=game?[
      {'@context':'https://schema.org','@type':'WebApplication','@id':site+'/#web-app',name:d.app_name,alternateName:[...new Set(languages.map(l=>l.data.app_name))],url:href(language),description:c.seoDescription,inLanguage:code,applicationCategory:'GameApplication',operatingSystem:'Any',browserRequirements:'Requires JavaScript and a modern browser',isRelatedTo:{'@type':'SoftwareApplication','@id':site+'/#ios-app',name:d.app_name,description:appInfo.intro,inLanguage:code,applicationCategory:'GameApplication',operatingSystem:'iOS, iPadOS',featureList:appInfo.features.map(([heading,text])=>`${heading}: ${text}`),installUrl:app,sameAs:app},offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}},
      {'@context':'https://schema.org','@type':'FAQPage','@id':href(language)+'#faq',inLanguage:code,mainEntity:c.faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
    ]:[];

    let body;
    if(game){
      const stepTitle=text=>text.replace(/^\d+\.\s*/,'');
      const threeSteps=[
        ['01','blind',stepTitle(seo.steps[1][0]),seo.steps[1][1]],
        ['02','reveal',stepTitle(seo.steps[2][0]),seo.steps[2][1]],
        ['03','share',stepTitle(seo.steps[3][0]),seo.steps[3][1]]
      ];
      body=`<main class="landing-main">
        <section class="hero-band" id="top">
          <div class="section-inner hero-grid">
            <div class="hero-copy">
              <p class="eyebrow">${esc(L.hero.eyebrow)}</p>
              <h1 class="hero-title"><span class="hero-line-main">${esc(L.hero.headlineMain)}</span><span class="hero-line-accent accent-ink accent-mark">${esc(L.hero.headlineAccent)}</span><span class="sr-only"> — ${esc(d.app_name)}: ${esc(c.seoTitle)}</span></h1>
              <p class="hero-lead">${esc(L.hero.lead)}</p>
              <div class="hero-actions">
                <a class="pill-cta pill-dark" href="#play-studio"><span>${esc(L.hero.playCta)}</span><span data-icon="arrowDown"></span></a>
                ${downloadPill}
              </div>
              <ul class="trust-strip">
                <li><span data-icon="sparkles" aria-hidden="true"></span><span>${esc(L.hero.trustWeb)}</span></li>
                <li><span data-icon="smartphone" aria-hidden="true"></span><span>${esc(L.hero.trustOffline)}</span></li>
                <li><span data-icon="globe" aria-hidden="true"></span><span>${esc(L.hero.trustLocales)}</span></li>
              </ul>
              <noscript><p class="no-js-notice">${esc(seo.jsRequired)}</p></noscript>
            </div>
            <div class="hero-stage">
              <div class="hero-theater">
                <div class="theater-bar">
                  <span class="theater-dot" aria-hidden="true"></span>
                  <span id="hero-demo-status" class="theater-status" data-phase="blind">${esc(L.hero.demoBlind)}</span>
                  <span id="hero-demo-strokes" class="theater-strokes">${esc(c.hiddenInk)}</span>
                </div>
                <div class="theater-progress-track" aria-hidden="true"><span id="hero-demo-progress" class="theater-progress-fill"></span></div>
                <div class="theater-canvas-wrap">
                  <canvas id="hero-demo-canvas" width="480" height="640" aria-label="${esc(c.watchReplay)}"></canvas>
                </div>
                <div class="theater-footer">
                  <p id="hero-demo-prompt" class="theater-prompt">${esc(d.preview_prompt)}</p>
                  <div class="theater-controls">
                    <div id="hero-demo-dots" class="hero-demo-dots" role="group" aria-label="${esc(L.hero.demoSwitch)}"></div>
                    <button id="hero-demo-try" type="button" class="theater-try-btn"><span>${esc(L.hero.demoTryPrompt)}</span><span data-icon="arrow"></span></button>
                  </div>
                </div>
              </div>
              <div class="hero-sticker" aria-hidden="true"><span data-icon="shield"></span><span>${esc(L.hero.demoDone)}</span></div>
            </div>
          </div>
        </section>

        <section class="band band-tint studio-band" id="play-studio">
          <div class="section-inner">
            <div class="band-head band-head-split studio-head" data-reveal>
              <div>
                <p class="eyebrow">${esc(L.studio.eyebrow)}</p>
                <h2>${esc(L.studio.titleMain)}${sep}<span class="accent-ink">${esc(L.studio.titleAccent)}</span></h2>
                <p class="band-lede">${esc(L.studio.lead)}</p>
              </div>
              <nav class="game-tabs" aria-label="${esc(d.index_nav_label)}">${['draw','gallery','featured'].map((tab,i)=>`<button type="button" data-tab="${tab}" ${i===0?'aria-current="page"':''}><span data-icon="${{draw:'pencil',gallery:'gallery',featured:'sparkles'}[tab]}"></span><span>${esc(c[tab])}</span></button>`).join('')}</nav>
            </div>
            <div class="studio-shell">
              <section id="draw-panel" class="play-layout">
                <aside class="tools" id="tools"><div id="tool-options" class="tool-options" role="group" aria-label="${esc(c.draw)}"></div><label class="control-label brush-label" for="brush">${esc(c.brush)}</label><select id="brush">${['smooth','marker','highlighter','crayon','neon'].map(k=>`<option value="${k}">${esc(c[k])}</option>`).join('')}</select><div class="control-label color-label" id="color-label">${esc(c.color)}</div><div id="color-options" class="swatches" role="group" aria-labelledby="color-label"></div><details class="size-picker"><summary aria-label="${esc(c.size)}" title="${esc(c.size)}"><span data-icon="settings"></span><output id="brush-size" for="size">7</output></summary><div class="size-popover"><label class="control-label" for="size">${esc(c.size)}</label><input id="size" type="range" min="2" max="24" value="7"></div></details></aside>
                <div class="drawing-stage"><div class="mode-controls" role="group" aria-label="${esc(c.draw)}"><button data-mode="free" type="button" aria-pressed="true">${esc(c.free)}</button><button data-mode="daily" type="button" aria-pressed="false">${esc(c.daily)}</button></div><div class="prompt-field"><label class="title-field"><span class="sr-only">${esc(c.title)}</span><input id="drawing-title" maxlength="120" placeholder="${esc(c.defaultTitle)}" autocomplete="off"></label><p id="prompt" class="prompt" hidden></p></div><div class="canvas-actions"><div id="edit-actions" class="edit-actions"></div><div id="drawing-actions" class="drawing-actions"></div></div><div class="canvas-frame"><canvas id="drawing-canvas" width="480" height="640" aria-label="${esc(c.draw)}"></canvas><span id="cursor" hidden></span></div><div class="canvas-status" id="canvas-status" aria-live="polite"></div></div>
                <aside class="featured-rail"><h2>${esc(c.featured)}</h2><div id="featured-preview" class="artwork-grid"></div><button type="button" class="text-button" data-tab="featured">${esc(c.featured)} <span data-icon="arrow"></span></button></aside>
              </section>
              <section id="gallery-panel" class="library-panel" hidden><h2>${esc(c.gallery)}</h2><div id="gallery-items" class="artwork-grid"></div></section>
              <section id="featured-panel" class="library-panel" hidden><h2>${esc(c.featured)}</h2><div id="featured-items" class="artwork-grid"></div></section>
            </div>
          </div>
        </section>

        <section class="band steps-band" id="how-it-works">
          <div class="section-inner">
            <div class="band-head band-head-center" data-reveal>
              <p class="eyebrow">${esc(L.steps.eyebrow)}</p>
              <h2>${esc(L.steps.titleMain)}${sep}<span class="accent-ink">${esc(L.steps.titleAccent)}</span></h2>
              <p class="band-lede">${esc(L.steps.lead)}</p>
            </div>
            <div class="steps-grid">
              ${threeSteps.map(([num,kind,heading,text])=>`<article class="step-card" data-reveal>
                ${stepIllustration(kind,c)}
                <div class="step-body"><span class="step-num">${num}</span><h3>${esc(heading)}</h3><p>${esc(text)}</p></div>
              </article>`).join('')}
            </div>
          </div>
        </section>

        <section class="band manifesto-band guide">
          <div class="section-inner manifesto-inner" data-reveal>
            <p class="manifesto-quote">${esc(L.manifesto.quoteMain)}${sep}<span class="accent-ink">${esc(L.manifesto.quoteAccent)}</span></p>
            <p class="manifesto-sub">${esc(L.manifesto.sub)}</p>
            <div class="guide-note">
              <h2>${esc(c.guideTitle)}</h2>
              <p>${esc(c.guideBody)}</p>
              <a class="text-button" href="${href(language,'help')}">${esc(d.nav_help)} <span data-icon="arrow"></span></a>
            </div>
          </div>
        </section>

        ${appSection}

        <section class="band showcase-band" id="showcase">
          <div class="section-inner">
            <div class="band-head band-head-split" data-reveal>
              <div>
                <p class="eyebrow">${esc(L.showcase.eyebrow)}</p>
                <h2>${esc(L.showcase.titleMain)}${sep}<span class="accent-ink">${esc(L.showcase.titleAccent)}</span></h2>
                <p class="band-lede">${esc(L.showcase.lead)}</p>
              </div>
              <button id="showcase-explore-all" type="button" class="pill-cta pill-light"><span>${esc(L.showcase.exploreAll)}</span><span data-icon="arrow"></span></button>
            </div>
            <div id="showcase-items" class="showcase-grid artwork-grid" data-reveal></div>
          </div>
        </section>

        <section class="band band-tint faq" id="faq">
          <div class="section-inner faq-inner">
            <div class="band-head band-head-center" data-reveal>
              <p class="eyebrow">${esc(L.faqBand.eyebrow)}</p>
              <h2>${esc(L.faqBand.title)}</h2>
            </div>
            <div class="faq-list" data-reveal>${faq}</div>
          </div>
        </section>

        <section class="band closing-band">
          <div class="section-inner closing-inner" data-reveal>
            <img class="closing-icon" src="/favicon.png" width="64" height="64" alt="">
            <h2>${esc(L.closing.titleMain)}${sep}<span class="accent-ink">${esc(L.closing.titleAccent)}</span></h2>
            <p class="band-lede">${esc(L.closing.lead)}</p>
            <div class="hero-actions closing-actions">
              <a class="pill-cta pill-dark" href="#play-studio"><span>${esc(L.closing.drawCta)}</span><span data-icon="arrowUp"></span></a>
              ${downloadPill}
            </div>
          </div>
        </section>
      </main>`;
    } else if(page==='help'){
      body=`<main class="document"><div class="document-card"><p class="eyebrow">${esc(d.help_kicker)}</p><h1>${esc(d.help_h1)}</h1>${seo.steps.map(([heading,text])=>`<h2>${esc(heading)}</h2><p>${esc(text)}</p>`).join('')}<h2>${esc(c.guideTitle)}</h2><p>${esc(c.guideBody)}</p></div>${appSection}<section class="document-faq faq" id="faq"><div class="section-inner faq-inner"><div class="faq-list">${faq}</div><div class="doc-actions"><a class="pill-cta pill-dark" href="${href(language)}">${esc(c.draw)}</a></div></div></section></main>`;
    } else if(page==='support'){
      body=`<main class="document"><div class="document-card"><p class="eyebrow">${esc(d.support_kicker)}</p><h1>${esc(d.support_h1)}</h1><p>${esc(seo.supportBody)}</p><div class="doc-actions"><a class="pill-cta pill-dark" href="mailto:cameoshell09@gmail.com">${esc(d.contact_support)}</a>${downloadPill}</div></div></main>`;
    } else {
      body=`<main class="document"><div class="document-card"><p class="eyebrow">${esc(d.privacy_kicker)}</p><h1>${esc(d.privacy_h1)}</h1><p>${esc(c.faq[1][1])}</p>${[1,2,3].map(n=>`<h2>${esc(d[`privacy_${n}_title`])}</h2><p>${esc(d[`privacy_${n}_body`])}</p>`).join('')}<p>${esc(c.faq[3][1])}</p><p>${esc(c.sharePrivacy)}</p><p>${esc(c.communityPrivacy)}</p><h2>${esc(c.analyticsTitle)}</h2><p>${esc(c.analyticsBody)}</p><p>${esc(c.analyticsRetention)}</p><p>${esc(c.analyticsNotice)}</p><p>${esc(c.serviceLogs)}</p><h2>Cloudflare Web Analytics</h2><p>${esc(c.cloudflareAnalytics)}</p><h2>${esc(d.privacy_4_title)}</h2><p><a href="mailto:cameoshell09@gmail.com">cameoshell09@gmail.com</a></p><div class="doc-actions">${downloadPill}</div></div></main>`;
    }

    structured.unshift({'@context':'https://schema.org','@type':'WebPage','@id':href(language,page)+'#page',name:title,description,url:href(language,page),inLanguage:code,isPartOf:{'@type':'WebSite','@id':site+'/#website',name:'Ghost Draw',url:site},...(game?{mainEntity:{'@id':site+'/#web-app'}}:{})});
    const machineLinks=`<noscript><link rel="stylesheet" href="/assets/no-js.css"></noscript><link rel="describedby" href="${site}/${language.path?language.path+'/':''}llms.txt">${game?`<link rel="alternate" type="text/markdown" href="${site}/${language.path?language.path+'/':''}index.md">`:''}`;
    const html=`<!doctype html><html lang="${code}"${code==='ar'?' dir="rtl"':''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${href(language,page)}">${languages.map(l=>`<link rel="alternate" hreflang="${l.code}" href="${href(l,page)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${href(languages[0],page)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${href(language,page)}"><meta property="og:type" content="website"><meta property="og:site_name" content="${esc(d.app_name)}"><meta property="og:image" content="${site}/favicon.png"><meta property="og:image:width" content="1024"><meta property="og:image:height" content="1024"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${site}/favicon.png"><link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/favicon/apple-touch-icon.png"><link rel="stylesheet" href="/assets/play.css?v=${assetVersion}">${machineLinks}${structured.map(s=>`<script type="application/ld+json">${json(s)}</script>`).join('')}</head><body class="${game?'page-home':'page-doc'}">${makeHeader(game,page)}${body}${footer}${scrollTopFab}<div id="toast" role="status" hidden></div><script id="game-config" type="application/json">${json({config,copy:c,game})}</script><script type="module" src="/assets/app.js?v=${assetVersion}"></script></body></html>`;
    const directory=path.join(out,language.path);
    await mkdir(directory,{recursive:true});
    await writeFile(path.join(directory,`${page}.html`),html);
  }

  const markdown=`# ${d.app_name}: ${c.seoTitle}\n\n> ${c.seoDescription}\n\n${c.guideBody}\n\n${seo.jsRequired}\n\n## ${d.nav_help}\n\n${seo.steps.map(([heading,text])=>`### ${heading}\n\n${text}`).join('\n\n')}\n\n${appSummary}\n\n${c.faq.map(([q,a])=>`## ${q}\n\n${a}`).join('\n\n')}\n\n## ${c.privacyStats}\n\n${c.sharePrivacy}\n\n${c.communityPrivacy}\n\n${c.analyticsBody}\n\n${c.analyticsRetention}\n\n${c.serviceLogs}\n\n## Cloudflare Web Analytics\n\n${c.cloudflareAnalytics}\n\n## Links\n\n- [${c.draw}](${href(language)})\n- [${d.nav_help}](${href(language,'help')})\n- [${d.nav_privacy}](${href(language,'privacy-policy')})\n- [${d.nav_support}](${href(language,'support')})\n- [App Store](${app})\n`;
  await writeFile(path.join(out,language.path,'index.md'),markdown);
  const manifest=`# ${d.app_name}\n\n> ${c.seoDescription}\n\n${c.guideBody}\n\n${seo.jsRequired}\n\n${appSummary}\n\n## Cloudflare Web Analytics\n\n${c.cloudflareAnalytics}\n\n## Pages\n\n- [${c.draw}](${href(language)}): ${c.seoDescription}\n- [${d.nav_help}](${href(language,'help')}): ${seo.helpDescription}\n- [${d.nav_privacy}](${href(language,'privacy-policy')}): ${seo.privacyDescription}\n- [${d.nav_support}](${href(language,'support')})\n\n## Product summary\n\n- [${language.label}](${site}/${language.path?language.path+'/':''}index.md): ${c.seoDescription}\n\n## Optional\n\n- [App Store](${app}): ${c.faq[3][1]}\n`;
  llms.push({language,manifest});
}

await writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${languages.flatMap(l=>['index','help','support','privacy-policy'].map(p=>`<url><loc>${href(l,p)}</loc></url>`)).join('')}</urlset>`);
await writeFile(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nDisallow: /*?*replay=\nDisallow: /src/\nDisallow: /scripts/\nDisallow: /tests/\nSitemap: ${site}/sitemap.xml\n`);
await writeFile(path.join(out,'_headers'),`/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://ghostdraw-api.luopeike.com https://cloudflareinsights.com; base-uri 'self'; frame-ancestors 'none'; form-action 'self'\n/content/*\n  X-Robots-Tag: noindex\n/*.md\n  X-Robots-Tag: noindex\n  Content-Type: text/markdown; charset=utf-8\n/llms.txt\n  Content-Type: text/plain; charset=utf-8\n/*/llms.txt\n  Content-Type: text/plain; charset=utf-8\n`);
for(const {language,manifest}of llms)await writeFile(path.join(out,language.path,'llms.txt'),manifest+(language.code==='en'?`\n## Languages\n\n${languages.slice(1).map(l=>`- [${l.label}](${site}/${l.path}/llms.txt): ${seoCopy[l.code].homeDescription}`).join('\n')}\n`:''));
await writeFile(path.join(out,'404.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Ghost Draw</title><link rel="stylesheet" href="/assets/play.css?v=${assetVersion}"><body class="page-doc"><main class="document"><div class="document-card"><p class="eyebrow">404</p><h1>Page not found</h1><div class="doc-actions"><a class="pill-cta pill-dark" href="/">Ghost Draw</a></div></div></main></body></html>`);

// Pages currently publishes the repository root directly after a Git push.
// Sync only generated public assets; never copy source directories or remove the repository.
for(const language of languages){
  const target=path.join(root,language.path);await mkdir(target,{recursive:true});
  for(const file of ['index.html','help.html','support.html','privacy-policy.html','index.md','llms.txt'])await cp(path.join(out,language.path,file),path.join(target,file));
}
for(const file of ['sitemap.xml','robots.txt','_headers','404.html','favicon.png'])await cp(path.join(out,file),path.join(root,file));
await cp(path.join(out,'assets'),path.join(root,'assets'),{recursive:true});
console.log(`Built ${languages.length} languages: public files synced to the Git-published root and dist/.`);
