import mongoose, { Schema } from "mongoose";

const vehicleSchema = new Schema({
    driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Driver",
        required: true
    },

    vehicleType: {
        type: String,
        required: true,
        enum: ["Car", "Bike", "Auto", "Rickshaw"],
        default: "Bike"
    }, 
    model: {
        type: String,
        required: true,
        trim: true
    }, 
    plateNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    }, 
    color: {
        type: String,
        required: true,
        trim: true
    }, 
    capacity: {
        type: Number,
        required: true,
        min: 1
    }
}, { timestamps: true });

export const VehicleDetails = mongoose.model("VehicleDetails", vehicleSchema);