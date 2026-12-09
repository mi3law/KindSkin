# Recipe Google Cloud follows to build the KindSkin server (a "container":
# a sealed lunchbox with the code AND everything it needs to run).
# You don't run this yourself: deploy-google-cloud.ps1 sends it to Google, which builds it.

FROM node:24-slim
WORKDIR /app

# 1. Install the server's libraries (listed in chatbot/package.json)
COPY chatbot/package.json chatbot/
RUN npm install --omit=dev --no-audit --no-fund --prefix chatbot

# 2. Copy the website and server code
COPY . .

# 3. Build the styles into normal CSS files (css/app.css, css/index.css), so every browser,
#    Safari on iPhone included, gets finished styles instead of building them while loading
RUN node tools/build-css.mjs && node tools/build-dark-css.mjs

# 4. Start the server (Cloud Run tells it which port to use)
ENV NODE_ENV=production
USER node
CMD ["node", "chatbot/server.js"]
