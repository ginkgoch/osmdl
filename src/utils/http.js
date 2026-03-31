import axios from 'axios';
import { createWriteStream } from 'fs';
import { pipeline } from 'stream/promises';
import cliProgress from 'cli-progress';

export async function downloadFile(url, outputPath) {
  const response = await axios({
    method: 'get',
    url,
    responseType: 'stream',
    timeout: 300000
  });

  const totalSize = parseInt(response.headers['content-length'], 10);
  let downloaded = 0;
  let lastUpdate = Date.now();
  let lastDownloaded = 0;

  const progressBar = new cliProgress.SingleBar({
    format: 'Downloading |{bar}| {percentage}% | {speed}/s',
    barCompleteChar: '\u2588',
    barIncompleteChar: '\u2591',
    hideCursor: true
  });

  progressBar.start(totalSize, 0, { speed: '0 B' });

  const writer = createWriteStream(outputPath);

  response.data.on('data', (chunk) => {
    downloaded += chunk.length;
    
    const now = Date.now();
    if (now - lastUpdate >= 500) {
      const elapsed = (now - lastUpdate) / 1000;
      const bytesDiff = downloaded - lastDownloaded;
      const speed = formatBytes(bytesDiff / elapsed) + '/s';
      
      progressBar.update(downloaded, { speed });
      
      lastUpdate = now;
      lastDownloaded = downloaded;
    }
  });

  await pipeline(response.data, writer);
  progressBar.update(totalSize);
  progressBar.stop();

  return { size: totalSize, path: outputPath };
}

export function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getFilenameFromUrl(url) {
  const parts = url.split('/');
  return parts[parts.length - 1];
}
