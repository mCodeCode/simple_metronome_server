const express = require("express");
const { createServer } = require("node:http");
const { join } = require("node:path");
const { Server } = require("socket.io");

const app = express();
const server = createServer(app);
const io = new Server(server);

let totalConnected = 0;
let maxConnections = 2;
let socketsSet = new Set();

//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
app.get("/", (req, res) => {
  res.sendFile(join(__dirname, "/index.html"));
});

app.get("/socketLogic.js", (req, res) => {
  res.sendFile(join(__dirname, "/socketLogic.js"));
});
app.get("/UI.css", (req, res) => {
  res.sendFile(join(__dirname, "/UI.css"));
});
app.get("/Orbitron-VariableFont_wght.woff2", (req, res) => {
  res.sendFile(join(__dirname, "Orbitron-VariableFont_wght.woff2"));
});

//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------
//-------------------------------------------

io.on("connection", (socket) => {
  //----------------metronome sound start event
  socket.on("start-metronome", (msg) => {
    io.emit("start-metronome", msg);
  });
  //----------------metronome sound stop event
  socket.on("stop-metronome", (msg) => {
    totalConnected = 0;
    socketsSet = new Set();
    io.emit("stop-metronome", msg);
  });
  //----------------metronome bpm change
  socket.on("bpm-change", (bpm) => {
    socket.broadcast.emit("bpm-change", bpm);
  });
  //----------------metronome osc type
  socket.on("change-osc-type", (oscType) => {
    socket.broadcast.emit("change-osc-type", oscType);
  });
  //----------------metronome freq
  socket.on("change-freq", (freq) => {
    socket.broadcast.emit("change-freq", freq);
  });
  //----------------
  socket.on("ready-to-start", () => {
    socketsSet.add(socket);
    totalConnected = socketsSet.size;
    console.log("QQQ totalConnected ", totalConnected);
    if (totalConnected === maxConnections) {
      io.emit("start-metronome", "QQQ");
    }
  });
});

server.listen(3000, () => {
  console.log("server running at http://localhost:3000");
});
