import { load, save } from "../scripts/progress";

type Entry = { slug: string; title: string; summary: string; manifest: string; lessonCount: number };
type Scene = { caption: string; src: string };
type Pose = { at: number; x: number; y: number; rotate: number; scale: number; opacity: number };
type MotionLayer = { src: string; originX: number; originY: number; keyframes?: Pose[] };
type Block = (
  | { type: "heading" | "text"; text: string }
  | { type: "image" | "video"; src: string; caption: string }
  | { type: "animation"; caption: string; frames: Scene[] }
  | { type: "motion"; caption: string; duration: number; layers: MotionLayer[] }
  | { type: "check"; question: string; answer: string }
);
type Lesson = { slug: string; title: string; blocks: Block[] };
type Course = { version: number; slug: string; title: string; summary: string; lessons: Lesson[] };

const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, style?: string) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (style) node.className = style;
  return node;
}

async function json(url: URL, cache: RequestCache = "default") {
  const response = await fetch(url, { cache, credentials: "omit" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function link(reader: string, course: string, lesson?: string) {
  const url = new URL(reader, document.baseURI);
  url.searchParams.set("course", course);
  if (lesson) url.searchParams.set("lesson", lesson);
  return url.href;
}

function asset(src: string, manifest: URL) {
  if (!/^assets\/[a-f0-9]{64}\.(svg|png|jpe?g|webp|gif|avif|mp4|webm)$/.test(src)) {
    throw new Error("Invalid media path");
  }
  return new URL(src, manifest).href;
}

function animation(block: Extract<Block, { type: "animation" }>, manifest: URL) {
  const frames = block.frames.map(frame => ({ ...frame, src: asset(frame.src, manifest) }));
  if (frames.length < 2) throw new Error("Missing animation frames");
  const figure = element("figure");
  const caption = element("figcaption", block.caption);
  const image = element("img");
  const detail = element("p");
  const controls = element("div", undefined, "course-controls");
  const previous = element("button", "Previous frame", "btn");
  const play = element("button", "Play", "btn");
  const next = element("button", "Next frame", "btn");
  let index = 0;
  let timer: number | undefined;
  function stop() {
    window.clearInterval(timer);
    timer = undefined;
    play.textContent = "Play";
  }
  function show(n: number) {
    index = n;
    image.src = frames[n].src;
    image.alt = frames[n].caption;
    detail.textContent = `${n + 1} / ${frames.length} · ${frames[n].caption}`;
    previous.disabled = n === 0;
    next.disabled = n === frames.length - 1;
    if (next.disabled) stop();
  }
  previous.onclick = () => { stop(); show(index - 1); };
  next.onclick = () => { stop(); show(index + 1); };
  play.onclick = () => {
    if (timer !== undefined) return stop();
    if (index === frames.length - 1) show(0);
    play.textContent = "Pause";
    timer = window.setInterval(() => show(index + 1), 2000);
  };
  window.addEventListener("pagehide", stop);
  controls.append(previous, play, next);
  show(0);
  figure.append(caption, image, detail, controls);
  return figure;
}

function motion(block: Extract<Block, { type: "motion" }>, manifest: URL) {
  const figure = element("figure");
  const stage = element("div", undefined, "motion-stage");
  stage.setAttribute("role", "img");
  stage.setAttribute("aria-label", block.caption);
  const effects: Animation[] = [];
  for (const layer of block.layers) {
    const image = element("img");
    image.src = asset(layer.src, manifest);
    image.alt = "";
    stage.append(image);
    if (!layer.keyframes) continue;
    image.style.transformOrigin = `${100 * layer.originX / 640}% ${100 * layer.originY / 240}%`;
    const frames = layer.keyframes.map(p => ({
      offset: p.at / block.duration, opacity: p.opacity,
      transform: `translate(${100 * p.x / 640}%, ${100 * p.y / 240}%) rotate(${p.rotate}deg) scale(${p.scale})`,
    }));
    // Seek all layers on one clock so scrubbing and playback show the same pose.
    effects.push(new Animation(new KeyframeEffect(image, frames, { duration: block.duration * 1000, fill: "both" })));
  }

  const controls = element("div", undefined, "course-controls");
  const play = element("button", "Play", "btn");
  const scrub = element("input");
  scrub.type = "range";
  scrub.min = "0";
  scrub.max = "1000";
  scrub.setAttribute("aria-label", "Animation position");
  const time = element("span");
  let position = 0;
  let request: number | undefined;
  function show(seconds: number) {
    position = seconds;
    for (const effect of effects) effect.currentTime = seconds * 1000;
    scrub.value = String(Math.round(1000 * seconds / block.duration));
    time.textContent = `${seconds.toFixed(1)} / ${block.duration} s`;
    scrub.setAttribute("aria-valuetext", `${seconds.toFixed(1)} of ${block.duration} seconds`);
  }
  function pause() {
    if (request !== undefined) cancelAnimationFrame(request);
    request = undefined;
    play.textContent = "Play";
  }
  play.onclick = () => {
    if (request !== undefined) return pause();
    if (position >= block.duration) show(0);
    const start = performance.now() - position * 1000;
    play.textContent = "Pause";
    function tick(now: number) {
      show(Math.min(block.duration, Math.max(0, (now - start) / 1000)));
      if (position >= block.duration) pause();
      else request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
  };
  scrub.oninput = () => { pause(); show(scrub.valueAsNumber * block.duration / 1000); };
  window.addEventListener("pagehide", pause);
  show(0);
  controls.append(play, scrub, time);
  figure.append(stage, element("figcaption", block.caption), controls);
  return figure;
}

function renderBlock(block: Block, manifest: URL) {
  switch (block.type) {
    case "text": return element("p", block.text);
    case "heading": return element("h2", block.text);
    case "check": {
      const details = element("details");
      details.append(element("summary", block.question), element("p", block.answer));
      return details;
    }
    case "image":
    case "video": {
      const figure = element("figure");
      const media = element(block.type === "video" ? "video" : "img");
      media.src = asset(block.src, manifest);
      if (media instanceof HTMLVideoElement) {
        media.controls = true;
        media.preload = "metadata";
        media.setAttribute("aria-label", block.caption);
      } else {
        media.alt = block.caption;
        media.loading = "lazy";
      }
      figure.append(media, element("figcaption", block.caption));
      return figure;
    }
    case "animation": return animation(block, manifest);
    case "motion": return motion(block, manifest);
    default: throw new Error("Unknown lesson block");
  }
}

function cards(entries: Entry[], reader: string) {
  const grid = element("div", undefined, "subject-grid");
  for (const entry of entries) {
    const card = element("a", undefined, "subject-card live");
    card.href = link(reader, entry.slug);
    card.append(element("span", entry.title, "t"), element("span", entry.summary, "tag"),
      element("span", `${entry.lessonCount} ${entry.lessonCount === 1 ? "lesson" : "lessons"}`, "stats"));
    grid.append(card);
  }
  return grid;
}

function lessonLink(reader: string, course: Course, lesson: Lesson, label: string) {
  const anchor = element("a", label, "btn");
  anchor.href = link(reader, course.slug, lesson.slug);
  return anchor;
}

function renderCourse(course: Course, reader: string, manifest: URL, key: string | null) {
  const article = element("article", undefined, "prose course-prose");
  const back = element("a", key ? course.title : "All courses");
  back.href = key ? link(reader, course.slug) : reader;
  article.append(back);
  if (key === null) {
    document.title = course.title;
    const list = element("ol");
    for (const lesson of course.lessons) {
      const item = element("li");
      const a = element("a", lesson.title);
      a.href = link(reader, course.slug, lesson.slug);
      item.append(a);
      list.append(item);
    }
    article.append(element("h1", course.title), element("p", course.summary), list);
    return article;
  }
  const index = course.lessons.findIndex(lesson => lesson.slug === key);
  if (index === -1) {
    article.append(element("h1", "Lesson not found"));
    return article;
  }
  const lesson = course.lessons[index];
  document.title = `${lesson.title} · ${course.title}`;
  article.append(element("h1", lesson.title), ...lesson.blocks.map(b => renderBlock(b, manifest)));
  const nav = element("nav", undefined, "course-controls");
  nav.setAttribute("aria-label", "Lessons");
  if (index > 0) nav.append(lessonLink(reader, course, course.lessons[index - 1], "← Previous lesson"));
  if (index + 1 < course.lessons.length) nav.append(lessonLink(reader, course, course.lessons[index + 1], "Next lesson →"));
  article.append(nav);
  const progress = load();
  progress.last = { id: `published-courses/${course.slug}/${key}`, href: link(reader, course.slug, key),
    title: lesson.title, subject: course.title, at: Date.now() };
  save(progress);
  return article;
}

export async function loadLibrary(root: HTMLElement) {
  const reader = root.dataset.reader!;
  const home = root.hasAttribute("data-home");
  try {
    const catalog = new URL(root.dataset.catalog!, document.baseURI);
    const data = await json(catalog, "no-cache");
    if (data.version !== 1 || !Array.isArray(data.courses)) throw new Error("Invalid catalog");
    const entries: Entry[] = data.courses;
    for (const entry of entries) {
      const parts = entry.manifest.split("/");
      if (!validSlug.test(entry.slug) || parts.length !== 3 || parts[0] !== "courses"
          || parts[1] !== entry.slug || !/^[a-f0-9]{64}\.json$/.test(parts[2])) {
        throw new Error("Invalid catalog entry");
      }
    }
    const params = new URLSearchParams(location.search);
    const key = home ? null : params.get("course");
    if (key === null) {
      if (!home || entries.length) {
        root.replaceChildren(element(home ? "h2" : "h1", "Published courses", home ? "section-label" : undefined),
          entries.length ? cards(entries, reader) : element("p", "No courses have been published yet."));
      }
      return;
    }
    const entry = entries.find(c => c.slug === key);
    if (!entry) {
      const back = element("a", "Browse courses");
      back.href = reader;
      root.replaceChildren(element("h1", "Course not found"), back);
      return;
    }
    const manifest = new URL(entry.manifest, catalog);
    const course: Course = await json(manifest);
    if (course.version !== 1 || course.slug !== key || !course.lessons?.length) throw new Error("Invalid course");
    root.replaceChildren(renderCourse(course, reader, manifest, params.get("lesson")));
  } catch {
    root.replaceChildren(element("p", "The course library could not be loaded. Please try again."));
  }
}
