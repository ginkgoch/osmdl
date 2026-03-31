import { existsSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import cacache from 'cacache';

const CACHE_KEY = 'osm-downloader-index';
const CACHE_TTL = 3600;

const cacheDir = join(homedir(), '.cache', 'osm-downloader');

async function ensureCacheDir() {
  if (!existsSync(cacheDir)) {
    mkdirSync(cacheDir, { recursive: true });
  }
}

export async function getCachedIndex() {
  try {
    await ensureCacheDir();
    
    const metadata = await cacache.get.info(cacheDir, CACHE_KEY);
    
    if (metadata) {
      const age = (Date.now() - metadata.time) / 1000;
      if (age < CACHE_TTL) {
        const cached = await cacache.get(cacheDir, CACHE_KEY);
        return JSON.parse(cached.data.toString());
      }
    }
  } catch (error) {
    // Cache miss or corrupted, continue to fetch fresh
  }
  
  return null;
}

export async function setCachedIndex(data) {
  try {
    await ensureCacheDir();
    await cacache.put(cacheDir, CACHE_KEY, JSON.stringify(data), { size: JSON.stringify(data).length });
  } catch (error) {
    console.warn('Failed to cache index:', error.message);
  }
}

export async function clearCache() {
  try {
    await ensureCacheDir();
    await cacache.rm.all(cacheDir);
    console.log('Cache cleared successfully.');
  } catch (error) {
    console.warn('Failed to clear cache:', error.message);
  }
}
