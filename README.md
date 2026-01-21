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
### Cloudflare
- for cloudflare cert path fixing, see [fuwarp](https://github.com/aberoham/fuwarp)