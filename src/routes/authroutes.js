const express = require('express');
const router = express.Router();
const {protect}=require('../middleware/protect.js');
const { registerUser ,loginUser,setupMpin,getUserProfile} = require('../controllers/authControllers.js');
//const { setup } = require('swagger-ui-express');




router.post('/register',registerUser);//POST /api/auth/register





router.post('/login',loginUser);
router.post('/setmpin',protect,setupMpin);
router.post('/profile',protect,getUserProfile);

module.exports = router;
