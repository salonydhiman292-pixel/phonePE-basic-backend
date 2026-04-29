require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./src/routes/authroutes.js');
const connectDB = require('./src/config/db.js');
const swaggerUi = require('swagger-ui-express');
const transactionroutes=require('./src/routes/transactionroutes.js');
const walletroutes=require('./src/routes/walletroutes.js');
//const swaggerDocument = require('./src/config/swagger.json');
let swaggerDocument={};
try{
    swaggerDocument = require('./swagger.json');
}
catch(err){
    console.error('Error loading Swagger document:', err);
}

const app = express();

const port = process.env.PORT || 3000;
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

// Route
app.get('/', (req, res) => {
    res.send("Hello World 🚀");
});
app.use('/api/auth', authRoutes);
app.use('/api/transaction',transactionroutes);
app.use('/api/wallet',walletroutes);
// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
    // Connect to MongoDB   
    connectDB();
    console.log(`Swagger UI available at http://localhost:${port}/api-docs`);
  //console.log(JSON.stringify(process.env));

});
