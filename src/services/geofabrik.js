import axios from 'axios';
import chalk from 'chalk';
import Fuse from 'fuse.js';

const BASE_URL = 'https://download.geofabrik.de';
const INDEX_URL = `${BASE_URL}/index-v1-nogeom.json`;

let indexCache = null;

export async function fetchIndex(forceRefresh = false) {
  if (indexCache && !forceRefresh) {
    console.log(chalk.dim('Using cached data. Use --no-cache to force refresh.'));
    return indexCache;
  }

  console.log(chalk.dim('Fetching region index from Geofabrik...'));
  
  try {
    const response = await axios.get(INDEX_URL, {
      timeout: 30000,
      headers: {
        'Accept': 'application/json'
      }
    });
    
    indexCache = response.data;
    console.log(chalk.green(`Loaded ${indexCache.features.length} regions`));
    return indexCache;
  } catch (error) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      throw new Error('Failed to connect to Geofabrik server. Check your internet connection.');
    }
    throw new Error(`Failed to fetch index: ${error.message}`);
  }
}

export function getShapefiles(indexData) {
  if (!indexData || !indexData.features) {
    return [];
  }

  return indexData.features
    .filter(feature => feature.properties && feature.properties.urls && feature.properties.urls.shp)
    .map(feature => ({
      id: feature.properties.id,
      name: feature.properties.name,
      parent: feature.properties.parent || null,
      countryCode: feature.properties['iso3166-1:alpha2'] || [],
      url: feature.properties.urls.shp,
      taginfo: feature.properties.urls.taginfo || null
    }));
}

const fuseOptions = {
  keys: ['id', 'name', 'countryCode', 'parent'],
  threshold: 0.4,
  includeScore: true
};

export function searchRegions(shapefiles, query, useFuzzy = false) {
  if (!query) {
    return shapefiles;
  }

  if (useFuzzy) {
    const fuse = new Fuse(shapefiles, fuseOptions);
    const results = fuse.search(query);
    return results.map(r => r.item);
  }

  const lowerQuery = query.toLowerCase();
  return shapefiles.filter(region => 
    region.id.toLowerCase().includes(lowerQuery) ||
    region.name.toLowerCase().includes(lowerQuery) ||
    region.parent?.toLowerCase().includes(lowerQuery) ||
    region.countryCode.some(cc => cc.toLowerCase().includes(lowerQuery))
  );
}

export function findRegion(shapefiles, regionId) {
  return shapefiles.find(r => r.id === regionId);
}

export function findRegions(shapefiles, regionIds) {
  const results = [];
  const notFound = [];

  for (const id of regionIds) {
    const region = findRegion(shapefiles, id);
    if (region) {
      results.push(region);
    } else {
      notFound.push(id);
    }
  }

  return { results, notFound };
}
