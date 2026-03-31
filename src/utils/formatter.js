import chalk from 'chalk';
import { table } from 'table';

export function formatTable(regions) {
  if (regions.length === 0) {
    console.log(chalk.yellow('No regions found.'));
    return;
  }

  const header = ['ID', 'Name', 'Country', 'Parent'];
  const rows = regions.map(r => [
    chalk.cyan(r.id),
    r.name,
    r.countryCode.join(', ') || '-',
    r.parent || '-'
  ]);

  const output = table([header, ...rows], {
    columns: {
      0: { alignment: 'left' },
      1: { alignment: 'left' },
      2: { alignment: 'center' },
      3: { alignment: 'left' }
    }
  });

  console.log(output);
  console.log(chalk.dim(`\n${regions.length} region(s) found`));
}

export function formatJson(regions) {
  console.log(JSON.stringify(regions, null, 2));
}

export function formatProgress(regionId, percent, speed) {
  const bar = '█'.repeat(Math.floor(percent / 5)) + '░'.repeat(20 - Math.floor(percent / 5));
  return `${chalk.cyan(regionId)} [${bar}] ${percent.toFixed(1)}% ${chalk.dim(speed)}`;
}
