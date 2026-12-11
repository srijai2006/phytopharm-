const { spawn } = require('child_process');
const http = require('http');
const os = require('os');
const path = require('path');

function getLanIp() {
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal && !iface.address.startsWith('169.254.')) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

function checkServerReady(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${port}/status`, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve(body.includes('packager-status:running')));
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

const expoCli = require.resolve('expo/bin/cli');

function renderCleanQr(url) {
  const toqrPath = require.resolve('toqr', {
    paths: [path.dirname(expoCli), path.join(__dirname, '..')],
  });
  const { toQR } = require(toqrPath);
  const data = toQR(url);
  const extent = Math.sqrt(data.byteLength) | 0;
  const pad = 2;
  const size = extent + pad * 2;
  const cell = (r, c) => {
    const rr = r - pad;
    const cc = c - pad;
    if (rr < 0 || cc < 0 || rr >= extent || cc >= extent) return 0; // light quiet zone
    return data[rr * extent + cc]; // 0 = light, 1 = dark
  };

  let out = '';
  for (let r = 0; r < size; r += 2) {
    let line = '';
    for (let c = 0; c < size; c++) {
      const top = cell(r, c);
      const bot = r + 1 < size ? cell(r + 1, c) : 0;
      if (top === 0 && bot === 0) line += '\u2588';
      else if (top === 0 && bot === 1) line += '\u2580';
      else if (top === 1 && bot === 0) line += '\u2584';
      else line += ' ';
    }
    out += line + '\n';
  }
  return out;
}

const args = [expoCli, 'start', ...process.argv.slice(2)];
const child = spawn(process.execPath, args, {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  env: { ...process.env, EXPO_NO_TELEMETRY: '1' },
});

let printed = false;
const timer = setInterval(async () => {
  if (printed) return;
  if (await checkServerReady(8081)) {
    printed = true;
    clearInterval(timer);
    setTimeout(() => {
      const url = `exp://${getLanIp()}:8081`;
      console.log(`\n\n>>> PhytoPharm Expo Go QR (${url}) <<<\n`);
      process.stdout.write(renderCleanQr(url));
      console.log(`\nScan with Expo Go or enter URL: ${url}\n`);
    }, 900);
  }
}, 1200);

child.on('exit', (code) => {
  clearInterval(timer);
  process.exit(code ?? 0);
});
