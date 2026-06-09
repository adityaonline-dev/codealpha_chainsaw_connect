const API =
"http://localhost:5000/api/auth";

const registerForm =
document.getElementById(
"registerForm"
);

const loginForm =
document.getElementById(
"loginForm"
);

if(registerForm){

registerForm.addEventListener(
"submit",
async(e)=>{

e.preventDefault();

const username =
document.getElementById(
"username"
).value;

const email =
document.getElementById(
"email"
).value;

const password =
document.getElementById(
"password"
).value;

const response =
await fetch(
`${API}/register`,
{
method:"POST",
headers:{
"Content-Type":
"application/json"
},
body:JSON.stringify({
username,
email,
password
})
}
);

const data =
await response.json();

alert(data.message);

window.location =
"login.html";

}
);

}

if(loginForm){

loginForm.addEventListener(
"submit",
async(e)=>{

e.preventDefault();

const email =
document.getElementById(
"email"
).value;

const password =
document.getElementById(
"password"
).value;

const response =
await fetch(
`${API}/login`,
{
method:"POST",
headers:{
"Content-Type":
"application/json"
},
body:JSON.stringify({
email,
password
})
}
);

const data =
await response.json();

if(data.token){

localStorage.setItem(
"token",
data.token
);

localStorage.setItem(
"username",
data.username
);

window.location =
"room.html";

}
else{

alert("Login Failed");

}

}
);

}