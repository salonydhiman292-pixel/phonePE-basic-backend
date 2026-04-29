const Transaction = require('../models/transaction');
const User = require('../models/user');
const bcrypt = require('bcrypt');
const mongoose = require("mongoose");
//const session = await mongoose.startSession();//


const payBill = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { biller, amount, mPin } = req.body;
        const senderId = req.user._id;

        // ✅ Validation
        if (!mPin) {
            throw new Error("mPin is required");
        }

        if (!amount || isNaN(amount) || amount <= 0) {
            throw new Error("Invalid amount");
        }

        // ✅ Fetch sender
        const sender = await User.findById(senderId).session(session);
        if (!sender) {
            throw new Error("User not found");
        }

        // ✅ Verify mPin
        const isMatch = await bcrypt.compare(mPin, sender.mPin);
        if (!isMatch) {
            throw new Error("Invalid mPin");
        }

        // ✅ Balance check
        if (sender.balance < amount) {
            throw new Error("Insufficient balance");
        }

        //✅ Update balance
        sender.balance -= amount;
        await sender.save({ session });

        // ✅ Create transaction record
        const transaction = await Transaction.create([{
            sender: sender._id,
            receiver: null,
            amount,
            billerName: biller,
            types: 'BILL_PAYMENT',
            status: 'COMPLETED'
        }], { session });

        await session.commitTransaction();
        session.endSession();

        res.json({ message: "Bill paid successfully", transaction: transaction[0] });
    } catch (err) {
        await session.abortTransaction();
        session.endSession();
        console.error(err);
        res.status(400).json({ message: err.message });
    }
};

const addMoney = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { amount } = req.body;
        const userId = req.user._id;

        // ✅ Validation
        if (!amount || isNaN(amount) || amount <= 0) {
            throw new Error("Invalid amount");
        }

        const user = await User.findById(userId).session(session);
        if (!user) throw new Error("User not found");

        // ✅ Update balance
        user.balance += amount;
        await user.save({ session });

        // ✅ Transaction record
        const [transaction] = await Transaction.create([{
            sender: null,
            receiver: user._id,
            amount,
            type: "DEPOSIT", // ✅ fixed key
            status: "COMPLETED"
        }], { session });

        await session.commitTransaction();
        session.endSession();

        res.status(200).json({
            success: true,
            message: "Money added successfully",
            data: transaction
        });

    } catch (err) {
        await session.abortTransaction();
        session.endSession();

        console.error("AddMoney Error:", err.message);

        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = { payBill, addMoney };         
