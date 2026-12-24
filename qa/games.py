"""Run game checks from the repository root, using the PR merge commit in CI."""
from pathlib import Path
import re
import subprocess
import sys
import zipfile

GAMES = {
    "lengmian-junman": ("output/release/junman.zip", "poster.jpg"),
    "bite-five": ("bite-five.zip", "poster.png"),
}


def affected(paths):
    selected = set()
    for path in paths:
        parts = path.split("/", 2)
        if len(parts) != 3 or parts[0] != "games" or parts[1] not in GAMES:
            return set(GAMES)
        selected.add(parts[1])
    return selected


def check(slug, doctor):
    folder = Path("games") / slug
    package, poster = GAMES[slug]
    print(f"Checking {slug}", flush=True)
    for args in (["ci", "--ignore-scripts"], ["run", "build"], ["test"]):
        subprocess.run(["npm", *args], cwd=folder, check=True)
    subprocess.run([sys.executable, "-I", doctor, package, "--require-root-index",
                    "--poster", poster, "--slug", slug], cwd=folder, check=True)
    with zipfile.ZipFile(folder / package) as archive:
        files = archive.namelist()
        if len(files) != len(set(files)) or len(files) > 100:
            raise ValueError(f"{slug}: duplicate or excessive files")
        for path in files:
            if path == "index.html":
                continue
            if slug == "bite-five" or not re.fullmatch(r"(?:[a-z]+\.[0-9a-f]{10}\.webp|level-[a-z][a-z0-9-]{0,39}\.[0-9a-f]{10}\.js)", path):
                raise ValueError(f"{slug}: unexpected file {path}")


if __name__ == "__main__":
    doctor = Path(sys.argv[1]).resolve(strict=True)
    # --no-renames includes both games when a file moves between them.
    diff = subprocess.check_output(["git", "diff", "--name-only", "--no-renames",
                                    "-z", "HEAD^1", "HEAD"])
    paths = diff.decode().rstrip("\0").split("\0")
    prefix = "games/lengmian-junman/"
    areas = set()
    for path in paths:
        if path.startswith(prefix):
            parts = path[len(prefix):].split("/")
            area = "/".join(parts[:2]) if parts[0] in ("levels", "characters") else "公共文件"
            areas.add(area if re.fullmatch(r"[a-z0-9/-]+", area) else "公共文件")
    if areas:
        print("冷面俊男改动范围", ", ".join(sorted(areas)), flush=True)
        if len(areas) > 1:
            print("::warning::改动涉及多个目录，请负责人核对关卡归属和公共接口。", flush=True)
    for slug in sorted(affected(paths)):
        check(slug, doctor)
