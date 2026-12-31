// Builds everything inside a project panel: picture, tools, story and links.
const make = (tag, text, className) => { const e = document.createElement(tag); if (text) e.textContent = text; if (className) e.className = className; return e; };
const waiting = value => value?.startsWith('[');      // still in [brackets], so there is nothing real to show yet

export function tellStory(project) {
  const boxes = [], section = (heading, words) => { if (!words) return; const box = make('section'); box.append(make('h3', heading), make('p', words)); boxes.push(box); };

  if (project.picture) {
    if (waiting(project.picture)) boxes.push(make('p', project.picture, 'no-picture'));
    else { const image = make('img'); image.src = project.picture; image.alt = project.pictureText ?? ''; image.onerror = () => image.replaceWith(make('p', `Can't find ${project.picture}`, 'no-picture')); boxes.push(image); }
  }
  if (project.finished) {
    section('The problem', project.problem); section('What I built', project.built); section('Made with', project.tools);
    section('What broke', project.broke); section('What I learned', project.learned); section('How I used AI', project.ai);
  } else { section('The plan', project.plan); section('Tools', project.tools); }

  const links = make('div', '', 'links');
  for (const [address, words] of [[project.link, 'Try it'], [project.code, 'Read the code']]) {
    if (!address) continue; if (waiting(address)) { links.append(make('span', address)); continue; }
    const a = make('a', words); a.href = address; a.target = '_blank'; a.rel = 'noopener'; links.append(a);
  }
  if (links.children.length) boxes.push(links);
  return boxes;
}
