import User from './User.js';
import Property from './Property.js';
import Bid from './Bid.js';
import Notification from './Notification.js';

// Associations
User.hasMany(Property, { foreignKey: 'ownerId', as: 'properties' });
Property.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });

User.hasMany(Bid, { foreignKey: 'bidderId', as: 'bids' });
Bid.belongsTo(User, { foreignKey: 'bidderId', as: 'bidder' });

Property.hasMany(Bid, { foreignKey: 'propertyId', as: 'bids' });
Bid.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export { User, Property, Bid, Notification };
