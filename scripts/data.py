"""Pack Ember's two public generation series. Optional arguments: monthly, yearly CSV paths."""
from collections import defaultdict
from datetime import date
import csv
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

BASE = "https://files.ember-energy.org/public-downloads/generation/outputs/"
SOURCES = ["Coal", "Gas", "Hydro", "Nuclear", "Solar", "Wind", "Bioenergy", "Other fossil", "Other renewables"]


def pack(path):
    records = defaultdict(dict)
    regions = set()
    with open(path, encoding="utf-8-sig", newline="") as data:
        for row in csv.DictReader(data):
            area = row["Area"]
            if row["Area type"] == "Region":
                regions.add(area)
            period = row.get("Year") or row["Date"][:7]
            source = row["Electricity source"]
            if source in SOURCES or source == "Total generation":
                records[area, period][source] = float(row["Generation (TWh)"])
            elif row["Is aggregated source"] == "False" and source != "Net imports":
                raise ValueError(f"Unknown source: {source}")

    series = defaultdict(list)
    for (area, period), values in sorted(records.items()):
        total = values["Total generation"]
        if total <= 0:
            continue
        # Preserve absent categories as null, and use Ember's reported total for shares.
        parts = [values.get(key) for key in SOURCES]
        if abs(total - sum(x or 0 for x in parts)) > 0.01:
            raise ValueError(f"Source total mismatch for {area} {period}")
        series[area].append([period, total, *parts])
    if not series.get("World"):
        raise ValueError("World series missing")
    print(path, len(series), "areas, latest worldwide", series["World"][-1])
    return {"regions": sorted(regions.intersection(series)), "series": series}


def main():
    result = {"asOf": date.today().isoformat(), "sources": SOURCES}
    with TemporaryDirectory() as folder:
        for index, frequency in enumerate(["monthly", "yearly"]):
            if len(sys.argv) == 3:
                path = sys.argv[index + 1]
            else:
                path = Path(folder) / f"release_generation_{frequency}_global.csv"
                subprocess.run(["curl", "-fsSL", "--retry", "3", BASE + path.name, "-o", path], check=True)
            result[frequency] = pack(path)
    dest = Path(__file__).resolve().parents[1] / "docs" / "generation.json"
    dest.write_text(json.dumps(result, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
