import { Command } from 'commander';
import chalk from 'chalk';
import { fetchIndex, getShapefiles, findRegion } from '../services/geofabrik.js';
import { getCachedIndex, setCachedIndex } from '../services/cache.js';

export const detailCommand = new Command('detail')
  .description('Show detailed information for a region')
  .argument('<id>', 'Region ID (e.g., berlin, bayern, us/california)')
  .option('--no-cache', 'Skip cached data, fetch fresh from API')
  .action(async (id, options) => {
    try {
      let indexData;
      
      if (options.cache) {
        indexData = await getCachedIndex();
      }
      
      if (!indexData) {
        indexData = await fetchIndex(!options.cache);
        if (options.cache) {
          await setCachedIndex(indexData);
        }
      } else {
        console.log(chalk.dim('Using cached data. Use --no-cache to force refresh.'));
      }

      const shapefiles = getShapefiles(indexData);
      const region = findRegion(shapefiles, id);

      if (!region) {
        console.error(chalk.red(`Region not found: ${id}`));
        console.log(chalk.dim('\nTip: Use "osm list <search>" to find region IDs'));
        process.exit(1);
      }

      console.log(JSON.stringify(region, null, 2));
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });
