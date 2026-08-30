import express from 'express';
import http from 'http';
import WebSocket from 'ws';
import cors from 'cors';
import dotenv from 'dotenv';
// @ts-ignore
import { setupWSConnection } from 'y-websocket/bin/utils';

dotenv.config();

const app = express();
app.use(cors());

const port = process.env.PORT || 1234;

const server = http.createServer(app);

const wss = new WebSocket.Server({ server });

wss.on('connection', (conn, req) => {
  setupWSConnection(conn, req, { gc: true });
});

app.get('/', (req, res) => {
  res.send('CodeCollab WebSocket Server is running');
});

server.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
