const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
    {
        customerCode: {
            type: String,
            required: true,            
        },

        title: {
            type: String,
            required: true,            
        },

        description: {
            type: String,
            required: true,            
        },

        quantity: {
            type: String,
            required: true    
        },

        price: {
            type: String,
            required: true           
        },
        
        frontImage:{
            type: String,
            required: true 
        },
        
        backImage:{
            type: String,
            required: true 
        },
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Cart", cartSchema);