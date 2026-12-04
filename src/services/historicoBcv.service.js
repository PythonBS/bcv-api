import HistoricoOperacionBcv from "../models/historicoOperacionBcv.model.js";

export const obtenerHistoricoBcv = async (filtros = {}) => {
    try {
        const query = {};
        if (filtros.monedaId) query.moneda = filtros.monedaId;
        if (filtros.desde || filtros.hasta) {
            query.fecha = {};
            if (filtros.desde) query.fecha.$gte = new Date(filtros.desde);
            if (filtros.hasta) query.fecha.$lte = new Date(filtros.hasta);
        }

        const datos = await HistoricoOperacionBcv.find(query)
            .populate("moneda")
            .sort({ fecha: -1 });
        return datos;
    } catch (error) {
        console.error("Error al consultar historico:", error.message);
        throw error;
    }
};

export const obtenerHistoricoBcvPorId = async (id) => {
    try {
        const item = await HistoricoOperacionBcv.findById(id).populate("moneda");
        if (!item) return null;
        return item;
    } catch (error) {
        console.error("Error al buscar por id:", error.message);
        throw error;
    }
};

export const crearHistoricoBcv = async (data) => {
    try {
        const nuevo = new HistoricoOperacionBcv(data);
        const guardado = await nuevo.save();
        return guardado;
    } catch (error) {
        console.error("Error al crear historico:", error.message);
        throw error;
    }
};

export const actualizarHistoricoBcv = async (id, data) => {
    try {
        const actualizado = await HistoricoOperacionBcv.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true,
        }).populate("moneda");
        return actualizado;
    } catch (error) {
        console.error("Error al actualizar historico:", error.message);
        throw error;
    }
};

export const eliminarHistoricoBcv = async (id) => {
    try {
        const eliminado = await HistoricoOperacionBcv.findByIdAndDelete(id);
        return eliminado;
    } catch (error) {
        console.error("Error al eliminar historico:", error.message);
        throw error;
    }
};