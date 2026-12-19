FROM nginx:alpine
COPY index.html styles.css main.js /usr/share/nginx/html/
COPY fonts /usr/share/nginx/html/fonts
COPY img /usr/share/nginx/html/img
EXPOSE 80
