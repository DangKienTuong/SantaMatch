# Local Docker image for the app. It runs the same way .replit does
# (`npm run dev`): Express with Vite middleware on port 5000.
#
# Dev mode is deliberate: the production bundle always sets `Secure` session
# cookies, so login does not work over plain http://localhost.
FROM node:20-slim

WORKDIR /app

COPY package.json package-lock.json ./
# The cache mount keeps downloaded packages between builds, so an interrupted
# build (for example a download that stalls behind a proxy) can simply be rerun.
# No dependency needs its install script for the app to run.
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts --no-audit --no-fund

COPY . .

# Use node-postgres instead of the Neon WebSocket driver (see docker/db.ts).
COPY docker/db.ts server/db.ts

ENV NODE_ENV=development \
    PORT=5000
EXPOSE 5000

# Create or update the tables, then start the server.
CMD ["sh", "-c", "npx drizzle-kit push && exec npx tsx server/index.ts"]
