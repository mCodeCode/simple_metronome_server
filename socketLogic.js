const socket = io();
//-----------------------------------------------------
//-----------------------------------------------------
//-----------------------------------------------------
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
let metronomeInterval;
let bpm = 120;
let oscType = "sine";
let oscFreq = 400;
let readyToStartMetronome = false;
let connectedSockets = 0;
let totalReady = 0;

const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const bpmSlider = document.getElementById("bpmSlider");
const bpmDisplay = document.getElementById("bpmDisplay");
const sine_chk = document.getElementById("sine_chk");
const sinechkdiv = document.getElementById("sine-chk-div");
const square_chk = document.getElementById("square_chk");
const squarechkdiv = document.getElementById("square-chk-div");
const sawtooth_chk = document.getElementById("sawtooth_chk");
const sawtoothchkdiv = document.getElementById("sawtooth-chk-div");
const triangle_chk = document.getElementById("triangle_chk");
const trianglechkdiv = document.getElementById("triangle-chk-div");
const freqInput = document.getElementById("frequency-input");

sine_chk.checked = true;
sinechkdiv.classList.add("button-selected");

//-----------------------------------------------------------
//-----------------------------------------------------------
function playClick() {
  const osc = audioContext.createOscillator();
  osc.type = oscType; // "sine"; // Or 'square', 'sawtooth', 'triangle'
  osc.frequency.setValueAtTime(oscFreq, audioContext.currentTime); // Frequency of the click
  osc.connect(audioContext.destination);
  osc.start(audioContext.currentTime);
  osc.stop(audioContext.currentTime + 0.05); // Short duration for a click
}

function startMetronome() {
  clearInterval(metronomeInterval); // Clear any existing interval
  const intervalMs = (60 / bpm) * 1000;
  metronomeInterval = setInterval(playClick, intervalMs);

  if (!readyToStartMetronome) {
    startButton.classList.add("button-selected");
    stopButton.classList.remove("button-selected");
    readyToStartMetronome = true;
    socket.emit("ready-to-start");
  }
}

function stopMetronome() {
  stopButton.classList.add("button-selected");
  startButton.classList.remove("button-selected");
  clearInterval(metronomeInterval);
}

//-----------------------------------------------------------
//-----------------------------------------------------------
//-----------------------------------------------------------
//-----------------------------------------------------------
const startMetronomeSocket = () => {
  startButton.classList.add("button-selected");
  stopButton.classList.remove("button-selected");
  socket.emit("ready-to-start");
};
//-----------------------------------------------------------
const stopMetronomeSocket = () => {
  stopButton.classList.add("button-selected");
  startButton.classList.remove("button-selected");
  socket.emit("stop-metronome", "stopping metronome...");
};
//-----------------------------------------------------------
socket.on("start-metronome", (msg) => {
  console.log("QQQ " + msg + " from the server");
  startMetronome();
});
//-----------------------------------------------------------
socket.on("stop-metronome", (msg) => {
  console.log("QQQ " + msg + " from the server");
  stopMetronome();
});
//-----------------------------------------------------------
socket.on("bpm-change", (_bpm) => {
  console.log("QQQ " + _bpm + " from the server");
  bpm = parseInt(_bpm);
  bpmSlider.value = parseInt(_bpm);
  bpmDisplay.textContent = `${_bpm} BPM`;
});
//-----------------------------------------------------------
socket.on("change-osc-type", (signalType) => {
  oscType = signalType;
  switch (signalType) {
    case "sine":
      sine_chk.checked = true;
      sinechkdiv.classList.add("button-selected");
      sawtooth_chk.checked = false;
      sawtoothchkdiv.classList.remove("button-selected");
      triangle_chk.checked = false;
      trianglechkdiv.classList.remove("button-selected");
      square_chk.checked = false;
      squarechkdiv.classList.remove("button-selected");
      break;
    case "square":
      square_chk.checked = true;
      squarechkdiv.classList.add("button-selected");
      sine_chk.checked = false;
      sinechkdiv.classList.remove("button-selected");
      sawtooth_chk.checked = false;
      sawtooth_chk.classList.remove("button-selected");
      triangle_chk.checked = false;
      trianglechkdiv.classList.remove("button-selected");
      break;
    case "sawtooth":
      sawtooth_chk.checked = true;
      sawtoothchkdiv.classList.add("button-selected");
      sine_chk.checked = false;
      sinechkdiv.classList.remove("button-selected");
      triangle_chk.checked = false;
      trianglechkdiv.classList.remove("button-selected");
      square_chk.checked = false;
      squarechkdiv.classList.remove("button-selected");
      break;
    case "triangle":
      triangle_chk.checked = true;
      trianglechkdiv.classList.add("button-selected");
      sine_chk.checked = false;
      sinechkdiv.classList.remove("button-selected");
      sawtooth_chk.checked = false;
      sawtoothchkdiv.classList.remove("button-selected");
      square_chk.checked = false;
      squarechkdiv.classList.remove("button-selected");
      break;

    default:
      break;
  }
});

//-----------------------------------------------------------
socket.on("change-freq", (freq) => {
  console.log("QQQ " + freq + " from the server");
  let freqInt = parseInt(freq);
  freqInput.value = freqInt;
  oscFreq = freqInt;
});
//-----------------------------------------------------------
//-----------------------------------------------------------
//-----------------------------------------------------------

// Initial display update
bpmDisplay.textContent = `${bpm} BPM`;

// Event Listeners
startButton.addEventListener("click", startMetronomeSocket);
stopButton.addEventListener("click", stopMetronomeSocket);
bpmSlider.addEventListener("input", () => {
  bpm = parseInt(bpmSlider.value);
  socket.emit("bpm-change", bpm);
  bpmDisplay.textContent = `${bpm} BPM`;
  if (metronomeInterval) {
    // Restart if already playing
    socket.emit("stop-metronome", "stopping metronome...");
    startMetronome();
  }
});

const emitChkSignal = (signalType) => {
  console.log("QQQ  calling send sine signal ", signalType);

  oscType = signalType;

  switch (signalType) {
    case "sine":
      console.log("QQQ  calling send sine signal ");
      sinechkdiv.classList.add("button-selected");
      square_chk.checked = false;
      squarechkdiv.classList.remove("button-selected");
      sawtooth_chk.checked = false;
      sawtoothchkdiv.classList.remove("button-selected");
      triangle_chk.checked = false;
      trianglechkdiv.classList.remove("button-selected");
      socket.emit("change-osc-type", signalType);
      break;
    case "square":
      console.log("QQQ  calling send square signal ");
      squarechkdiv.classList.add("button-selected");
      sine_chk.checked = false;
      sinechkdiv.classList.remove("button-selected");
      sawtooth_chk.checked = false;
      sawtoothchkdiv.classList.remove("button-selected");
      triangle_chk.checked = false;
      trianglechkdiv.classList.remove("button-selected");
      socket.emit("change-osc-type", signalType);
      break;
    case "sawtooth":
      console.log("QQQ  calling send sawtooth signal ");
      sawtoothchkdiv.classList.add("button-selected");
      sine_chk.checked = false;
      sinechkdiv.classList.remove("button-selected");
      square_chk.checked = false;
      squarechkdiv.classList.remove("button-selected");
      triangle_chk.checked = false;
      trianglechkdiv.classList.remove("button-selected");
      socket.emit("change-osc-type", signalType);
      break;
    case "triangle":
      console.log("QQQ  calling send triangle signal ");
      trianglechkdiv.classList.add("button-selected");
      sine_chk.checked = false;
      sinechkdiv.classList.remove("button-selected");
      sawtooth_chk.checked = false;
      sawtoothchkdiv.classList.remove("button-selected");
      square_chk.checked = false;
      squarechkdiv.classList.remove("button-selected");
      socket.emit("change-osc-type", signalType);
      break;

    default:
      break;
  }
};

sine_chk.addEventListener("change", emitChkSignal.bind(null, "sine"));
square_chk.addEventListener("change", emitChkSignal.bind(null, "square"));
sawtooth_chk.addEventListener("change", emitChkSignal.bind(null, "sawtooth"));
triangle_chk.addEventListener("change", emitChkSignal.bind(null, "triangle"));

freqInput.addEventListener("input", (e) => {
  // frequency-input
  console.log("QQQ event target value : ", e.target.value);
  socket.emit("change-freq", e.target.value);
  oscFreq = parseInt(e.target.value);
});
