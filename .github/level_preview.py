"""Build a fresh Pages snapshot using the main branch's single-level compiler."""
import io
import os
import re
import shutil
import subprocess
import tarfile
import tempfile
from pathlib import Path

GAME = Path("games/lengmian-junman")
PREFIX = "refs/remotes/origin/codex/level-"


def git(*args):
    return subprocess.check_output(["git", *args])


def build(commit, level, destination):
    relative = Path("levels") / level
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        for folder in ("core", "platform", "characters", "engines"):
            shutil.copytree(GAME / folder, root / folder)

        # Only read regular files from the selected level. Never import branch
        # tooling, package metadata or symlinks into the compiler.
        archive = git("archive", "--format=tar", f"{commit}:{GAME / relative}")
        with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
            for member in tar:
                path = Path(member.name)
                if member.isdir():
                    continue
                if not member.isfile() or path.is_absolute() or ".." in path.parts:
                    raise ValueError("Invalid level file")
                if path.name in ("package.json", "build.mjs"):
                    continue
                target = root / relative / path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(tar.extractfile(member).read())
        if level == "upside-down-street":
            shutil.copyfile(GAME / relative / "build.mjs", root / relative / "build.mjs")
        subprocess.run(["node", "platform/levels.mjs", "preview", level], cwd=root, check=True)
        destination.mkdir(parents=True)
        shutil.copyfile(root / "output/preview" / f"{level}.html", destination / "index.html")


def main():
    site = Path("site")
    site.mkdir()
    (site / "index.html").write_text('<meta charset="utf-8"><meta name="robots" content="noindex">请从 GitHub Actions 打开单关试玩链接。')
    refs = git("for-each-ref", "--format=%(objectname) %(refname)", PREFIX + "*")
    for line in refs.decode(errors="replace").splitlines():
        commit, ref = line.split(" ", 1)
        level = ref[len(PREFIX):]
        if not re.fullmatch("[a-z][a-z0-9-]{0,39}", level):
            continue
        try:
            build(commit, level, site / "preview" / level)
        except (ValueError, subprocess.CalledProcessError, tarfile.TarError):
            print(f"::warning::跳过 {level}，请检查同名关卡目录和本地预览")
            if "GITHUB_STEP_SUMMARY" in os.environ:
                with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
                    print(f"### {level} 构建失败，本次不发布该关。", file=summary)


if __name__ == "__main__":
    main()
