import mongoose from "mongoose";
const documentoBcvSchema = new mongoose.Schema(
    {
        titulo: {
            type: String,
            required: [true, "El título es obligatorio"],
            trim: true,
        },
        tipo: {
            type: String,
            default: "publicacion",
            trim: true,
        },
        referencia: {
            type: String,
            trim: true,
        },
        fecha: {
            type: Date,
            default: Date.now,
        },
        url: {
            type: String,
            trim: true,
        },
        moneda: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Moneda",
        },
        activo: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);
const DocumentoBcv = mongoose.model("DocumentoBcv", documentoBcvSchema);
export default DocumentoBcv;