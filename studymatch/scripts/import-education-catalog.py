#!/usr/bin/env python3
"""Import public PDDikti XLSX exports. Uses Python's standard library only."""
import argparse
import hashlib
import json
import re
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter
from pathlib import Path

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def read_rows(path):
    with zipfile.ZipFile(path) as archive:
        strings = []
        if "xl/sharedStrings.xml" in archive.namelist():
            strings = ["".join(node.itertext()) for node in ET.fromstring(archive.read("xl/sharedStrings.xml")).findall("m:si", NS)]
        rows = []
        for row in ET.fromstring(archive.read("xl/worksheets/sheet1.xml")).findall(".//m:row", NS):
            cells = {}
            for cell in row.findall("m:c", NS):
                value = cell.find("m:v", NS)
                inline = cell.find("m:is", NS)
                value = value.text if value is not None else "".join(inline.itertext()) if inline is not None else ""
                value = strings[int(value)] if cell.attrib.get("t") == "s" else value or ""
                cells[re.sub(r"\d+$", "", cell.attrib["r"])] = " ".join(value.split())
            rows.append(cells)
        headers = rows[0]
        return [{headers[column]: value for column, value in row.items() if column in headers} for row in rows[1:]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--universities", required=True, type=Path)
    parser.add_argument("--programs", required=True, type=Path)
    args = parser.parse_args()
    universities = {}
    for row in read_rows(args.universities):
        universities[row["npsn"]] = {"id": row["npsn"], "name": row["nama_pt"], "province": row.get("provinsi_pt", ""), "programs": []}
    seen = set()
    for row in read_rows(args.programs):
        key = (row["npsn"], row["kode_prodi"], row["nm_jenj_didik"])
        if key in seen:
            continue
        seen.add(key)
        university = universities.setdefault(row["npsn"], {"id": row["npsn"], "name": row["nama_pt"], "province": row.get("provinsi_pt", ""), "programs": []})
        university["programs"].append([row["kode_prodi"], row["nm_prodi"], row["nm_jenj_didik"]])
    catalog = sorted(universities.values(), key=lambda item: (item["name"].casefold(), item["id"]))
    for university in catalog:
        university["programs"].sort(key=lambda item: (item[1].casefold(), item[2], item[0]))
    output = Path(__file__).resolve().parents[1] / "data" / "education"
    output.mkdir(parents=True, exist_ok=True)
    (output / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + "\n")
    metadata = {
        "source": "Pangkalan Data Pendidikan Tinggi — Portal Data Kemdiktisaintek",
        "academicYear": "2024", "publicationYear": "2025",
        "universitySource": "https://data.kemdiktisaintek.go.id/dataset/perguruan-tinggi",
        "programSource": "https://data.kemdiktisaintek.go.id/dataset/data-program-studi-pendidikan-tinggi-tahun-2025",
        "universityDownload": "https://data.kemdiktisaintek.go.id/download/datasets/6",
        "programDownload": "https://data.kemdiktisaintek.go.id/download/datasets/5",
        "sha256": {"universities": hashlib.sha256(args.universities.read_bytes()).hexdigest(), "programs": hashlib.sha256(args.programs.read_bytes()).hexdigest()},
        "universities": len(catalog), "programs": len(seen),
        "levels": dict(sorted(Counter(program[2] for university in catalog for program in university["programs"]).items())),
        "note": "Public snapshot, not a real-time registry. Duplicate campus/code/level rows removed; only reference codes, names, provinces, and levels retained.",
    }
    (output / "source.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"universities": len(catalog), "programs": len(seen), "bytes": (output / "catalog.json").stat().st_size}))


if __name__ == "__main__":
    main()
