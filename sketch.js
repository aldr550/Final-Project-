// MIDI Ball Control
let ballX;
let ballY;
let ballSize = 30;
let selectedChannel = 1;
let selectedDevice = null;
let midiDevices = [];
let deviceSelect;
let channelSelect;
let currentNote = 64;

function setup() {
  createCanvas(800, 800);
  ballX = width / 2;
  ballY = height / 2;
  
  // Create device dropdown
  deviceSelect = createSelect();
  deviceSelect.position(10, 10);
  deviceSelect.option('No devices', 'none');
  deviceSelect.changed(deviceChanged);
  
  // Create channel dropdown
  channelSelect = createSelect();
  channelSelect.position(200, 10);
  for (let i = 1; i <= 16; i++) {
    channelSelect.option('Ch ' + i, i);
  }
  channelSelect.selected('1');
  channelSelect.changed(channelChanged);
  
  // Request MIDI access
  if (navigator.requestMIDIAccess) {
    navigator.requestMIDIAccess().then(onMIDISuccess, onMIDIFailure);
  } else {
    console.log("WebMIDI not supported");
  }
}

function deviceChanged() {
  let deviceId = deviceSelect.value();
  if (deviceId !== 'none') {
    selectedDevice = midiDevices.find(d => d.id === deviceId);
    if (selectedDevice) {
      selectedDevice.onmidimessage = onMIDIMessage;
      console.log("Selected device:", selectedDevice.name);
    }
  }
}

function channelChanged() {
  selectedChannel = parseInt(channelSelect.value());
  console.log("Selected channel:", selectedChannel);
}

function draw() {
  background(30);
  fill(255, 100, 100);
  noStroke();
  ellipse(ballX, ballY, ballSize);

//   // Show instructions
  fill(200);
  textSize(12);
  text("Device: " + (selectedDevice ? selectedDevice.name : 'None'), 10, 40);
  text("Channel: " + selectedChannel, 10, 55);
  text("Note: " + currentNote, 10, 70);
}

function onMIDIMessage(event) {
    let status = event.data[0];
    let note = event.data[1];
    let velocity = event.data[2];
    let channel = (status & 0x0F) + 1;
  
  // Check if note on and correct channel
  if ((status & 0xF0) === 0x90 && velocity > 0 && channel === selectedChannel) {
    // Map note to exact X position
    ballX = map(note, 0, 127, 0, width);
    currentNote = note;
    
    // Visual feedback
    fill(255, 150, 150);
    ellipse(ballX, ballY, ballSize);
    
    console.log("Note:", note, "Channel:", channel, "X:", ballX);
  }
}

function onMIDISuccess(midiAccess) {
  // Clear previous devices
  midiDevices = [];
  let deviceSelect = select('select');
  deviceSelect.clear();
  deviceSelect.option('Select device', 'none');
  
  // Get all inputs
  const inputs = midiAccess.inputs.values();
  for (let input of inputs) {
    midiDevices.push(input);
    deviceSelect.option(input.name, input.id);
    console.log("Found:", input.name);
  }
  
  // Auto-select first device
  if (midiDevices.length > 0) {
    selectedDevice = midiDevices[0];
    selectedDevice.onmidimessage = onMIDIMessage;
    deviceSelect.selected(selectedDevice.id);
  }
}

function onMIDIFailure() {
  console.log("MIDI failed");
}