const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        projectname: {
            type: String,
            required: true,
            trim: true,
            minlength: 10,
            maxlength: 100
        },

        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            minlength: 3,
            maxlength: 30
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        country_iso2: {
            type: String,
            required: true,
            uppercase: true
        },

        country_name: {
            type: String,
            required: true
        },

        state: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        pincode: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: true
        },

        role: {
            type: String,
            default: "user"
        },

        status: {
            type: Boolean,
            default: true
        },

        customerCode: {
            type: String,
            unique: true,
            required: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);