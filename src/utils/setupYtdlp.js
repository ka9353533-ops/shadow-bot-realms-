const { execSync, existsSync } = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const fs = require('fs');

const isWindows = os.platform() === 'win32';
const YTDLP_PATH = path.join(process.cwd(), isWindows ? 'yt-dlp.exe' : 'yt-dlp');

async function ensureYtdlp() {
  if (fs.existsSync(YTDLP_PATH)) return; // already exists

  console.log('[yt-dlp] Downloading yt-dlp binary...');

  const url = isWindows
    ? 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe'
    : 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp';

  await new Promise((resolve, reject) => {
    const file = fs.createWriteStream(YTDLP_PATH);
    https.get(url, res => {
      // Follow redirects
      if (res.statusCode === 302 || res.statusCode === 301) {
        https.get(res.headers.location, res2 => {
          res2.pipe(file);
          file.on('finish', () => { file.close(); resolve(); });
        }).on('error', reject);
        return;
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', reject);
  });

  // Make executable on Linux/Mac
  if (!isWindows) {
    fs.chmodSync(YTDLP_PATH, '755');
  }

  console.log('[yt-dlp] Downloaded successfully!');
}

module.exports = { ensureYtdlp };
