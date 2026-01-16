import { Request, Response } from 'express';
import { Bid, Property, User, Notification } from '../models/index.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const placeBid = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { propertyId, amount } = req.body;

        const property = await Property.findByPk(Number(propertyId), {
            include: [{ model: User, as: 'owner', attributes: ['username'] }],
        });
        if (!property) {
            res.status(404).json({ message: 'Property not found' });
            return;
        }

        if (property.ownerId === req.user.user.id) {
            res.status(400).json({ message: 'Owner cannot bid on their own property' });
            return;
        }

        // Get bidder info
        const bidder = await User.findByPk(req.user.user.id);

        const bid = await Bid.create({
            propertyId,
            bidderId: req.user.user.id,
            amount,
            status: 'pending'
        });

        // Create notification for property owner
        await Notification.create({
            userId: property.ownerId,
            type: 'bid_placed',
            message: `${bidder?.username} placed a bid of $${amount} on your property "${property.title}"`,
            relatedId: bid.id,
            isRead: false,
        });

        res.status(201).json(bid);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};

export const acceptBid = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const bidId = Number(req.params.id);
        const bidResult: any = await Bid.findByPk(bidId, {
            include: [
                { model: Property, as: 'property' },
                { model: User, as: 'bidder', attributes: ['username'] }
            ],
        });

        if (!bidResult) {
            res.status(404).json({ message: 'Bid not found' });
            return;
        }

        // Verify user is the property owner
        if (bidResult.property.ownerId !== req.user.user.id) {
            res.status(403).json({ message: 'Not authorized' });
            return;
        }

        // Update bid status
        bidResult.status = 'accepted';
        await bidResult.save();

        // Create notification for bidder
        await Notification.create({
            userId: bidResult.bidderId,
            type: 'bid_accepted',
            message: `Your bid of $${bidResult.amount} on "${bidResult.property.title}" has been accepted!`,
            relatedId: bidResult.id,
            isRead: false,
        });

        res.json(bidResult);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};

export const rejectBid = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const bidId = Number(req.params.id);
        const bidResult: any = await Bid.findByPk(bidId, {
            include: [
                { model: Property, as: 'property' },
                { model: User, as: 'bidder', attributes: ['username'] }
            ],
        });

        if (!bidResult) {
            res.status(404).json({ message: 'Bid not found' });
            return;
        }

        // Verify user is the property owner
        if (bidResult.property.ownerId !== req.user.user.id) {
            res.status(403).json({ message: 'Not authorized' });
            return;
        }

        // Update bid status
        bidResult.status = 'rejected';
        await bidResult.save();

        // Create notification for bidder
        await Notification.create({
            userId: bidResult.bidderId,
            type: 'bid_rejected',
            message: `Your bid of $${bidResult.amount} on "${bidResult.property.title}" has been rejected.`,
            relatedId: bidResult.id,
            isRead: false,
        });

        res.json(bidResult);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
};

export const getBidsByProperty = async (req: Request, res: Response): Promise<void> => {
    try {
        const { propertyId } = req.params;
        const bids = await Bid.findAll({
            where: { propertyId: Number(propertyId) },
            include: [{ model: User, as: 'bidder', attributes: ['username'] }],
            order: [['amount', 'DESC']]
        });
        res.json(bids);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
}

export const getMyBids = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const bids = await Bid.findAll({
            where: { bidderId: req.user.user.id },
            include: [{ model: Property, as: 'property' }]
        });
        res.json(bids);
    } catch (err) {
        console.error((err as Error).message);
        res.status(500).send('Server Error');
    }
}
