# Pong Reactor

Pong Reactor combines classic two-player Pong with the visual identity and national teams of the 2026 FIFA World Cup. Two players choose different teams, control full 11-player formations, and compete in a three-minute football-inspired match.

The application includes a multilingual interface, a team selection screen with all 48 tournament participants, live scoring, goal celebrations, scaled match time, possession tracking, ball-touch statistics, and a final results screen.

## Features

- Local two-player Pong gameplay
- 48 national teams from the 2026 World Cup
- Eleven moving bars per team, including a goalkeeper
- Three formations: 4-4-2, 4-3-3, and 5-3-2
- Instant formation changes during play
- Player names from the final 2026 World Cup squads
- Automatic away colors when the two primary uniforms are too similar
- Goal scorer and displayed-minute tracking
- Team flags, names, abbreviations, and uniform-inspired player colors
- A real three-minute match displayed as 90 football minutes
- Two halves of 90 real seconds each
- Half-time and goal pauses
- Goal celebration effects
- Live score and match clock
- Possession calculated from the time the ball spends on each side of the field
- Ball-touch tracking for both players
- Final match statistics
- Replay and return-to-home options
- Responsive layouts for desktop and smaller screens
- Right-to-left layout support for Arabic and Hebrew
- Offline-compatible system fonts

## Color Palette

The interface uses the following colors:

| Color | Hex | Main use |
| --- | --- | --- |
| Reactor Red | `#9C2113` | Brand panels, highlights, and scores |
| Warm Cream | `#F9ECE5` | Main backgrounds and field lines |
| Deep Green | `#014B43` | Pitch, primary buttons, and text |
| Soft Pink | `#FFD6D1` | Shadows, accents, and celebrations |
| Mint Green | `#099078` | Secondary accents and progress indicators |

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

All navigation labels, match messages, controls, statistics, and result text follow the selected language.

## Requirements

- Node.js 20.9 or newer
- npm
- A modern desktop browser
- A physical keyboard for two-player controls

## Run Locally

From the repository root, enter the application directory:

```bash
cd pong-reactor
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

Changes made to the source files are reflected automatically. Press `Ctrl+C` in the terminal to stop the server.

## Production Mode

Create an optimized production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Available Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create an optimized production build and run TypeScript validation |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## How to Play

### 1. Home Screen

The home screen is divided into two panels. The left side contains the Pong Reactor identity, while the right side contains the available actions.

#### Language button

The small language button is located in the upper-right corner.

1. Select the language button.
2. Choose one of the 12 supported languages.
3. All interface text changes immediately.

The language button is only available on the home screen. Return to this screen to change the language later.

#### Start Playing button

Select **Start Playing** to open the team selection screen.

#### Credits button

Select **Credits** to open the credits screen.

### 2. Credits Screen

The credits screen displays a short four-step guide covering team selection, movement controls, formation controls, and scoring.

The creator credit appears at the bottom:

> Pong Reactor created by quezadasergio 2026

Select the **Back** button, marked with a left arrow, to return to the home screen.

### 3. Team Selection

The team selection screen displays 48 teams in four columns of 12 on desktop layouts.

1. Select the first team for Player 1.
2. Select a different team for Player 2.
3. The first selected team plays on the left.
4. The second selected team plays on the right.

The Player 1 team becomes unavailable while Player 2 is being selected, so both players cannot use the same team.

Select an already chosen team again to clear that selection.

#### Back button

The **Back** button is always enabled. It clears the current selections and returns to the home screen.

#### Continue button

The **Continue** button is disabled until two different teams have been selected. Once enabled, it opens the match screen.

### 4. Match Screen

The upper portion of the screen contains the pitch. The lower portion contains the scoreboard, team information, controls, and scaled match clock.

The match lasts three real minutes:

- First half: 90 real seconds, displayed as minutes 0–45
- Half-time: the clock pauses for approximately 4.4 seconds
- Second half: 90 real seconds, displayed as minutes 45–90

The clock pauses after each goal while the celebration is shown.

At the start of the second half, the ball returns to the center and both teams return to their vertically centered positions while keeping their selected formations. The ball is served toward the side of the team currently leading. If the score is tied, the serve direction is selected randomly.

#### Keyboard controls

The first selected team is on the left. The second selected team is on the right.

| Side | Player | Move up | Move down | Previous formation | Next formation |
| --- | --- | --- | --- | --- | --- |
| Left | Player 1 | `Q` | `A` | `W` | `S` |
| Right | Player 2 | `O` | `L` | `I` | `K` |

The controls work with uppercase or lowercase keys. Both players can move simultaneously.

#### Players and formations

Each team has 11 bars:

- One goalkeeper near its own end of the pitch
- A defensive line slightly ahead of the goalkeeper
- A midfield line behind the center line on its own side
- A forward line positioned near the opposing defensive line

Every bar displays the surname of a player from that national team's final World Cup squad. The first listed goalkeeper is assigned to the rear bar, while ten outfield players occupy the defensive, midfield, and forward lines.

The available formations are:

| Formation | Defenders | Midfielders | Forwards | Goalkeeper | Total |
| --- | --- | --- | --- | --- | --- |
| 4-4-2 | 4 | 4 | 2 | 1 | 11 |
| 4-3-3 | 4 | 3 | 3 | 1 | 11 |
| 5-3-2 | 5 | 3 | 2 | 1 | 11 |

All 11 players move up or down together as one unit. Movement stops as soon as any player reaches the top or bottom boundary. This gives the 5-3-2 formation less vertical movement because its five-player defensive line covers more of the pitch, but that same line blocks a larger area.

Players within each line have visible gaps between their bars, allowing the ball to pass through a formation. If both selected teams have similar primary colors, the right-side team automatically uses its away color for better contrast.

Formation changes happen immediately and can be made at any point during active play. Changing formation does not reset the ball, score, clock, possession, or touch statistics. The current formation and formation controls appear next to each team on the pitch and scoreboard.

#### Scoring

A goal is awarded when the ball passes through the opposing formation and leaves that side of the pitch.

After a goal:

- The score is updated.
- Match time pauses.
- A goal message and celebration effect appear.
- Both teams return to their vertically centered starting positions while keeping their selected formations.
- The lower scoreboard shows the scorer and displayed match minute.
- If the last touch came from the defending team, the event is identified as an own goal and names the player responsible.
- The ball returns to the center.
- Play resumes automatically.

The bright white ball bounces from the top and bottom field boundaries and from every player bar. The rebound depends on which side of a player is hit: side impacts reverse horizontal direction, while top or bottom impacts redirect the ball vertically. Every player uses a color inspired by the selected team's uniform.

The match screen is locked to the browser viewport and does not scroll. The pitch and lower scoreboard remain visible at the same time throughout the match, including the score, team names, controls, and match clock.

### 5. Match Statistics

The match ends automatically after 90 displayed minutes, equal to three real minutes.

The results screen shows:

- Final score
- Goals scored by each team
- The scorer and displayed match minute for every goal
- Possession percentage
- Number of ball touches by each player
- Winning team or draw message

Possession is calculated from the amount of active match time the ball spends in each half of the pitch.

A ball touch is recorded whenever any of the 11 player bars returns the ball. Touch counting continues normally when a formation is changed.

The scorer is the last player from the scoring team to touch the ball before it leaves the pitch. If the last touch was made by the defending team, the event is recorded as an own goal by that player. Each event records the player's name and scaled match minute, such as `Lionel Messi 37'` or `Own goal by John Stones 52'`.

#### Replay Match button

Select **Replay Match** to restart the same matchup from 0–0. Team selections are preserved.

#### Finish button

Select **Finish** to clear the selected teams and return to the home screen.

## Game Flow

```text
Home
├── Credits ── Back ── Home
└── Start Playing
    └── Team Selection
        ├── Back ── Home
        └── Continue
            └── Match
                └── Match Statistics
                    ├── Replay Match ── Match
                    └── Finish ── Home
```

## 2026 World Cup Teams

The selection screen includes:

- Algeria
- Argentina
- Australia
- Austria
- Belgium
- Bosnia and Herzegovina
- Brazil
- Canada
- Cape Verde
- Colombia
- Croatia
- Curaçao
- Czechia
- Côte d’Ivoire
- DR Congo
- Ecuador
- Egypt
- England
- France
- Germany
- Ghana
- Haiti
- IR Iran
- Iraq
- Japan
- Jordan
- Korea Republic
- Mexico
- Morocco
- Netherlands
- New Zealand
- Norway
- Panama
- Paraguay
- Portugal
- Qatar
- Saudi Arabia
- Scotland
- Senegal
- South Africa
- Spain
- Sweden
- Switzerland
- Tunisia
- Türkiye
- Uruguay
- USA
- Uzbekistan

## Technology

- Next.js 16
- React 19
- TypeScript
- CSS
- HTML Canvas for gameplay and rendering
- `requestAnimationFrame` for the game loop

The game runs entirely in the browser and does not require a backend or database.

## Project Structure

```text
pong-reactor/
├── app/
│   ├── PongApp.tsx    # Screens, translations, teams, state, and game engine
│   ├── playerData.ts  # Squad names and away uniform colors
│   ├── globals.css    # Color palette, layouts, animation, and responsive styles
│   ├── layout.tsx     # Application metadata and root document
│   └── page.tsx       # Main route
├── public/            # Static assets
├── package.json       # Dependencies and scripts
└── README.md          # Project documentation
```

## Browser and Device Notes

- Desktop play is recommended because the game requires two players to use one keyboard.
- The interface adapts to smaller screens, but touch controls are not currently implemented.
- Some operating systems render flag emoji differently.
- Keep the browser tab focused while playing so keyboard input is received.

## Credits

Pong Reactor created by **quezadasergio**, 2026.
