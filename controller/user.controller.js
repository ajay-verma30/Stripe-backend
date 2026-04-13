const userService = require('../services/userservices');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


const register = async(req, res)=>{
    try{
        const {name, email, contact, password} = req.body;
        const existingUser = await userService.findUserByEmail(email);
        if(existingUser){
            return res.status(400).json({message: "User already exists!"});
        }

        const passhash = await bcrypt.hash(password, 10);

        const user = await userService.createUser({
            name: name,
            email: email,
            contact: contact,
            password: passhash
        });
        res.status(201).json({message:"User Created!"});
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}


const login = async(req,res)=>{
    try{
        const {email, password} = req.body;
        const userFound =  await userService.findUserByEmail(email);
        if(!userFound){
            return res.status(404).json({ message: "No user with this email!" });
        }
        const user = userFound;
        const passMatch  = await bcrypt.compare(password, user.password);
        if(!passMatch){
            return res.status(401).json({ message: "Invalid Credentials" });
        }

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: "1d"});

        return res.status(200).json({token});
    }
    catch(err){
        res.status(500).json({ message: err.message });
    }
}

module.exports = {
    register,
    login
}