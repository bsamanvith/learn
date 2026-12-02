"""Generate a draft, publish a course, or regenerate the public catalog."""
import argparse
import json
import mimetypes
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
from contextlib import closing
from pathlib import Path

from packs import compile_course

EXAMPLE = Path(__file__).with_name("example.json")


def generate(topic, model, output):
    if output.exists():
        raise ValueError(f"Choose a new draft path: {output} already exists")
    example = EXAMPLE.read_text()
    prompt = f"""Design a short science course about the following topic: {topic}
Return one version 1 JSON object, using the structure in the example. Use lowercase
hyphenated slugs. Write coherent lessons ordered from intuition to application, a
worked example and retrieval checks with reasoned answers. Include a figure and
an animation that explain the topic. Use a motion block for continuous movement,
or an animation block with captioned frames for discrete stages. In motion blocks
give each moving layer ordered keyframes from time zero to duration in seconds.
Each keyframe may specify x and y offsets, rotation in degrees (rotate), scale and
opacity. Omitted properties carry forward. Draw each scene on a 640 by 240
canvas with circles, lines and labels as in the example. Give every scene a useful
text description. You may also use heading blocks with a text field. Use only these
data blocks. Return JSON with no Markdown fences. Example:
{example}"""
    response = subprocess.check_output([
        "aws", "bedrock-runtime", "converse", "--model-id", model, "--messages",
        json.dumps([{"role": "user", "content": [{"text": prompt}]}]),
        "--inference-config", '{"maxTokens":8192}', "--output", "json", "--no-cli-pager",
    ])
    message = json.loads(response)
    if message.get("stopReason") != "end_turn":
        raise ValueError(f"Generation stopped: {message.get('stopReason')}")
    draft = json.loads("".join(part.get("text", "") for part in message["output"]["message"]["content"]))
    with tempfile.TemporaryDirectory() as tmp:
        compile_course(draft, None, Path(tmp))
    kinds = {block["type"] for lesson in draft["lessons"] for block in lesson["blocks"]}
    if not {"text", "check", "figure"} <= kinds or not kinds.intersection({"animation", "motion"}):
        raise ValueError("Generated draft must include lesson text, a retrieval check, a figure and an animation")
    with output.open("x", encoding="utf-8") as f:
        json.dump(draft, f, indent=2, ensure_ascii=False)
        f.write("\n")


def put(file, dest, key, mutable=False):
    if dest.startswith("s3://"):
        subprocess.run(["aws", "s3", "cp", str(file), f"{dest}/{key}", "--only-show-errors",
                        "--content-type", mimetypes.guess_type(key)[0] or "application/octet-stream",
                        "--cache-control", "no-cache" if mutable else "public,max-age=31536000,immutable"],
                       check=True)
    else:
        target = Path(dest) / key
        target.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as temp:
            try:
                with file.open("rb") as src:
                    shutil.copyfileobj(src, temp)
                temp.close()
                os.chmod(temp.name, 0o644)
                os.replace(temp.name, target)
            finally:
                Path(temp.name).unlink(missing_ok=True)


def publish(db, dest, source):
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp)
        if source:
            row = compile_course(json.loads(source.read_text()), source.resolve().parent, out)
            # Readers discover the manifest only after every object exists.
            for file in sorted(out.rglob("*")):
                if file.is_file():
                    put(file, dest, f"courses/{row['slug']}/{file.relative_to(out).as_posix()}")
            with db:
                db.execute("INSERT OR REPLACE INTO courses VALUES (?, ?)", (row["slug"], json.dumps(row)))

        # Serialize snapshot writes across publishers using the same database.
        # Commit the course first so a failed catalog upload can be retried with sync.
        with db:
            db.execute("BEGIN IMMEDIATE")
            rows = db.execute("SELECT entry FROM courses ORDER BY slug")
            catalog = {"version": 1, "courses": [json.loads(entry) for entry, in rows]}
            file = out / "catalog.json"
            file.write_text(json.dumps(catalog, ensure_ascii=False))
            put(file, dest, "catalog.json", mutable=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    gen = commands.add_parser("generate", help="Draft lesson text and visual scenes with Amazon Bedrock")
    gen.add_argument("topic")
    gen.add_argument("--model", required=True)
    gen.add_argument("--out", type=Path, required=True)
    for cmd in ("publish", "sync"):
        p = commands.add_parser(cmd, help="Publish a draft" if cmd == "publish" else "Re-export the SQLite catalog")
        if cmd == "publish":
            p.add_argument("draft", type=Path)
        p.add_argument("--db", required=True, type=Path)
        p.add_argument("--dest", required=True, help="Dedicated s3://bucket/prefix or local directory")
    args = parser.parse_args()
    if args.command == "generate":
        generate(args.topic, args.model, args.out)
        return
    dest = args.dest.rstrip("/") if args.dest.startswith("s3://") else str(Path(args.dest).resolve())
    if not dest.startswith("s3://") and args.db.resolve().is_relative_to(Path(dest)):
        parser.error("Keep the publisher database outside the public directory")
    if args.command == "sync" and not args.db.is_file():
        parser.error("sync requires an existing publisher database")
    with closing(sqlite3.connect(args.db, timeout=60)) as db:
        db.execute("CREATE TABLE IF NOT EXISTS courses (slug TEXT PRIMARY KEY, entry TEXT NOT NULL)")
        # One authoritative catalog per database and destination.
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS destination (id INTEGER PRIMARY KEY, url TEXT NOT NULL)")
            db.execute("INSERT OR IGNORE INTO destination VALUES (1, ?)", (dest,))
            if db.execute("SELECT url FROM destination WHERE id=1").fetchone()[0] != dest:
                raise ValueError("This database belongs to a different publication destination")
        publish(db, dest, getattr(args, "draft", None))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, sqlite3.Error, subprocess.CalledProcessError) as exc:
        sys.exit(f"Course command failed: {exc}")
