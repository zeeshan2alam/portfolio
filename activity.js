(() => {
  'use strict';
  const mount = document.getElementById('github-activity');
  if (!mount) return;
  const profile = 'https://github.com/zeeshan2alam';
  const raw = 'https://raw.githubusercontent.com/zeeshan2alam/zeeshan2alam/main/';
  const dayMs = 86400000;
  const dates = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric', timeZone:'UTC'});
  const months = new Intl.DateTimeFormat('en-US', {month:'short', timeZone:'UTC'});
  const monthYears = new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric', timeZone:'UTC'});
  const plural = (n, noun) => n.toLocaleString('en-US') + ' ' + noun + (n === 1 ? '' : 's');
  const isoDay = time => new Date(time).toISOString().slice(0, 10);
  const toDay = value => Date.parse(value + 'T00:00:00Z');
  const validNumber = n => Number.isSafeInteger(n) && n >= 0 && n <= 100000000;
  function check(condition) {
    if (!condition) throw new Error('Unrecognized GitHub activity data');
  }

  // Read only known, text-only fields from the public daily profile graphics.
  // No source markup is put in the page or interpreted as executable code.
  function readProfile(calendar, stats) {
    const datesFound = Array.from(calendar.matchAll(/<title>(\d{4}-\d\d-\d\d): (\d+) contributions<\/title>/g),
      m => [m[1], Number(m[2])]);
    check(datesFound.length >= 365 && datesFound.length <= 373);
    const start = toDay(datesFound[0][0]);
    check(datesFound.every(([date], i) => date === isoDay(start + i * dayMs)));
    const repositories = Number(stats.match(/>Public repositories<\/text><text[^>]*>(\d+)<\/text>/)?.[1]);
    const contributions = Number(stats.match(/>Year contributions<\/text><text[^>]*>(\d+)<\/text>/)?.[1]);
    const languages = Array.from(stats.matchAll(/<text[^>]*>([^<>]{1,55}) · (\d+)<\/text>/g),
      m => [m[1].replace(/&amp;/g, '&'), Number(m[2])]);
    check(languages.length === (stats.match(/ · /g) || []).length);
    check(contributions === Number(calendar.match(/>(\d+) contributions in the last year<\/text>/)?.[1]));
    return {
      from: datesFound[0][0], through: datesFound[datesFound.length - 1][0],
      days: datesFound.filter(([, count]) => count > 0), repositories, contributions, languages
    };
  }

  function prepare(data) {
    const {from, through, days, repositories, languages, contributions} = data;
    const start = toDay(from), end = toDay(through);
    const length = (end - start) / dayMs + 1;
    check(length >= 365 && length <= 373 && isoDay(start) === from && isoDay(end) === through);
    check(validNumber(repositories) && validNumber(contributions) && Array.isArray(days) && days.length <= length);
    check(Array.isArray(languages) && languages.length <= 6);
    let classified = 0;
    const segments = languages.map(([name, count]) => {
      check(typeof name === 'string' && /^[\p{L}\p{N}+#. &()_\/-]{1,50}$/u.test(name) && validNumber(count) && count > 0);
      classified += count;
      return {name, count};
    });
    check(classified <= repositories);
    if (classified < repositories) segments.push({name:'Other or unclassified', count: repositories - classified});
    const counts = new Map(days);
    check(counts.size === days.length);
    const daily = [], monthly = [];
    let streak = 0, total = 0;
    for (let i = 0; i < length; i++) {
      const time = start + i * dayMs, date = isoDay(time);
      const count = counts.get(date) ?? 0;
      check(validNumber(count));
      if (counts.has(date)) check(count > 0);
      streak = count > 0 ? streak + 1 : 0;
      total += count;
      const month = date.slice(0, 7);
      if (!monthly.length || monthly[monthly.length - 1].month !== month) {
        monthly.push({month, time, count:0});
      }
      monthly[monthly.length - 1].count += count;
      daily.push({time, count});
    }
    check(total === contributions && daily.filter(d => d.count).length === days.length);
    return {start, end, repositories, segments, contributions, daily, monthly, active: days.length, streak};
  }

  function node(type, className, text) {
    const el = document.createElement(type);
    if (className) el.className = 'gh-' + className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  let monthlyView = window.matchMedia('(max-width: 720px)').matches;
  let selected = null;
  function draw(data) {
    const pane = node('div', 'panel');
    const head = node('div', 'head');
    const profileLink = node('a', 'profile', '@zeeshan2alam ↗');
    profileLink.href = profile;
    head.append(profileLink, node('span', 'range', dates.format(data.start) + ' – ' + dates.format(data.end)));
    const columns = node('div', 'columns');
    const left = node('div', 'history');
    const metrics = node('dl', 'metrics');
    for (const [num, label] of [[data.contributions, 'Contributions'], [data.active, 'Active days'], [data.streak, 'Day streak']]) {
      const pair = node('div');
      pair.append(node('dt', '', label), node('dd', '', num.toLocaleString('en-US')));
      metrics.append(pair);
    }
    const details = node('div', 'details');
    const status = node('output', 'readout');
    status.setAttribute('aria-live', 'polite');
    const controls = node('div', 'controls');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Group contributions');
    const daysBtn = node('button', '', 'Daily'), monthsBtn = node('button', '', 'Monthly');
    daysBtn.type = monthsBtn.type = 'button';
    controls.append(daysBtn, monthsBtn);
    details.append(status, controls);
    const scroller = node('div', 'chart');
    const instructions = node('span', 'sr', 'Use arrow keys to explore dates. Home and End jump to the first and last dates.');
    instructions.id = 'gh-help';
    const summary = node('p', 'note', 'Streak counts consecutive days with contributions ending on ' + dates.format(data.end) + '.');
    left.append(metrics, details, instructions, scroller, summary);
    const right = node('div', 'languages');
    const heading = node('h3', '', 'Primary languages');
    const breakdown = node('div', 'breakdown');
    const ring = node('div', 'ring');
    const center = node('div', 'center');
    center.append(node('strong', '', data.repositories), node('span', '', data.repositories === 1 ? 'repository' : 'repositories'));
    ring.append(center);
    const key = node('ul', 'key');
    const spectrum = [];
    let start = 0;
    data.segments.forEach(({name, count}, i) => {
      const stop = start + count / data.repositories * 100;
      const color = 'var(--gh-c' + i + ')';
      spectrum.push(color + ' ' + start + '% ' + stop + '%');
      start = stop;
      const item = node('li');
      const swatch = node('i');
      swatch.style.background = color;
      item.append(swatch, node('span', '', name), node('strong', '', count));
      key.append(item);
    });
    if (spectrum.length) ring.style.background = 'conic-gradient(from -30deg,' + spectrum.join(',') + ')';
    breakdown.append(ring, key);
    right.append(heading, breakdown, node('p', 'note', 'By public repository, excluding forks.'));
    columns.append(left, right);
    pane.append(head, columns);
    mount.replaceChildren(pane);

    function chart() {
      const rows = monthlyView ? data.monthly : data.daily;
      const limit = Math.max(1, ...rows.map(day => day.count));
      const plot = node('div', monthlyView ? 'months' : 'days');
      plot.setAttribute('role', 'group');
      plot.setAttribute('aria-label', monthlyView ? 'Monthly contributions' : 'Daily contributions');
      plot.setAttribute('aria-describedby', instructions.id);
      const leading = new Date(data.start).getUTCDay();
      const cols = Math.ceil((leading + data.daily.length) / 7);
      plot.style.setProperty('--cols', monthlyView ? rows.length : cols);
      daysBtn.setAttribute('aria-pressed', String(!monthlyView));
      monthsBtn.setAttribute('aria-pressed', String(monthlyView));
      let lastLabel = -4;
      let index = rows.findIndex(d => d.time === selected);
      if (index < 0) index = rows.length - 1;
      const buttons = rows.map(({time, count}, i) => {
        const button = node('button', 'cell');
        button.type = 'button';
        button.tabIndex = i === index ? 0 : -1;
        const label = (monthlyView ? monthYears : dates).format(time) + ' · ' + plural(count, 'contribution');
        button.setAttribute('aria-label', label);
        button.style.setProperty('--col', monthlyView ? i : Math.floor((i + leading) / 7));
        if (monthlyView) {
          button.style.setProperty('--level', (100 * count / limit) + '%');
          const monthName = months.format(time);
          const stamp = node('span', '', monthName);
          stamp.dataset.initial = monthName[0];
          stamp.setAttribute('aria-hidden', 'true');
          button.append(stamp);
        } else {
          const col = Math.floor((i + leading) / 7);
          button.style.gridColumn = String(col + 1);
          button.style.gridRow = String((i + leading) % 7 + 2);
          button.dataset.level = count ? Math.ceil(4 * Math.sqrt(count / limit)) : 0;
          if (new Date(time).getUTCDate() === 1 && col > lastLabel + 2 && col < cols - 1) {
            const stamp = node('span', 'stamp', months.format(time));
            stamp.style.gridColumn = String(col + 1);
            stamp.setAttribute('aria-hidden', 'true');
            plot.append(stamp);
            lastLabel = col;
          }
        }
        const describe = () => {status.textContent = label;};
        button.addEventListener('pointerenter', describe);
        function select() {
          buttons[index].tabIndex = -1;
          index = i;
          selected = time;
          button.tabIndex = 0;
          describe();
        }
        button.addEventListener('focus', select);
        button.addEventListener('click', select);
        button.addEventListener('keydown', event => {
          const step = monthlyView ? 1 : 7;
          const jumps = {ArrowRight: i+step, ArrowLeft: i-step, ArrowUp: i-1, ArrowDown: i+1, Home: 0, End: rows.length-1};
          if (!Object.hasOwn(jumps, event.key)) return;
          event.preventDefault();
          buttons[Math.max(0, Math.min(rows.length-1, jumps[event.key]))].focus();
        });
        plot.append(button);
        return button;
      });
      function resetStatus() {status.textContent = buttons[index].getAttribute('aria-label');}
      plot.addEventListener('pointerleave', resetStatus);
      scroller.replaceChildren(plot);
      scroller.scrollLeft = scroller.scrollWidth;
      resetStatus();
    }
    daysBtn.addEventListener('click', () => { if (monthlyView) {monthlyView = false; selected = null; chart();} });
    monthsBtn.addEventListener('click', () => { if (!monthlyView) {monthlyView = true; selected = null; chart();} });
    chart();
    if (!('IntersectionObserver' in window)) mount.classList.add('gh-visible');
    else if (!mount.classList.contains('gh-visible')) {
      const observer = new IntersectionObserver(items => {
        if (items[0].isIntersecting) {
          mount.classList.add('gh-visible');
          observer.disconnect();
        }
      }, {rootMargin:'0px 0px 32px'});
      observer.observe(mount);
    }
  }

  async function getText(url, limit) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(url, {signal: controller.signal, credentials:'omit', referrerPolicy:'no-referrer'});
      check(response.ok && Number(response.headers.get('Content-Length')) <= limit);
      const body = await response.text();
      check(body.length <= limit);
      return body;
    } finally {clearTimeout(timer);}
  }

  let last = null;
  function display(source, label) {
    const data = prepare(source);
    if (last && (label === 'snapshot' || last.end > data.end)) return;
    mount.dataset.feed = label;
    if (last && JSON.stringify(data) === JSON.stringify(last)) return;
    draw(data);
    last = data;
  }
  const fallback = getText('assets/activity.json', 28000).then(text => display(JSON.parse(text), 'snapshot'));
  const current = Promise.all([getText(raw + 'activity.svg', 90000), getText(raw + 'dashboard.svg', 30000)])
    .then(([calendar, stats]) => display(readProfile(calendar, stats), 'profile'));
  Promise.allSettled([fallback, current]).then(() => {
    if (!last) {
      const link = node('a', 'profile', 'See contributions on GitHub ↗');
      link.href = profile;
      mount.replaceChildren(link);
    }
  });
})();
