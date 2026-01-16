"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import PropertyCard from '@/components/PropertyCard';
import { Search } from 'lucide-react';

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    listingType: '',
    search: ''
  });

  const fetchProperties = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.location) params.append('location', filters.location);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.listingType) params.append('listingType', filters.listingType);
      if (filters.search) params.append('search', filters.search);

      const res = await api.get(`/properties?${params.toString()}`);
      setProperties(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProperties();
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero / Search Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Find your dream home</h1>
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <input
            type="text"
            name="search"
            placeholder="Keywords (e.g. Modern, Villa)"
            className="border border-gray-300 rounded-md px-3 py-2"
            value={filters.search}
            onChange={handleChange}
          />
          <input
            type="text"
            name="location"
            placeholder="Location"
            className="border border-gray-300 rounded-md px-3 py-2"
            value={filters.location}
            onChange={handleChange}
          />
          <div className="flex space-x-2">
            <input
              type="number"
              name="minPrice"
              placeholder="Min Price"
              className="border border-gray-300 rounded-md px-3 py-2 w-full"
              value={filters.minPrice}
              onChange={handleChange}
            />
            <input
              type="number"
              name="maxPrice"
              placeholder="Max Price"
              className="border border-gray-300 rounded-md px-3 py-2 w-full"
              value={filters.maxPrice}
              onChange={handleChange}
            />
          </div>
          <select
            name="listingType"
            className="border border-gray-300 rounded-md px-3 py-2 bg-white"
            value={filters.listingType}
            onChange={handleChange}
          >
            <option value="">All Types</option>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </select>
          <button
            type="submit"
            className="bg-indigo-600 text-white rounded-md px-4 py-2 hover:bg-indigo-700 flex items-center justify-center"
          >
            <Search className="h-4 w-4 mr-2" />
            Search
          </button>
        </form>
      </div>

      {/* Property List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map((property: any) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
      {properties.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No properties found. Try adjusting your search filters.
        </div>
      )}
    </div>
  );
}
