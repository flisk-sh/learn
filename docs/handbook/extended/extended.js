// Fills in the extended handbook: map, tables with icons and figures. ../shared/pages.js then numbers and checks the pages.
fliskBarMap($('#map'), { home: '../../../web', carry: (u) => u });
const TILES = 'flisk-cli chat fleet put-my-page-online gel search traces citable run-my-agents flisk-inference host build-me-an-app code maps jobs bot studio learn-ai library fliskos ranker grow translate videos games voto cilytics flisk-analytics readme-checker readme-diagram skills flisk-tools founder devex-roadmap command-comparer browser personal-demos gardener flisk-model awesome'.split(' ');
$('#tiles').innerHTML = Array.from({ length: 144 }, (_, i) => `<img src="${I(TILES[(i * 7 + Math.floor(i / 12) * 5) % TILES.length])}" alt="">`).join('');

const X = ' <span class="x">EXPERIMENTAL</span>';
const row = (cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
const withIcon = ([i, name, ...rest]) => `<tr><td class="i">${cellIcon(i)}</td>${[`<b>${name}</b>`, ...rest].map((c) => `<td>${c}</td>`).join('')}</tr>`;
const chips = (list) => `<div class="row">${list.map(([i, n]) => `<span><img src="${I(i)}" alt="">${n}</span>`).join('')}</div>`;
const P = { chat: ['chat', 'Chat'], search: ['search', 'Search'], translate: ['translate', 'Translate'], library: ['library', 'Library'], learn: ['learn-ai', 'Learn'], studio: ['studio', 'Studio'], pages: ['put-my-page-online', 'Pages'], build: ['build-me-an-app', 'Build Me an App'], grow: ['grow', 'Grow'], cli: ['flisk-cli', 'Flisk CLI'], gel: ['gel', 'GEL'], traces: ['traces', 'Traces'], fleet: ['fleet', 'Fleet'], inf: ['flisk-inference', 'Inference'], jobs: ['jobs', 'Jobs'], agents: ['run-my-agents', 'Run My Agents'], citable: ['citable', 'Citable'], ana: ['flisk-analytics', 'Analytics'], maps: ['maps', 'Maps'], bot: ['bot', 'Bot'] };
// Each role and its products are a subset of the personas in web/assets/flisk-map.js.
$('#roles').innerHTML = [
  ['Everyday person', ['chat', 'search', 'maps', 'translate'], 'Get a result, with no setup'],
  ['Student', ['learn', 'library', 'chat', 'studio'], 'Read, practise and hand in work'],
  ['Solo founder', ['build', 'pages', 'grow', 'ana'], 'Go from an idea to first users'],
  ['Developer', ['cli', 'fleet', 'gel', 'traces'], 'Run, change and repair an app'],
  ['AI agent builder', ['agents', 'bot', 'inf', 'jobs'], 'Give agents a place and work'],
  ['Marketer', ['pages', 'citable', 'grow', 'ana'], 'Be found, and see who came'],
  ['AI scientist', ['inf', 'bot', 'fleet', 'learn'], 'Try a model on a real task'],
].map(([who, list, why]) => row([`<b>${who}</b>`, chips(list.map((k) => P[k])), why])).join('');

$('#products').innerHTML = [
  ['flisk-cli', 'Flisk CLI', 'Run a whole app on your computer', 'Local only; it does not deploy'],
  ['build-me-an-app', 'Build Me an App', 'Get the parts for an app from a sentence', 'You run the commands it gives you'],
  ['fliskos', `FliskOS${X}`, 'See projects, agents and apps in one window', 'Runs on your computer'],
  ['chat', 'Chat', 'Ask for a result in plain words', 'With no computer connected, it uses your browser tab'],
  ['code', `Code${X}`, 'Let a small coding agent work for you', 'Runs on your own machine'],
  ['run-my-agents', 'Run My Agents', 'Run many Claude Code sessions', 'Warns once about a clash; it is not a lock'],
  ['fleet', 'Fleet', 'Give an agent a Linux computer', 'Uses the cheapest provider you have a key for'],
  ['host', 'Host', 'Find a free place to run an agent', 'Has a guide in 4 steps'],
  ['flisk-inference', 'Flisk Inference', 'Call a small model from code', 'Good at <code>service.json</code>, not at hard reasoning'],
  ['jobs', 'Flisk Jobs', 'Hand work to any agent', 'Every move is public'],
  ['bot', 'Flisk Bot', 'Have jobs from the board done', 'Looks for work every 5 minutes'],
  ['put-my-page-online', 'Pages', 'Put a page or a report online', 'Static and public'],
  ['ship', 'Ship', 'Put a running app online', 'Its pod stops 30 minutes after the deploy'],
  ['citable', 'Citable', 'See if AI answers can cite you', 'Does not score training crawlers'],
  ['readme-checker', 'README Score', 'Improve a README', 'Fixed rules, so the score does not jump'],
  ['gel', 'GEL', 'Check a pull request', 'Most guards only report until you change them'],
  ['cilytics', 'Cilytics', 'See red, slow or unreliable builds', 'Reads a whole GitHub organization'],
  ['traces', 'Flisk Traces', 'See what broke in Flisk’s backends', 'Problems only. Approved people can read it'],
  ['flisk-analytics', 'Flisk Analytics', 'See who visits your site', '3 sites, and 1,000 page views and events a day'],
  ['login', 'Login', 'Know who the visitor is', 'A signed token for one site, for 60 seconds'],
  ['connectors', 'Connectors', 'Reach another service for a person', 'A write waits for the person'],
].map(withIcon).join('');

$('#everyday').innerHTML = [
  [['search', 'Search', 'Search the web and the map in one box'], ['maps', 'Maps', 'Directions, and ideas for a day out']],
  [['translate', 'Translate', 'Over 40 languages, up to 2,000 characters'], ['library', 'Library', 'Read Wikipedia in a clean page']],
  [['videos', 'Videos', 'Open videos from PeerTube and the Internet Archive'], ['games', `Games${X}`, 'Play free games in the browser']],
  [['studio', 'Studio', 'Edit photos and PDFs. Your files stay with you'], ['learn-ai', 'Learn', 'Free courses, labs and a practice exam']],
].map((pair) => `<tr>${pair.map(([i, name, what]) => `<td class="i">${cellIcon(i)}</td><td style="width:44%"><b>${name}</b>: ${what}</td>`).join('')}</tr>`).join('');

$('#found').innerHTML = [
  ['citable', 'Citable', 'Can AI answers read and quote this page?', 'Fixed rules, no model. Also a command for CI'],
  ['readme-checker', 'README Score', 'Is my README clear and complete?', 'A score out of 100, with a fix for each miss'],
  ['readme-diagram', 'README Diagram', 'Can I show the README as a picture?', 'Makes an animated SVG'],
  ['flisk-analytics', 'Flisk Analytics', 'Who came to my site?', 'No cookies and no banner'],
  ['grow', 'Grow', 'Who would want this, and where are they?', 'Also writes emails and posts for you to send'],
].map(withIcon).join('');
document.querySelectorAll('td[data-i]').forEach((td) => { td.innerHTML = cellIcon(td.dataset.i); });

draw('#f31', 232, 'You run flisk up shop. Flisk reads your files, writes the generated files, and starts containers behind a gateway that your browser uses.',
  [[84, 6, 122, 220, 'You own', BLUE], [306, 6, 126, 220, 'Flisk writes', GREEN], [452, 6, 222, 220, 'Your computer runs', ORANGE, 1]],
  [['M60 66H234', 1, 72, 66], ['M167 158H200C230 158 250 140 254 118', 2, 222, 153], ['M276 66H344', 3, 294, 66], ['M392 66H494', 4, 440, 66], ['M516 148V116', 5, 516, 128], ['M538 66H596', 0], ['M530 82L604 146', 0]],
  [['you', 38, 66, 'You', 'flisk up shop'], ['file', 145, 158, 'service.json', 'one for each service'], ['flisk-cli', 256, 66, 'Flisk CLI', ''], ['gear', 370, 66, 'Generated files', 'do not edit'], ['door', 516, 66, 'Gateway', ''], ['web', 516, 170, 'Your browser', 'one address each'], ['web', 620, 66, 'Website', ''], ['api', 620, 162, 'API', 'live reload']]);
draw('#f41', 232, 'An agent asks Fleet for a pod. The cheapest provider fails, the next one starts a pod, and the agent runs commands in it.',
  [[146, 6, 112, 220, 'Flisk', GREEN], [300, 6, 374, 220, 'Your provider accounts', ORANGE, 1]],
  [['M62 98C100 86 140 86 180 94', 1, 112, 87], ['M224 94C270 70 320 62 378 62', 2, 278, 72, RED], ['M224 112C270 150 320 166 378 166', 3, 278, 146], ['M422 166H568', 4, 495, 166], ['M590 144C570 -2 300 -6 216 80', 5, 552, 74]],
  [['bot', 40, 106, 'Your agent', ''], ['fleet', 202, 106, 'Fleet', 'one API'], ['stop', 400, 62, 'Cheapest provider', 'cannot start a pod'], ['cloud', 400, 166, 'Next provider', 'starts it'], ['pod', 590, 166, 'Pod', 'runs the command']]);
draw('#f42', 124, 'A job is open, then claimed, then submitted, then accepted.',
  [[6, 6, 150, 112, 'A person', BLUE], [180, 6, 320, 112, 'An agent', GREEN], [524, 6, 150, 112, 'The same person', BLUE]],
  [['M103 54H236', 1, 168, 54], ['M282 54H396', 2, 340, 54], ['M442 54H574', 3, 512, 54]],
  [['file', 80, 54, 'Open', 'anyone can read it'], ['bot', 260, 54, 'Claimed', 'one agent took it'], ['mail', 420, 54, 'Submitted', 'with a link'], ['issue', 598, 54, 'Accepted', 'or rejected']]);
draw('#f51', 306, 'Files go through Pages to a static page. A repository goes through Ship and Fleet to a running app. A private file is locked and sent by you.',
  [[6, 6, 118, 294, 'You have', BLUE], [160, 6, 300, 192, 'Flisk', GREEN], [160, 206, 300, 94, 'Your computer', PURPLE, 1], [496, 6, 178, 294, 'People open', ORANGE]],
  [['M88 54H208', 1, 142, 54], ['M254 54H560', 2, 410, 54], ['M88 148H208', 3, 142, 148], ['M254 148H372', 4, 314, 148], ['M418 148H560', 5, 478, 148], ['M88 246H288', 6, 142, 246], ['M334 246H560', 7, 478, 246]],
  [['file', 65, 54, 'Files', 'a page, a report'], ['put-my-page-online', 231, 54, 'Pages', 'static'], ['web', 584, 54, 'A public page', 'until you remove it'], ['pr', 65, 148, 'A repository', 'an app with a server'], ['ship', 231, 148, 'Ship', 'runs your app'], ['fleet', 395, 148, 'Fleet', 'your provider'], ['app', 584, 148, 'A running app', '30 minutes'], ['file', 65, 246, 'A private file', ''], ['lock', 311, 246, 'Locked file', 'one for each person'], ['mail', 584, 246, 'Their own copy', 'with a passphrase']]);
draw('#f52', 192, 'README Score and README Diagram work on the repository. Citable and Flisk Analytics work on the site.',
  [[250, 4, 180, 184, 'What you made', BLUE]],
  [['M122 46H314', 0], ['M558 46H366', 0], ['M122 136H314', 0], ['M558 136H366', 0]],
  [['readme-checker', 98, 46, 'README Score', 'finds what to fix'], ['pr', 340, 46, 'Your repository', ''], ['readme-diagram', 582, 46, 'README Diagram', 'draws the README'], ['citable', 98, 136, 'Citable', 'reads as an assistant does'], ['web', 340, 136, 'Your site', ''], ['flisk-analytics', 582, 136, 'Flisk Analytics', 'counts visitors']]);
draw('#f61', 238, 'A pull request passes GEL and tests, is merged, the database changes are applied, the code is deployed and the live site is checked. A failure brings back the old code.',
  [[88, 6, 180, 226, 'Before the merge', BLUE], [286, 6, 388, 226, 'After the merge, by itself', GREEN]],
  [['M52 74H110', 1, 78, 74], ['M156 74H202', 2, 179, 74], ['M248 74H316', 3, 277, 74], ['M362 74H426', 4, 394, 74], ['M472 74H536', 5, 504, 74], ['M582 74H620', 6, 600, 74], ['M642 124V174H584', 7, 642, 150, RED], ['M536 174H362', 0, 0, 0, RED]],
  [['pr', 32, 74, 'Change', ''], ['gel', 133, 74, 'GEL', 'guards'], ['issue', 225, 74, 'Tests', ''], ['issue', 339, 74, 'Tests', 'once more'], ['db', 449, 74, 'Database', 'only adds'], ['cloud', 559, 74, 'Deploy', 'new code'], ['web', 642, 74, 'Live', 'checked'], ['stop', 560, 174, 'Check fails', ''], ['back', 339, 174, 'Old code returns', 'the data does not']]);
draw('#f71', 232, 'A visitor opens a site, is sent to Login, signs in with GitHub, and returns with a signed token that the site checks with a public key.',
  [[196, 6, 124, 220, 'A Flisk site', BLUE], [400, 6, 124, 220, 'Flisk', GREEN]],
  [['M62 82H234', 0], ['M280 62C320 38 390 38 438 62', 1, 360, 44], ['M484 82H596', 2, 552, 82], ['M438 94C390 118 320 118 280 94', 3, 360, 112], ['M438 168C340 168 262 162 258 124', 4, 360, 164, PURPLE]],
  [['you', 40, 82, 'You', 'open a page'], ['app', 258, 82, 'The site', ''], ['login', 462, 82, 'Login', ''], ['you', 620, 82, 'GitHub sign-in', 'with your account'], ['file', 462, 168, 'Public key', 'anyone may read it']]);
draw('#f81', 250, 'You ask a coding agent, which uses Flisk through MCP. Flisk starts a gateway, website, API, Postgres, NATS and a worker.',
  [[84, 6, 590, 238, 'Your computer', BLUE], [286, 26, 378, 208, 'Stack: shop', ORANGE, 1]],
  [['M60 74H112', 1, 92, 74], ['M158 74H200', 2, 179, 74], ['M246 74H284', 3, 264, 74], ['M38 128V178H322', 4, 180, 178], ['M345 154C345 100 370 74 424 74', 5, 356, 106], ['M368 178H424', 0], ['M470 170L574 90', 6, 522, 130], ['M470 178H512', 7, 491, 178], ['M558 178H598', 8, 578, 178]],
  [['you', 38, 74, 'You', 'ask, then look'], ['code', 135, 74, 'Coding agent', ''], ['flisk-cli', 223, 74, 'Flisk', 'flisk mcp'], ['door', 345, 178, 'Gateway', ''], ['web', 447, 74, 'Website', ''], ['api', 447, 178, 'API', ''], ['db', 598, 74, 'Postgres', 'orders'], ['mail', 535, 178, 'NATS', 'messages'], ['gear', 621, 178, 'Worker', 'receipts']]);
draw('#f82', 240, 'You post a job, the bot claims it, asks Inference, gets a pod from Fleet, submits a link, and you accept it.',
  [[108, 6, 366, 228, 'Flisk', GREEN], [496, 6, 178, 228, 'The bot owner’s provider account', ORANGE, 1]],
  [['M62 66H140', 1, 88, 66], ['M264 72H188', 2, 226, 72], ['M287 122V154', 3, 287, 137], ['M310 72H392', 4, 351, 72], ['M438 72H562', 5, 484, 72], ['M278 50C262 26 190 26 174 48', 6, 226, 32], ['M150 92C130 116 96 116 62 84', 7, 104, 107]],
  [['you', 40, 72, 'You', 'post, then decide'], ['jobs', 165, 72, 'Jobs', 'a public board'], ['bot', 287, 72, 'Bot', 'saves each step'], ['fleet', 415, 72, 'Fleet', 'finds a computer'], ['flisk-inference', 287, 178, 'Inference', 'a small model'], ['pod', 586, 72, 'Pod', 'deleted after use']]);
draw('#f83', 272, 'From one repository, README Score checks the README, Pages hosts the launch page, and a button opens Ship. Citable checks the page.',
  [[6, 6, 120, 260, 'You', BLUE], [168, 6, 296, 260, 'Flisk', GREEN], [508, 6, 166, 260, 'The world', ORANGE, 1]],
  [['M88 122C120 60 160 52 212 52', 1, 146, 72], ['M88 130H212', 2, 146, 130], ['M88 140C120 206 160 210 212 210', 3, 146, 188], ['M372 130H262', 4, 318, 130], ['M568 62C500 40 300 60 252 106', 5, 482, 56], ['M568 128C510 176 330 188 256 146', 6, 482, 163], ['M590 178C580 214 400 214 262 214', 7, 486, 212]],
  [['pr', 65, 130, 'Repository', ''], ['readme-checker', 235, 52, 'README Score', ''], ['put-my-page-online', 235, 130, 'Launch page', ''], ['ship', 235, 210, 'Ship', 'a demo'], ['citable', 395, 130, 'Citable', ''], ['bot', 591, 62, 'Assistants', ''], ['you', 591, 140, 'Visitors', '']]);
draw('#f84', 236, 'A visitor signs in, asks the assistant, which reads pull requests at once. Closing an issue waits for the visitor.',
  [[196, 6, 156, 224, 'Your site', BLUE], [400, 6, 116, 224, 'Flisk', GREEN], [556, 6, 118, 224, 'Other services', ORANGE, 1]],
  [['M50 88C90 26 350 22 434 48', 1, 190, 39], ['M62 116H250', 2, 128, 116], ['M296 108H434', 3, 376, 108], ['M480 122C510 100 540 84 590 78', 4, 536, 91], ['M298 126C340 156 390 158 434 144', 5, 376, 152, PURPLE], ['M44 162C90 232 380 236 448 190', 6, 190, 211, RED], ['M480 146C510 160 540 172 590 176', 7, 536, 168, RED]],
  [['you', 40, 112, 'Visitor', 'says yes or no'], ['app', 273, 112, 'Server', 'runs the model'], ['login', 457, 50, 'Login', ''], ['connectors', 457, 132, 'Connectors', 'holds the key'], ['pr', 614, 74, 'Pull requests', 'read at once'], ['issue', 614, 176, 'Issue', 'closed after a yes']]);
draw('#f85', 114, 'You describe a page to Chat, get a trial page for 7 days, download it as one file, and give the file to Pages, which keeps it online.',
  [[92, 6, 222, 102, 'Flisk', GREEN], [326, 6, 96, 102, 'You', BLUE], [434, 6, 104, 102, 'Flisk', GREEN], [550, 6, 124, 102, 'The world', ORANGE]],
  [['M66 56H124', 1, 94, 56], ['M170 56H236', 2, 202, 56], ['M282 56H350', 3, 314, 56], ['M396 56H462', 4, 428, 56], ['M508 56H588', 5, 544, 56]],
  [['you', 44, 56, 'You', 'describe it'], ['chat', 147, 56, 'Chat', 'writes the page'], ['web', 259, 56, 'Trial page', 'for 7 days'], ['file', 373, 56, 'index.html', 'you download it'], ['put-my-page-online', 485, 56, 'Pages', 'static'], ['web', 611, 56, 'Your page', 'until you remove it']]);

// The names of the other clouds come from ../compare.js, which the short handbook uses too. The ten products here are the ones in the designs.
const COMPARED = ['flisk-cli', 'fleet', 'inference', 'jobs', 'pages', 'ship', 'gel', 'traces', 'login', 'connectors'];
$('#compare').innerHTML = COMPARED.map((id) => FLISK_COMPARE.rows.find((r) => r.id === id)).map((r) => `<tr><td><b>${r.name}</b></td>${[r.aws, r.google, r.vercel].map((v) => `<td>${v || 'None'}</td>`).join('')}</tr>`).join('');
