import Moneda from "../models/moneda.model.js";

export const getMonedas = async (req, res) => {
    try {
        const monedas = await Moneda.find();
        res.status(200).json(monedas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getMonedaById = async (req, res) => {
    try {
        const moneda = await Moneda.findById(req.params.id);
        if (!moneda) {
            return res.status(404).json({ mensaje: "No encontrada" });
        }
        res.status(200).json(moneda);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const createMoneda = async (req, res) => {
    try {
        const moneda = new Moneda(req.body);
        const guardada = await moneda.save();
        res.status(201).json(guardada);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const updateMoneda = async (req, res) => {
    try {
        const moneda = await Moneda.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!moneda) {
            return res.status(404).json({ mensaje: "No encontrada" });
        }
        res.status(200).json(moneda);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const deleteMoneda = async (req, res) => {
    try {
        const moneda = await Moneda.findByIdAndDelete(req.params.id);
        if (!moneda) {
            return res.status(404).json({ mensaje: "No encontrada" });
        }
        res.status(200).json({ mensaje: "Eliminada" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};