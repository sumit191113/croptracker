import React, { useState, useEffect, useRef } from 'react';
import { PriceRecord } from '../types';
import { getVegetableList, addVegetable } from '../services/storageService';
import { Save, Calendar, IndianRupee, Sprout, ChevronDown, Plus, X } from 'lucide-react';

interface Props {
  onSave: (record: PriceRecord) => void;
}

const AddPriceForm: React.FC<Props> = ({ onSave }) => {
  // Form State
  const [price, setPrice] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [market, setMarket] = useState('');
  
  // Vegetable Selection State
  const [vegList, setVegList] = useState<string[]>([]);
  const [filteredVegs, setFilteredVegs] = useState<string[]>([]);
  const [vegetableInput, setVegetableInput] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Add New Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVegName, setNewVegName] = useState('');

  // UI State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Load vegetable list on mount
  useEffect(() => {
    const list = getVegetableList();
    setVegList(list);
    setFilteredVegs(list);
    // Default suggestion but don't force it if user wants to type
    if (list.length > 0) {
        setVegetableInput(list[0]);
    }
  }, []);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setVegetableInput(query);
    setIsDropdownOpen(true);

    if (!query) {
      setFilteredVegs(vegList);
    } else {
      setFilteredVegs(vegList.filter(v => 
        v.toLowerCase().includes(query.toLowerCase())
      ));
    }
  };

  const handleSelectVegetable = (veg: string) => {
    setVegetableInput(veg);
    setIsDropdownOpen(false);
  };

  const handleSaveNewVegFromModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVegName.trim()) return;

    const updatedList = addVegetable(newVegName);
    setVegList(updatedList);
    setFilteredVegs(updatedList);
    setVegetableInput(newVegName.trim()); // Auto select the new one
    setShowAddModal(false);
    setNewVegName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalVegName = vegetableInput.trim();
    if (!price || !date || !finalVegName) return;

    setIsSubmitting(true);

    // Implicitly add vegetable if it doesn't exist in the list
    // Check case-insensitive to avoid duplicates like "Potato" vs "potato"
    const existingMatch = vegList.find(v => v.toLowerCase() === finalVegName.toLowerCase());
    let actualVegetableName = finalVegName;

    if (existingMatch) {
        actualVegetableName = existingMatch;
    } else {
        // It's a new vegetable typed directly
        const updatedList = addVegetable(finalVegName);
        setVegList(updatedList); // Update local state for next time
    }

    const newRecord: PriceRecord = {
      id: crypto.randomUUID(),
      vegetable: actualVegetableName,
      price: parseFloat(price),
      date,
      market: market || 'Local Mandi',
      timestamp: Date.now(),
    };

    setTimeout(() => {
        onSave(newRecord);
        setPrice('');
        setMarket('');
        setIsSubmitting(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    }, 600);
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 animate-fade-in relative">
      <div className="bg-white rounded-2xl shadow-lg border border-green-100 overflow-visible relative z-10">
        <div className="bg-kisan-600 p-4 text-white rounded-t-2xl">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Sprout className="w-6 h-6" />
            Nayi Entry (New Price)
          </h2>
          <p className="text-kisan-100 text-sm">Add today's Mandi rate</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
            
          {/* Custom Autocomplete Vegetable Input */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Sabzi (Vegetable)</label>
            <div className="relative">
              <input
                type="text"
                value={vegetableInput}
                onChange={handleSearch}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder="Type or select vegetable..."
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-kisan-500 focus:border-kisan-500 outline-none font-medium pr-10"
                autoComplete="off"
              />
              <div 
                className="absolute right-3 top-3 text-gray-400 cursor-pointer hover:text-gray-600"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <ChevronDown className={`w-5 h-5 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>

            {/* Dropdown List */}
            {isDropdownOpen && (
              <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-60 overflow-y-auto">
                {filteredVegs.length > 0 ? (
                    filteredVegs.map((veg) => (
                    <div
                        key={veg}
                        onClick={() => handleSelectVegetable(veg)}
                        className="p-3 hover:bg-kisan-50 cursor-pointer border-b border-gray-50 last:border-none text-gray-800 font-medium"
                    >
                        {veg}
                    </div>
                    ))
                ) : (
                    <div className="p-3 text-gray-500 text-sm text-center">
                        No match found
                    </div>
                )}
                
                {/* Add New Option at Bottom */}
                <div 
                    onClick={() => {
                        setIsDropdownOpen(false);
                        setShowAddModal(true);
                    }}
                    className="p-3 bg-gray-50 text-kisan-700 font-bold cursor-pointer hover:bg-gray-100 flex items-center gap-2 border-t border-gray-100 sticky bottom-0"
                >
                    <Plus className="w-4 h-4" /> Add New Vegetable
                </div>
              </div>
            )}
          </div>

          {/* Price Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Daam / Rate (₹ per Kg)</label>
            <div className="relative">
              <div className="absolute left-3 top-3 text-gray-500">
                <IndianRupee className="w-5 h-5" />
              </div>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 45"
                className="w-full pl-10 p-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-kisan-500 outline-none text-lg font-bold text-gray-800"
                required
              />
            </div>
          </div>

          {/* Date Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Tareekh (Date)</label>
            <div className="relative">
              <div className="absolute left-3 top-3 text-gray-500">
                <Calendar className="w-5 h-5" />
              </div>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 p-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-kisan-500 outline-none"
                required
              />
            </div>
          </div>

          {/* Market Input (Optional) */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Mandi Name (Optional)</label>
            <input
              type="text"
              value={market}
              onChange={(e) => setMarket(e.target.value)}
              placeholder="e.g. Azadpur Mandi"
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-kisan-500 outline-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-md transition-all flex items-center justify-center gap-2
              ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-kisan-600 hover:bg-kisan-700 active:scale-95'}`}
          >
            {isSubmitting ? 'Saving...' : (
                <>
                    <Save className="w-5 h-5" /> Save Rate
                </>
            )}
          </button>
        </form>
      </div>

      {/* Success Notification */}
      {showSuccess && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 z-50 animate-bounce">
            <span className="text-xl">✓</span> Saved Successfully!
        </div>
      )}

      {/* Add New Vegetable Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm relative z-10 p-6 animate-fade-in">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-800">Add New Vegetable</h3>
                    <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSaveNewVegFromModal}>
                    <label className="block text-sm text-gray-600 mb-2">Vegetable Name</label>
                    <input 
                        type="text"
                        value={newVegName}
                        onChange={(e) => setNewVegName(e.target.value)}
                        placeholder="e.g. Zucchini"
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-kisan-500 outline-none mb-4 font-medium"
                        autoFocus
                    />
                    <button 
                        type="submit"
                        className="w-full bg-kisan-600 text-white py-3 rounded-xl font-bold hover:bg-kisan-700"
                    >
                        Add & Select
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default AddPriceForm;