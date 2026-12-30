// The one place for names, words, colours and links. Ring order is page order.
// The security product's name and short name. Only these two change with it; its sentences never use the name.
const SEC='Security testing',SEC_SHORT='Security';
// The job product's name. Its page address, the menu and every list follow from this line (sync.py carries it to the pages Next builds).
const CAREER='Careerperch';
const ASK='#/start?need=product';
/* Each product's own logo, unchanged from its own channel: light, small light, dark, small dark, as endings of a/logo-<id>.svg.
   null shows the coloured dot instead. */
const MARKS={
daena:['','-s','-d','-d'],
studio:['','-s','-d','-ds'],
career:['','','',''],
meeting:['','-s','-d','-d'],
practice:['','-s','-d','-ds'],
security:null};
// The two clients whose sites are shown.
const CLIENT_A='A metabolic care clinic in Ontario',CLIENT_B="a men's health company";
/* The web design part: websites we designed, as moving screens. a/site-<id>.json holds the pictures, taken from the real pages.
   Only live sites have a link. Our own unfinished ones are never called client work. Phones get pictures of the phone version, a/site-<id>-p.json. wide: no phone pictures, so phones see the computer version. */
const MINE='Our own design, in progress';
const SITES=[
{id:'daena',name:'Daena',line:'One long scroll that shows her at work.',state:'Live',to:'https://daena.mas-ai.co/'},
{id:'studio',name:'MAS-AI Studio',line:'A shelf of posts that sorts itself.',state:MINE},
{id:'career',name:CAREER,line:'Job cards fall, and the ones that fit stay up.',state:MINE},
{id:'meeting',name:'MeetingOPS',line:'A noisy meeting turns into a table with four seats.',state:MINE}];
const ALSO=`Also in progress: a booking site for a wellness teacher, and ${CLIENT_B}'s new site.`;
// The gold M on the first screen: true leans after the spin, false stays still. The leaning one was chosen on Dec 29, 2026.
const FOLLOW=true;
const PRODUCTS=[
{id:'daena',name:'Daena',glow:'112,92,255',ink:'#5a3ff2',h:"Get it done without doing it yourself.",p:"An AI for small teams. She edits your files, looks things up on the web and runs commands on your computer, and asks before she deletes anything or puts it online.",state:'Private preview',go:["Open Daena's website",'https://daena.mas-ai.co/'],
 film:{kind:'disc',keep:(s,A)=>{const o=Math.min(1,s.cur/.22),q=o*o*o*(o*(o*6-15)+10);return A[2]*.9+(s.cv.offsetWidth/2-A[2]*.9)*q-1},n:26,at:[.5,.5],r:.05},alt:"Coloured tiles turn in a spiral, then settle into ten departments around Daena's D."},
{id:'studio',name:'MAS-AI Studio',short:'Studio',glow:'255,84,40',ink:'#f4512c',h:"Keep posting without filming.",p:"We make videos and posts for companies. Send a script for a video or an idea for a post, and approve each piece before it goes out.",state:'Works today',go:['Get a written price','#/start?need=videos'],
 film:{kind:'studio',keep:(s,A)=>{const o=Math.min(1,s.cur/.34),q=o*o*o*(o*(o*6-15)+10);return 42+(s.pic.querySelector('.v').offsetHeight/2-42)*q-1},at:[.5,.5],r:.05},note:'An invented company.'},
{id:'career',name:CAREER,glow:'255,206,46',ink:'#f6b40e',h:"Your applications, drafted for you.",p:"It finds the jobs too, on your own PC. You check and apply.",state:'Windows preview, no download yet',go:['Ask to test it',ASK],
 film:{kind:'film',n:26,bare:1,at:[.4556,.4667],r:.111},alt:'A yellow ball rolls out of a ring of cards and completes the letter C.'},
{id:'meeting',name:'MeetingOPS',glow:'32,232,214',ink:'#10a898',h:"Leave the call knowing what was agreed.",p:"A Windows app that turns meetings into decisions and tasks. It works on your own PC, and the cloud switch starts off.",state:'In development',go:['Ask about MeetingOPS',ASK],
 film:{kind:'film',n:52,drop:1,at:[.5,.56],r:.045},alt:'Coloured bars rise and fall in a ring, like people talking. The ring becomes three people at a round table, and a pencil takes the fourth seat.'},
{id:'practice',name:'Practice Platform',short:'Practice',glow:'200,146,255',ink:'#a883f7',h:"Take private clients without running late for class.",p:"The app checks both drives and your break. For yoga, movement and wellness teachers at more than one studio.",state:'Still being built',go:['Ask about Practice',ASK],
 film:{kind:'film',n:37,at:[.5,.3725],r:.0517},alt:'An hourglass with a private session inside it, 25 minutes of driving above and 30 below, slides in between a 9:00 and a 1:15 class. It fits, and becomes the Practice Platform logo.',note:'An example day.'},
{id:'security',name:SEC,short:SEC_SHORT,glow:'28,214,132',ink:'#0f9f6b',h:"See how someone could get in.",p:"AI agents try to break into your website and web app, inside your limits, and show you what to fix. Only for systems you own or have written permission to test.",state:'In development',go:['Ask about testing',ASK],
 film:{kind:'film',n:50,src:'doors',edge:1,bare:1,self:4800,at:[.324,.472],r:.03},alt:'Small green agents try a wall of doors. One door opens with a red bug behind it. The bug goes out and the door gets a lock.',note:'An illustration, not a test result.'}];

/* What each product's own page says. Checked against each product's code and channel on Dec 29, 2026. */
/* Prices for the eight services, approved December 29, 2026. null shows none. */
const PRICES=[['$100 a page','The design, the words and the phone version of every page. The total depends on how many pages you need: ten come to $1,000.'],['From $15,000','A first working version. The Build Blueprint gives you a price range, and you get the exact price in writing before you agree to the build.'],['From $2,500','One assistant that knows your approved pages and passes hard questions to you.'],['From $2,500','One repeated job, done from start to finish, with a record of every run.'],['Quoted after a plan','The right machine, an open model on it and one job it does for you. You buy the machine. The plan is the Build Blueprint: $3,500, done in 7 business days.'],['Quoted per job','Your written permission first. Then a ranked list of what to fix, and one more check after you fix it.'],['Four short videos a month, from $750','Each video cut for the apps you post on, with captions. Written posts are priced separately.'],['From $150 a month','Updates, backups, a check that the site is up, and small changes.']];
/* The tax line waits for his answer. '' shows none, 'none' and 'hst' show one. */
const TAX='',TAX_LINE={none:' No tax is charged.',hst:' Plus HST.'}[TAX]||'';
const PRICE_NOTE='Starting prices, in Canadian dollars.'+TAX_LINE+' You get the exact figure in writing before you agree to anything. Hosting, your domain name and what an AI service charges to run are separate.';
const WEB_PRICES=[['Each custom page','$100'],['Ten pages','$1,000'],['Forty pages','$4,000'],['Shop, booking or AI','Quoted on top']];
const PAGES={
daena:{steps:[['You give her a job',"Say what you need. She reads your Gmail only when you've connected it and asked."],['She does the work',"For an email, she writes the reply for you to read. She can't send it yet."],["She stops at what can't be undone","When the job needs a command that can't be taken back, Daena stops before it runs."],['You decide','Approve or refuse. An approval works once and lasts 15 minutes. The record keeps who answered, and when.']],
 no:["Go ahead with anything that can't be undone before you say yes.",'Lock you to one AI company.','Finish a long job with nobody there. She still needs you nearby.'],
 qa:[['Does it need a cloud model?','No. It can use a model on your own computer through llama.cpp or vLLM. How well that works depends on your hardware and the job.'],['How do I get access?','Send us a short note and say what you want Daena to do. We answer by email. She has no price yet.']]},
studio:{steps:[['You send a script',"Write what you want to say. Five lines can be enough. For a post, send one idea."],['We make the pieces',"The video gets pictures, a voice, sound and captions. The post gets worded for each app."],['You approve or send back','Look at each one. Change a word, send it back, or say yes.'],['You post them',"Each piece is ready for its app. The Studio doesn't post by itself yet."]],fam:'We also make these five',
 no:['Call a piece finished before you approve it.','Promise a number of followers, leads or a search ranking.','Use a made-up customer, review or result.'],
 qa:[['What does it cost?',PRICES?'Four short videos a month, from $750, in Canadian dollars.'+TAX_LINE+' Written posts are priced separately. We send your price in writing, with the scope, before you agree to anything.':'It depends on how much you want made. We send one price in writing, with the scope, before you agree to anything.'],["What if I don't have a script?","You'd need a short one for now. The Studio doesn't write it for you."],['Do you use AI to make the videos?','Yes, for the pictures, the voice and the edit. Each video gets checked, and then you watch it before it goes anywhere. Our sample says on screen that its voice is AI.'],['Can I see client results?',"Not yet. We've only used it on our own films. There are no client results to show, so we don't show any."]]},
career:{steps:[['It finds an opening',"On employers' own job pages, for the titles and places you asked for. It reads eight kinds of job board."],['It checks the fit',"What your history covers, and the gap it can't."],['It drafts the answers it can',"A resume and answers, from facts in your own profile. What your profile can't answer, it asks you. Save it for the next form."],['You apply',"Read it, change it and send it yourself on the employer's page."]],
 no:["Hide what you're missing. A gap is shown as a gap.",'Solve a "prove you\'re human" check. That stays with you.','Let you apply to the same job twice without telling you.'],
 qa:[['What does it cost?','Not decided yet. Nothing is for sale, and the terms will be here before the first release. An online job-scoring service can charge you if you add its key.'],['Does it search LinkedIn?',"No. It finds jobs on employers' own job pages."],['Where is my data kept?','On your computer, and MAS-AI gets no copy. The writing model is optional. You download it inside the app, and it runs on your computer too. If you turn on online job scoring, that service gets the posting and your profile, without your name or contact details.'],['Can the AI get something wrong?','Yes. It writes from your own history, but it can still get a claim wrong. Read each document before you send it.']]},
meeting:{steps:[['You say who was told',"The app asks each time. It can't start until you answer."],['It writes as you talk','Listening starts, and the words appear on your screen. No extra guest joins the call. This part is built and still being tested.'],['It finds what matters','Decisions, tasks and open questions.'],['You send the follow-up','It drafts the email and you send it. The draft is built and still being tested.']],
 no:['Start listening before you say who was told.','Keep the sound. It keeps the words.','Join your call as a guest.','Send an email or message for you.'],
 qa:[['When will it be released?',"We don't have a date. A privacy and recording review comes first."],['Which computers does it run on?',"Windows first. We haven't decided on other systems."],['Do I need permission?','Often, yes, and the rules depend on where people are. Ask everyone first. The app asks you each time who was told.']]},
practice:{steps:[['A client asks for a session','They say what they need, where they are and which days work.'],['It checks your day','Your classes, your other clients and the drive between them.'],['It ranks the times','The best fit comes first, then the least driving.'],['You offer one','The client confirms by link.']],
 no:['Book a private session without your yes.','Show studios client names, unless you choose to show them.','Take card payments yet. That part is designed and switched off.'],
 qa:[['When can I use it?',"We don't have a date yet. It works in our tests and isn't open to teachers yet."],['Do teachers share one system?','No. Each teacher will get their own copy, with a database of its own.'],['Does it store medical records?',"No. It's for bookings and scheduling, and it doesn't ask for medical history."]]},
security:{steps:[['You write the scope','Name the systems you own or have written permission to test, then switch the test on.'],['Anything else is refused',"The limit on the testing tools sits outside the AI, so an agent can't change it."],['Agents look for weak points',"Their tools run in a separate container, with no direct route to the internet and none of the server's keys."],['You can add stops','Write a rule for a kind of step, and the agents ask you before they run one.']],
 noh:'What it won\'t do',fam:'Security testing, made by MAS-AI',no:['Start before you list what it may test and switch it on.','Say that a system is safe. It reports what it tried and what it found.','Add a tool or update itself without a person.'],
 qa:[['Can I buy it today?',"Not yet. It's still in development."]]}};

/* What we build to order. Order is the order of the film: each one is a shape it makes. to: the page it opens on the real site. proof: work anyone can check. by: our own product for that job, only where it truly fits, with what it can say today. */
const SEC_BY=SEC=='Security testing'?'our own testing tool':SEC;
const SERVICES=[
{name:'Web design',p:'Every page designed for you and written with you, for computers and phones.',to:'/websites/',proof:'daena.mas-ai.co, live on its own address.'},
{name:'Web apps and software',p:'The tool your team needs when nothing on the shelf fits.',to:'/software/',proof:'Three open-source tools. Read the code before you call us.',by:['practice',"We're building Practice Platform for booking across several places."]},
{name:'AI in your website',p:'It answers from your approved pages and passes hard questions to you. Booking is quoted on top.',to:'/websites/'},
{name:'Automation',p:'The tools you already use pass the work along, and a person approves anything that matters.',to:'/automation/',proof:'MCP Switchboard, our open-source link between AI assistants and work tools.',by:['daena',"We're building Daena for this, and we use her on our own work."]},
{name:'AI on your own hardware',p:'You decide where it runs and who sees your data.',to:'/private-ai/',by:['daena','Daena can use a model on your own computer. She is in private preview.']},
{name:'Security reviews',p:'We look for weak points in your code, your setup or your AI, and write down what to fix.',to:'/security/',by:['security',`We're building ${SEC_BY} for this.`]},
{name:'Videos and posts',p:'Send a script for a video or an idea for a post. You approve each one.',to:'/products/mas-ai-studio/',by:['studio','Made in MAS-AI Studio, where we make our own films.']},
{name:'Care after launch',p:'Monitoring, fixes and the next improvement, as agreed in writing.',to:'/how-we-deliver/',proof:'We look after mas-ai.co and daena.mas-ai.co ourselves.'}];
/* What is finished, and what each product is for. */
const GIT='https://github.com/Mas-AI-Official/';
const BUILT=[['daena.mas-ai.co',"Daena's website, designed, written and built here.",'Live','https://daena.mas-ai.co/'],['MCP Switchboard','Connects AI assistants to your tools and logs every call.','Open source',GIT+'mcp-switchboard'],['claude-receipts',"Stops an AI coder from saying the tests passed when they didn't.",'Open source',GIT+'claude-receipts'],['MergeLoop','Asks several AI models and brings back one answer.','Open source',GIT+'MergeLoop']];
const JOBS={daena:'Office work and automation',studio:'Videos and posts',career:'Job applications, for job seekers',meeting:'Meeting notes and tasks',practice:'Booking across several places',security:'Security testing'};
const START=[['Tell us the job','Four short steps. Rough answers are fine.'],['Get the scope and price in writing','Software starts with the Build Blueprint: $3,500, done in 7 business days.'],['Say yes, and we build it','The code, the accounts and the data are yours.']];

/* Services, on paper with a film of its own, then the pages on MAS-AI's blue with the gold M. */
const EXTRA=[
{id:'services',name:'Services',glow:'255,190,70',ink:'#141c5c',h:'Tell us what you need built.',p:'Websites, apps, software and AI, made around how you work. You get the scope and the price in writing before we start.',state:'Open for projects',go:['Start a project','#/start'],film:{kind:'film',n:73,forms:9},alt:'Six coloured balls fall and become a website, an app, a list of times, a row that hands work along, a computer cabinet, a wall with one block out of place, and a phone with a video.'},
{id:'about',name:'About',short:'About',glow:'255,190,70',ink:'#141c5c',h:'You talk to the person who builds it.',p:'We build websites, apps, software and AI for other companies, from the Toronto area. We also make six products of our own.',state:'Since January 2026',go:['Start a project','#/start'],film:{kind:'mark'}},
{id:'start',name:'Start a project',glow:'255,190,70',ink:'#141c5c',page:1,film:{kind:'page'}},
{id:'privacy',name:'Privacy notice',glow:'255,190,70',ink:'#141c5c',page:1,film:{kind:'page'}}];
Object.assign(PAGES,{
services:{steps:SERVICES.map((v,k)=>[v.name,v.p,v.to,k]),
 noh:'What you keep',no:['The code, the accounts and the data are yours, as set out in the contract.','You get written documentation and a walkthrough, so your team can run it without us.','You know the scope and the price before we start.'],
 qa:[...(PRICES?[['What do the prices mean?',"Web design goes by the page. Each of the others is the smallest job we'd take on at that price, and yours may cost more."]]:[]),['How long does a project take?',"It depends on the systems involved, so we don't quote a general number. The first step ends in a written scope and a cost range."],['Do we need AI on our website?',"Usually not at first. A clear site with booking that reaches your calendar solves most problems. We add an assistant when the same questions keep coming and your own content can answer them."],['What if the AI is unsure or wrong?',"Uncertain cases stop for a person, under rules agreed with you. Every action is logged, and the previous version stays ready to switch back to."],['What happens after launch?','You can run it yourself, because you get the documentation and a walkthrough. Support after launch is optional and agreed in writing.'],['What happens after I write?',"We read it, ask what's missing and tell you whether it's worth building."]]},
about:{steps:[['One builder','Masoud Masoori, the founder, scopes and builds every project.'],['AI helps, a person checks','AI coding and review assistants do part of the work, and Masoud reviews what they write.'],['Tests before release','Automated checks run before anything ships.'],['You can run it without us','Every build ends with written documentation and a walkthrough.']],
 noh:'How we work',no:["We build in a stop, so a person approves the steps you name before they run.",'We build in a record of what was done and when.','We keep keys and passwords in a vault, out of code and shared documents.'],
 qa:[['Where are you?','In the Toronto area, in Ontario, Canada.'],['Is any of your work public?',"MCP Switchboard and MergeLoop are open source, under the Apache 2.0 licence."],['How do I reach you?','Press Start a project and leave a note. We answer by email.']]}});
