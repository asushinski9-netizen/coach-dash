"""Build synthetic short- and long-course Swim England exports from the row fixture."""
import argparse
import json
from pathlib import Path

from openpyxl import Workbook

fixtures = Path(__file__).resolve().parents[1] / "fixtures"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("outdir", type=Path)
parser.add_argument("--fixtures", type=Path, default=fixtures)
args = parser.parse_args()
rows = json.loads((args.fixtures / "se_sample_rows.json").read_text(encoding="utf-8"))
args.outdir.mkdir(parents=True, exist_ok=True)
for key, course in (("sc", "SHORT"), ("lc", "LONG")):
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Top Times(0)"
    for row in rows[key]:
        sheet.append(row)
    workbook.save(args.outdir / f"ALL_COMPETITIVE_{course}_COURSE_-_Copy.xlsx")
