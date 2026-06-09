const express =
require("express");

const router =
express.Router();

const bcrypt =
require("bcryptjs");

const jwt =
require("jsonwebtoken");

const User =
require("../models/User");



router.post(
"/register",
async(req,res)=>{

try{

const {
username,
email,
password
}=req.body;

const existingUser=
await User.findOne({
email
});

if(existingUser){

return res.status(400)
.json({
message:
"User already exists"
});

}

const hashedPassword=
await bcrypt.hash(
password,
10
);

const user=
new User({

username,
email,
password:
hashedPassword

});

await user.save();

res.status(201)
.json({

message:
"Registration successful"

});

}
catch(err){

console.log(err);

res.status(500)
.json({
message:
"Server Error"
});

}

}
);



router.post(
"/login",
async(req,res)=>{

try{

const {
email,
password
}=req.body;

const user=
await User.findOne({
email
});

if(!user){

return res.status(400)
.json({
message:
"User not found"
});

}

const valid=
await bcrypt.compare(
password,
user.password
);

if(!valid){

return res.status(400)
.json({
message:
"Wrong password"
});

}

const token=
jwt.sign(

{
id:user._id,
username:user.username
},

process.env.JWT_SECRET,

{
expiresIn:"7d"
}

);

res.json({

token,

username:
user.username

});

}
catch(err){

console.log(err);

res.status(500)
.json({
message:
"Server Error"
});

}

}
);

module.exports =
router;