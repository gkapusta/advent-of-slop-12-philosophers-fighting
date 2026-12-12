# Critique of Pure Football

Day 12 of [Advent of AI Slop](https://advent-of-slop.quesma.com): "Philosophers fighting".

**Page:** https://gkapusta.github.io/advent-of-slop-12-philosophers-fighting/

A pixel football match, six a side: the Ancients against the Moderns, with Kant as referee. Nobody plays it
straight. Each philosopher plays the way he or she thought.

| | Ancients | |
| --- | --- | --- |
| Diogenes | keeper | Keeps goal from inside his jar. Slow, but wide. |
| Socrates | back | Does not tackle. He asks the man on the ball a question, the man stops to think, and the ball is free. |
| Plato | midfield | Stops now and then to consider the ideal match. Passes to Aristotle, his pupil. |
| Aristotle | midfield | Keeps to the middle of the pitch and shoots at the mean between keeper and post. |
| Zeno | forward | Runs half the way to the ball, rests, then half of what is left. He gets the ball only if it comes to him. |
| Hypatia | forward | Works out the angle first, then shoots. |

| | Moderns | |
| --- | --- | --- |
| Camus | keeper | A proper keeper. Will not throw the ball to Sartre. |
| Marx | back | Passes to whoever has had the least of the ball. |
| Descartes | midfield | Doubts the ball for a second every time he gets it, then kicks it hard. |
| de Beauvoir | midfield | Starts slow and gets faster, more accurate and further forward with every touch. |
| Nietzsche | forward | The fastest and the strongest in an argument. Gets booked the most. |
| Sartre | forward | Keeps away from everybody, team-mates included, and never passes. |

When two of them meet over the ball they argue. The winner shouts the name of a fallacy and the loser sits down
for a second or two. Sometimes Kant books the winner and asks what would happen if everybody did that.

Ninety minutes take three. Then the next match starts.

## Controls

The match plays itself. To take the Ancients:

- **Arrow keys or WASD**: run. You get the man on the ball, or the one nearest to it.
- **Space**: with the ball, shoot or pass the way you are facing. Without it, lunge.
- **Touch or mouse**: drag to run, tap to kick.
- **sound**: off at the start. Crowd, whistle, kicks.

Leave the keys alone for eight seconds and the Ancients play on their own again. If you get Zeno, he slows down
as he nears the ball. That is him, not your keyboard.

## How it works

The pitch is a grid of cells, one cell to a pixel of the picture, scaled up. A screen that is taller than wide
gets the pitch turned upright.

- On each side one man goes for the ball, the last man goes out to meet whoever brings it into his half, and the
  rest hold a formation that slides with the ball.
- The man on the ball shoots when he is near enough, passes when he is pressed and somebody is free, and
  otherwise runs at goal. The habits in the tables replace parts of this.
- An argument is two random numbers plus each man's weight. Nietzsche is heavy. A man who is busy doubting loses.
- The ball bounces off the boards, so there are no throw-ins or corners.

## Sources

The idea of philosophers playing football comes from Monty Python's sketch "The Philosophers' Football Match"
(1972). Nothing from the sketch is used here: the teams, the lines, the pictures and the rules are new.

The lines play on well-known sayings of the philosophers. No external pictures, sounds, fonts or data. The men
are drawn from rectangles in code. The sounds are filtered noise and plain waves from the Web Audio API.

## How it was made

- Model: Claude Fable 5.2.
- Agent: Claude Code.
- Tokens used: not recorded.

The task of the day asked for a pixel fighting game between philosophers, and the request was to make it a
football match. The agent chose the squads and their habits, wrote the match, the drawing and the sounds, and
balanced the two sides by running a dozen full matches at a time and reading the scores. It tested the keyboard,
touch and phone layout in headless Chrome. Nobody listened to the sounds before it was published.

## Development

Vite and TypeScript, no runtime dependencies.

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```

The squads and their lines are in `src/cast.ts`, the match in `src/match.ts`, the picture in `src/draw.ts`, the
sounds in `src/sound.ts`, the controls and the clock in `src/main.ts`. Every push to `main` publishes the page on
GitHub Pages. Details for agents: [AGENTS.md](AGENTS.md).
