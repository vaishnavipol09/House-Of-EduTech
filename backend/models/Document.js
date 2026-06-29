const mongoose = require("mongoose");

const collaboratorSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    role:{
        type: String,
        enum: ["owner", "editor", "viewer"],
        default: "viewer",
    },
},
{_id: false}
);

const documentSchema = new mongoose.Schema(
    {
        title:{
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        content:{
            type: String,
            default: "",
            maxlength: 10000,
        },
        version:{
            type: Number,
            default: 1,
        },
        collaborators: [collaboratorSchema],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Document", documentSchema)