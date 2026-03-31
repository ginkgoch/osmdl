import { Command } from 'commander';
import chalk from 'chalk';
import { existsSync, mkdirSync } from 'fs';
import { fetchIndex, getShapefiles, findRegions } from '../services/geofabrik.js';
import { getCachedIndex, setCachedIndex } from '../services/cache.js';
import { downloadFile, getFilenameFromUrl, formatBytes } from '../utils/http.js';

export const downloadCommand = new Command('download')
  .description('Download shapefiles for one or more regions')
  .argument('<regions...>', 'Region ID(s) to download (e.g., germany, us/california)')
  .option('-o, --output <directory>', 'Output directory (required)')
  .option('--no-cache', 'Skip cached data, fetch fresh from API')
  .action(async (regionIds, options) => {
    try {
      if (!options.output) {
        console.error(chalk.red('Error: --output is required'));
        console.log(chalk.dim('Example: osm download germany -o ./data'));
        process.exit(1);
      }

      const outputDir = options.output;
      if (!existsSync(outputDir)) {
        mkdirSync(outputDir, { recursive: true });
        console.log(chalk.dim(`Created directory: ${outputDir}`));
      }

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
      const { results, notFound } = findRegions(shapefiles, regionIds);

      if (notFound.length > 0) {
        console.log(chalk.yellow(`\nRegions not found (no shapefile available):`));
        notFound.forEach(id => console.log(chalk.dim(`  - ${id}`)));
      }

      if (results.length === 0) {
        console.error(chalk.red('\nNo valid regions found to download.'));
        process.exit(1);
      }

      console.log(chalk.bold(`\nDownloading ${results.length} region(s)...\n`));

      let successCount = 0;
      let failCount = 0;

      for (const region of results) {
        try {
          const filename = getFilenameFromUrl(region.url);
          const outputPath = `${outputDir.replace(/\/$/, '')}/${filename}`;

          console.log(chalk.cyan(`\n[${region.id}]`));
          console.log(chalk.dim(`  URL: ${region.url}`));
          console.log(chalk.dim(`  Output: ${outputPath}`));

          const result = await downloadFile(region.url, outputPath);
          
          console.log(chalk.green(`  ✓ Downloaded (${formatBytes(result.size)})`));
          successCount++;
        } catch (error) {
          console.log(chalk.red(`  ✗ Failed: ${error.message}`));
          failCount++;
        }
      }

      console.log(chalk.bold('\n--- Summary ---'));
      console.log(chalk.green(`  Downloaded: ${successCount}`));
      if (failCount > 0) {
        console.log(chalk.red(`  Failed: ${failCount}`));
      }

      if (failCount > 0) {
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red('Error:'), error.message);
      process.exit(1);
    }
  });
