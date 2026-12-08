// Smart Traffic Management System (no npm install needed)
const http = require('http');
const fs = require('fs');
const path = require('path');

const DIRS = ['North', 'South', 'East', 'West'];
const TOTAL_GREEN = 100; // seconds of green per cycle
const MIN_GREEN = 10;    // every road gets at least this
const YELLOW = 3;
const FLOW = 0.5;        // vehicles leaving per second of green (assumed)
const ARRIVAL = [0.15, 0.09, 0.03, 0.06]; // new vehicles per second (assumed)

// Minimum time for all, the rest shared by vehicle count
function smartTimes(counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  const spare = TOTAL_GREEN - MIN_GREEN * 4;
  return counts.map(c => Math.round(MIN_GREEN + spare * (total ? c / total : 0.25)));
}

function fixedTimes() {
  return [25, 25, 25, 25];
}

// Second by second simulation for about one hour
function simulate(start, getTimes) {
  const queue = [...start];
  let waiting = 0, passed = 0, seconds = 0;

  function tick(green) {
    for (let i = 0; i < 4; i++) {
      queue[i] += ARRIVAL[i];
      if (i === green) {
        const out = Math.min(queue[i], FLOW);
        queue[i] -= out;
        passed += out;
      }
      waiting += queue[i];
    }
    seconds++;
  }

  while (seconds < 3600) {
    const times = getTimes(queue);
    for (let d = 0; d < 4; d++) {
      for (let s = 0; s < times[d]; s++) tick(d);
      for (let s = 0; s < YELLOW; s++) tick(-1);
    }
  }

  return {
    avgWaiting: Math.round(waiting / seconds),
    passed: Math.round(passed),
    left: Math.round(queue.reduce((a, b) => a + b, 0))
  };
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api') {
    const counts = DIRS.map(d => {
      const n = Number(url.searchParams.get(d));
      return Number.isFinite(n) ? Math.min(Math.max(n, 0), 500) : 0;
    });
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({
      dirs: DIRS,
      counts,
      green: smartTimes(counts),
      yellow: YELLOW,
      fixed: simulate(counts, fixedTimes),
      smart: simulate(counts, smartTimes)
    }));
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
}).listen(3000, () => console.log('Open http://localhost:3000'));
