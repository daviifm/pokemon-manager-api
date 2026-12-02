"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PokedexController = void 0;
const presenters_1 = require("./presenters");
class PokedexController {
    searchPokedex;
    constructor(searchPokedex) {
        this.searchPokedex = searchPokedex;
    }
    search = async (req, res) => {
        const { name } = req.query;
        const details = await this.searchPokedex.execute(name);
        res.status(200).json({ data: (0, presenters_1.presentPokedexEntry)(details) });
    };
}
exports.PokedexController = PokedexController;
