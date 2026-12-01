FROM node:22.23.5-alpine3.24 AS manifest
WORKDIR /app
ENV NG_CLI_ANALYTICS=false
COPY package.json ./

FROM manifest AS lock
RUN npm install --package-lock-only --ignore-scripts --no-audit --no-fund

FROM scratch AS lockfile
COPY --from=lock /app/package-lock.json /

FROM manifest AS dependencies
COPY package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS sources
COPY angular.json jest.config.js tsconfig.json tsconfig.app.json tsconfig.spec.json ./
COPY src ./src

FROM sources AS build
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.31.7-alpine AS site
ENV PORT=4102 \
    S3_PUBLIC_ENDPOINT="" \
    NGINX_ENVSUBST_FILTER="^(PORT|S3_PUBLIC_ENDPOINT)$"
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
USER root
RUN rm /usr/share/nginx/html/50x.html
USER 101
COPY --from=build /app/dist/techo-admin/browser /usr/share/nginx/html
COPY --from=brand marca-digital/svg/udistrital-color.svg /usr/share/nginx/html/brand/
COPY --from=brand fuentes/Montserrat-SemiBold.ttf fuentes/Montserrat-Bold.ttf fuentes/OFL-Montserrat.txt /usr/share/nginx/html/fonts/
COPY --from=brand fuentes/Lato-Regular.ttf fuentes/Lato-Bold.ttf fuentes/OFL-Lato.txt /usr/share/nginx/html/fonts/
EXPOSE 4102

FROM site AS site-check
COPY tests/nginx/check.sh /tmp/check.sh
RUN S3_PUBLIC_ENDPOINT=https://files.example.test sh /tmp/check.sh && touch /tmp/site-checked

FROM sources AS test
COPY --from=site-check /tmp/site-checked /tmp/site-checked
COPY tests ./tests
RUN npm run typecheck && npm run test:ci

FROM site AS runtime
USER 101
