import { expect, it } from "vitest";
import { checkHtmlMath } from "../lib/html-math.ts";

it("reports an HTML tag opener in inline or multiline display maths at its source line", () => {
  const source = String.raw`<p>$x<y$ and $$a
<B$$.</p><p>$a \lt b$, $x&lt;y$, $x < y$ and $x<2$.</p>`;
  expect(checkHtmlMath(source, "tour.html").map(i => i.message)).toEqual([
    expect.stringContaining('Line 1: HTML reads "<y"'),
    expect.stringContaining('Line 2: HTML reads "<B"'),
  ]);
});

it("ignores literal code, attributes, comments, scripts and escaped dollars", () => {
  const source = String.raw`<!-- $x<y$ --><pre>$x<y$</pre><code>$x<y$</code>
    <script>const s = "$x<y$";</script><span title="cost > $x<y$">\$5</span>
    <p>$x$ <em>and</em> $y$</p>`;
  expect(checkHtmlMath(source, "scene.html")).toEqual([]);
});
