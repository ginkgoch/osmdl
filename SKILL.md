---
name: osmdl
description: Query and download OpenStreetMap shapefiles from Geofabrik's download server.
---

# OSM Shapefile Downloader

A CLI tool to query and download OpenStreetMap shapefiles from [Geofabrik's free download server](https://download.geofabrik.de/).

## Commands

### `osmdl list [query] [options]`

List and search available regions with shapefiles.

```bash
osmdl list                           # List all regions
osmdl list berlin                    # Search by name, ID, parent, or country code
osmdl list germany                   # Find all German states
osmdl list DE                         # Search by country code
osmdl list norcal --fuzzy           # Fuzzy search for typo tolerance
osmdl list --format json            # Output as JSON
osmdl list --no-cache               # Force fetch latest data
```

| Option       | Description                                        |
|--------------|---------------------------------------------------|
| `query`      | Search term (searches name, ID, parent, country)  |
| `-f, --format` | Output format: `table` (default) or `json`     |
| `--no-cache` | Skip cached data, fetch fresh from API            |
| `--fuzzy`    | Enable fuzzy search for typo tolerance             |

### `osmdl detail <id> [options]`

Show detailed JSON information for a specific region.

```bash
osmdl detail berlin
osmdl detail bayern
osmdl detail us/california
```

| Option       | Description                                        |
|--------------|---------------------------------------------------|
| `--no-cache` | Skip cached data, fetch fresh from API            |

### `osmdl download <regions...> [options]`

Download shapefiles for one or more regions.

```bash
osmdl download berlin -o ./data
osmdl download bayern hamburg -o ./data
```

| Option        | Description                                        |
|---------------|---------------------------------------------------|
| `-o, --output` | Output directory (required)                       |
| `--no-cache`  | Skip cached data, fetch fresh from API            |

## Examples

```bash
# Find all regions in Germany
osmdl list germany

# Download a shapefile
osmdl download berlin -o ./data

# Download multiple regions
osmdl download berlin bayern hamburg -o ./data

# Use fuzzy search to handle typos
osmdl list beryln --fuzzy

# Get region details
osmdl detail berlin

# Export as JSON for scripting
osmdl list --format json > regions.json
```

## Data Source

- **API:** `https://download.geofabrik.de/index-v1-nogeom.json`
- Provides ~370 regions with shapefiles
- Continent and large country extracts only offer PBF format
