// YOUR PROJECTS. Put your best one first. Three good ones are enough.
//
// shape: what the letters turn into: chip, rocket, globe, dna, eye, city, key, lock or fingerprint
// color: [the glowing letters, the background]
// finished: true   -> shows the whole story: picture, tools, problem, what broke, links
// finished: false  -> says "in progress" and shows only your plan and the tools
//
// picture: put a picture in the "pictures" folder, then write 'pictures/my-app.png' here
// pictureText: says what is in the picture, for people who can't see it
// tools: only the ones you really used and could answer a question about
// link: where people can try it    code: where people can read the code. Both start with https://
//
// The name on the site. The words in About are in index.html.
const OWNER = 'Haris';      // Haris is made up. This is an example page.

const PROJECTS = [
  {
    title: 'Bus Buddy', shape: 'city', color: ['#ffd84a', '#7a4a00'],
    finished: true,
    summary: 'Tells you when to leave the house so you catch the bus.',
    picture: 'pictures/bus-buddy.svg',
    pictureText: 'A phone screen that says: leave in 4 minutes, bus 12 comes at 7:46',
    tools: 'Python, Flask, SQLite and a little JavaScript',
    problem: 'My bus is almost never on time. I kept standing in the rain for twenty minutes, or missing it by one.',
    built: 'A small web app. My brother and I press a button when the bus arrives, and the app learns how late it usually is on each day. Then it tells us when to start walking.',
    broke: 'For a week it told everyone to leave an hour early. The clocks had changed, and I had saved local times. Now I save every time in UTC and only convert it when I show it.',
    learned: 'Averages can lie. One very late bus ruined the whole guess, so I switched to the median. I also learned to test with strange dates, not just today.',
    ai: 'I asked Claude to explain time zones and to find holes in my tests. I wrote the prediction code myself, so I can explain every line of it.',
    link: 'https://example.com/bus-buddy',
    code: 'https://example.com/bus-buddy/code',
  },
  {
    title: 'Flashcard Duel', shape: 'chip', color: ['#6fb4ff', '#0a2f9e'],
    finished: true,
    summary: 'A two-player quiz game that makes revision less boring.',
    picture: 'pictures/flashcard-duel.svg',
    pictureText: 'A quiz question about cells, with two players on 7 and 5 points',
    tools: 'JavaScript, Node.js and WebSockets',
    problem: 'My friend and I kept saying we would revise together on calls, and then we just talked.',
    built: 'You both get the same question at the same moment, and the first right answer gets the point. We made 240 cards for biology and chemistry.',
    broke: 'The player with faster internet always won. I fixed it by timing each answer on the player\'s own computer, from the moment the question appears there.',
    learned: 'My fix made the game fair, but also easier to cheat, because the server now has to trust the players. Every choice has a cost, and I had to decide which one mattered more for two friends.',
    ai: 'Claude helped me set up the connection between two players. The rules, the scoring and the fairness fix are mine.',
    link: 'https://example.com/flashcard-duel',
    code: 'https://example.com/flashcard-duel/code',
  },
  {
    title: 'Plant Alarm', shape: 'dna', color: ['#c8ff4d', '#2f5a00'],
    finished: false,
    summary: 'A sensor that complains when my basil is thirsty.',
    plan: 'A small sensor in the soil sends a message to my phone when it gets too dry. The readings jump around a lot, so right now I am working out how to tell a dry plant from a noisy sensor.',
    tools: 'Arduino, C++ and a soil moisture sensor',
  },
];
