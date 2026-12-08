# Production image. Render builds and runs this file (see render.yaml), and
# docker-compose.yml uses the same image for local runs.
#
# Needed at run time:
#   DATABASE_URL    PostgreSQL connection string
#   SESSION_SECRET  long random value that signs the session cookies
# Optional:
#   ADMIN_CODES     codes to make admin accounts, separated by commas
# The server listens on $PORT (Render sets it; 5000 if unset).
FROM node:20-slim

WORKDIR /app

# No dependency needs its install script for the app to build or run.
# Behind a slow proxy a download can stall, and npm then waits forever. So an
# attempt is killed after 5 minutes and repeated; the next attempt reuses
# everything that was already downloaded. (npm ignores the default stop signal,
# hence KILL.) Few parallel downloads also get through such a proxy much faster.
COPY package.json package-lock.json ./
RUN for attempt in 1 2 3 4 5; do \
      timeout -s KILL 300 npm ci --ignore-scripts --no-audit --no-fund --maxsockets=4 \
        && { npm cache clean --force; exit 0; }; \
      echo "npm ci attempt $attempt did not finish, trying again"; \
    done; \
    exit 1

COPY . .
RUN npm run build

ENV NODE_ENV=production

# The server creates or updates the database tables itself when it starts.
CMD ["node", "dist/index.cjs"]
