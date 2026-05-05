FROM docker.m.daocloud.io/library/node:22-alpine

ENV NODE_ENV=production \
    TZ=Asia/Shanghai \
    APP_TIMEZONE=Asia/Shanghai
WORKDIR /app

RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories \
    && apk add --no-cache python3 py3-setuptools make g++ sqlite-dev tzdata \
    && cp /usr/share/zoneinfo/Asia/Shanghai /etc/localtime \
    && echo "Asia/Shanghai" > /etc/timezone

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8000
CMD ["node", "server.js"]
