// Two sample posts that use every built-in block. Copy one as a starting point and delete what you
// don't need. The product names are placeholders: "Planner" is you (right side, green), "Spreadsheet"
// is the thing you're compared with (left side, the post's `rival` colors).

import { P, type BlogPost } from '../src';

export const EXAMPLE_POSTS: BlogPost[] = [
  {
    slug: 'comparisons/spreadsheet-vs-planner',
    category: 'Comparisons',
    title: 'Spreadsheet or planner: which one for a project plan | Example',
    description: 'Where a spreadsheet beats a planner for project plans, where it does not, and how to move a plan across.',
    heading: 'Spreadsheet vs Planner: which one fits a project plan',
    published: '2026-11-20',
    layout: 'wide',
    rival: { fill: '#1f7a4d', ink: '#fff', tint: '#dcefe5' },
    intro: [
      'A spreadsheet is the most flexible planning tool there is. Any column, any formula, and everyone already has one.',
      'Planner is narrower: a plan is a tree of steps, and each step can hold a checklist and notes.',
    ],
    blocks: [
      {
        type: 'plate',
        heading: 'A grid or a tree',
        names: ['Spreadsheet', 'Planner'],
        rows: [
          { label: 'The view', left: { art: 'page', caption: 'Rows and columns. Structure is whatever you type.' }, right: { art: 'tree', caption: 'One root, steps under it, sub-steps under those.' } },
          { label: 'What a row holds', left: { art: 'web', caption: 'Cells that can point at any other cell.' }, right: { art: 'cards', caption: 'A step holds checklists, notes and links.' } },
        ],
      },
      {
        type: 'table',
        heading: 'Side by side',
        intro: 'The same questions asked of both.',
        rivalFirst: true,
        head: ['', 'Spreadsheet', 'Planner'],
        winners: [1, 2, [1, 2], 2],
        rows: [
          ['Formulas', 'Yes', 'No'],
          ['Nested steps', 'Indent by hand', 'Built in'],
          ['Works offline', 'Yes', 'Yes'],
          ['Checklists per step', 'No', 'Yes'],
        ],
      },
      {
        type: 'callout',
        heading: 'The short answer',
        kicker: 'Planner',
        ours: true,
        text: 'is better when the plan is a tree of steps.',
        noteLabel: 'Why?',
        note: 'Each step keeps its own checklist and notes. If the plan is mostly numbers, a *spreadsheet* is the better tool.',
      },
      {
        type: 'scenarios',
        heading: 'Which one for which job',
        items: [
          { art: 'present', winner: { name: 'Spreadsheet' }, title: 'A budget with totals', body: 'Formulas and charts are what a spreadsheet is for.' },
          { art: 'checklist', winner: { name: 'Planner', ours: true }, title: 'A launch with many small tasks', body: 'Each step carries its own checklist.' },
          { art: 'grow', winner: { name: 'Planner', ours: true }, title: 'A plan that keeps growing', body: 'New steps slot in under the one they belong to.' },
        ],
      },
      {
        type: 'spreads',
        heading: 'Where your plan lives',
        spreads: [{
          left: { name: 'Spreadsheet', headline: 'A file you own', note: 'Share it, mail it, open it in any spreadsheet app.' },
          right: { name: 'Planner', headline: 'Synced to your account', points: ['On every device', 'Export any time'] },
          edge: 'even',
        }],
      },
      {
        type: 'scorecard',
        heading: 'Round by round',
        names: ['Spreadsheet', 'Planner'],
        rows: [
          { question: 'Math', left: 'Formulas everywhere', right: 'None', edge: 'left' },
          { question: 'Structure', left: 'Flat rows', right: 'A tree', edge: 'right' },
          { question: 'Sharing', left: 'Send the file', right: 'Read-only link', edge: 'even' },
        ],
        verdict: 'Pick by the shape of the plan, not by features.',
      },
      {
        type: 'crossover',
        heading: 'What comes across',
        from: { name: 'Spreadsheet', art: 'page' },
        to: { name: 'Planner', art: 'tree' },
        kept: ['Row text', 'Indent levels', 'Links'],
        dropped: ['Formulas', 'Cell colors'],
      },
      {
        type: 'manifest',
        heading: 'The packing list',
        from: { name: 'Spreadsheet', art: 'page' },
        to: { name: 'Planner', art: 'tree' },
        items: [
          { name: 'Rows', fate: 'kept' },
          { name: 'Indents', fate: 'changed', note: 'become branches' },
          { name: 'Formulas', fate: 'left' },
        ],
      },
      {
        type: 'rulings',
        heading: 'Quick rulings',
        names: ['Spreadsheet', 'Planner'],
        items: [
          { q: 'Tracking a budget?', a: 'Use the spreadsheet.', favors: 'left' },
          { q: 'Planning a trip?', a: 'Either works; the planner keeps packing lists per day.', favors: 'even' },
          { q: 'Writing a long project plan?', a: 'Use the planner.', favors: 'right' },
        ],
      },
      {
        type: 'forks',
        heading: 'If this, pick that',
        rows: [
          { situation: 'the plan is mostly numbers', pick: { name: 'Spreadsheet', art: 'page' }, why: 'Formulas do the work.' },
          { situation: 'the plan is mostly steps', pick: { name: 'Planner', ours: true, art: 'tree' }, why: 'Steps nest and carry checklists.' },
        ],
      },
      {
        type: 'triptych',
        heading: 'Three shapes of plan',
        names: ['List', 'Map', 'Tree'],
        rows: [{ label: 'The shape', cells: [{ art: 'page', caption: 'One column, top to bottom.' }, { art: 'radial', caption: 'Topics around a center.' }, { art: 'tree', caption: 'Each step under its parent.' }] }],
      },
      {
        type: 'quiz',
        heading: 'Which one fits you?',
        intro: 'Tick whatever sounds like you.',
        prompt: 'Pick at least one to see a suggestion.',
        options: [
          { text: 'My plans are mostly numbers.', leans: 'left' },
          { text: 'I need charts.', leans: 'left' },
          { text: 'My plans have steps inside steps.', leans: 'right' },
          { text: 'I want a checklist per step.', leans: 'right' },
        ],
        leftResult: 'A spreadsheet is probably the better fit.',
        rightResult: 'Planner is probably the better fit.',
        mixedResult: 'It could go either way. Try both on one real plan.',
      },
      {
        type: 'faq',
        heading: 'Questions people ask',
        items: [
          { q: 'When is a spreadsheet the better fit?', lean: { name: 'Spreadsheet' }, a: 'When the plan is numbers: budgets, forecasts, totals.' },
          { q: 'When is Planner the better fit?', lean: { name: 'Planner', ours: true }, a: 'When the plan is steps that nest.' },
          { q: 'Can I use both?', a: 'Yes. Many people keep the budget in a spreadsheet and the steps in a planner.' },
        ],
      },
    ],
    related: ['guides/plan-a-launch'],
  },
  {
    slug: 'guides/plan-a-launch',
    category: 'Guides',
    title: 'How to plan a launch in five steps | Example',
    description: 'A practical, step-by-step way to plan a product launch, with a checklist you can tick off.',
    heading: 'How to plan a launch in five steps',
    published: '2026-11-24',
    intro: ['A launch is many small jobs with a fixed date. Here is a way to plan one without losing any of them.'],
    blocks: [
      { type: 'text', heading: 'Start from the date', paragraphs: ['Write the launch date at the top. Everything else hangs under it.', 'Work backwards: what has to be true the day before?'] },
      {
        type: 'steps',
        heading: 'The five steps',
        intro: 'Tick them off as you go.',
        steps: [
          { title: 'Set the date', body: 'Pick it, write it down, tell people.' },
          { title: 'List the outcomes', body: 'What does "launched" mean? Three to five outcomes.' },
          { title: 'Break each outcome into jobs', body: 'Every job small enough to finish in a day.' },
          { title: 'Give every job an owner', body: 'One name per job.' },
          { title: 'Review weekly', body: 'Move dates, cut scope, never move the launch silently.' },
        ],
      },
      {
        type: 'panels',
        heading: 'Moving an old plan in',
        panels: [
          { title: 'Export the file', body: 'Save your old plan as Markdown.', art: 'file' },
          { title: 'Open Import', body: 'Find Import in the menu.', art: 'menu' },
          { title: 'Check the tree', body: 'Headings become branches.', art: 'tree' },
        ],
      },
      {
        type: 'compose',
        heading: 'A launch at a glance',
        parts: [
          P.row([P.stat('5', 'steps', 'leaf'), P.stat('1', 'date', 'sky'), P.stat('0', 'surprises', 'link')]),
          P.row([
            P.card([P.text('What to bring', { size: 'lg' }), P.list(['A date', 'A list of outcomes', 'Owners'], 'check')], 'paper', undefined, { grow: 2 }),
            P.card([P.pills(['Plan', { text: 'Ship', tone: 'leaf' }]), P.art('project', 'One project, many steps.')]),
          ]),
          P.tree({ text: 'Launch', tone: 'leaf', children: [
            { text: 'Announce', tone: 'sky', leaves: [{ text: 'Post' }, { text: 'Email' }] },
            { text: 'Fix first', tone: 'sky', leaves: [{ text: 'Top bugs', tag: 'NEW' }] },
          ] }),
          P.text('Read the [comparison](/blog/comparisons/spreadsheet-vs-planner) or ==highlight what matters==.'),
          P.chat([{ from: 'you', text: 'List what could go wrong on launch day.', copy: true }, { from: 'ai', list: ['Payments fail', 'Sign-up email is slow'] }]),
          P.code('# Launch\n## Announce\n- Post\n- Email', 'launch.md'),
          P.button('Start planning', '/signup'),
        ],
      },
      {
        type: 'kinds',
        heading: 'Three kinds of planning tool',
        kinds: [
          { name: 'Lists', color: 'leaf', tagline: 'One column', art: 'page', caption: 'A plain list.', body: ['Fast to write, hard to structure.'], good: 'Speed', weak: 'Nesting', apps: [{ name: 'Any notes app' }] },
          { name: 'Maps', color: 'sky', tagline: 'Around a center', art: 'radial', caption: 'Topics around a center.', body: ['Good for brainstorming.'], good: 'Seeing everything', weak: 'Order', apps: [{ name: 'A whiteboard' }] },
          { name: 'Trees', color: 'link', tagline: 'Steps in steps', art: 'tree', caption: 'Each step under its parent.', body: ['Good for plans that grow.'], good: 'Structure', weak: 'Free layout', apps: [{ name: 'Planner', href: '/' }] },
        ],
      },
      {
        type: 'compare',
        heading: 'Two ways to run the week',
        intro: 'Both work; pick one and stick with it.',
        cards: [
          { title: 'Weekly review', lead: 'One hour on Friday.', points: ['Move dates', 'Cut scope'] },
          { title: 'Daily check-in', lead: 'Five minutes every morning.', points: ['Today only', 'Blockers first'] },
        ],
      },
    ],
    related: ['comparisons/spreadsheet-vs-planner'],
  },
];
