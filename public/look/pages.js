/* The privacy notice and the start form, in the same look. The notice keeps the live page's words.
   The form keeps the live form's four steps, checks and messages. On the real site it sends through
   src/lib/inquiry.ts (built to /look/lib/inquiry.js); in the draft it sends nothing. */
const TO = self.LIVE && self.LIVE.mail, MAIL = TO ? `<a href="mailto:${TO}">${TO}</a>` : '<a href="https://mas-ai.co/privacy/">the email address on our live privacy page</a>';
const NOTICE = [
['Who we are', `<p>This website is run by MAS-AI Technologies Inc., Richmond Hill, Ontario, Canada. You can reach us at ${MAIL}.</p>`],
['What the inquiry form collects', `<p>The form at <a href="#/start">Get a quote</a> collects what you type into it:</p><ul><li>what you need, and your answer to one question about it;</li><li>the tools and other systems involved, where your data may be processed, the hardware you have or need, and your timeline, if you choose to answer;</li><li>your company name and size, if you choose to give them;</li><li>your name and email address, and a phone number if you choose to give one;</li><li>where you heard about us, if you choose to say.</li></ul><p>If you came through a link in one of our posts or ads, or from the menu on one of our product sites, the link carries labels such as utm_source=linkedin or utm_source=mas-ai-studio. This tab remembers them, without a cookie, and the form sends them with your answers so we know which post or site brought you. Visitors who arrive without such a link send none.</p><p>Nothing is sent as you move between steps. Data is sent only when you press the send button.</p>`],
['How it reaches us', `<p>When you send the form, your answers are delivered to us by email through FormSubmit (formsubmit.co). FormSubmit acts as a processor: it receives what you submit in order to pass it to our inbox. Its handling of that data is described in its own policy. This website has no database of its own and keeps no copy of what you submit.</p><p>If the form cannot send, the page offers an email link and a copy button instead. Those use your own mail app and clipboard, and nothing goes to FormSubmit.</p>`],
['What we do with it', `<p>We use your answers to reply to you and to scope the work you asked about. We do not sell them.</p>`],
['The site guide', `<p>The site guide runs entirely in your browser. It sends nothing to us or to anyone else, and it does not need the inquiry form.</p>`],
['Cookies and analytics', `<p>This site sets no analytics or advertising cookies.</p>`],
['Other sites', `<p>The site is hosted on GitHub Pages, and GitHub may process technical request data such as your IP address under its own policy. The booking link for the 30-minute fit call opens Calendly, and links to GitHub and LinkedIn open those services. Once you follow one of these links, that service's own privacy policy applies.</p>`],
['Deletion and corrections', `<p>To ask us to delete or correct something you sent, ${TO ? 'email' : 'write to'} ${MAIL} from the address you used and say what you would like removed or changed.</p>`]];

const CALL = 'https://calendly.com/masoud-masoori-mas-ai/30min';
const NEED = [['website', 'A website'], ['software', 'An app or software made for us'], ['manual', 'A slow job done by itself'], ['connect', "Tools that don't talk to each other"], ['ai-product', 'AI in our website or product'], ['private-ai', 'AI on our own hardware or cloud'], ['security', 'A security review'], ['growth-content', 'Videos and posts'], ['care', 'Care for a site or app we already have'], ['product', 'One of your own products'], ['unsure', 'Not sure yet']];
/* What the second step asks, by choice: its heading, the one question and a hint. The rest get ASK_REST, with a list of tools. Which rows the message leaves out for each choice: src/lib/inquiry.ts. */
const ASK_REST = ['What happens today?', 'Walk us through it: who does what, with which tools, and where it slows down.', 'Rough is fine. If you know them: how often it happens, what it costs in time or money, and what you have already tried.'];
const ASK_FOR = {website: ['About the website', 'What should the site do, and do you have one today?', 'Rough is fine. If you have a site, paste its address. If you know how many pages you need, say so.'], 'growth-content': ['About the videos and posts', 'What do you sell, and where do you post today?', 'Rough is fine. If you know how many pieces you want each month, say so.'], security: ['About the review', 'What would you like reviewed, and do you own it?', "Rough is fine. If someone else owns it, tell us whether you have their written permission. Please don't send passwords or keys."], care: ['About your site or app', 'What do you have today, and what should we look after?', 'Rough is fine. If it is online, paste its address.'], product: ['About the product', 'Which one, and what would you use it for?', 'A sentence or two is enough.']};
/* A link can choose the answer: /start/?need=word. The words are the ids above, and these three. Any other word is ignored and nothing is chosen. */
const NEED_WORDS = {ai: 'ai-product', automation: 'manual', videos: 'growth-content'};
const needOf = w => { const k = String(w || '').trim().toLowerCase(), id = Object.hasOwn(NEED_WORDS, k) ? NEED_WORDS[k] : k; return NEED.some(n => n[0] == id) ? id : '' };
const TOOLS = [['email', 'Email'], ['spreadsheets', 'Spreadsheets'], ['crm', 'CRM'], ['calendar', 'Calendar'], ['accounting', 'Accounting'], ['website', 'Website'], ['database', 'Custom database'], ['erp', 'ERP or inventory'], ['documents', 'Shared files and documents'], ['other', 'Other']];
const WHERE = [['own', 'On our own servers or devices'], ['private', 'In our own cloud account'], ['cloud', 'A cloud service is fine'], ['hybrid', 'A mix of both'], ['unsure', 'Help me decide']];
const HARD = [['have', 'We have hardware to use'], ['need', 'We may need new hardware'], ['none', 'No hardware needed'], ['unsure', 'Help me decide']];
const TIME = [['exploring', 'Exploring'], ['3-months', 'Within 3 months'], ['1-month', 'Within a month']];
const HEARD = [['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['search', 'A search engine'], ['assistant', 'An AI assistant'], ['referral', 'Someone told me'], ['other', 'Somewhere else']];

const NOTE = () => typeof NOTICE_NEXT == 'undefined' ? NOTICE : NOTICE_NEXT;
const PAGE = {
about: {
  html: () => { const A = ABOUT, p = (id, t) => `<a class="tl" href="${id}" target="_blank" rel="noopener noreferrer">${t}</a>`; return `<section class="ab dark" id="pp-about"><div class="wrap"><div class="at"><h1 tabindex="-1">You talk to the person who builds it.</h1><p class="lead">${A.lead}</p><div class="act"><a class="btn" href="#/start">Get a quote</a>${p(CALL, 'Book a 30-minute call')}</div></div><figure class="me1"><picture><source media="(max-width:860px)" srcset="${src('a/founder-p.webp')}" width="644" height="805"><img src="${src('a/founder.webp')}" width="980" height="805" alt="Masoud Masoori at the Microsoft AI Tour, with a name badge, in front of rows of chairs and a screen"></picture><figcaption data-daena-clear>Masoud at the Microsoft AI Tour</figcaption></figure></div></section>
<section class="bw ay" id="pp-about-you"><h2 data-enter="words">What that means for you</h2><ul data-enter="words">${A.you.map(y => `<li><b>${y[0]}</b><span>${y[1]}</span></li>`).join('')}</ul></section>
<section class="bw as" id="pp-about-story"><div><h2 data-enter="words">${A.sh}</h2><p class="lead" data-enter="words">${A.sp}</p></div><ol data-enter="words">${A.path.map(y => `<li><b>${y[0]}</b><span>${y[1]}</span></li>`).join('')}</ol></section>
<section class="bw ap" id="pp-about-proof"><h2 data-enter="words">Check my work</h2><ul class="bl" data-enter="words">${A.proof.map(r => `<li><a href="${r[3]}" target="_blank" rel="noopener noreferrer" style="--c:#e0a63a"><b>${r[0]}</b><span>${r[1]}</span><em>${r[2]}</em></a></li>`).join('')}</ul><dl class="af" data-enter="words">${A.facts.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}<div><dt>Find me</dt><dd class="fm">${p('https://www.linkedin.com/in/masoud-masoori', 'LinkedIn')}${p('https://github.com/Mas-AI-Official', 'GitHub')}${TO ? `<a class="tl" href="mailto:${TO}">Email</a>` : ''}</dd></div></dl></section>
<section class="bw st3" id="pp-about-start"><div class="how"><h2 data-enter="words">How to start</h2><ol data-enter="words">${START.map(s => `<li><b>${s[0]}</b><span>${s[1]}</span></li>`).join('')}</ol><a class="btn" href="#/start">Get a quote</a></div></section>` },
  ready() {}
},
privacy: {
  html: () => `<section class="ph dark" id="pp-privacy"><div class="wrap"><h1 tabindex="-1">Privacy notice</h1><p class="lead">What ${NOTE().who || 'this website collects'}, who handles it, and how to ask us to delete it.</p><ul class="pt"><li>Data is sent only when you press the send button.</li><li>${NOTE().ck || 'This site sets no analytics or advertising cookies'}.</li><li>We do not sell your answers.</li></ul><p class="up">${NOTE().up || 'Last updated <time datetime="2026-12-29">December 29, 2026</time>'}</p></div></section>
<section class="wrap law" id="pp-privacy-text">${NOTE().map(n => `<div class="row"><h2>${n[0]}</h2><div>${n[1]}</div></div>`).join('')}</section>`,
  ready() {}
},
start: {
  html: em => `<section class="ph st0 dark" id="pp-start"><div class="wrap"><div class="lf"><h1 tabindex="-1">Get a quote</h1><p class="lead">Four short steps. Tell us what you need and how to reach you. We reply by email.</p><p class="lead"><a class="tl" href="${CALL}" target="_blank" rel="noopener noreferrer">Book a 30-minute fit call</a></p>${em}</div><form class="card" novalidate></form></div></section>
<section class="qa wrap" id="pp-start-next"><h2>What happens next</h2><ol class="nx"><li><b>We read it.</b><span>The founder reads every inquiry. There is no form-letter reply.</span></li><li><b>We answer by email.</b><span>With questions, or with a clear next step.</span></li><li><b>If it fits, a price in writing.</b><span>Software starts with the Build Blueprint, a short job that ends in a build plan or a clear no. <a href="https://mas-ai.co/blueprint/">See the Build Blueprint</a>.</span></li></ol></section>`,
  ready(root, need) {
    const form = root.querySelector('.card'), lights = [...root.querySelectorAll('.emb i')], d = {need: needOf(need), today: '', tools: [], systems: '', where: '', hard: '', time: '', company: '', size: '', name: '', email: '', phone: '', heard: ''};
    const ask = () => ASK_FOR[d.need] || ASK_REST, wide = () => ask() == ASK_REST, own = () => d.need == 'product';
    const STEPS = [['What do you need?', 'Need'], ['', 'Details'], ['A little context', 'Context'], ['How do we reach you?', 'Contact']];
    let step = 0, err = {};
    const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
    const say = k => err[k] ? `<p class="er" id="e-${k}">${err[k]}</p>` : '';
    const chips = (k, list, type = 'radio') => `<div class="ch">${list.map(([v, t]) => `<label><input type="${type}" name="${k}" value="${v}"${(type == 'radio' ? d[k] == v : d[k].includes(v)) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
    const set = (t, k, list, type) => `<fieldset><legend>${t}</legend>${chips(k, list, type)}</fieldset>`;
    const box = (k, t, x = '', hint = '') => `<div class="fl"><label for="f-${k}">${t}</label><input id="f-${k}" name="${k}" value="${esc(d[k])}" ${x}${err[k] ? ` aria-invalid="true" aria-describedby="e-${k}"` : hint ? ` aria-describedby="h-${k}"` : ''}>${hint ? `<p class="hi" id="h-${k}">${hint}</p>` : ''}${say(k)}</div>`;
    const body = [
      () => `<fieldset${err.need ? ' aria-describedby="e-need"' : ''}><legend class="vh">What do you need?</legend>${chips('need', NEED)}${say('need')}</fieldset>`,
      () => `<div class="fl"><label for="f-today">${ask()[1]}</label><textarea id="f-today" name="today" rows="5" maxlength="4000" required${err.today ? ' aria-invalid="true" aria-describedby="e-today"' : ' aria-describedby="h-today"'}>${esc(d.today)}</textarea><p class="hi" id="h-today">${ask()[2]}</p>${say('today')}</div>${wide() ? set('Which tools are involved? Optional.', 'tools', TOOLS, 'checkbox') + box('systems', 'Other systems you use, if you want to name them. Optional.', 'maxlength="400"', 'For example your CRM, accounting or document system by name.') : ''}`,
      () => `<p>Everything on this step is optional. Skip what you do not know yet.</p>${wide() ? set('Where may the data be processed?', 'where', WHERE) + set('Hardware for running it on your side', 'hard', HARD) : ''}${set('When would you like to start?', 'time', TIME)}${own() ? '' : `<div class="tw">${box('company', 'Company name', 'maxlength="200" autocomplete="organization"')}${box('size', 'Company size', 'maxlength="100" placeholder="For example, 12 people"')}</div>`}`,
      () => `<div class="tw">${box('name', 'Your name', 'maxlength="200" autocomplete="name" required')}${box('email', 'Your email', 'type="email" inputmode="email" maxlength="200" autocomplete="email" required')}</div>${box('phone', 'Phone, optional', 'type="tel" inputmode="tel" maxlength="60" autocomplete="tel"', 'Only if you would rather we call.')}${set('Where did you hear about us? Optional.', 'heard', HEARD)}`];
    const check = s => { const e = {}; if (s == 0 && !d.need) e.need = 'Choose the closest match. "Not sure yet" is a fine answer.'; if (s == 1 && !d.today.trim()) e.today = 'Write a sentence or two, so we know what you need.'; if (s == 3) { if (!d.name.trim()) e.name = 'Enter your name.'; if (!d.email.trim()) e.email = 'Enter your email so we can reply.'; else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = 'That email address does not look right. Check it for typos.' } return e };
    const draw = (focus, dir = 0) => {
      lights.forEach((e, i) => e.classList.toggle('on', i <= step));
      form.innerHTML = `<p class="n">Step ${step + 1} of 4</p><ol class="pr" aria-label="Progress">${STEPS.map((s, i) => `<li class="${i < step ? 'dn' : i == step ? 'cu' : ''}"${i == step ? ' aria-current="step"' : ''}>${s[1]}<span class="vh"> ${i < step ? 'done' : i == step ? 'current step' : 'not started'}</span></li>`).join('')}</ol><h2 tabindex="-1">${STEPS[step][0] || ask()[0]}</h2><div class="bd${dir ? dir > 0 ? ' fw' : ' bk' : ''}">${body[step]()}</div><div class="nv">${step ? '<button type="button" class="tl bx">Back</button>' : ''}<button class="btn" type="submit">${step == 3 ? 'Send inquiry' : 'Continue'}</button></div>${step == 3 ? '<p class="hi">We use your answers only to reply. See the <a href="#/privacy">privacy notice</a>.</p>' : ''}`;
      const b = form.querySelector('.bx'); if (b) b.onclick = () => { err = {}; step--; draw(true, -1) };
      if (focus) { const bad = Object.keys(err)[0], t = bad ? form.querySelector(`[name=${bad}]`) : form.querySelector('h2'); t.focus({preventScroll: !bad}); if (!bad) { const y = form.getBoundingClientRect().top - 92; if (y < 0) scrollBy({top: y, behavior: 'instant'}) } }
      if (focus) dispatchEvent(new Event('scroll')); // Daena's note steps aside when the buttons move
    };
    form.oninput = e => { const t = e.target; if (!(t.name in d)) return; if (t.type == 'checkbox') d.tools = t.checked ? [...d.tools, t.value] : d.tools.filter(v => v != t.value); else d[t.name] = t.value; if (err[t.name]) { delete err[t.name]; form.querySelector('#e-' + t.name)?.remove(); t.removeAttribute('aria-invalid') } };
    form.onsubmit = e => {
      e.preventDefault(); err = check(step); if (Object.keys(err).length) return draw(true);
      if (step < 3) { step++; return draw(true, 1) }
      for (let s = 0; s < 4; s++) { const x = check(s); if (Object.keys(x).length) { err = x; step = s; return draw(true) } }
      lights.forEach(l => l.classList.add('on'));
      if (TO) return send();
      form.innerHTML = `<h2 tabindex="-1">Nothing was sent.</h2><p class="lead">This is a draft of the page, so your answers stayed in your browser. On the real site this is where they would go to us, and you would read:</p><blockquote><b>Thank you. We have it.</b><p>We will reply by email to <b>${esc(d.email.trim())}</b>. If our reply does not arrive, check your spam folder.</p><p>If you would rather talk it through now, the fit call is 30 minutes and you can pick a time that suits you.</p></blockquote>`;
      form.querySelector('h2').focus({preventScroll: true}); const y = form.getBoundingClientRect().top - 92; if (y < 0) scrollBy({top: y, behavior: 'instant'});
    };
    const top = () => { const y = form.getBoundingClientRect().top - 92; if (y < 0) scrollBy({top: y, behavior: 'instant'}) };
    const send = async () => {
      const b = form.querySelector('.btn'); form.setAttribute('aria-busy', 'true'); b.disabled = true; b.textContent = 'Sending'; form.querySelector('.bx').disabled = true; form.querySelector('.fail')?.remove();
      const q = await import('/look/lib/inquiry.js').catch(() => null), a = await import('/look/lib/attribution.js').catch(() => null);
      const full = {needId: d.need, need: NEED.find(n => n[0] == d.need)[1], today: d.today, tools: d.tools, systems: d.systems, dataId: d.where, hardwareId: d.hard, timelineId: d.time, company: d.company, size: d.size, name: d.name, email: d.email, phone: d.phone, heardId: d.heard, campaign: a ? a.recalledCampaign(a.tabStore()) : ''};
      const to = d.email.trim(), res = q ? await q.submitInquiry(full) : {status: 'failed', reason: 'network'};
      form.removeAttribute('aria-busy');
      if (res.status == 'sent') {
        form.innerHTML = `<h2 tabindex="-1">Thank you. We have it.</h2><p class="lead">We will reply by email to <b>${esc(to)}</b>. If our reply does not arrive, check your spam folder.</p><p class="lead">If you would rather talk it through now, the fit call is 30 minutes and you can pick a time that suits you.</p><p><a class="tl" href="${CALL}" target="_blank" rel="noopener noreferrer">Book a 30-minute fit call</a></p>`;
        form.querySelector('h2').focus({preventScroll: true}); return top();
      }
      b.disabled = false; b.textContent = 'Try again'; form.querySelector('.bx').disabled = false;
      const box = document.createElement('div'); box.className = 'fail'; box.setAttribute('role', 'alert');
      box.innerHTML = `<h3 tabindex="-1">Your message has not been sent</h3><p>${q ? q.failureMessage(res) : 'We could not reach the form service. Check your connection, then try again.'}</p><p>Nothing was lost. Every answer is still in the form. You can:</p><ul><li>try again with the button below,</li><li>email the whole inquiry from your own mail app, already filled in,</li><li>or copy it and send it however you like.</li></ul><p class="fa"><a class="tl" href="mailto:${TO}">Email it to ${TO}</a><button type="button" class="tl">Copy the inquiry</button></p><p role="status" class="hi"></p>`;
      form.querySelector('.nv').before(box);
      if (q) box.querySelector('a').href = q.buildMailto(full); const c = box.querySelector('button'), st = box.querySelector('[role=status]'); c.hidden = !q;
      c.onclick = async () => { try { await navigator.clipboard.writeText(q.summaryText(full)); st.textContent = 'Copied to your clipboard.' } catch { st.textContent = 'Your browser blocked copying. Select the text below and copy it yourself.'; if (!box.querySelector('textarea')) { const t = document.createElement('textarea'); t.className = 'cp'; t.rows = 8; t.readOnly = true; t.setAttribute('aria-label', 'Your inquiry'); t.value = q.summaryText(full); box.append(t) } box.querySelector('textarea').select() } };
      box.querySelector('h3').focus();
    };
    draw(false);
  }
}};
