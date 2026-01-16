"use client";

import { useEffect, useState, use } from 'react';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MapPin, User, Calendar, CheckCircle } from 'lucide-react';

export default function PropertyDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const [property, setProperty] = useState<any>(null);
    const [bids, setBids] = useState([]);
    const [bidAmount, setBidAmount] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);

    // Unwrap params using React.use()
    const { id } = use(params);

    useEffect(() => {
        setCurrentUserId(localStorage.getItem('id'));
        if (id) {
            fetchProperty(id);
        }
    }, [id]);

    const fetchProperty = async (id: string) => {
        try {
            const res = await api.get(`/properties/${id}`);
            setProperty(res.data);
            if (res.data.ownerId === Number(localStorage.getItem('id'))) {
                fetchBids(id);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchBids = async (id: string) => {
        try {
            const res = await api.get(`/bids/property/${id}`);
            setBids(res.data);
        } catch (err) {
            console.error(err);
        }
    }

    const handlePlaceBid = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            await api.post('/bids', { propertyId: property.id, amount: bidAmount });
            setSuccess('Bid placed successfully!');
            setBidAmount('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to place bid');
        }
    }

    if (!property) return <div className="text-center py-12">Loading...</div>;

    const isOwner = currentUserId && Number(currentUserId) === property.ownerId;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="relative h-64 sm:h-96 bg-gray-200">
                    {property.imageUrl ? (
                        <img src={property.imageUrl} alt={property.title} className="w-full h-full object-cover" />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500 text-lg">No Image Available</div>
                    )}
                </div>
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-2xl leading-6 font-medium text-gray-900">{property.title}</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500 flex items-center">
                        <MapPin className="h-4 w-4 mr-1" /> {property.location}
                    </p>
                    <p className="mt-2 text-xl font-bold text-indigo-600">${Number(property.price).toLocaleString()} <span className="text-sm font-normal text-gray-500">/ {property.listingType}</span></p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">Description</dt>
                            <dd className="mt-1 text-sm text-gray-900">{property.description}</dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">Owner</dt>
                            <dd className="mt-1 text-sm text-gray-900 flex items-center"><User className="h-4 w-4 mr-1" /> {property.owner?.username}</dd>
                        </div>
                    </dl>
                </div>
            </div>

            {/* Bidding Section */}
            <div className="mt-8">
                {isOwner ? (
                    <div className="bg-white shadow sm:rounded-lg">
                        <div className="px-4 py-5 sm:px-6">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Bids Received</h3>
                        </div>
                        <ul className="divide-y divide-gray-200">
                            {bids.map((bid: any) => (
                                <li key={bid.id} className="px-4 py-4 sm:px-6 flex justify-between items-center">
                                    <div>
                                        <p className="text-sm font-medium text-indigo-600">Bid Amount: ${Number(bid.amount).toLocaleString()}</p>
                                        <p className="text-xs text-gray-500">by {bid.bidder?.username}</p>
                                    </div>
                                    <div>
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bid.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                            {bid.status}
                                        </span>
                                    </div>
                                </li>
                            ))}
                            {bids.length === 0 && <li className="px-4 py-4 text-gray-500">No bids yet.</li>}
                        </ul>
                    </div>
                ) : (
                    currentUserId && (
                        <div className="bg-white shadow sm:rounded-lg p-6">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Place a Bid</h3>
                            <form onSubmit={handlePlaceBid} className="flex flex-col sm:flex-row gap-4">
                                <input
                                    type="number"
                                    required
                                    placeholder="Enter amount"
                                    className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                                    value={bidAmount}
                                    onChange={(e) => setBidAmount(e.target.value)}
                                />
                                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
                                    Place Bid
                                </button>
                            </form>
                            {success && <p className="mt-2 text-green-600 text-sm flex items-center"><CheckCircle className="h-4 w-4 mr-1" />{success}</p>}
                            {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
                        </div>
                    )
                )}
                {!currentUserId && (
                    <div className="mt-4 text-center">
                        <Link href="/login" className="text-indigo-600 hover:text-indigo-800">Login to place a bid</Link>
                    </div>
                )}
            </div>
        </div>
    );
}
