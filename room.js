// =====================================
// DOM ELEMENTS
// =====================================

const localVideo = document.getElementById("localVideo");

const micBtn = document.getElementById("micBtn");
const videoBtn = document.getElementById("videoBtn");
const screenBtn = document.getElementById("screenBtn");
const leaveBtn = document.getElementById("leaveBtn");

const chatToggle = document.getElementById("chatToggle");
const fileToggle = document.getElementById("fileToggle");
const whiteboardToggle =
document.getElementById("whiteboardToggle");

const chatPanel =
document.getElementById("chatPanel");

const filePanel =
document.getElementById("filePanel");

const whiteboardPanel =
document.getElementById("whiteboardPanel");

const sendBtn =
document.getElementById("sendBtn");

const messageInput =
document.getElementById("messageInput");

const messages =
document.getElementById("messages");

const fileInput =
document.getElementById("fileInput");

const fileList =
document.getElementById("fileList");

// =====================================
// USER DATA
// =====================================

const username =
localStorage.getItem("username") ||
"Guest";

let localStream = null;
let screenStream = null;

// =====================================
// START CAMERA
// =====================================

async function startVideo() {

    try {

        localStream =
        await navigator.mediaDevices
        .getUserMedia({
            video: true,
            audio: true
        });

        localVideo.srcObject =
        localStream;

        addSystemMessage(
            `Welcome ${username}`
        );

    }
    catch (err) {

        console.error(err);

        addSystemMessage(
            "Camera permission denied"
        );

    }

}

window.addEventListener(
"load",
startVideo
);

// =====================================
// MIC TOGGLE
// =====================================

micBtn?.addEventListener(
"click",
() => {

    if (!localStream) return;

    const track =
    localStream
    .getAudioTracks()[0];

    track.enabled =
    !track.enabled;

    micBtn.innerHTML =
    track.enabled
    ?
    `
    <i class="fa-solid fa-microphone"></i>
    <span>Mic</span>
    `
    :
    `
    <i class="fa-solid fa-microphone-slash"></i>
    <span>Muted</span>
    `;

}
);

// =====================================
// VIDEO TOGGLE
// =====================================

videoBtn?.addEventListener(
"click",
() => {

    if (!localStream) return;

    const track =
    localStream
    .getVideoTracks()[0];

    track.enabled =
    !track.enabled;

    videoBtn.innerHTML =
    track.enabled
    ?
    `
    <i class="fa-solid fa-video"></i>
    <span>Video</span>
    `
    :
    `
    <i class="fa-solid fa-video-slash"></i>
    <span>Off</span>
    `;

}
);

// =====================================
// SCREEN SHARE
// =====================================

screenBtn?.addEventListener(
"click",
async () => {

    try {

        screenStream =
        await navigator
        .mediaDevices
        .getDisplayMedia({
            video:true
        });

        localVideo.srcObject =
        screenStream;

        const screenTrack =
        screenStream
        .getVideoTracks()[0];

        screenTrack.onended =
        () => {

            localVideo.srcObject =
            localStream;

            addSystemMessage(
                "Screen sharing stopped"
            );

        };

        addSystemMessage(
            "Screen sharing started"
        );

    }
    catch(err){

        console.log(err);

    }

}
);

// =====================================
// CHAT PANEL
// =====================================

chatToggle?.addEventListener(
"click",
()=>{

    chatPanel?.classList
    .toggle("active");

}
);

// =====================================
// FILE PANEL
// =====================================

fileToggle?.addEventListener(
"click",
()=>{

    filePanel?.classList
    .toggle("active");

}
);

// =====================================
// WHITEBOARD PANEL
// =====================================

whiteboardToggle?.addEventListener(
"click",
()=>{

    whiteboardPanel?.classList
    .toggle("active");

}
);

// =====================================
// SEND MESSAGE
// =====================================

function sendMessage(){

    const text =
    messageInput.value.trim();

    if(text==="") return;

    if(typeof socket !== "undefined"){

        socket.emit(
        "message",
        {
            user:username,
            message:text,
            time:new Date()
            .toLocaleTimeString()
        });

    }

    createMessage(
        username,
        text,
        new Date()
        .toLocaleTimeString()
    );

    messageInput.value = "";

}

sendBtn?.addEventListener(
"click",
sendMessage
);

messageInput?.addEventListener(
"keydown",
(e)=>{

    if(e.key==="Enter"){

        sendMessage();

    }

}
);

// =====================================
// RECEIVE CHAT
// =====================================

if(typeof socket !== "undefined"){

    socket.on(
    "createMessage",
    (data)=>{

        createMessage(
            data.user,
            data.message,
            data.time
        );

    });

}

// =====================================
// CREATE MESSAGE
// =====================================

function createMessage(
user,
message,
time
){

    const div =
    document.createElement("div");

    div.className =
    "message";

    div.innerHTML =
    `
    <strong>${user}</strong>
    <br>
    ${message}
    <br>
    <small>${time}</small>
    `;

    messages?.appendChild(div);

    if(messages){

        messages.scrollTop =
        messages.scrollHeight;

    }

}

// =====================================
// SYSTEM MESSAGE
// =====================================

function addSystemMessage(text){

    const div =
    document.createElement("div");

    div.className =
    "message";

    div.innerHTML =
    `<em>${text}</em>`;

    messages?.appendChild(div);

}

// =====================================
// FILE SHARE
// =====================================

fileInput?.addEventListener(
"change",
()=>{

    const file =
    fileInput.files[0];

    if(!file) return;

    const card =
    document.createElement("div");

    card.innerHTML =
    `
    📄 ${file.name}
    <br>
    <small>
    ${(file.size/1024).toFixed(2)}
    KB
    </small>
    `;

    fileList?.appendChild(card);

    addSystemMessage(
        `${username} shared ${file.name}`
    );

}
);

// =====================================
// LEAVE ROOM
// =====================================

leaveBtn?.addEventListener(
"click",
()=>{

    const leave =
    confirm(
        "Leave Meeting?"
    );

    if(!leave) return;

    if(localStream){

        localStream
        .getTracks()
        .forEach(
            track =>
            track.stop()
        );

    }

    window.location.href =
    "index.html";

}
);

// =====================================
// CLOCK
// =====================================

setInterval(()=>{

    const info =
    document.querySelector(
    ".meeting-info"
    );

    if(info){

        info.textContent =
        new Date()
        .toLocaleTimeString();

    }

},1000);

// =====================================
// SOCKET STATUS
// =====================================

if(typeof socket !== "undefined"){

    socket.on(
    "connect",
    ()=>{

        addSystemMessage(
            "Connected to server"
        );

    });

    socket.on(
    "disconnect",
    ()=>{

        addSystemMessage(
            "Disconnected from server"
        );

    });

}