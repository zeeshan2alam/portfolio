(() => {
  'use strict';
  const host = document.querySelector('#project-showcase');
  if (!host) return;

  const projects = [
    {
      id:'shop', name:'FreshCart Store', slug:'freshcart-grocery-store',
      type:'Web app', stack:['JavaScript','HTML','CSS'], filters:['REST APIs'],
      summary:'A grocery storefront with search, stock limits and a cart that works offline.',
      detail:'Customers can browse groceries, try a coupon and simulate checkout. The admin view tracks orders and stock levels. If the API is asleep, the storefront switches to an in-browser demo.',
      url:'https://zeeshan2alam.github.io/freshcart-grocery-store/',
      action:'Live demo', screen:'FreshCart · Shop',
      preview:'<img loading="lazy" decoding="async" width="1140" height="712" src="assets/projects/freshcart.jpg" alt="FreshCart demo storefront with products and prices">'
    },
    {
      id:'api', name:'FreshCart API', slug:'freshcart-api',
      type:'Backend', stack:['Python','FastAPI','SQLite'], filters:['REST APIs','SQL','SQLAlchemy','JWT'],
      summary:'An ordering API that checks prices, applies offers and updates stock on the server.',
      detail:'FastAPI serves the catalog and authenticates customers with JWTs. For each order, the server calculates the total using database prices and checks the stock in the same transaction.',
      url:'https://freshcart-api-havl.onrender.com/docs',
      action:'Live API docs', screen:'FreshCart · Response preview',
      preview:`<div class="p-console p-get"><div class="p-request"><b>GET</b> /products?q=Banana <em>200 OK</em></div><pre>[{
  <i>"name"</i>: <b>"Banana"</b>, <i>"category"</i>: <b>"Fruits"</b>,
  <i>"unit"</i>: <b>"dozen"</b>, <i>"price"</i>: <span>60</span>,
  <i>"stock"</i>: <span>25</span>
}]</pre></div>`
    },
    {
      id:'bank', name:'Bank Account System', slug:'Bank-Account-Management-System',
      type:'Console app', stack:['Python','OOP'], filters:['File handling'],
      summary:'A Python account model that validates deposits and rejects overdrafts.',
      detail:'A command-line menu creates accounts and processes deposits and withdrawals. Each account manages its own balance. The program writes new accounts to a text file.',
      screen:'bank.py', action:'Try demo',
      preview:`<div class="p-console"><pre><b>1.</b> Create Account      <b>2.</b> Deposit
<b>3.</b> Withdraw            <b>4.</b> Exit

Choose: <span>2</span>
Account Number: <span>101</span>
Amount: <span>500</span>
<em>Deposit successful</em> <i class="p-block"></i></pre></div>`
    },
    {
      id:'student', name:'Student Records', slug:'Student-Management-System',
      type:'Database app', stack:['Python','SQLite','SQL'], filters:[],
      summary:'A command-line tool for adding and listing student records in SQLite.',
      detail:'The Python console collects a name, age and course. A separate database module inserts records with a parameterized SQL query and lists them by ID.',
      screen:'main.py', action:'Try demo',
      preview:`<div class="p-console"><pre><b>1.</b> Add Student
<b>2.</b> View Students
<b>3.</b> Exit

Enter choice: <span>2</span>
(<span>1</span>, <i>'Asha'</i>, <span>21</span>, <i>'Computer Science'</i>)
(<span>2</span>, <i>'Rohan'</i>, <span>22</span>, <i>'Design'</i>) <i class="p-block"></i></pre></div>`
    }
  ];

  const shapes = {
    Python:'<path d="M12 2c-5 0-5 2-5 4v2h6m-6 0H5c-4 0-4 8 0 8h2m10-8V5c0-2-2-3-5-3m0 20c5 0 5-2 5-4v-2h-6m6 0h2c4 0 4-8 0-8h-2m-10 8v3c0 2 2 3 5 3M7 16v-1c0-2 1-3 3-3h4c2 0 3-1 3-3V8M10 5h.1M14 19h.1"/>',
    JavaScript:'<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M10 9v7c0 3-4 3-4 0m12-5c0-3-5-3-5 0s5 2 5 5-5 3-5 0"/>',
    HTML:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/>',
    CSS:'<path d="M3 2h18l-2 18-7 2-7-2L3 2zm4 5h10l-1 9-4 1-4-1m1-5h7"/>',
    FastAPI:'<circle cx="12" cy="12" r="10"/><path d="m14 5-7 9h5l-2 5 7-9h-5z"/>',
    SQL:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0"/>',
    OOP:'<path d="M12 2 3 7v10l9 5 9-5V7L12 2zm0 20V12l9-5m-9 5L3 7"/>',
    link:'<path d="M6 18 18 6M6 6h12v12"/>',
    code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    play:'<path d="M6 4v16l13-8z"/>',
    fullscreen:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>'
  };
  function icon(key) {
    return `<svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${shapes[key] || shapes.SQL}</svg>`;
  }
  const tech = p => `<div class="p-tech">${p.stack.map(s => `<span>${icon(s)}${s}</span>`).join('')}</div>`;
  const source = p => `<a class="p-link" target="_blank" rel="noopener noreferrer" href="https://github.com/zeeshan2alam/${p.slug}" aria-label="${p.name} source code on GitHub">${icon('code')} Source code</a>`;
  const live = p => `<a class="p-primary" href="${p.url}" target="_blank" rel="noopener noreferrer" aria-label="${p.name} · ${p.action}">${p.action} ${icon('link')}</a>`;
  const skillSet = p => [...p.stack, ...p.filters, 'Git', 'GitHub'];
  const skills = [...new Set(projects.flatMap(skillSet))];
  const display = p => `<article class="p-card p-${p.id}">
    <div class="p-art">
      <div class="p-window">
        <div class="p-chrome" aria-hidden="true"><span></span>${p.screen}</div>
        ${p.preview}
      </div>
      <button type="button" class="p-expand" data-open="${p.id}" aria-label="Preview ${p.name}">${icon('fullscreen')}</button>
    </div>
    <div class="p-copy">
      <div class="p-top"><h3><button type="button" class="p-title" data-open="${p.id}">${p.name}</button></h3><small>${p.type}</small></div>
      <p>${p.summary}</p>
      ${tech(p)}
      <div class="p-actions">${p.url ? live(p) : `<button type="button" class="p-primary" data-open="${p.id}" aria-label="Try ${p.name} demo">${p.action} ${icon('play')}</button>`}${source(p)}</div>
    </div>
  </article>`;

  host.innerHTML = `<div class="p-filter" hidden><span role="status"></span><button type="button">Show all ${icon('close')}</button></div>
    <div class="p-grid">${projects.map(display).join('')}</div>
    <dialog class="p-dialog" aria-labelledby="project-title"></dialog>`;
  const dialog = host.querySelector('dialog');
  const filter = host.querySelector('.p-filter');
  const cards = Array.from(host.querySelectorAll('.p-card'));
  const aliases = {html5:'HTML',css3:'CSS',js:'JavaScript',rest:'REST APIs',api:'REST APIs','rest api':'REST APIs',apis:'REST APIs','fast api':'FastAPI'};
  window.projectSkills = skills.slice();
  window.projectsUsing = skill => projects.filter(p => skillSet(p).includes(skill)).map(p => p.name);
  window.filterProjects = function (term = '') {
    const key = String(term).trim().toLowerCase();
    const skill = aliases[key] || skills.find(s => s.toLowerCase() === key);
    let count=0;
    cards.forEach((card,i) => {
      card.hidden = !!skill && !skillSet(projects[i]).includes(skill);
      if (!card.hidden) count++;
    });
    filter.hidden = !skill;
    filter.querySelector('span').textContent = skill ? `${count} project${count === 1 ? '' : 's'} using ${skill}` : '';
    host.dispatchEvent(new CustomEvent('projectfilter', {bubbles:true,detail:{skill:skill || '',count}}));
    return skill ? count : 0;
  };
  filter.querySelector('button').addEventListener('click', () => {
    window.filterProjects();
    host.querySelector('.p-expand').focus({preventScroll:true});
  });

  const fine = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  cards.forEach(card => {
    const clear = () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    };
    card.addEventListener('pointermove', e => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      card.style.setProperty('--rx', ((.5-y)*6)+'deg');
      card.style.setProperty('--ry', ((x-.5)*7)+'deg');
      card.style.setProperty('--mx', (x*100)+'%');
      card.style.setProperty('--my', (y*100)+'%');
    });
    card.addEventListener('pointerleave', clear);
    card.addEventListener('pointercancel', clear);
    card.addEventListener('click', e => {
      if (!e.target.closest('a,button') && !window.getSelection()?.toString()) {
        card.querySelector('.p-expand').click();
      }
    });
  });

  function bank(box) {
    box.innerHTML = `<div class="p-demo-head"><b>Sample account 101</b><strong></strong></div>
      <form class="p-sim-form">
        <label>Amount in ₹<input type="number" min="0.01" max="1000000" step="0.01" value="150" required></label>
        <button class="p-primary" type="submit" value="deposit">Deposit</button>
        <button class="p-secondary" type="submit" value="withdraw">Withdraw</button>
      </form><p role="status">Try a deposit or withdraw more than the balance.</p>`;
    let balance = 50000;
    const money = value => (value/100).toLocaleString('en-IN',{style:'currency',currency:'INR'});
    const output = box.querySelector('strong');
    const status = box.querySelector('[role=status]');
    output.textContent = money(balance);
    box.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const amount = Math.round(box.querySelector('input').valueAsNumber * 100);
      const debit = e.submitter?.value === 'withdraw';
      if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(balance + amount)) return;
      if (debit && amount > balance) {
        status.textContent = 'Insufficient balance. The account is unchanged.';
        return;
      }
      balance += debit ? -amount : amount;
      output.textContent = money(balance);
      status.textContent = `${debit ? 'Withdrawal' : 'Deposit'} successful. Balance ${money(balance)}.`;
    };
  }

  function student(box) {
    box.innerHTML = `<div class="p-demo-head"><b>Sample records</b></div>
      <form class="p-sim-form p-student-form" autocomplete="off">
        <label>Example name<input required maxlength="28" pattern=".*\\S.*" value="Sam"></label>
        <label>Age<input type="number" min="1" max="120" required value="20"></label>
        <label>Course<input required maxlength="32" pattern=".*\\S.*" value="Mathematics"></label>
        <button type="submit" class="p-primary">Add</button>
      </form><p role="status">Add a fictional record to see the list update.</p>
      <table><thead><tr><th>ID</th><th>Name</th><th>Age</th><th>Course</th></tr></thead><tbody></tbody></table>`;
    const rows = box.querySelector('tbody');
    function append(name, age, course) {
      const id=rows.rows.length+1;
      const row=rows.insertRow(0);
      [id,name,age,course].forEach(text => {row.insertCell().textContent=text;});
    }
    append('Asha','21','Computer Science');
    append('Rohan','22','Design');
    const inputs = [...box.querySelectorAll('input')];
    box.querySelector('form').onsubmit = e => {
      e.preventDefault();
      append(...inputs.map(input => input.value.trim()));
      box.querySelector('[role=status]').textContent = `Record ${rows.rows.length} added. You can see it at the top of the list.`;
      inputs[0].value = '';
      inputs[0].focus({preventScroll:true});
    };
  }

  let request;
  function api(box) {
    box.innerHTML = `<div class="p-demo-head"><b>Public catalog request</b></div>
      <form class="p-sim-form">
        <label>GET /products?q=<select><option>Banana</option><option>Tomato</option><option>Paneer</option></select></label>
        <button type="submit" class="p-primary">Send request</button>
      </form><p role="status">Saved response excerpt · Banana</p><pre></pre>`;
    const status=box.querySelector('[role=status]');
    const resp=box.querySelector('pre');
    const button=box.querySelector('button');
    const snapshots = {
      Banana:{name:'Banana',category:'Fruits',unit:'dozen',price:60,stock:25},
      Tomato:{name:'Tomato',category:'Vegetables',unit:'kg',price:30,stock:3},
      Paneer:{name:'Paneer',category:'Dairy',unit:'packet',price:95,stock:0}
    };
    resp.textContent = JSON.stringify([snapshots.Banana],null,2);
    box.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const select =box.querySelector('select');
      const q =select.value;
      if (!Object.hasOwn(snapshots,q)) return;
      request?.abort();
      const controller = request = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      button.disabled = select.disabled = true;
      status.textContent = 'Waiting for the FreshCart server…';
      try {
        const res=await fetch('https://freshcart-api-havl.onrender.com/products?q='+encodeURIComponent(q),{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
        if (!res.ok) throw new Error();
        const rows=await res.json();
        if (!Array.isArray(rows)) throw new Error();
        const sample=rows.slice(0,5).map(({name,category,unit,price,stock}) => ({name,category,unit,price,stock}));
        resp.textContent = JSON.stringify(sample,null,2);
        status.textContent = `${res.status} · Live response excerpt for ${q}`;
      } catch {
        resp.textContent = JSON.stringify([snapshots[q]],null,2);
        status.textContent = 'Server unavailable. Showing sample data for '+q+'.';
      } finally {
        clearTimeout(timeout);
        button.disabled = select.disabled = false;
      }
    };
  }
  const demos = {bank, student, api};
  function open(p, from) {
    if (dialog.open) return;
    dialog.innerHTML = `<div class="p-modal p-${p.id}">
      <div class="p-top">
        <h3 id="project-title">${p.name}</h3>
        <button type="button" class="p-close" aria-label="Close project" autofocus>${icon('close')}</button>
      </div>
      <p>${p.detail}</p>${tech(p)}
      ${p.id==='shop' ? p.preview : '<div class="p-demo"></div>'}
      ${p.url ? '' : '<small>Browser simulation using sample data. Closing the preview resets the demo.</small>'}
      <div class="p-actions">${p.url ? live(p) : ''}${source(p)}</div>
    </div>`;
    if (demos[p.id]) demos[p.id](dialog.querySelector('.p-demo'));
    dialog.querySelector('.p-close').onclick=()=>dialog.close();
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.addEventListener('close',()=>{
      request?.abort();
      dialog.replaceChildren();
      from.focus({preventScroll:true});
    },{once:true});
  }
  dialog.addEventListener('click', e => {
    if (e.target===dialog) dialog.close();
  });
  host.addEventListener('click', e => {
    const trigger = e.target.closest('[data-open]');
    if (!trigger) return;
    const p = projects.find(project => project.id===trigger.dataset.open);
    if (p) open(p, trigger);
  });
})();
