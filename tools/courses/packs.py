"""Compile a declarative course into a manifest and content-addressed media."""
import hashlib
import html
import json
import math
import re
import shutil
from pathlib import Path

IMAGE = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"}
VIDEO = {".mp4", ".webm"}


def string(obj, key):
    value = obj.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected nonempty text in {key}")
    return value


def slug(obj):
    value = string(obj, "slug")
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", value):
        raise ValueError(f"Invalid slug: {value}")
    return value


def items(obj, key, minimum=1):
    values = obj.get(key)
    if not isinstance(values, list) or len(values) < minimum or not all(isinstance(v, dict) for v in values):
        raise ValueError(f"Expected at least {minimum} object(s) in {key}")
    return values


def coordinate(shape, key, limit, lower=0, *, default=None):
    value = shape.get(key, default)
    if type(value) not in (int, float) or not lower <= value <= limit or not math.isfinite(value):
        raise ValueError(f"{key} must be between {lower} and {limit}")
    return value


def draw(shape):
    kind = string(shape, "type")
    if kind == "circle":
        x, y = coordinate(shape, "x", 640), coordinate(shape, "y", 240)
        radius = coordinate(shape, "r", 240, 1)
        return f'<circle cx="{x}" cy="{y}" r="{radius}" fill="#cc7044" stroke="#713b21" stroke-width="2"/>'
    if kind == "line":
        x1, x2 = coordinate(shape, "x1", 640), coordinate(shape, "x2", 640)
        y1, y2 = coordinate(shape, "y1", 240), coordinate(shape, "y2", 240)
        return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#38475e" stroke-width="3"/>'
    if kind == "label":
        x, y = coordinate(shape, "x", 640), coordinate(shape, "y", 240)
        label = html.escape(string(shape, "text"))
        return f'<text x="{x}" y="{y}" font-family="sans-serif" font-size="20" fill="#202c39">{label}</text>'
    raise ValueError(f"Unsupported shape: {kind}")


def scene_image(scene, assets, *, transparent=False):
    parts = [draw(shape) for shape in items(scene, "shapes")]
    background = '' if transparent else '<rect width="640" height="240" fill="#faf6ed"/>'
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240">'
           + background + "".join(parts) + "</svg>").encode()
    file = assets / (hashlib.sha256(svg).hexdigest() + ".svg")
    file.write_bytes(svg)
    return f"assets/{file.name}"


def figure(scene, assets):
    return {"src": scene_image(scene, assets), "caption": string(scene, "caption")}


def media_src(name, allowed, source, assets):
    file = (source / name).resolve()
    if Path(name).is_absolute() or not file.is_relative_to(source) or file.suffix.lower() not in allowed:
        raise ValueError(f"Invalid media file: {name}")
    # Hash the snapshot we actually upload, even if the source is being edited.
    snapshot = assets / "upload.tmp"
    shutil.copyfile(file, snapshot)
    with snapshot.open("rb") as stream:
        digest = hashlib.file_digest(stream, "sha256").hexdigest()
    target = assets / (digest + file.suffix.lower())
    snapshot.replace(target)
    return f"assets/{target.name}"


def motion_layer(layer, duration, source, assets):
    if "file" in layer:
        if source is None or "shapes" in layer:
            raise ValueError("An attached motion layer needs a local image file only")
        src = media_src(string(layer, "file"), IMAGE, source, assets)
    else:
        src = scene_image(layer, assets, transparent=True)
    result = {"src": src, "originX": coordinate(layer, "originX", 640, default=320),
              "originY": coordinate(layer, "originY", 240, default=120)}
    if "keyframes" in layer:
        frames = []
        pose = {"x": 0, "y": 0, "rotate": 0, "scale": 1, "opacity": 1}
        for key in items(layer, "keyframes", 2):
            if key.keys() - {"at", *pose}:
                raise ValueError("Unknown motion keyframe property")
            at = coordinate(key, "at", duration)
            if frames and at <= frames[-1]["at"]:
                raise ValueError("Motion keyframe times must increase")
            for field in pose:
                if field in key:
                    value = key[field]
                    if type(value) not in (int, float) or not math.isfinite(value):
                        raise ValueError(f"Invalid motion {field}")
                    pose[field] = value
            if pose["scale"] < 0 or not 0 <= pose["opacity"] <= 1:
                raise ValueError("Motion scale must be nonnegative and opacity between 0 and 1")
            frames.append({"at": at, **pose})
        if frames[0]["at"] != 0 or frames[-1]["at"] != duration:
            raise ValueError("Motion keyframes must start at zero and end at the duration")
        result["keyframes"] = frames
    return result


def compile_block(block, source, assets):
    kind = string(block, "type")
    if kind in {"text", "heading"}:
        return {"type": kind, "text": string(block, "text")}
    if kind == "check":
        return {"type": kind, "question": string(block, "question"), "answer": string(block, "answer")}
    if kind == "figure":
        return {"type": "image", **figure(block, assets)}
    if kind == "animation":
        return {"type": kind, "caption": string(block, "caption"),
                "frames": [figure(frame, assets) for frame in items(block, "frames", 2)]}
    if kind == "motion":
        duration = coordinate(block, "duration", 3600, 0.01)
        layers = [motion_layer(layer, duration, source, assets) for layer in items(block, "layers")]
        if not any("keyframes" in layer for layer in layers):
            raise ValueError("A motion scene needs at least one animated layer")
        return {"type": kind, "caption": string(block, "caption"), "duration": duration, "layers": layers}
    if kind in {"image", "video"} and source is not None:
        src = media_src(string(block, "file"), IMAGE if kind == "image" else VIDEO, source, assets)
        return {"type": kind, "src": src, "caption": string(block, "caption")}
    raise ValueError(f"Unsupported block: {kind}")


def compile_course(draft, source: Path | None, out: Path):
    if not isinstance(draft, dict) or type(draft.get("version")) is not int or draft["version"] != 1:
        raise ValueError("Expected course format version 1")
    course = {"version": 1, "slug": slug(draft), "title": string(draft, "title"),
              "summary": string(draft, "summary"), "lessons": []}
    assets = out / "assets"
    assets.mkdir(parents=True)
    seen = set()
    for lesson in items(draft, "lessons"):
        key = slug(lesson)
        if key in seen:
            raise ValueError(f"Duplicate lesson slug: {key}")
        seen.add(key)
        blocks = [compile_block(b, source, assets) for b in items(lesson, "blocks")]
        course["lessons"].append({"slug": key, "title": string(lesson, "title"), "blocks": blocks})
    data = json.dumps(course, ensure_ascii=False, separators=(",", ":")).encode()
    name = hashlib.sha256(data).hexdigest() + ".json"
    (out / name).write_bytes(data)
    return {k: course[k] for k in ("slug", "title", "summary")} | {
        "manifest": f"courses/{course['slug']}/{name}", "lessonCount": len(seen)}
