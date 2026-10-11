FROM gcc:13 AS build
RUN apt-get update && apt-get install -y cmake && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
RUN cmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build && ./build/tests

FROM debian:bookworm-slim
ENV TZ=Asia/Kolkata DATA_FILE=/data/data.json SOURCE_DIR=/app/src
RUN apt-get update && apt-get install -y tzdata && rm -rf /var/lib/apt/lists/* && mkdir /data
COPY --from=build /app/build/server /usr/local/bin/server
COPY src /app/src
EXPOSE 8081
CMD ["server"]
