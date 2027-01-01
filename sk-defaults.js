/* Default content for every list on the site. This file is the single source of truth:
   the pages read from it, and the admin panel starts from it. Edit here or in the admin. */
window.SK_DEFAULTS={
'home:svc-list':[
  {key:'video',icon:'video',title:'Video editing',text:'Reels, YouTube videos, ads and promos with clean cuts, captions, colour and sound. Basic mode for quick edits, Advance mode for full polish.',tags:['Reels','YouTube','Captions','Colour'],link:'video.html',label:'Take a Look'},
  {key:'graphics',icon:'palette',title:'Graphics design',text:'Logos, posters, social posts and thumbnails with a consistent look, delivered with editable source files.',tags:['Logos','Posters','Social','Thumbnails'],link:'graphics.html',label:'Take a Look'},
  {key:'coding',icon:'code',title:'Coding',text:'Websites and apps, front-end and some backend: landing pages, business sites, web apps, sign-in and saved data.',tags:['Websites','Apps','Front-end','Backend'],link:'code.html',label:'Take a Look'},
  {key:'ads',icon:'ads',title:'Ads and promotion',text:'Banner and social ad creatives for Google and Meta, built around one clear message and one action.',tags:['Google Ads','Meta Ads','Banners','Promos'],link:'ads.html',label:'Take a Look'},
  {key:'soon',icon:'dot',title:'Coming Soon',text:'A new skill is on its way.',link:'#services',label:'Soon',placeholder:true}
],
'home:skills-grid':[
  {title:'Websites',note:'Daily',items:['Landing pages','Business sites','Portfolios','Shops']},
  {title:'Apps and backend',note:'Often',items:['Web apps','Sign-in','Saved data','Forms']},
  {title:'Design and video',note:'Always on',items:['Logos','Posters','Reels','Captions','Colour']},
  {title:'Learning now',note:'In progress',items:['Motion graphics','Mobile apps'],learning:true}
],
'home:proj-grid':[
  {wide:true,title:'Harvest Ledger',text:'Bookkeeping for small farms: sales, inputs and seasons in one calm dashboard that works on a phone in the field.',tags:['React','Node','PostgreSQL'],year:'2026',label:'ledger.app',
   bg:'linear-gradient(180deg,transparent 0 31px,rgba(var(--hi),.2) 31px 32px) 0 0/100% 32px,radial-gradient(60% 90% at 80% 10%,rgba(var(--acc),.55),transparent 70%),linear-gradient(135deg,rgb(var(--deep)),rgb(var(--card-rgb)))'},
  {title:'Mandi Rates',text:'Daily crop prices by city, shown in PKR per 40 kg maund and readable on a weak connection.',tags:['JavaScript','PWA'],year:'2026',label:'rates.pk',
   bg:'repeating-linear-gradient(60deg,rgba(233,196,106,.35) 0 2px,transparent 2px 14px),linear-gradient(160deg,#2b2309,#5a4713)'},
  {title:'Tilework',text:'Turns a colour palette into CSS tokens and checks contrast while you edit.',tags:['HTML','CSS','JS'],year:'2025',label:'tilework.dev',
   bg:'conic-gradient(from 90deg at 1px 1px,#0000 90deg,rgba(var(--hi),.25) 0) 0 0/26px 26px,linear-gradient(135deg,rgb(var(--deep)),rgb(var(--card-rgb)))'},
  {title:'Kiln',text:'A static site generator in 300 lines. It builds a 200-page site in under a second.',tags:['Node'],year:'2025',label:'kiln build',
   bg:'repeating-radial-gradient(circle at 30% 75%,rgba(var(--hi),.32) 0 2px,transparent 2px 18px),rgb(var(--card-rgb))'},
  {title:'Pulse Desk',text:'A shared inbox for a three-person support team, with a keyboard shortcut for everything.',tags:['React','TypeScript'],year:'2025',label:'pulse.desk',
   bg:'radial-gradient(rgba(var(--hi),.55) 1.5px,transparent 1.7px) 0 0/16px 16px,linear-gradient(200deg,rgb(var(--deep)),rgb(var(--bg-rgb)))'}
],
'home:steps':[
  {title:'Listen',text:'A short call about goals, users, deadline and what already exists.'},
  {title:'Sketch',text:'Wireframes within a few days, on paper or in Figma, before any code.'},
  {title:'Build',text:'A working build you can open on your phone, updated every week.'},
  {title:'Hand off',text:'Clean files, a short README and a walkthrough with your team.'}
],
'home:posts':[
  {title:'How do I place an order?',text:'Pick a skill, choose Basic or Advance, describe what you need and pay. After that you can follow your order from your account, from the first draft to the finished work.'},
  {title:'How long does an order take?',text:'It depends on the service. Once your payment is confirmed, your receipt shows an estimated delivery time for your order.'},
  {title:'Can I ask for changes?',text:'Yes. Every service includes revision rounds, and you can send an edit request from your order if something needs to change.'},
  {title:'How do I pay?',text:'You pay at checkout with the payment options shown there. Card details are never stored on this website.'},
  {title:'What is the difference between Basic and Advance?',text:'Basic is for quick, simple jobs. Advance is for bigger, more detailed work with more options and more care.'},
  {title:'What if something goes wrong with my order?',text:'Open the chat inside your order or use Contact support in the footer, and the problem will be looked at.'}
],
'graphics:tools-grid':[
  {name:'Figma',level:'Often',v:70,text:'Layouts, mock-ups and shared design files.'},
  {name:'Canva',level:'Often',v:90,text:'Fast templates when speed matters most.'},
  {name:'CorelDRAW',level:'Learning',v:45,text:'Print-ready vector layouts.'}
],
'graphics:svc-grid':[
  {icon:'logo',title:'Logos and identity',text:'Marks, colour palettes and a simple brand sheet that works from a favicon to a banner.'},
  {icon:'poster',title:'Posters and flyers',text:'Event, sale and notice designs, ready for print or for screens.'},
  {icon:'social',title:'Social media posts',text:'Single posts, carousels and story sets that share one consistent look.'},
  {icon:'thumb',title:'Thumbnails and banners',text:'Video thumbnails and channel art, sized correctly for each platform.'},
  {icon:'ads',title:'Ad creatives',text:'Banners and promo graphics that get one clear message across quickly.'},
  {icon:'ui',title:'App and web visuals',text:'Icons, illustrations and mock-ups for websites and apps.'}
],
'graphics:works':[
  {type:'logos',title:'Nimbus mark',kind:'Logo concept',art:
   '<rect class="a-bg" width="200" height="150"/><circle class="as-acc" cx="100" cy="62" r="30" stroke-width="8"/><path class="as-hi" d="M80 62q10-13 20 0t20 0" stroke-width="5" stroke-linecap="round"/><text class="a-t" x="100" y="121" text-anchor="middle" font-size="12" letter-spacing="5">NIMBUS</text>'},
  {type:'logos',title:'Six small marks',kind:'Logo set',art:
   '<rect class="a-bg2" width="200" height="150"/><circle class="a-acc" cx="40" cy="48" r="15"/><polygon class="a-acc2" points="100,32 114,40 114,56 100,64 86,56 86,40"/><polygon class="a-hi" points="160,33 175,61 145,61"/><rect class="a-acc2" x="27" y="87" width="26" height="26" rx="5" transform="rotate(45 40 100)"/><circle class="as-acc" cx="100" cy="100" r="13" stroke-width="7"/><path class="a-acc" d="M146 114a14 14 0 0 1 28 0z"/>'},
  {type:'posters',title:'Sale poster',kind:'Poster, A3',art:
   '<rect class="a-acc" width="200" height="150"/><path class="a-acc2" d="M118 0h38L96 150H58z"/><path class="a-hi" d="M168 0h32v150h-76z" opacity=".55"/><text class="a-ti" x="14" y="86" font-size="60">SALE</text><text class="a-ti" x="16" y="112" font-size="11" letter-spacing="2.5">UP TO 50% OFF</text>'},
  {type:'posters',title:'Music night',kind:'Event poster',art:
   '<rect class="a-deep" width="200" height="150"/><circle class="as-hi" cx="156" cy="75" r="46" stroke-width="2"/><circle class="as-hi" cx="156" cy="75" r="33" stroke-width="2"/><circle class="as-hi" cx="156" cy="75" r="20" stroke-width="2"/><circle class="a-acc" cx="156" cy="75" r="8"/><text class="a-t" x="14" y="72" font-size="36">LIVE</text><text class="a-th" x="15" y="93" font-size="9" letter-spacing="2.2">MUSIC NIGHT</text><text class="a-w" x="15" y="115" font-size="9" opacity=".75">FRI · 8 PM</text>'},
  {type:'social',title:'Quote post',kind:'Instagram, 1:1',art:
   '<defs><linearGradient id="gq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="sa"/><stop offset="1" class="sb"/></linearGradient></defs><rect fill="url(#gq)" width="200" height="150"/><text class="a-ti" x="16" y="70" font-size="70">“</text><rect class="a-ink" x="22" y="82" width="150" height="7" rx="3.5" opacity=".85"/><rect class="a-ink" x="22" y="97" width="118" height="7" rx="3.5" opacity=".85"/><rect class="a-ink" x="22" y="112" width="84" height="7" rx="3.5" opacity=".85"/>'},
  {type:'social',title:'Launch carousel',kind:'Carousel, 3 slides',art:
   '<rect class="a-bg2" width="200" height="150"/><rect class="a-deep" x="66" y="22" width="84" height="84" rx="8"/><rect class="a-acc2" x="46" y="36" width="84" height="84" rx="8"/><rect class="a-acc" x="26" y="50" width="84" height="84" rx="8"/><text class="a-ti" x="68" y="102" font-size="22" text-anchor="middle">NEW</text><path class="as-w" d="M146 108h32m-9-9l9 9-9 9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'},
  {type:'ads',title:'Shop banner',kind:'Display ad',art:
   '<rect class="a-bg2" width="200" height="150"/><text class="a-t" x="14" y="62" font-size="27">Fresh.</text><text class="a-th" x="15" y="82" font-size="11">Delivered fast.</text><rect class="a-acc" x="14" y="100" width="72" height="24" rx="12"/><text class="a-ti" x="50" y="116" font-size="9" text-anchor="middle" letter-spacing="1">SHOP NOW</text><circle class="a-acc2" cx="152" cy="68" r="38"/><circle class="a-hi" cx="152" cy="68" r="19"/><circle class="a-ink" cx="152" cy="68" r="6"/>'},
  {type:'thumbnails',title:'Tutorial thumbnail',kind:'Video thumbnail, 16:9',art:
   '<rect class="a-deep" width="200" height="150"/><path class="a-acc2" d="M0 120L70 150H0z" opacity=".8"/><text class="a-t" x="14" y="70" font-size="28">HOW TO</text><text class="a-th" x="15" y="92" font-size="12">in five minutes</text><rect class="a-acc" x="138" y="44" width="50" height="38" rx="9"/><polygon class="a-ink" points="155,52 155,74 172,63"/>'}
],
'graphics:steps':[
  {title:'Brief',text:'You tell me the goal, the audience, the sizes and any colours or fonts you already use.'},
  {title:'Moodboard',text:'A few references and a colour and type direction, agreed before I start drawing.'},
  {title:'Draft',text:'Two or three first directions. You pick one and I refine it with your notes.'},
  {title:'Final files',text:'PNG, SVG and PDF, plus the editable source, named and organised.'}
],
'video:tools-grid':[
  {name:'CapCut',level:'Daily',v:90,text:'Quick edits, captions and effects for short videos.'},
  {name:'DaVinci Resolve',level:'Often',v:65,text:'Colour grading and clean timelines for longer cuts.'},
  {name:'Premiere Pro',level:'Often',v:70,text:'Multi-track editing for YouTube and client work.'},
  {name:'After Effects',level:'Learning',v:40,text:'Motion titles and small animated touches.'}
],
'video:svc-grid':[
  {icon:'reel',title:'Reels and Shorts',text:'Vertical edits with fast pacing, hooks and captions for Instagram, TikTok and YouTube Shorts.'},
  {icon:'cut',title:'YouTube videos',text:'Long-form cuts with tidy pacing, b-roll, titles and a clear intro and ending.'},
  {icon:'ads',title:'Ads and promos',text:'Short promo videos that put one message and one call to action up front.'},
  {icon:'caption',title:'Captions and subtitles',text:'Accurate, readable captions, burned in or as a separate file.'},
  {icon:'sun',title:'Colour grading',text:'Balanced exposure and a consistent look across every clip.'},
  {icon:'wave',title:'Sound clean-up',text:'Voice levels, noise reduction and music that sits under the speaker.'}
],
'video:works':[
  {type:'shorts',title:'Reel cut',kind:'Vertical, 9:16',art:
   '<rect class="a-bg2" width="200" height="150"/><rect class="a-deep" x="68" y="10" width="64" height="130" rx="9"/><rect class="a-acc" x="68" y="10" width="64" height="130" rx="9" opacity=".35"/><circle class="a-w" cx="100" cy="60" r="14"/><polygon class="a-ink" points="96,53 96,67 108,60"/><rect class="a-hi" x="78" y="104" width="44" height="6" rx="3"/><rect class="a-w" x="82" y="116" width="36" height="5" rx="2.5" opacity=".7"/>'},
  {type:'shorts',title:'Captioned clip',kind:'Vertical, burned-in captions',art:
   '<rect class="a-bg2" width="200" height="150"/><rect class="a-deep" x="68" y="10" width="64" height="130" rx="9"/><text class="a-t" x="100" y="66" font-size="13" text-anchor="middle">WAIT</text><rect class="a-acc" x="76" y="74" width="48" height="17" rx="4"/><text class="a-ti" x="100" y="87" font-size="11" text-anchor="middle">FOR IT</text><rect class="a-hi" x="84" y="108" width="32" height="5" rx="2.5" opacity=".7"/>'},
  {type:'youtube',title:'Long edit',kind:'YouTube, 16:9',art:
   '<rect class="a-bg" width="200" height="150"/><rect class="a-deep" x="14" y="14" width="172" height="84" rx="8"/><circle class="a-acc" cx="100" cy="56" r="17"/><polygon class="a-ink" points="94,47 94,65 110,56"/><rect class="a-bg2" x="14" y="108" width="172" height="30" rx="5"/><rect class="a-acc" x="18" y="112" width="50" height="9" rx="3"/><rect class="a-acc2" x="72" y="112" width="70" height="9" rx="3"/><rect class="a-hi" x="146" y="112" width="36" height="9" rx="3"/><rect class="a-acc2" x="18" y="125" width="80" height="9" rx="3"/><rect class="a-acc" x="102" y="125" width="80" height="9" rx="3"/><rect class="a-w" x="98" y="106" width="3" height="34" rx="1.5"/>'},
  {type:'youtube',title:'Colour grade',kind:'Before and after',art:
   '<rect class="a-bg2" width="100" height="150"/><rect class="a-acc" x="100" width="100" height="150"/><circle class="a-w" cx="50" cy="52" r="20" opacity=".3"/><circle class="a-hi" cx="150" cy="52" r="20"/><path class="a-deep" d="M0 150V108q30-26 60-6t40-4v52z" opacity=".7"/><path class="a-acc2" d="M100 150v-52q20 10 50-6t50 14v44z"/><text class="a-t" x="12" y="24" font-size="9" letter-spacing="2">BEFORE</text><text class="a-ti" x="112" y="24" font-size="9" letter-spacing="2">AFTER</text>'},
  {type:'ads',title:'15 second promo',kind:'Ad, 1:1',art:
   '<rect class="a-acc" width="200" height="150"/><path class="a-acc2" d="M0 112L200 42v108H0z"/><text class="a-ti" x="14" y="60" font-size="34">-50%</text><text class="a-ti" x="15" y="82" font-size="9" letter-spacing="2">15 SEC PROMO</text><rect class="a-ink" x="14" y="106" width="66" height="22" rx="11"/><text class="a-t" x="47" y="121" font-size="8" text-anchor="middle" letter-spacing="1">SHOP NOW</text>'},
  {type:'ads',title:'Product teaser',kind:'Ad, 9:16 cut-down',art:
   '<rect class="a-deep" width="200" height="150"/><text class="a-t" x="100" y="26" font-size="10" text-anchor="middle" letter-spacing="3">COMING SOON</text><circle class="a-acc2" cx="100" cy="76" r="34"/><circle class="a-acc" cx="100" cy="76" r="22"/><rect class="a-bg2" x="30" y="124" width="140" height="6" rx="3"/><rect class="a-w" x="30" y="124" width="58" height="6" rx="3"/>'}
],
'video:steps':[
  {title:'Brief',text:'You send the footage and tell me the goal, the platform, the length and the style you like.'},
  {title:'Rough cut',text:'A first pass with the story, pacing and music in place, ready for your notes.'},
  {title:'Polish',text:'Captions, colour, sound and small effects, with up to two rounds of changes.'},
  {title:'Delivery',text:'MP4 files in every size you need, plus the project file if you want it.'}
],
'code:tools-grid':[
  {name:'Websites',level:'Daily',v:90,text:'Landing pages, business sites and portfolios that work on every screen.'},
  {name:'Apps',level:'Often',v:65,text:'Web apps and simple mobile-friendly apps with working screens and forms.'},
  {name:'Front-end',level:'Daily',v:85,text:'HTML, CSS and JavaScript for the part people see and touch.'},
  {name:'Backend',level:'Basics',v:45,text:'Logins, databases and simple server code to make an app work end to end.'}
],
'code:svc-grid':[
  {icon:'page',title:'Landing pages',text:'One clear page that explains your offer and gets people to act.'},
  {icon:'grid',title:'Websites for people and businesses',text:'Multi-page sites, portfolios and shops that are fast and easy to update.'},
  {icon:'phone',title:'Apps',text:'Web apps and phone-friendly apps built around what your users need to do.'},
  {icon:'click',title:'Backend basics',text:'Sign-in, saving data and simple server logic so your app can store and load information.'},
  {icon:'bug',title:'Fixes and improvements',text:'Bugs, layout problems and mobile issues fixed in your existing website or app.'},
  {icon:'bolt',title:'Speed tidy-ups',text:'Lighter pages and smoother apps through smaller files and cleaner code.'}
],
'code:steps':[
  {title:'Brief',text:'You tell me what the website or app is for, who will use it, and send any text, images and colours.'},
  {title:'Plan',text:'A quick sketch of the screens and what happens on each, agreed before I write code.'},
  {title:'Build',text:'The front-end and the basic backend built and checked on a real phone.'},
  {title:'Hand-off',text:'Clean, commented files you can open, edit and host anywhere.'}
],
'about:a-skills':[
    {title:'Video editing',text:'Reels, YouTube videos and promos with clean pacing, captions and sound.',href:'video.html'},
    {title:'Graphics design',text:'Logos, posters, social posts and thumbnails, with editable source files.',href:'graphics.html'},
    {title:'Coding',text:'Websites and apps: landing pages, business sites, web apps, sign-in and saved data.',href:'code.html'},
    {title:'Ads and promotion',text:'Short ad creatives built around one message and one action.',href:''}
  ],
'about:a-habits':[
    {title:'You see the price first',text:'Every package shows its price before you pay. No quotes to chase and no surprise extras at the end.'},
    {title:'Watch it being made',text:'Each order gets its own page with live steps, so you always know what stage your work is at.'},
    {title:'Talk to a real person',text:'Chat about your order any time. Replies come within one working day, usually much faster.'},
    {title:'Change it until you love it',text:'Ask for edits while the order is open. You only receive it when you are happy with it.'},
    {title:'Your files are yours',text:'You download the finished files and the editable sources. Nothing is locked away or held back.'},
    {title:'One place, four skills',text:'Graphics, video, code and ads from one team, so your brand looks and sounds the same everywhere.'}
  ],
'about:a-steps':[
    {n:'01',title:'7 Nov 2026',text:'SkillsKnowledge opens, founded by Skaiya, as a place to order skills instead of hunting for freelancers.'},
    {n:'02',title:'Four skills',text:'Graphics design, Video editing, Coding and Ads, each sold in a Basic and an Advance mode.'},
    {n:'03',title:'Made for you',text:'Create a custom order, watch it on the tracking page, chat about it and edit it until it is received.'},
    {n:'04',title:'Next',text:'A fifth skill is coming soon. It will be announced here first.'}
  ],
'_texts':{lead:'Four skills in one place: Graphics design, Video editing, Coding and Ads. Each comes in a Basic and an Advance mode, and a fifth skill is on its way.',badge:'Opened 7 November 2026 · Founded by Skaiya',statsTitle:'My Abilities of Work',statYearsValue:'1',statYearsLabel:'Year Experience',statGradeValue:'A',statGradeLabel:'Grade'},
'_icons':{"home": ["layout", "stack", "bolt", "video", "palette", "code", "ads", "dot"], "graphics": ["logo", "poster", "social", "thumb", "ads", "ui"], "video": ["reel", "cut", "ads", "caption", "sun", "wave"], "code": ["page", "grid", "phone", "click", "bug", "bolt"]}
};