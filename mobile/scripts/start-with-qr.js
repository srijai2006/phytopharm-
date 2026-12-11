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

function printTerminalQr(url) {
  const { printQRCode } = require(
    path.join(__dirname, '..', 'node_modules', 'expo', 'node_modules', '@expo', 'cli', 'build', 'src', 'utils', 'qr')
  );
  console.log(`\nMetro waiting on ${url}`);
  console.log('Scan the QR code below with Expo Go (Android) or Camera (iOS):\n');
  printQRCode(url).print();
}

const args = ['expo', 'start', ...process.argv.slice(2)];
const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', args, {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, EXPO_NO_TELEMETRY: '1' },
});

if (!process.stdout.isTTY) {
  const timer = setInterval(async () => {
    if (await checkServerReady(8081)) {
      clearInterval(timer);
      const ip = getLanIp();
      printTerminalQr(`exp://${ip}:8081`);
    }
  }, 1500);
}

child.on('exit', (code) => process.exit(code ?? 0));
