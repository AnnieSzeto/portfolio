# Project Uses Astro Starter Kit: Basics

## Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Cert issues

### Docker build

- bypass cert via: [forum post here](https://forums.docker.com/t/npm-install-in-docker-tutorial-is-taking-forever/139328/24)
- on terminal `podman build -t portfolio-test .`
- test locally: `docker run -p 8080:8080 portfolio-test`

### Cloudflare

- for cloudflare cert path fixing, see [fuwarp](https://github.com/aberoham/fuwarp)

# to read:

## Install gcloud CLI

gcloud init
gcloud auth login

## Deploy (one command!)

gcloud run deploy portfolio \
 --source . \
 --platform managed \
 --region us-central1 \
 --allow-unauthenticated

or
gcloud run deploy portfolio \
 --source . \
 --platform managed \
 --region us-central1 \
 --allow-unauthenticated \
 --port 8080

### for env variables

gcloud run deploy portfolio \
 --set-env-vars "NODE_ENV=production" \
 --source .



## Notes for myself

- Interactive Form Component
- Dynamic List with Filtering
- Modal Dialog Box
- Image Carousel
- Tabbed Navigation
- Accordion Component
- Notification Toasts
- Progress Bar
- User Profile Card
- Search Bar with Suggestions
### og
- css game?
- want to try my own on a iframe injection that is injecting sth i did before
- gmaps demonstration like with the flatsharing
- carousel esque thing with the intersection observer
- infinite scrolling css logo thing -see the link ilina sent b4
- n8n? try get a chat bot or sth?
- insert old projects like wordle
- should showcase backend capabilities like bookstore proj
- do sth with data strream

### formatting
- fade in and out when scrolling
- the bg image where it scrolls slower
- and need image/video with text clipping zoom, see	https://www.youtube.com/watch?v=hhnzPijhHio
- look into csrf and cors (alongside csp)