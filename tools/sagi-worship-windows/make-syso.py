"""Builds a Go .syso file holding an app icon as a Windows resource.

Go links any *.syso file in the package into the .exe, which gives the
program its icon in Explorer and the taskbar. The icon images are PNGs
resized from a square source image with macOS `sips`.

Usage: python3 make-syso.py [source.png] [output.syso]
Defaults: ../icon-512.png (SAGI WORSHIP) -> rsrc_windows_amd64.syso here.
"""

import os
import struct
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "icon-512.png")
OUTPUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "rsrc_windows_amd64.syso")
SIZES = [16, 24, 32, 48, 64, 128, 256]

RT_ICON, RT_GROUP_ICON = 3, 14
LANG_EN_US = 0x0409
IMAGE_FILE_MACHINE_AMD64 = 0x8664
IMAGE_REL_AMD64_ADDR32NB = 0x0003  # address relative to the image base, fixed by the linker
SECTION_FLAGS = 0x40000040  # initialized data, readable


def icon_pngs():
    with tempfile.TemporaryDirectory() as tmp:
        images = []
        for size in SIZES:
            path = os.path.join(tmp, f"{size}.png")
            subprocess.run(
                ["sips", "-z", str(size), str(size), SOURCE, "--out", path],
                check=True, capture_output=True,
            )
            with open(path, "rb") as f:
                images.append((size, f.read()))
        return images


def group_icon(images):
    """GRPICONDIR: lists the icon images; entry i refers to RT_ICON id i + 1."""
    data = struct.pack("<HHH", 0, 1, len(images))
    for i, (size, png) in enumerate(images):
        side = 0 if size >= 256 else size  # 0 means 256 pixels
        data += struct.pack("<BBBBHHIH", side, side, 0, 0, 1, 32, len(png), i + 1)
    return data


def build_section(resources):
    """resources: {type: {id: bytes}} -> (section bytes, offsets that need relocations)."""
    def directory(count):
        return struct.pack("<IIHHHH", 0, 0, 0, 0, 0, count)

    def entry(name, offset, subdir):
        return struct.pack("<II", name, offset | (0x80000000 if subdir else 0))

    types = sorted(resources)
    # Sizes: root dir, one dir per type, one language dir per resource, data entries.
    resource_count = sum(len(resources[t]) for t in types)
    root_size = 16 + 8 * len(types)
    type_dirs_size = sum(16 + 8 * len(resources[t]) for t in types)
    lang_dirs_size = resource_count * (16 + 8)
    data_entries_offset = root_size + type_dirs_size + lang_dirs_size
    blobs_offset = data_entries_offset + resource_count * 16

    root = directory(len(types))
    type_dirs = b""
    lang_dirs = b""
    data_entries = b""
    blobs = b""
    relocations = []

    type_dir_offset = root_size
    lang_dir_offset = root_size + type_dirs_size
    entry_index = 0
    for t in types:
        root += entry(t, type_dir_offset, True)
        ids = sorted(resources[t])
        type_dirs += directory(len(ids))
        for rid in ids:
            type_dirs += entry(rid, lang_dir_offset + len(lang_dirs), True)
            data_entry_offset = data_entries_offset + entry_index * 16
            lang_dirs += directory(1) + entry(LANG_EN_US, data_entry_offset, False)

            blob = resources[t][rid]
            blob_offset = blobs_offset + len(blobs)
            relocations.append(data_entry_offset)  # OffsetToData is an RVA
            data_entries += struct.pack("<IIII", blob_offset, len(blob), 0, 0)
            blobs += blob + b"\0" * (-len(blob) % 8)
            entry_index += 1
        type_dir_offset += 16 + 8 * len(ids)

    section = root + type_dirs + lang_dirs + data_entries + blobs
    assert len(root + type_dirs + lang_dirs) == data_entries_offset
    return section, relocations


def write_coff(section, relocations):
    header_size, section_header_size = 20, 40
    raw_offset = header_size + section_header_size
    reloc_offset = raw_offset + len(section)
    symbol_offset = reloc_offset + 10 * len(relocations)

    out = struct.pack("<HHIIIHH", IMAGE_FILE_MACHINE_AMD64, 1, 0, symbol_offset, 1, 0, 0)
    out += struct.pack(
        "<8sIIIIIIHHI", b".rsrc", 0, 0, len(section), raw_offset, reloc_offset, 0,
        len(relocations), 0, SECTION_FLAGS,
    )
    out += section
    for offset in relocations:
        out += struct.pack("<IIH", offset, 0, IMAGE_REL_AMD64_ADDR32NB)
    # One symbol for the section itself (static), then an empty string table.
    out += struct.pack("<8sIhHBB", b".rsrc", 0, 1, 0, 3, 0)
    out += struct.pack("<I", 4)
    return out


def main():
    images = icon_pngs()
    resources = {
        RT_ICON: {i + 1: png for i, (_, png) in enumerate(images)},
        RT_GROUP_ICON: {1: group_icon(images)},
    }
    section, relocations = build_section(resources)
    with open(OUTPUT, "wb") as f:
        f.write(write_coff(section, relocations))
    print(f"wrote {OUTPUT} ({len(images)} icon sizes)")


if __name__ == "__main__":
    main()
