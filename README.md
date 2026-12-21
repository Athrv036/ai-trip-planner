# Roamly · AI Trip Planner

Plan a one-to-five-day trip, open each stop in Google Maps, and keep a printable itinerary. The app runs locally without an API key.

![Roamly desktop planner showing the trip form and featured places](docs/roamly.webp)

## Run locally

Use Node.js 22 or later and npm.

```sh
git clone --branch portfolio-refresh https://github.com/Athrv036/ai-trip-planner.git
cd ai-trip-planner
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). Pick **Kyoto**, select **4 days**, and click **Plan my trip**. Save the itinerary, refresh, and open **My trips** to see it again. Select **Print / PDF** to keep a copy outside the browser.

## How planning works

- **Curated guides** cover Bali, Kyoto, New York, Paris, Santorini and Tokyo. Each has five days with three stops per day. A shorter trip uses the first days of the guide. Group size appears in the summary.
- **AI planning** supports other destinations and asks GPT-4.1 mini to tailor suggestions to the group. To enable it, set `OPENAI_API_KEY` on the server using [.env.example](.env.example) as a template and restart. Requests send destination, duration and traveler count to OpenAI and may incur charges.
- **Failure handling** validates model output against a Zod schema with the requested day count. A timeout, invalid result or provider error returns a labeled curated guide when available. Other destinations receive a retry message.
- **Storage** uses browser localStorage for bookmarks and trips. Clearing site data removes them. Plans do not sync across devices. Maps links open a search for the suggested stop. Confirm opening hours and availability before travel.

## Architecture

The browser renders the interface with HTML, CSS and JavaScript. Express serves local WebP images, DM Sans and Lucide icons. The API keeps credentials on the server and uses Helmet, a 4 KB JSON body limit and per-IP throttling.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/places` | List featured destinations and AI availability |
| `POST /api/plan` | Validate trip details and return a source label and daily activities |

```sh
curl http://localhost:3000/api/plan \
  -H 'Content-Type: application/json' \
  -d '{"destination":"Kyoto","duration":3,"travelers":2}'
```

## Verification

Run `npm test` to exercise the HTTP API with Node's test runner. Tests cover all six guides, static assets, invalid requests, structured AI responses, fallback behavior and rate limits. Provider calls are mocked.

See [deployment notes](DEPLOYMENT.md) for hosting and production limits.

### Photography

Images from Unsplash · [Lago di Braies](https://images.unsplash.com/photo-1501785888041-af3ef285b470) · [Kyoto](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e) · [Santorini](https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff) · [Bali](https://images.unsplash.com/photo-1537996194471-e657df975ab4) · [Paris](https://images.unsplash.com/photo-1502602898657-3e91760cbb34) · [New York](https://images.unsplash.com/photo-1485871981521-5b1fd3805eee) · [Tokyo](https://images.unsplash.com/photo-1540959733332-eab4deabeeaf)
