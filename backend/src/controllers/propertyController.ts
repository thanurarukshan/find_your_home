import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Property, User } from '../models/index.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const createProperty = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { title, description, price, location, listingType, imageUrl } = req.body;
        const property = await Property.create({
            title,
            description,
            price,
            location,
            listingType,
            imageUrl,
            ownerId: req.user.user.id,
        });
        res.status(201).json(property);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};

export const getProperties = async (req: Request, res: Response): Promise<void> => {
    try {
        const { location, minPrice, maxPrice, listingType, search, ownerId } = req.query;
        const whereClause: any = {};

        if (location) {
            whereClause.location = { [Op.like]: `%${location}%` };
        }
        if (listingType) {
            whereClause.listingType = listingType;
        }
        if (minPrice || maxPrice) {
            whereClause.price = {};
            if (minPrice) whereClause.price[Op.gte] = minPrice;
            if (maxPrice) whereClause.price[Op.lte] = maxPrice;
        }
        if (search) {
            whereClause[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }
        if (ownerId) {
            whereClause.ownerId = ownerId;
        }

        const properties = await Property.findAll({
            where: whereClause,
            include: [{ model: User, as: 'owner', attributes: ['username', 'email'] }],
        });
        res.json(properties);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};

export const getPropertyById = async (req: Request, res: Response): Promise<void> => {
    try {
        const property = await Property.findByPk(Number(req.params.id), {
            include: [{ model: User, as: 'owner', attributes: ['username', 'email'] }],
        });
        if (!property) {
            res.status(404).json({ message: 'Property not found' });
            return;
        }
        res.json(property);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};

export const updateProperty = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const property = await Property.findByPk(Number(req.params.id));
        if (!property) {
            res.status(404).json({ message: 'Property not found' });
            return;
        }

        // Check ownership
        if (property.ownerId !== req.user.user.id) {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        const { title, description, price, location, listingType, imageUrl } = req.body;

        // Update fields
        if (title) property.title = title;
        if (description) property.description = description;
        if (price) property.price = price;
        if (location) property.location = location;
        if (listingType) property.listingType = listingType;
        if (imageUrl) property.imageUrl = imageUrl;

        await property.save();
        res.json(property);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};

export const deleteProperty = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const property = await Property.findByPk(Number(req.params.id));
        if (!property) {
            res.status(404).json({ message: 'Property not found' });
            return;
        }

        // Check ownership
        if (property.ownerId !== req.user.user.id) {
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        await property.destroy();
        res.json({ message: 'Property removed' });
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};
