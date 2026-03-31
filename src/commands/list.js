import { Command } from 'commander';
import chalk from 'chalk';
import { fetchIndex, getShapefiles, searchRegions } from '../services/geofabrik.js';
import { getCachedIndex, setCachedIndex } from '../services/cache.js';
import { formatTable, formatJson } from '../utils/formatter.js';

export const listCommand = new Command('list')
  .description('List available regions with shapefiles')
  .argument('[query]', 'Search term to filter regions')
  .option('-f, --format <type>', 'Output format: table (default) or json', 'table')
  .option('--no-cache', 'Skip cached data, fetch fresh from API')
  .option('--fuzzy', 'Enable fuzzy search (handles typos)')
  .action(async (query, options) => {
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
      const filtered = searchRegions(shapefiles, query, options.fuzzy);

      if (options.format === 'json') {
        formatJson(filtered);
      } else {
        console.log(chalk.bold('\nAvailable Shapefile Regions:\n'));
        formatTable(filtered);
      }
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });
