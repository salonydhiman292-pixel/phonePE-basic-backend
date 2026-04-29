const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};
const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        let userex = await User.findOne({ $or: [{ email }, { phone }] });
        if (userex) {
            return res.status(400).json({ message: "User already exists with this email or phone" });
        }
        //hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const sanitizename = email.toLowerCase().split('@')[0];
        const upiId = `${sanitizename}@phonepe`;
        //create user 
        const newuser = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            UpiId: upiId
        });

        if (newuser) {

            res.status(201).json({
                _id: newuser._id,
                name: newuser.name,
                email: newuser.email,
                phone: newuser.phone,
                UpiId: newuser.UpiId,
                balance: newuser.balance,
                hasMpinSet: false,
                token: generateToken(newuser._id)
            });
        } else {
            res.status(400).json({ message: "Failed to register user" });
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};


//login user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Please provide email and password" });
        }
        const user = await User.findOne({
            email
        });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            UpiId: user.UpiId,
            balance: user.balance,
            hasMpinSet: !!user.mPin,
            token: generateToken(user._id)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};


const setupMpin = async (req, res) => {
    try {
        const { mPin } = req.body;

        if (!mPin || mPin.length !== 4) {
            return res.status(400).json({
                message: "Please provide a valid 4-digit mPin"
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedMpin = await bcrypt.hash(mPin, salt);

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { mPin: hashedMpin },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

       
        res.json({ message: "mPin set successfully" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password -mPin');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = { registerUser, loginUser, setupMpin, getUserProfile };      
