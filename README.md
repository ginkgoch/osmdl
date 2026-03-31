# OSM Shapefile Downloader

A CLI tool to query and download OpenStreetMap shapefiles from [Geofabrik's free download server](https://download.geofabrik.de/).

## Features

- List available shapefile regions with search
- View detailed region information
- Download shapefiles with progress tracking
- Fuzzy search for typo tolerance
- Configurable output directory
- Smart caching for faster queries

## Requirements

- Node.js >= 18.0.0

## Installation

```bash
npm install -g
```

Or run directly:

```bash
npx ginkgoch-osmdl list
```

## Quick Start

```bash
osmdl list                           # List all regions
osmdl list berlin                    # Search for regions
osmdl download berlin -o ./data      # Download a shapefile
```

## Commands

### list

List and search available regions with shapefiles.

```bash
osmdl list                           # List all regions
osmdl list berlin                    # Search by name, ID, parent, or country code
osmdl list germany                   # Find all German states
osmdl list DE                        # Search by country code
osmdl list norcal --fuzzy           # Fuzzy search for typo tolerance
osmdl list --format json            # Output as JSON
osmdl list --no-cache               # Force fetch latest data
```

**Search:** Case-insensitive substring match across region name, ID, parent, and country code.

| Option       | Description                              |
|--------------|------------------------------------------|
| `query`      | Search term                              |
| `-f, --format` | Output format: `table` (default) or `json` |
| `--no-cache` | Skip cached data, fetch fresh from API    |
| `--fuzzy`    | Enable fuzzy search for typo tolerance   |

### detail

Show detailed JSON information for a specific region.

```bash
osmdl detail berlin
osmdl detail bayern
osmdl detail us/california
```

| Option       | Description                              |
|--------------|------------------------------------------|
| `--no-cache` | Skip cached data, fetch fresh from API    |

### download

Download shapefiles for one or more regions.

```bash
osmdl download berlin -o ./data
osmdl download bayern hamburg -o ./data
```

| Option        | Description                              |
|---------------|------------------------------------------|
| `-o, --output` | Output directory (required)              |
| `--no-cache`  | Skip cached data, fetch fresh from API    |

Files are saved as `{region-id}-latest-free.shp.zip`.

## Configuration

### Cache

The CLI caches the region index for faster queries:
- **TTL:** 1 hour (3600 seconds)
- **Location:** `~/.cache/osm-downloader/`

Use `--no-cache` to force fresh data from the server.

### Output

Downloads are saved to the specified directory with the filename format:
```
{region-id}-latest-free.shp.zip
```

## Data Source

Data is sourced from [Geofabrik's free download server](https://download.geofabrik.de/), providing daily updated OpenStreetMap extracts.

**Note:** Shapefiles are only available for smaller regions. Continent and large country extracts (e.g., `europe`, `asia`) only offer PBF format and won't appear in list results.

## License

- Code: MIT
- Data: [ODbL 1.0](http://opendatacommons.org/licenses/odbl/) (OpenStreetMap Contributors)
