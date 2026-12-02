# Publish a course from data

The home page, Courses page and `/published-courses/` reader load a public JSON catalog when a reader opens the page. Each course links to a versioned JSON manifest. The manifest orders the lessons and references images, videos, and animation frames relative to its own URL. Lesson links include the course and lesson slugs in the query string, so direct links work on GitHub Pages.

The publisher keeps one SQLite row per published course and exports the catalog to the same S3 prefix as the manifests. SQLite lives on the publishing machine. Readers need only HTTPS read access to the objects. Course generation and publication are separate commands so you can read and edit a draft before it goes live.

## Try it locally

Use Python 3.11+ and run the commands from the repository root. The bundled **Reading the Moon** course is visible on the home page of the normal dev server. To try publishing changes, use a separate local catalog:

```sh
mkdir -p /tmp/learn-publisher
python3 tools/courses/course.py publish tools/courses/example.json \
  --db /tmp/learn-publisher/preview.sqlite --dest site/public/course-preview
PUBLIC_COURSE_CATALOG_URL=/learn/course-preview/catalog.json pnpm dev
```

Open `http://localhost:4321/learn/published-courses/`. Edit a copy of the example, change the course slug, and publish it with the same database and destination as the preview. Reload the library to see both courses. Publishing the same slug updates that course. Keep lesson slugs stable to preserve bookmarks.

## Generate a draft from a topic

Configure AWS CLI v2 with a region and permission to invoke a Bedrock model that supports Converse and an 8192-token output budget. Set `BEDROCK_MODEL_ID` to its model or inference profile ID.

```sh
python3 tools/courses/course.py generate "How parallax measures the distance to a star" \
  --model "$BEDROCK_MODEL_ID" --out /tmp/parallax.json
```

The model generates lesson prose, worked examples, retrieval questions and diagram descriptions in one request. The command checks the JSON and renders the scenes in a temporary directory before saving the draft. Review the science and visual explanations, then publish the JSON using the same command as the example. You can also author the JSON directly. [AWS CLI Converse reference](https://docs.aws.amazon.com/cli/latest/reference/bedrock-runtime/converse.html)

## Publish to S3

1. Choose a dedicated S3 prefix and one persistent SQLite database for that destination. Every publisher for that prefix must share that database. Back it up. A new empty database produces a new catalog.
2. Serve that prefix over HTTPS, directly or with a CDN. For a different origin, allow GET from your site's origin in the bucket or CDN CORS settings. Allow browser reads of the catalog, manifests, and media. Give the publisher write access to the prefix.
3. Publish the first reviewed draft. Use an existing directory outside the web root for the database.

```sh
python3 tools/courses/course.py publish /tmp/parallax.json \
  --db /path/to/publisher/catalog.sqlite --dest s3://YOUR-BUCKET/learn
```

4. Set the GitHub Actions repository variable `PUBLIC_COURSE_CATALOG_URL` to the HTTPS URL of `learn/catalog.json` and deploy the site once. For local Astro builds, set the environment variable directly. Subsequent course publications only write data. The hosted catalog replaces the bundled demonstration catalog.

The publisher uploads content-addressed media and manifests, commits the current manifest pointer to SQLite, then exports the catalog under a database write lock. Old manifest URLs stay readable. Configure a CDN to revalidate `catalog.json` and respect long-lived caching on immutable objects. If the final upload fails, regenerate the catalog from the same database:

```sh
python3 tools/courses/course.py sync \
  --db /path/to/publisher/catalog.sqlite --dest s3://YOUR-BUCKET/learn
```

## Course format

[example.json](example.json) is a complete two-lesson draft. Version 1 requires a course slug, title, summary and an ordered list of lessons. Each lesson has a unique slug, title and ordered blocks.

| Block | Fields |
| --- | --- |
| `heading`, `text` | `text` as plain text |
| `check` | `question`, `answer` displayed with a disclosure |
| `figure` | `caption`, `shapes` rendered into one SVG image |
| `animation` | `caption`, two or more ordered `frames` with their own caption and shapes. Readers can play, pause or step through frames. |
| `motion` | `caption`, `duration` in seconds and ordered `layers`. Readers can play, pause and scrub continuously. |
| `image`, `video` | `caption`, `file` relative to the draft directory. Supports PNG, JPEG, GIF, WebP, AVIF, MP4 and WebM. |

Use a 640 × 240 coordinate system for shapes. A circle takes `x`, `y` and `r`. A line takes `x1`, `y1`, `x2` and `y2`. A label takes `x`, `y` and `text`. Generated drafts use these primitives for illustrations and animations. Attach illustrations or rendered videos through file blocks when you need a different visual style.

### Add an animation without changing the reader

For continuous movement, put a `motion` block in a lesson. Each layer contains either a list of shapes or a local image `file`, such as a transparent PNG. Layers draw back to front. An image fits inside the 640 × 240 canvas and keeps its proportions.

```json
{
  "type": "motion",
  "caption": "The dot travels 240 units in four seconds at a constant speed.",
  "duration": 4,
  "layers": [{
    "shapes": [{"type": "circle", "x": 80, "y": 120, "r": 12}],
    "keyframes": [{"at": 0}, {"at": 4, "x": 240}]
  }]
}
```

Give each moving layer two or more keyframes in increasing time order, from zero to the scene duration. Set `x` and `y` for offsets in canvas units, `rotate` for clockwise degrees, `scale` for magnification and `opacity` for visibility from 0 to 1. Values interpolate linearly. An omitted value carries forward. Initially the offsets and rotation are zero, and scale and opacity are one. Rotation and scaling use the canvas centre by default. Set `originX` and `originY` on a layer to choose another pivot. Omit keyframes on layers that stay still.

The Moon example combines a fixed Earth layer with a Moon rotating around it. To change the path or pace, edit the keyframes and republish. To use an animation made in another tool, export it as MP4 or WebM and attach it with a `video` block.

Run `python3 -m unittest discover -s tools/courses` to check generation validation, media publication, motion timing, revisions and interrupted catalog writes.
