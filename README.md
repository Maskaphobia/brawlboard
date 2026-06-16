# BrawlBoard
A fan-made Brawl Stars battlecard showcase. Work in progress. 

## Disclaimer
This is for entertainment. Not affliated with Supercell

## Purpose 
As a Brawl Stars player myself, I find that Brawl Stars have been trying to push out updates after updates, while neglecting previous updates (RECORDS?), and I believe that some current Brawl Stars features are not fully utilised. 
One example is the Brawl Stars Battlecard Showcase. It gives a unique way to express oneself, but there is not enough ways to show/flex it since the battlecards are only displayed 5 seconds before a game starts.
In the past, Brawl Stars created a pin maker which linked to your pfp but it was long forgotten due to how it wasn't up to date with the numerous updates that followed. 
Therefore, I believe that a personalised website would be good, and if hooked up with an API would be even better. 

## Concept
BrawlBoard is a fan-made cosmetic showcase for Brawl Stars battle cards. The core idea is to let players showcase/personalise their battlecards, making their Brawl Stars account more unique and interactive.
The UI is inspired by the current Valorant card system (Focused on finding players to play with), platforms like Pinterest/Instagram/Tinder, and the current Brawl Stars vibe.

## MVP Scope
- Discovery feed of player-created battle card designs.
- Profile page with a default card and individual brawler shelves.
- Save board for collecting other players' layouts as inspiration.
- Likes and filters for brawler, style, and search.
- Manual mock data while real cosmetic ownership data is unavailable.

## Data Reality
The current Brawl Stars API does not have the players' battlecard information and cosmetics they unlocked, and therefore, this website would not be able to automatically reflect a player's progression (no flexing of account). There is no need of the current API to do so, but would be good to consider a seperate API for cosmetic based data

## API Setup
The browser should not contain a Brawl Stars API key. To test the official brawler endpoint safely, run the local proxy server with your key:

```powershell
$env:BRAWL_STARS_API_KEY="YOUR_API_KEY"
node server.js
```

Or create a local `.env` file from `.env.example`:

```text
BRAWL_STARS_API_KEY=YOUR_API_KEY
PORT=8765
```

Then run `node server.js` and open `http://127.0.0.1:8765`. The site will request `/api/brawlers`, and the server will call `https://api.brawlstars.com/v1/brawlers` with the bearer token. If the key/server is missing, BrawlBoard falls back to public Brawlify brawler data for the prototype visuals.

## Useful Next Steps
1. Replace mock cards with a manual card builder.
2. Add account/profile creation with shareable public URLs. (Auth?)
3. Add moderation for copied, inappropriate, or impersonating designs.
4. Possible API 
