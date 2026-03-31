import { Command } from 'commander';
import { listCommand } from './commands/list.js';
import { detailCommand } from './commands/detail.js';
import { downloadCommand } from './commands/download.js';

const program = new Command();

program
  .name('osm')
  .description('Query and download OpenStreetMap shapefiles from Geofabrik')
  .version('1.0.0');

program.addCommand(listCommand);
program.addCommand(detailCommand);
program.addCommand(downloadCommand);

program.parse();
