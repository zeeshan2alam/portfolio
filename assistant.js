(() => {
  'use strict';
  const root = document.querySelector('#ask');
  if (!root) return;
  const panel = root.querySelector('.chat-panel');
  const toggle = root.querySelector('.ask-toggle');
  const close = panel.querySelector('.chat-bar button');
  const log = panel.querySelector('.messages');
  const form = panel.querySelector('form');
  const input = form.querySelector('input');
  const prompts = Array.from(panel.querySelectorAll('.suggestions button'));
  const git = 'https://github.com/zeeshan2alam';
  const links = {
    about: ['About Zeeshan', '#about'],
    skills: ['Explore skills', '#skills'],
    work: ['Explore projects', '#projects', ''],
    py: ['Show Python projects', '#projects', 'Python'],
    sql: ['Show SQL projects', '#projects', 'SQL'],
    contact: ['Contact Zeeshan', '#contact'],
    journey: ['Education & credentials', '#journey'],
    github: ['GitHub activity', '#github'],
    repositories: ['GitHub profile', git],
    linkedin: ['LinkedIn', 'https://www.linkedin.com/in/zeeshan-alam-4ab054428/'],
    cv: ['Download résumé (PDF)', 'assets/zeeshan-alam-resume.pdf'],
    shop: ['Live FreshCart store', 'https://zeeshan2alam.github.io/freshcart-grocery-store/'],
    shopCode: ['Store source', git + '/freshcart-grocery-store'],
    api: ['Interactive API docs', 'https://freshcart-api-havl.onrender.com/docs'],
    apiCode: ['API source', git + '/freshcart-api'],
    bank: ['Bank account source', git + '/Bank-Account-Management-System'],
    student: ['Student records source', git + '/Student-Management-System']
  };
  // Each row contains labeled training examples, grounded replies, and trusted destinations.
  const topics = {
    hello: ['hi|hello|hey|namaste|help|what can you do|thank you|thanks|who are you',
      'I’m an automated guide to Zeeshan’s portfolio. Ask me about his projects, skills, education or availability.',
      'Main Zeeshan ka portfolio assistant hoon. Aap projects, skills, education ya hiring ke baare mein pooch sakte hain.', []],
    about: ['who is zeeshan|about|name|developer|introduction|introduce|profile|background|location|where based|live|city|kaun|kahan|jharkhand|india|software engineer',
      'Zeeshan Alam is a software engineer based in Jharkhand, India. He builds Python web apps, APIs and real-time computer vision tools.',
      'Zeeshan Alam Jharkhand, India se software engineer hain. Woh Python web apps, APIs aur computer vision tools banate hain.', ['about']],
    stack: ['skills|tech stack|technologies|programming languages|frameworks|tools|technical skills|frontend backend|languages|kya aata|flask|bootstrap|git|numpy|pandas|web development',
      'Zeeshan uses Python, Flask and FastAPI for web services, JavaScript, HTML and CSS for interfaces, SQL for data, and OpenCV and MediaPipe for computer vision.',
      'Zeeshan web services ke liye Python, Flask aur FastAPI, frontend ke liye JavaScript, HTML aur CSS, data ke liye SQL aur vision ke liye OpenCV aur MediaPipe use karte hain.', ['skills']],
    work: ['projects|portfolio|show work|examples|demos|selected projects|project links|source code|kya banaya|live demo|project list',
      'There are four featured projects. Try the FreshCart storefront and API, or explore the bank account and student records demos.',
      'Chaar featured projects hain. FreshCart store aur API ke saath bank account aur student records ke demos bhi dekh sakte hain.', ['work']],
    python: ['python|python projects|python development|python experience|python code|python developer|python apps',
      'The three featured Python projects are FreshCart API, the bank account simulator and the SQLite student records app.',
      'Teen featured Python projects hain — FreshCart API, bank account simulator aur SQLite student records app.', ['py']],
    fresh: ['freshcart|grocery|storefront|frontend|shopping cart|checkout|javascript|html|css|freshcart store|freshcart demo|grocery store|ecommerce|website',
      'FreshCart is a JavaScript grocery store with product search, stock limits, coupons and a demo checkout. A FastAPI service handles orders.',
      'FreshCart ek JavaScript grocery store hai. Ismein product search, coupons, stock limits aur demo checkout hain. FastAPI orders handle karta hai.', ['shop','shopCode']],
    api: ['freshcart api|api|rest|rest api|backend|fastapi|authentication|stock|pricing|jwt|sqlalchemy|backend projects|api docs',
      'FreshCart API uses Python, FastAPI and SQLite. JWTs authenticate customers. Each order uses server-side prices and checks stock in the same transaction.',
      'FreshCart API mein Python, FastAPI, SQLite aur JWT authentication hain. Server order ke waqt price aur stock check karta hai.', ['api','apiCode']],
    bank: ['bank|bank account|banking|bank management system|withdrawal|deposit|overdraft|account balance|oop|file handling',
      'The Python bank account project uses classes to manage balances. It validates deposits, rejects overdrafts and saves new accounts to a text file.',
      'Python bank app mein classes balance sambhalti hain. Yeh deposits check karta hai, overdrafts rokta hai aur naye accounts file mein save karta hai.', ['bank','work']],
    student: ['student|student management|student records|students|student database|course records',
      'Student Records is a Python console app. It saves a name, age and course with a parameterized SQLite query and lists records by ID.',
      'Student Records ek Python console app hai. Yeh SQLite mein naam, age aur course save karta hai aur records ID ke saath dikhata hai.', ['student','work']],
    data: ['sql|database|mysql|sqlite|sql server|databases|sql projects|crud|dbms',
      'Zeeshan works with MySQL, SQLite and SQL Server. The student app stores records in SQLite, and FreshCart API uses SQLite for its catalog and orders.',
      'Zeeshan MySQL, SQLite aur SQL Server par kaam karte hain. Student app aur FreshCart API mein SQLite ka use hua hai.', ['sql']],
    vision: ['computer vision|opencv|mediapipe|real time video|video processing|vision|image processing',
      'Zeeshan uses OpenCV and MediaPipe for real-time computer vision. A standalone vision demo is not among the four featured projects.',
      'Zeeshan real-time computer vision ke liye OpenCV aur MediaPipe use karte hain. Abhi alag vision demo featured projects mein nahi hai.', ['skills']],
    desktop: ['employee|employee management|tkinter|desktop|desktop application|gui',
      'His résumé describes a Python and Tkinter employee management app with MySQL, record search and input validation.',
      'Unke résumé mein Python, Tkinter aur MySQL ka employee management app hai, jisme record search aur input validation hain.', ['cv']],
    education: ['education|qualifications|college|school|university|degree|graduation|btech|cgpa|academic|study|padhai|marks|graduate|engineering degree',
      'He earned a B.Tech in Computer Science Engineering from Sagar Institute of Science and Technology, Bhopal, in 2025. His CGPA was 7.56/10.',
      'Unhone 2025 mein Sagar Institute of Science and Technology, Bhopal se Computer Science Engineering mein B.Tech kiya. CGPA 7.56/10 tha.', ['journey']],
    certs: ['certifications|certificates|credentials|training|courses|aws|forage|skyscanner|pcap|job simulation',
      'His training includes PCAP Programming Essentials in Python and Forage simulations in AWS solutions architecture and Skyscanner software engineering.',
      'Unhone PCAP Programming Essentials in Python aur Forage par AWS aur Skyscanner ke job simulations kiye hain.', ['journey']],
    experience: ['experience|years experience|work history|fresher|internships|employment|past jobs|professional experience|companies|work experience',
      'Zeeshan is an entry-level engineer. His portfolio documents hands-on projects and job simulations. It lists no duration of paid employment.',
      'Zeeshan entry-level engineer hain. Portfolio mein practical projects aur job simulations hain. Paid experience ki duration nahi di gayi hai.', ['work','journey']],
    hire: ['hire|hiring|available|open work|opportunities|freelance|recruit|collaborate|availability|looking job|job offer|roles|job|interview',
      'Zeeshan is open to software engineering roles. You can share a job description or project brief through the contact form.',
      'Zeeshan software engineering roles ke liye available hain. Contact form mein role ya project ki details bhej sakte hain.', ['contact','cv']],
    contact: ['contact|connect|email|phone|number|whatsapp|reach|linkedin|message|contact details|social links|baat|sampark',
      'Use the contact form or LinkedIn to reach Zeeshan directly. Messages in this chat stay on your device.',
      'Zeeshan se baat karne ke liye contact form ya LinkedIn use karein. Yeh chat aapke device par hi rehti hai.', ['contact','linkedin']],
    resume: ['resume|cv|download|pdf|curriculum vitae|biodata|resume link',
      'Here is Zeeshan’s one-page résumé with projects, education and skills.',
      'Yahan Zeeshan ka ek page ka résumé hai, jisme projects, education aur skills hain.', ['cv']],
    github: ['github|contributions|streak|activity|repositories|repos|commits|github profile|github stats',
      'The dashboard shows contributions by date, consecutive active days and the main languages of public repositories, excluding forks.',
      'Dashboard par contributions, active days ki streak aur public repositories ki primary languages dekh sakte hain. Forks count nahi hote.', ['github','repositories']],
    unknown: ['', 'I don’t have that detail in Zeeshan’s portfolio. Try asking about a project, or contact him directly.',
      'Yeh detail portfolio mein nahi hai. Kisi project ke baare mein poochhein ya Zeeshan se seedha contact karein.', ['contact']]
  };

  const ignore = new Set(('a an the for to by of is are you your he his him what where why how do does about it in on at can could have has please tell me show give which any this that my i want know zeeshan alam kya ke ki ka ko hain hai mein mujhe karo batao bataiye se unke aap uske unki bhi').split(' '));
  const synonyms = {skill:'skills', project:'projects', qualification:'qualifications', technology:'technologies', language:'languages', certificate:'certifications', certification:'certifications', APIs:'api', apis:'api', demo:'demos', repo:'repos', repository:'repositories', year:'years', internship:'internships', 'कौन':'kaun','पढ़ाई':'padhai','नौकरी':'job','प्रोजेक्ट':'projects','स्किल्स':'skills','कॉन्टैक्ट':'contact','संपर्क':'contact','अनुभव':'experience','पाइथन':'python','रिज्यूमे':'resume','शिक्षा':'education'};
  function clean(query) {
    return query.toLowerCase().replace(/résumé|resumé/g,'resume').replace(/b\.?\s?tech/g,'btech')
      .replace(/fresh\s+cart/g,'freshcart').replace(/fast\s+api/g,'fastapi').replace(/linked\s+in/g,'linkedin')
      .replace(/git\s+hub/g,'github').replace(/open\s+cv/g,'opencv').replace(/media\s+pipe/g,'mediapipe')
      .replace(/e-mail/g,'email').replace(/[^a-z0-9\u0900-\u097f+#]+/g, ' ').trim();
  }
  function words(q) {
    const tokens = clean(q).split(' ').map(w => Object.hasOwn(synonyms, w) ? synonyms[w] : w);
    return tokens.filter(w => w && !ignore.has(w));
  }
  // Fit a local TF-IDF nearest-neighbor classifier on the portfolio's labeled examples.
  // Unknown terms contribute to vector length, so unrelated queries can be declined.
  const corpus = [], frequency = new Map();
  for (const [key, [samples]] of Object.entries(topics)) {
    for (const sample of samples.split('|')) {
      const terms = new Set(words(sample));
      if (!terms.size) continue;
      corpus.push({key, terms});
      terms.forEach(w => frequency.set(w, (frequency.get(w) || 0) + 1));
    }
  }
  function vector(terms) {
    const v = new Map();
    let norm = 0;
    for (const term of new Set(terms)) {
      const weight = 1 + Math.log((corpus.length+1) / ((frequency.get(term)||0)+1));
      v.set(term, weight);
      norm += weight * weight;
    }
    for (const [term, weight] of v) v.set(term, weight / Math.sqrt(norm));
    return v;
  }
  for (const row of corpus) row.v = vector(row.terms);
  function classify(q) {
    const text = clean(q);
    if (/^(who is zeeshan( alam)?|about( zeeshan( alam)?)?|zeeshan( alam)?|tell me about zeeshan( alam)?)$/.test(text)) return 'about';
    if (/^(who are you|what (else )?can you do|thank you)$/.test(text)) return 'hello';
    if (/^(what (does zeeshan( alam)?|do you|does he) do|tell me about yourself|zeeshan kya karte hain)$/.test(text)) return 'about';
    if (/\b(dictionary|tutorial|syntax|write a|write code|teach me|weather|capital of|joke|politics|recipe)\b/.test(text)) return 'unknown';
    if (/\b(salary|ctc|pay|notice period|married|family|age|address|password|birthday|relocation|visa|rate|price quote|fees|salary expectations)\b/.test(text)) return 'unknown';
    const terms = words(q);
    if (terms.includes('api') && terms.includes('freshcart')) return 'api';
    if (terms.includes('python') && (terms.includes('projects') || terms.includes('banaya'))) return 'python';
    if (terms.includes('work') && terms.includes('open')) return 'hire';
    if (terms.includes('computer') && terms.includes('vision')) return 'vision';
    const v = vector(terms);
    let best = 'unknown', max = .35;
    for (const {key, v:example} of corpus) {
      let score = 0;
      for (const [term, weight] of example) score += weight * (v.get(term) || 0);
      if (score > max) { max = score; best = key; }
    }
    return best;
  }

  function answer(query) {
    const hinglish = /[\u0900-\u097f]|\b(kya|kaun|kahan|hai|hain|karo|batao|bataiye|mujhe|unka|unki|kaise|ke|ki|ka|aur|bhai|chahiye|dikhao|bata|aap|padhai)\b/i.test(query);
    const selected = new Set();
    const parts = query.split(/\s*(?:[?,;!&\n।]|\b(?:and|aur|plus|also)\b|और)\s*/iu);
    for (const part of parts) {
      if (!part.trim()) continue;
      const key = classify(part);
      if (key === 'unknown' && parts.length > 1) continue;
      selected.add(key);
    }
    if (selected.size > 1) selected.delete('hello');
    if (!selected.size) selected.add('unknown');
    const picks = Array.from(selected).slice(0, 3);
    return {picks, lines:picks.map(k => topics[k][hinglish ? 2 : 1]),
      targets:[...new Set(picks.flatMap(k => topics[k][3]))]};
  }

  const recommendations = [
    ['python','Python projects'],['stack','Tech stack'],['hire','Hiring'],['fresh','FreshCart'],
    ['education','Education'],['resume','Résumé'],['github','GitHub'],['contact','Contact']
  ];
  panel.id = 'portfolio-chat';
  toggle.setAttribute('aria-controls', panel.id);
  function resize() {
    if (panel.hidden) return;
    const viewport = window.visualViewport;
    const height = viewport?.height || window.innerHeight;
    const bottom = Math.max(0, window.innerHeight - height - (viewport?.offsetTop || 0));
    if (bottom > 50) root.style.bottom = (bottom + 8) + 'px';
    else root.style.removeProperty('bottom');
    const compact = height < 490;
    toggle.style.visibility = compact ? 'hidden' : '';
    panel.style.bottom = compact ? '0' : '64px';
    panel.style.height = Math.min(495, Math.max(150, height - (compact ? 34 : 110))) + 'px';
    panel.querySelector('.suggestions').hidden = compact;
  }
  function show(open, restore = true) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      resize();
      if (!matchMedia('(pointer:coarse)').matches) input.focus({preventScroll:true});
      else close.focus({preventScroll:true});
      log.scrollTop = log.scrollHeight;
    } else {
      root.style.removeProperty('bottom');
      toggle.style.visibility = '';
      if (restore) toggle.focus({preventScroll:true});
    }
  }
  function ask(value) {
    const q = value.trim().slice(0, 350);
    if (!q) {input.focus(); return;}
    const result = answer(q);
    const question = document.createElement('div');
    question.className = 'question';
    question.textContent = q;
    const reply = document.createElement('div');
    reply.className = 'reply';
    reply.textContent = result.lines.join('\n\n');
    for (const target of result.targets) {
      const [name, href, filter] = links[target];
      const link = document.createElement('a');
      link.href = href;
      link.textContent = name;
      if (target === 'cv') link.download = 'Zeeshan-Alam-Resume.pdf';
      else if (href.startsWith('#')) link.addEventListener('click', () => {
        if (href === '#projects') window.filterProjects?.(filter);
        show(false, false);
        const section = document.querySelector(href);
        if (section) {section.tabIndex = -1; section.focus({preventScroll:true});}
      });
      else {link.target = '_blank'; link.rel = 'noopener noreferrer';}
      reply.append(link);
    }
    log.append(question, reply);
    while (log.childElementCount > 32) log.firstElementChild.remove();
    input.value = '';
    const next = recommendations.filter(([key]) => !result.picks.includes(key));
    if (result.picks.includes('python')) next.unshift(['api','FreshCart API'],['bank','Bank app']);
    if (result.picks.includes('hire')) next.unshift(['contact','Contact'],['resume','Résumé']);
    prompts.forEach((btn, i) => { btn.textContent = next[i][1]; });
    log.scrollTop = Math.max(0, reply.offsetTop - log.offsetTop - 12);
  }
  toggle.addEventListener('click', () => show(panel.hidden));
  close.addEventListener('click', () => show(false));
  for (const btn of prompts) btn.addEventListener('click', () => ask(btn.textContent));
  form.addEventListener('submit', e => {e.preventDefault(); ask(input.value);});
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {e.preventDefault(); show(false);}
  });
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !root.contains(e.target)) show(false, false);
  });
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
})();
