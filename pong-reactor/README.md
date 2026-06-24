# Pong Reactor

Pong Reactor combines classic two-player Pong with the visual identity and national teams of the 2026 FIFA World Cup. Two players choose different teams, control full 11-player formations, and compete in a three-minute football-inspired match.

## Quick Start

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Press `Ctrl+C` to stop the server.

## Production

```bash
npm run build
npm run start
```

## Other Commands

```bash
npm run lint
```

## Features

- Local two-player Pong gameplay
- All 48 national teams from the 2026 World Cup
- Eleven moving bars per team, including a goalkeeper
- 4-4-2, 4-3-3, and 5-3-2 formations
- Instant formation changes during play
- Names from the final 2026 World Cup squads
- Automatic away colors for similar matchups
- Goal scorer and minute tracking
- Team flags and uniform-inspired player colors
- Three real minutes displayed as a 90-minute football match
- Two 90-second halves with an approximately 4.4-second half-time pause
- Goal pauses and celebration effects
- Live score, possession, and ball-touch tracking
- Final match statistics
- Responsive interface
- Right-to-left support for Arabic and Hebrew

## Supported Languages

English is selected by default. The language can only be changed from the home screen.

- English
- Spanish
- German
- French
- Italian
- Portuguese
- Japanese
- Chinese
- Hindi
- Tamil
- Arabic
- Hebrew

## Buttons and Screens

### Home

- **Language:** Opens the language menu. This button is only visible on the home screen.
- **Start Playing:** Opens team selection.
- **Credits:** Opens the credits screen.

### Credits

- **Back:** Returns to the home screen.

The screen displays a brief game guide at the top and “Pong Reactor created by quezadasergio 2026” at the bottom.

### Team Selection

Select Player 1's team first, followed by Player 2's team. Both players must use different teams. Selecting a chosen team again clears it.

- **Back:** Clears both selections and returns home.
- **Continue:** Opens the match. It remains disabled until two teams are selected.

### Match

The first selected team plays on the left. The second selected team plays on the right.

| Side | Player | Move up | Move down | Previous formation | Next formation |
| --- | --- | --- | --- | --- | --- |
| Left | Player 1 | `Q` | `A` | `W` | `S` |
| Right | Player 2 | `O` | `L` | `I` | `K` |

Both players can move at the same time. The controls accept uppercase and lowercase keys.

Each side has one goalkeeper plus defensive, midfield, and forward lines. The formation determines how the ten field players are distributed:

- 4-4-2: four defenders, four midfielders, and two forwards
- 4-3-3: four defenders, three midfielders, and three forwards
- 5-3-2: five defenders, three midfielders, and two forwards

All 11 bars move together. The entire formation stops when any player reaches a top or bottom boundary. A five-player line therefore has less movement but covers more space.

Formation changes are immediate and do not reset the score, ball, clock, possession, or touch count. A touch is recorded whenever the ball collides with any player. Side impacts and top/bottom impacts produce different rebound directions.

Each bar displays a player surname from the national team's final World Cup squad. Players are separated by larger gaps within each line. When both primary uniform colors are similar, the right team automatically switches to its away color.

The match screen is fixed to the browser viewport and cannot scroll. The pitch, score, team names, controls, and match clock remain visible together for the entire match.

The match lasts three real minutes:

- First half: 90 seconds, displayed as minutes 0–45
- Second half: 90 seconds, displayed as minutes 45–90

The clock pauses at half-time and after goals. A goal is scored when the ball passes through an opponent's formation and leaves the pitch. After every goal, both formations return to their vertically centered starting positions. The lower scoreboard displays the scorer and minute; if the final touch came from the defending team, it displays the responsible player as an own goal.

At the second-half restart, the ball returns to the center and both teams recenter vertically without changing formation. The ball travels toward the team that is leading. If the match is tied, the direction is chosen randomly.

### Statistics

The final screen displays goals, possession, ball touches, the winner or draw result, and a scoring timeline with each scorer's name and displayed match minute.

- **Replay Match:** Restarts the same teams at 0–0.
- **Finish:** Clears the teams and returns home.

Possession is the active time the ball spends in each half. A touch is counted whenever any player bar returns the ball.

The scorer is the last player from the scoring team to touch the ball before it leaves the pitch. A final touch by the defending team is recorded as an own goal. Both normal goals and own goals appear with the player's name and displayed minute in the final timeline.

## Color Palette

| Hex | Use |
| --- | --- |
| `#9C2113` | Brand red and scoring highlights |
| `#F9ECE5` | Warm cream backgrounds |
| `#014B43` | Pitch, text, and primary controls |
| `#FFD6D1` | Pink accents and shadows |
| `#099078` | Mint accents and progress |

## Technology

- Next.js 16
- React 19
- TypeScript
- CSS
- HTML Canvas
- `requestAnimationFrame`

The game runs entirely in the browser and requires no backend or database.

## Main Files

```text
app/
├── PongApp.tsx    # Screens, translations, teams, and game engine
├── playerData.ts  # Squad names and away uniform colors
├── globals.css    # Layout, palette, animation, and responsive styles
├── layout.tsx     # Metadata and root document
└── page.tsx       # Main route
```

For the full team list, detailed game flow, requirements, and device notes, see the repository-level [`README.md`](../README.md).

## Credits

Pong Reactor created by **quezadasergio**, 2026.
