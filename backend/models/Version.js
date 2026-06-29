const mongoose = require("mongoose")

const versionSchema = new mongoose.Schema({
    document: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true,
    },

    content: {
        type: String,
        default: "",
    },
    
    versionNumber: {
        type: Number,
        required: true,
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },
},

{
    timestamps: true,
}

)

module.exports = mongoose.model("Version", versionSchema)