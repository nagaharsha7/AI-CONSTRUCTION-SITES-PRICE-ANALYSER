import React, { useState } from 'react';
import { Calculator, MapPin, Building, Layers, Sparkles } from 'lucide-react';

export default function EstimateForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    area: '',
    building_type: 'Residential House',
    floors: 1,
    quality: 'Standard',
    location: 'Hyderabad',
    has_basement: false,
    has_parking: false,
    interior_finish: 'Standard'
  });

  const buildingTypes = [
    'Residential House',
    'Villa',
    'Apartment',
    'Commercial Building',
    'Office Building'
  ];

  const materialQualities = [
    { name: 'Basic', desc: '₹1,800/sq ft (Standard brick, normal cement)' },
    { name: 'Standard', desc: '₹2,200/sq ft (Red brick, brand steel)' },
    { name: 'Premium', desc: '₹2,800/sq ft (Engineered wood, high grade tiles)' },
    { name: 'Luxury', desc: '₹3,500/sq ft (Premium marble, premium fittings)' }
  ];

  const locations = [
    'Hyderabad',
    'Bangalore',
    'Chennai',
    'Mumbai',
    'Delhi',
    'Pune',
    'Custom'
  ];

  const interiorFinishes = ['Basic', 'Standard', 'Premium', 'Luxury'];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSelect = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.area || isNaN(formData.area) || Number(formData.area) <= 0) {
      alert("Please enter a valid plot area greater than 0");
      return;
    }
    onSubmit({
      ...formData,
      area: parseFloat(formData.area),
      floors: parseInt(formData.floors)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 text-sm">
      {/* Area & Building Type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-slate-300">Plot Area (Square Feet)</label>
          <div className="relative">
            <input
              type="number"
              name="area"
              value={formData.area}
              onChange={handleChange}
              placeholder="e.g. 1500"
              required
              min="10"
              disabled={loading}
              className="glass-input w-full pl-12 pr-4"
            />
            <Calculator className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-semibold text-slate-300">Building Type</label>
          <div className="relative">
            <select
              name="building_type"
              value={formData.building_type}
              onChange={handleChange}
              disabled={loading}
              className="glass-input w-full pl-12 pr-4 appearance-none bg-dark-900 cursor-pointer"
            >
              {buildingTypes.map((type) => (
                <option key={type} value={type} className="bg-dark-950 text-white">{type}</option>
              ))}
            </select>
            <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Floors & Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-slate-300">Number of Floors</label>
          <div className="relative">
            <select
              name="floors"
              value={formData.floors}
              onChange={handleChange}
              disabled={loading}
              className="glass-input w-full pl-12 pr-4 appearance-none bg-dark-900 cursor-pointer"
            >
              {[1, 2, 3, 4, 5].map((num) => (
                <option key={num} value={num} className="bg-dark-950 text-white">
                  {num} {num === 5 ? 'Floors+' : num === 1 ? 'Floor' : 'Floors'}
                </option>
              ))}
            </select>
            <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-semibold text-slate-300">Location (City Multipliers)</label>
          <div className="relative">
            <select
              name="location"
              value={formData.location}
              onChange={handleChange}
              disabled={loading}
              className="glass-input w-full pl-12 pr-4 appearance-none bg-dark-900 cursor-pointer"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc} className="bg-dark-950 text-white">{loc}</option>
              ))}
            </select>
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Material Quality Cards */}
      <div className="flex flex-col gap-2.5">
        <label className="font-semibold text-slate-300">Material Quality</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {materialQualities.map((q) => (
            <button
              key={q.name}
              type="button"
              disabled={loading}
              onClick={() => handleSelect('quality', q.name)}
              className={`text-left p-4 rounded-xl border flex flex-col gap-1 transition-all duration-200 focus:outline-none 
                ${formData.quality === q.name 
                  ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-500/5' 
                  : 'border-white/5 bg-dark-900 hover:border-white/10 hover:bg-dark-800'}`}
            >
              <span className={`font-bold ${formData.quality === q.name ? 'text-primary-400' : 'text-slate-200'}`}>
                {q.name}
              </span>
              <span className="text-[10px] text-slate-400 font-medium leading-normal">{q.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Interior Quality & Inclusions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        {/* Interior Selection */}
        <div className="flex flex-col gap-2 md:col-span-1">
          <label className="font-semibold text-slate-300">Interior Finish</label>
          <div className="relative">
            <select
              name="interior_finish"
              value={formData.interior_finish}
              onChange={handleChange}
              disabled={loading}
              className="glass-input w-full px-4 appearance-none bg-dark-900 cursor-pointer"
            >
              {interiorFinishes.map((int) => (
                <option key={int} value={int} className="bg-dark-950 text-white">{int} Finish</option>
              ))}
            </select>
          </div>
        </div>

        {/* Checkbox inclusions */}
        <div className="flex flex-col sm:flex-row gap-6 md:col-span-2 pb-1.5 md:pl-4">
          <label className="relative flex items-center gap-3.5 cursor-pointer group py-2">
            <input
              type="checkbox"
              name="has_basement"
              checked={formData.has_basement}
              onChange={handleChange}
              disabled={loading}
              className="sr-only peer"
            />
            <div className="w-5 h-5 rounded border border-white/10 bg-dark-900 peer-checked:bg-primary-500 peer-checked:border-transparent flex items-center justify-center transition-all">
              {formData.has_basement && (
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className="text-slate-300 group-hover:text-white transition-colors">Include Basement (+10%)</span>
          </label>

          <label className="relative flex items-center gap-3.5 cursor-pointer group py-2">
            <input
              type="checkbox"
              name="has_parking"
              checked={formData.has_parking}
              onChange={handleChange}
              disabled={loading}
              className="sr-only peer"
            />
            <div className="w-5 h-5 rounded border border-white/10 bg-dark-900 peer-checked:bg-primary-500 peer-checked:border-transparent flex items-center justify-center transition-all">
              {formData.has_parking && (
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className="text-slate-300 group-hover:text-white transition-colors">Include Parking (+5%)</span>
          </label>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full mt-2 font-bold text-white bg-sky-gradient hover:opacity-95 shadow-lg shadow-sky-500/20 py-4 px-6 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-55 disabled:cursor-not-allowed group"
      >
        <Sparkles className="w-5 h-5 text-glow group-hover:rotate-12 transition-transform" />
        {loading ? 'Analyzing Project & Generating Estimate...' : 'Calculate Construction Cost'}
      </button>
    </form>
  );
}
