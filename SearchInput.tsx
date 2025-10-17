
import React from 'react';

interface SearchInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSearch: () => void;
  isLoading: boolean;
  isSearching: boolean;
}

const SearchInput: React.FC<SearchInputProps> = ({ value, onChange, onSearch, isLoading, isSearching }) => {
  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      onSearch();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 mb-6">
      <label htmlFor="civilId" className="text-lg font-bold">الرقم المدني:</label>
      <input
        type="text"
        id="civilId"
        value={value}
        onChange={onChange}
        onKeyPress={handleKeyPress}
        placeholder="أدخل الرقم المدني هنا"
        className="w-4/5 max-w-xs p-3 border-2 border-[#a7e4de] rounded-lg text-center transition-all duration-300 focus:outline-none focus:border-[#20b2aa] focus:ring-2 focus:ring-[#20b2aa]/50"
        disabled={isLoading}
        aria-label="الرقم المدني"
      />
      <button
        onClick={onSearch}
        className="bg-[#20b2aa] text-white py-3 px-8 rounded-lg text-lg font-bold cursor-pointer transition-all duration-300 hover:bg-[#1a9c94] hover:-translate-y-0.5 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
        disabled={isLoading || isSearching}
        aria-live="polite"
      >
        {isSearching ? 'جار البحث...' : 'عرض البيانات'}
      </button>
    </div>
  );
};

export default SearchInput;
