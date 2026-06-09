const socket = io();

const ROOM_ID = "chainsaw-room";

const USER_ID =
Math.random()
.toString(36)
.substring(2,9);

socket.emit(
"join-room",
ROOM_ID,
USER_ID
);

socket.on(
"connect",
()=>{
console.log(
"Connected:",
socket.id
);
}
);

socket.on(
"user-connected",
(userId)=>{
console.log(
userId + " joined"
);
}
);

socket.on(
"user-disconnected",
(userId)=>{
console.log(
userId + " left"
);
}
);