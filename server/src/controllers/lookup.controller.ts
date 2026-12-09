import { Request, Response } from "express";
import * as lookupService from "../services/lookup.service.js";
import type { LookupKind } from "../services/lookup.service.js";

export const getLookups = async (req: Request, res: Response) => {
    try {
        const lookups = await lookupService.getLookups();

        res.status(200).json(lookups);

    } catch (err: any) {
        console.error(err);
        res.status(500).json({ message: "Something went wrong. Please try again." });
    }
};

export const createLookup = (kind: LookupKind) => async (req: Request, res: Response) => {
    try {
        const name = String(req.body?.name || "").trim();

        if (!name) {
            return res.status(400).json({ message: "Name is required." });
        }

        const created = await lookupService.createLookup(kind, name);

        res.status(201).json(created);

    } catch (err: any) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "That name already exists." });
        }

        console.error(err);
        res.status(500).json({ message: "Something went wrong. Please try again." });
    }
};