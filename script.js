const mic = document.getElementById("mic");
const status = document.getElementById("status");
const historyList = document.getElementById("history");
const clearBtn = document.getElementById("clear-history");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();

recognition.onstart = () => (status.textContent = "🎧 Listening...");
recognition.onspeechend = () => {
  status.textContent = "Processing...";
  recognition.stop();
};
recognition.onresult = (event) => {
  const transcript = event.results[0][0].transcript.toLowerCase();
  addMessage("user", transcript);
  respond(transcript);
};

mic.addEventListener("click", () => recognition.start());

function speak(text) {
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speech.rate = 1;
  speech.pitch = 1;
  window.speechSynthesis.speak(speech);
}

async function respond(message) {
  let reply = "";

  if (message.includes("hello") || message.includes("hi")) reply = "Hello! I am Friday.";
  else if (message.includes("time")) reply = "The time is " + new Date().toLocaleTimeString();
  else if (message.includes("date")) reply = "Today's date is " + new Date().toLocaleDateString();
  else if (message.includes("open google")) {
    reply = "Opening Google.";
    window.open("https://google.com", "_blank");
  } else if (message.includes("play music")) {
    reply = "Playing music for you.";
    window.open("https://open.spotify.com", "_blank");
  } else if (message.includes("search for")) {
    const query = message.replace("search for", "").trim();
    reply = `Searching for ${query}.`;
    window.open(`https://www.google.com/search?q=${query}`, "_blank");
  } else if (message.includes("thank you")) reply = "You're welcome!";
  else reply = "Sorry, I didn't catch that.";

  speak(reply);
  addMessage("friday", reply);
  saveToDB("user", message);
  saveToDB("friday", reply);
}

function addMessage(sender, text) {
  const li = document.createElement("li");
  li.classList.add(sender);
  li.textContent = `${sender === "user" ? "🧍‍♀️ You: " : "🤖 Friday: "} ${text}`;
  historyList.appendChild(li);
  historyList.scrollTop = historyList.scrollHeight;
}

async function saveToDB(sender, text) {
  await fetch("/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sender, text }),
  });
}

async function loadHistory() {
  const res = await fetch("/history");
  const data = await res.json();
  data.forEach((msg) => addMessage(msg.sender, msg.text));
}

clearBtn.addEventListener("click", async () => {
  await fetch("/clear", { method: "DELETE" });
  historyList.innerHTML = "";
  speak("Chat history cleared.");
});

window.onload = loadHistory;
