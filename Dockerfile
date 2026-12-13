FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libreoffice-writer libreoffice-calc libreoffice-impress imagemagick fonts-dejavu && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir flask gunicorn
WORKDIR /app
COPY conversion_server.py render.js .
COPY photos/ ./photos/
CMD ["sh","-c","gunicorn -w 1 --threads 2 --timeout 900 -b 0.0.0.0:${PORT:-8080} conversion_server:app"]

