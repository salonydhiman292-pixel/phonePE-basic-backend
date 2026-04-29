const Transaction = require('../models/transaction');
const User = require('../models/user');
const bcrypt = require('bcrypt');
//@desc send money from one user to another
//@route POST /api/transactions/send
//@access Private
const mongoose = require("mongoose");

const sendMoney = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { phone, amount, mPin } = req.body;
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
            throw new Error("Sender not found");
        }

        // ✅ Verify mPin
        const isMatch = await bcrypt.compare(mPin, sender.mPin);
        if (!isMatch) {
            throw new Error("Invalid mPin");
        }

        // ✅ Fetch receiver
        const receiver = await User.findOne({ phone }).session(session);
        if (!receiver) {
            throw new Error("Receiver not found");
        }

        // ✅ Prevent self-transfer
        if (sender._id.toString() === receiver._id.toString()) {
            throw new Error("Cannot send money to yourself");
        }

        // ✅ Balance check
        if (sender.balance < amount) {
            throw new Error("Insufficient balance");
        }

        // ✅ Update balances
        sender.balance -= amount;
        receiver.balance += amount;

        await sender.save({ session });
        await receiver.save({ session });

        // ✅ Create transaction record
        const transaction = await Transaction.create([{
            sender: sender._id,
            receiver: receiver._id,
            amount,
            type: "TRANSFER",
            status: "COMPLETED"
        }], { session });

        // ✅ Commit transaction
        await session.commitTransaction();
        session.endSession();

        res.status(200).json({
            success: true,
            message: "Money sent successfully",
            transaction: transaction[0]
        });

    } catch (err) {
        await session.abortTransaction();
        session.endSession();

        console.error("SendMoney Error:", err.message);

        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};


const getTransactions = async (req, res) => {
    try {
        const userId = req.user._id;

        const transactions = await Transaction.find({
            $or: [
                { sender: userId },
                { receiver: userId }
            ]
        })
            .populate('sender', 'name email phone UpiId')
            .populate('receiver', 'name email phone UpiId')
            .sort({ timestamp: -1 });

        res.status(200).json({
            success: true,
            transactions
        });
    } catch (err) {
        console.error("GetTransactions Error:", err.message);
        res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};  
module.exports={sendMoney,getTransactions};