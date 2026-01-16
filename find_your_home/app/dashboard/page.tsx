"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import PropertyCard from '@/components/PropertyCard';
import Link from 'next/link';
import { Check, X } from 'lucide-react';

export default function DashboardPage() {
    const [activeTab, setActiveTab] = useState('properties');
    const [myProperties, setMyProperties] = useState([]);
    const [myBids, setMyBids] = useState([]);
    const [propertyBids, setPropertyBids] = useState<{ [key: number]: any[] }>({});
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const id = localStorage.getItem('id');
        setUserId(id);

        if (id) {
            fetchMyProperties(id);
            fetchMyBids();
        }
    }, []);

    const fetchMyProperties = async (id: string) => {
        try {
            const res = await api.get(`/properties?ownerId=${id}`);
            setMyProperties(res.data);
            // Fetch bids for each property
            res.data.forEach(async (property: any) => {
                const bidsRes = await api.get(`/bids/property/${property.id}`);
                setPropertyBids(prev => ({ ...prev, [property.id]: bidsRes.data }));
            });
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMyBids = async () => {
        try {
            const res = await api.get('/bids/my-bids');
            setMyBids(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAcceptBid = async (bidId: number, propertyId: number) => {
        try {
            await api.put(`/bids/${bidId}/accept`);
            // Refresh bids for this property
            const bidsRes = await api.get(`/bids/property/${propertyId}`);
            setPropertyBids(prev => ({ ...prev, [propertyId]: bidsRes.data }));
        } catch (err) {
            console.error('Failed to accept bid');
        }
    };

    const handleRejectBid = async (bidId: number, propertyId: number) => {
        try {
            await api.put(`/bids/${bidId}/reject`);
            // Refresh bids for this property
            const bidsRes = await api.get(`/bids/property/${propertyId}`);
            setPropertyBids(prev => ({ ...prev, [propertyId]: bidsRes.data }));
        } catch (err) {
            console.error('Failed to reject bid');
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

            <div className="bg-white rounded-lg shadow mb-8">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex">
                        <button
                            onClick={() => setActiveTab('properties')}
                            className={`${activeTab === 'properties'
                                ? 'border-indigo-500 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm`}
                        >
                            My Properties
                        </button>
                        <button
                            onClick={() => setActiveTab('bids')}
                            className={`${activeTab === 'bids'
                                ? 'border-indigo-500 text-indigo-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm`}
                        >
                            My Bids
                        </button>
                    </nav>
                </div>
            </div>

            {activeTab === 'properties' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-900">Listings</h2>
                        <Link href="/add-property" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 text-sm">
                            Add New Property
                        </Link>
                    </div>

                    <div className="space-y-6">
                        {myProperties.map((property: any) => (
                            <div key={property.id} className="bg-white rounded-lg shadow overflow-hidden">
                                <div className="p-4">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">{property.title}</h3>
                                            <p className="text-sm text-gray-500">{property.location}</p>
                                            <p className="text-lg font-bold text-indigo-600 mt-1">${Number(property.price).toLocaleString()}</p>
                                        </div>
                                        <Link
                                            href={`/properties/${property.id}`}
                                            className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                                        >
                                            View Details
                                        </Link>
                                    </div>

                                    {/* Bids on this property */}
                                    {propertyBids[property.id] && propertyBids[property.id].length > 0 && (
                                        <div className="mt-4 border-t pt-4">
                                            <h4 className="text-sm font-semibold text-gray-700 mb-3">
                                                Bids ({propertyBids[property.id].length})
                                            </h4>
                                            <div className="space-y-2">
                                                {propertyBids[property.id].map((bid: any) => (
                                                    <div key={bid.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium text-gray-900">
                                                                {bid.bidder?.username} - ${Number(bid.amount).toLocaleString()}
                                                            </p>
                                                            <p className={`text-xs mt-1 ${bid.status === 'accepted' ? 'text-green-600' :
                                                                    bid.status === 'rejected' ? 'text-red-600' :
                                                                        'text-yellow-600'
                                                                }`}>
                                                                Status: {bid.status}
                                                            </p>
                                                        </div>
                                                        {bid.status === 'pending' && (
                                                            <div className="flex space-x-2">
                                                                <button
                                                                    onClick={() => handleAcceptBid(bid.id, property.id)}
                                                                    className="flex items-center px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                                                                >
                                                                    <Check className="h-4 w-4 mr-1" />
                                                                    Accept
                                                                </button>
                                                                <button
                                                                    onClick={() => handleRejectBid(bid.id, property.id)}
                                                                    className="flex items-center px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                                                                >
                                                                    <X className="h-4 w-4 mr-1" />
                                                                    Reject
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {myProperties.length === 0 && <span className="text-gray-500">You haven't listed any properties yet.</span>}
                    </div>
                </div>
            )}

            {activeTab === 'bids' && (
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <ul className="divide-y divide-gray-200">
                        {myBids.map((bid: any) => (
                            <li key={bid.id}>
                                <Link href={`/properties/${bid.propertyId}`} className="block hover:bg-gray-50">
                                    <div className="px-4 py-4 sm:px-6">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-indigo-600 truncate">{bid.property.title}</p>
                                            <div className="ml-2 flex-shrink-0 flex">
                                                <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bid.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                                    bid.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {bid.status}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-2 sm:flex sm:justify-between">
                                            <div className="sm:flex">
                                                <p className="flex items-center text-sm text-gray-500">
                                                    Bid Amount: ${Number(bid.amount).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </li>
                        ))}
                        {myBids.length === 0 && <li className="px-4 py-4 text-gray-500">No active bids.</li>}
                    </ul>
                </div>
            )}
        </div>
    );
}
