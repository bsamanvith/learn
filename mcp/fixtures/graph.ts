// A small fixture graph in the published shape, for `wrangler dev` and tests.
// Seven chapters across math and ML, one course, one paper, one exam.

const ch = (id: string, title: string, idea: string, area: string, minutes: number, status: string, topics: [string, string, string][]) => ({
  id,
  title,
  idea,
  level: 'core',
  status,
  minutes,
  area,
  also_in: [] as string[],
  depths: ['D1', 'D2'],
  topics: topics.map(([anchor, t, statement]) => ({ anchor, title: t, statement })),
});

const vectors = ch('math/linalg/vectors', 'Vectors and dot products', 'A vector is an arrow you can add and scale; the dot product measures alignment.', 'math/linalg', 120, 'written', [
  ['dot-product', 'The dot product', 'a·b = |a||b|cos θ.'],
  ['projection', 'Projection', 'The projection of b on a is (a·b / a·a) a.'],
]);
const matrices = ch('math/linalg/matrices', 'Matrices as maps', 'A matrix is a linear map; multiplying matrices composes maps.', 'math/linalg', 180, 'written', [
  ['linear-map', 'Linear maps', 'A map is linear when it respects addition and scaling.'],
  ['composition', 'Composition', 'AB means apply B, then A.'],
]);
const svd = ch('math/linalg/svd', 'Singular value decomposition', 'Every matrix is a rotation, a stretch and a rotation.', 'math/linalg', 240, 'draft', [
  ['definition', 'The decomposition', 'A = U Σ Vᵀ with U, V orthogonal and Σ diagonal, non-negative.'],
  ['eckart-young', 'Best low-rank approximation', 'Truncating the SVD gives the best rank-k approximation in Frobenius norm.'],
]);
const probability = ch('math/probability/basics', 'Probability basics', 'Probability is a measure of belief that adds up to one.', 'math/probability', 150, 'written', [
  ['axioms', 'The axioms', 'P(Ω) = 1, P ≥ 0, and P adds over disjoint events.'],
  ['bayes', "Bayes' rule", 'P(A|B) = P(B|A) P(A) / P(B).'],
]);
const regression = ch('ml/regression/linear', 'Linear regression', 'Fit a line by minimising squared error.', 'ml/regression', 200, 'reviewed', [
  ['least-squares', 'Least squares', 'The normal equations XᵀX w = Xᵀy give the minimiser.'],
  ['why-squared', 'Why squared error', 'Squared error is the Gaussian log-likelihood.'],
]);
const backprop = ch('ml/nn/backprop', 'Backpropagation', 'The chain rule, applied in reverse order, computes every gradient in one pass.', 'ml/nn', 240, 'written', [
  ['chain-rule', 'Chain rule on graphs', 'Gradients multiply along paths and add across them.'],
]);
const attention = ch('ml/llm/attention', 'Attention', 'Attention is a soft lookup: queries score keys, and the scores mix values.', 'ml/llm', 300, 'stub', [
  ['scaled-dot', 'Scaled dot-product attention', 'softmax(QKᵀ/√d) V.'],
  ['why-sqrt-d', 'Why divide by √d', 'Dot products of random d-vectors have variance d.'],
]);

const all = [vectors, matrices, svd, probability, regression, backprop, attention];

const checks: Record<string, { id: string; topic: string; q: string; a: string }[]> = {
  'math/linalg/vectors': [
    { id: 'math/linalg/vectors#dot-product/1', topic: 'dot-product', q: 'What is a·b when a and b are perpendicular?', a: '0' },
    { id: 'math/linalg/vectors#projection/1', topic: 'projection', q: 'Write the projection of b onto a.', a: '(a·b / a·a) a' },
  ],
  'ml/llm/attention': [
    { id: 'ml/llm/attention#scaled-dot/1', topic: 'scaled-dot', q: 'Write scaled dot-product attention.', a: 'softmax(QKᵀ/√d) V' },
    { id: 'ml/llm/attention#why-sqrt-d/1', topic: 'why-sqrt-d', q: 'Why divide the scores by √d?', a: 'To keep their variance near 1, so softmax does not saturate.' },
  ],
};

const chapters: Record<string, unknown> = {};
for (const c of all) {
  chapters[c.id] = {
    ...c,
    checks: checks[c.id] ?? [],
    references: [{ cite: 'Strang, Introduction to Linear Algebra', why: 'Standard first text' }],
    videos: [],
    fun_facts: [],
    problems: [
      { id: `${c.id}/p1`, level: 'warm-up', prompt: `A warm-up problem on ${c.title}.`, solution: 'Worked solution.' },
      { id: `${c.id}/p2`, level: 'core', prompt: `A core problem on ${c.title}.`, solution: 'Worked solution.' },
      { id: `${c.id}/p3`, level: 'hard', prompt: `A hard problem on ${c.title}.` },
    ],
    urls: { page: `https://bsamanvith.github.io/learn/${c.id}/` },
    extract: Object.fromEntries([['intro', c.idea], ...c.topics.map((t) => [t.anchor, `${t.title}. ${t.statement}`])]),
  };
}

export const fixture = {
  index: {
    version: 'fixture-1',
    subjects: [
      { id: 'math', title: 'Mathematics', colour: '#2563eb', areas: [{ id: 'math/linalg', title: 'Linear algebra', areas: [] }, { id: 'math/probability', title: 'Probability', areas: [] }] },
      {
        id: 'ml',
        title: 'Machine learning',
        colour: '#c2410c',
        areas: [
          { id: 'ml/regression', title: 'Regression', areas: [] },
          { id: 'ml/nn', title: 'Neural networks', areas: [] },
          { id: 'ml/llm', title: 'Language models', areas: [] },
        ],
      },
    ],
    courses: [
      {
        id: 'road-to-llms',
        title: 'Road to LLMs',
        goal: 'Understand a transformer language model from the maths up.',
        milestones: ['ml/regression/linear', 'ml/nn/backprop', 'ml/llm/attention'],
        strategy: 'just-in-time',
      },
    ],
    chapters: all.map((c) => ({ ...c, topics: c.topics.map(({ anchor, title }) => ({ anchor, title })) })),
    edges: [
      { from: 'math/linalg/vectors', to: 'math/linalg/matrices', type: 'requires', why: 'Matrix columns are vectors' },
      { from: 'math/linalg/matrices', to: 'math/linalg/svd', type: 'requires', why: 'SVD factors a matrix into maps' },
      { from: 'math/linalg/matrices', to: 'ml/regression/linear', type: 'requires', why: 'The normal equations are a matrix equation' },
      { from: 'math/probability/basics#bayes', to: 'ml/regression/linear#why-squared', type: 'requires', depth: 'D2', why: 'The likelihood argument needs Bayes' },
      { from: 'ml/regression/linear', to: 'ml/nn/backprop', type: 'requires', why: 'Gradient descent on a loss is the starting point' },
      { from: 'math/linalg/vectors#dot-product', to: 'ml/llm/attention#scaled-dot', type: 'requires', why: 'Scores are dot products' },
      { from: 'ml/nn/backprop', to: 'ml/llm/attention', type: 'requires', why: 'Attention layers are trained by backprop' },
      { from: 'math/linalg/svd', to: 'ml/llm/attention', type: 'helps', depth: 'D3', why: 'Low-rank views of attention matrices' },
      { from: 'math/linalg/svd#eckart-young', to: 'ml/llm/attention', type: 'applies', why: 'LoRA uses low-rank updates' },
    ],
    aliases: { 'math/linear-algebra/svd': 'math/linalg/svd' },
    papers: [{ id: 'vaswani-2017', arxiv: '1706.03762', title: 'Attention Is All You Need' }],
    exams: [{ id: 'math-linalg-1', title: 'Linear algebra, first exam', scope: 'math/linalg' }],
  },
  chapters,
  papers: {
    'vaswani-2017': {
      id: 'vaswani-2017',
      arxiv: '1706.03762',
      title: 'Attention Is All You Need',
      authors: ['Vaswani', 'Shazeer', 'Parmar', 'Uszkoreit', 'Jones', 'Gomez', 'Kaiser', 'Polosukhin'],
      year: 2017,
      summary: 'Introduces the transformer: attention only, no recurrence.',
      requires: ['ml/llm/attention', 'ml/nn/backprop'],
      url: 'https://arxiv.org/abs/1706.03762',
    },
  } as Record<string, unknown>,
  exams: {
    'math-linalg-1': {
      id: 'math-linalg-1',
      title: 'Linear algebra, first exam',
      scope: 'math/linalg',
      minutes: 45,
      blueprint: [
        { topic: 'math/linalg/vectors#dot-product', difficulty: 'medium', count: 1 },
        { topic: 'math/linalg/svd#eckart-young', difficulty: 'hard', count: 1 },
      ],
      questions: [
        { id: 'q1', topic: 'math/linalg/vectors#dot-product', difficulty: 'medium', prompt: 'Show that |a·b| ≤ |a||b|.', points: 4, rubric: '2 for using cos θ or Cauchy–Schwarz, 2 for the bound.' },
        { id: 'q2', topic: 'math/linalg/vectors#dot-product', difficulty: 'medium', prompt: 'Compute (1,2)·(3,4).', points: 1, rubric: '11.' },
        { id: 'q3', topic: 'math/linalg/svd#eckart-young', difficulty: 'hard', prompt: 'State the Eckart–Young theorem.', points: 5, rubric: '3 for the statement, 2 for naming the norm.' },
      ],
    },
  } as Record<string, unknown>,
};
