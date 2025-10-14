import { useState, useRef, useEffect } from "react";
import { FaChevronDown, FaSearch, FaTimes } from "react-icons/fa";

const CategorySelector = ({ 
  value, 
  onChange, 
  categories, 
  error,
  name = "category",
  id = "category",
  required = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  const selectedCategory = categories.find(cat => cat._id === value);
  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (category) => {
    onChange({
      target: {
        name,
        value: category._id,
      },
    });
    setIsOpen(false);
    setSearchTerm("");
  };

  const clearSelection = (e) => {
    e.stopPropagation();
    onChange({
      target: {
        name,
        value: "",
      },
    });
    setSearchTerm("");
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Selected value display */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 flex items-center justify-between bg-white ${
          error ? "border-red-500" : "border-gray-300"
        }`}
      >
        <span className={selectedCategory ? "text-gray-900" : "text-gray-400"}>
          {selectedCategory ? (
            <span>
              {selectedCategory.icon} {selectedCategory.name}
            </span>
          ) : (
            "Select a category"
          )}
        </span>
        <div className="flex items-center gap-2">
          {selectedCategory && (
            <FaTimes
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
              onClick={clearSelection}
            />
          )}
          <FaChevronDown
            className={`text-gray-400 transition-transform ${
              isOpen ? "transform rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 flex flex-col">
          {/* Search input */}
          <div className="p-2 border-b border-gray-200 sticky top-0 bg-white">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
              />
            </div>
          </div>

          {/* Category list */}
          <div className="overflow-y-auto max-h-64 scrollbar-thin">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  onClick={() => handleSelect(category)}
                  className={`w-full text-left px-4 py-3 hover:bg-green-50 transition-colors border-b border-gray-100 last:border-b-0 ${
                    value === category._id ? "bg-green-100" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl flex-shrink-0">{category.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 text-sm">
                        {category.name}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {category.description}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-gray-500 text-sm">
                No categories found
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hidden input for form compatibility */}
      <input
        type="hidden"
        name={name}
        id={id}
        value={value}
        required={required}
      />
    </div>
  );
};

export default CategorySelector;
