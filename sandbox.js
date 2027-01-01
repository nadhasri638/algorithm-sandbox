const canvas = document.getElementById("sandboxCanvas");
const ctx = canvas.getContext("2d");

// State variables
let history = [];
let currentStep = 0;
let isPlaying = false;
let timer = null;

// 1. DATA GENERATOR (Allows testing worst-case inputs)
function generateArray(size, pattern) {
  let arr = Array.from({ length: size }, (_, i) => Math.floor(((i + 1) / size) * 350) + 20);
  if (pattern === "random") {
    arr.sort(() => Math.random() - 0.5);
  } else if (pattern === "reversed") {
    arr.reverse();
  }
  // "sorted" leaves it ascending—triggering QuickSort's O(n^2) worst case
  return arr;
}

// 2. INSTRUMENTED ALGORITHM (Records snapshots & bottlenecks)
function recordQuickSort(initialArray) {
  const frames = [];
  const arr = [...initialArray];
  let comparisons = 0;
  let swaps = 0;
  let maxDepth = 0;

  function saveFrame(comparing = [], pivot = -1, depth = 1, activeRange = [0, arr.length - 1]) {
    maxDepth = Math.max(maxDepth, depth);
    frames.push({
      array: [...arr],
      comparing,
      pivot,
      activeRange,
      comparisons,
      swaps,
      depth,
      maxDepth
    });
  }

  function quickSort(low, high, depth) {
    if (low >= high) return;

    // Naive pivot choice: always pick the last element (causes O(n^2) on sorted arrays)
    let pivotValue = arr[high];
    let i = low;
    saveFrame([], high, depth, [low, high]);

    for (let j = low; j < high; j++) {
      comparisons++;
      saveFrame([j, high], high, depth, [low, high]);

      if (arr[j] < pivotValue) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        swaps++;
        saveFrame([i, j], high, depth, [low, high]);
        i++;
      }
    }

    [arr[i], arr[high]] = [arr[high], arr[i]];
    swaps++;
    saveFrame([i], i, depth, [low, high]);

    quickSort(low, i - 1, depth + 1);
    quickSort(i + 1, high, depth + 1);
  }

  saveFrame(); // Initial state
  quickSort(0, arr.length - 1, 1);
  saveFrame(); // Final sorted state
  return frames;
}
// 3. CANVAS RENDERER
function renderFrame(index) {
  const frame = history[index];
  if (!frame) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const barWidth = canvas.width / frame.array.length;

  frame.array.forEach((val, idx) => {
    const isOutOfRange = idx < frame.activeRange[0] || idx > frame.activeRange[1];

    // Color coding for visual inspection
    if (idx === frame.pivot) {
      ctx.fillStyle = "#f59e0b"; // Amber: Pivot
    } else if (frame.comparing.includes(idx)) {
      ctx.fillStyle = "#ef4444"; // Red: Active Comparison/Swap
    } else if (isOutOfRange) {
      ctx.fillStyle = "#1e293b"; // Dimmed: Inactive recursion branch
    } else {
      ctx.fillStyle = "#38bdf8"; // Cyan: Active sub-array
    }

    ctx.fillRect(
      idx * barWidth + 1,
      canvas.height - val,
      Math.max(barWidth - 2, 1),
      val
    );
  });

  // Update Bottleneck Telemetry
  document.getElementById("stepCount").textContent = `${index} / ${history.length - 1}`;
  document.getElementById("compCount").textContent = frame.comparisons;
  document.getElementById("swapCount").textContent = frame.swaps;

  const depthEl = document.getElementById("depthCount");
  depthEl.textContent = `${frame.depth} (Max: ${frame.maxDepth})`;
  // Highlight red if recursion depth approaches N (Stack Overflow / O(n^2) warning)
  depthEl.className = frame.maxDepth > frame.array.length * 0.6 ? "warning" : "";
}

// 4. PLAYBACK & INTERACTION CONTROLS
function initSandbox() {
  pause();
  const size = parseInt(document.getElementById("sizeSlider").value, 10);
  const pattern = document.getElementById("patternSelect").value;
  const initialData = generateArray(size, pattern);

  history = recordQuickSort(initialData);
  currentStep = 0;
  renderFrame(currentStep);
}

function play() {
  if (currentStep >= history.length - 1) currentStep = 0;
  isPlaying = true;
  document.getElementById("playPauseBtn").textContent = "⏸ Pause";

  const speed = 510 - parseInt(document.getElementById("speedSlider").value, 10);
  timer = setInterval(() => {
    if (currentStep < history.length - 1) {
      currentStep++;
      renderFrame(currentStep);
    } else {
      pause();
    }
  }, speed);
}

function pause() {
  isPlaying = false;
  clearInterval(timer);
  document.getElementById("playPauseBtn").textContent = "▶ Play";
}

// Event Listeners
document.getElementById("generateBtn").addEventListener("click", initSandbox);
document.getElementById("sizeSlider").addEventListener("input", initSandbox);
document.getElementById("patternSelect").addEventListener("change", initSandbox);

document.getElementById("playPauseBtn").addEventListener("click", () => {
  isPlaying ? pause() : play();
});

document.getElementById("stepForwardBtn").addEventListener("click", () => {
  pause();
  if (currentStep < history.length - 1) renderFrame(++currentStep);
});

document.getElementById("stepBackBtn").addEventListener("click", () => {
  pause();
  if (currentStep > 0) renderFrame(--currentStep);
});

// Start on load
initSandbox();