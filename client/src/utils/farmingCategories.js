// Fixed farming categories - these are standard agricultural product categories
export const FARMING_CATEGORIES = [
  {
    _id: "cereals",
    name: "Cereals & Grains",
    description: "Rice, Wheat, Barley, Maize, Millets, Oats, etc.",
    icon: "🌾",
  },
  {
    _id: "pulses",
    name: "Pulses & Legumes",
    description: "Lentils, Chickpeas, Kidney Beans, Green Gram, Black Gram, Peas, etc.",
    icon: "🫘",
  },
  {
    _id: "vegetables",
    name: "Vegetables",
    description: "Tomatoes, Potatoes, Onions, Carrots, Cabbage, Cauliflower, Spinach, etc.",
    icon: "🥬",
  },
  {
    _id: "fruits",
    name: "Fruits",
    description: "Apples, Bananas, Mangoes, Oranges, Grapes, Watermelons, Pomegranates, etc.",
    icon: "🍎",
  },
  {
    _id: "spices",
    name: "Spices & Condiments",
    description: "Turmeric, Chili, Coriander, Cumin, Cardamom, Pepper, Ginger, Garlic, etc.",
    icon: "🌶️",
  },
  {
    _id: "oilseeds",
    name: "Oilseeds",
    description: "Groundnut, Sunflower, Mustard, Sesame, Soybean, Safflower, etc.",
    icon: "🥜",
  },
  {
    _id: "dairy",
    name: "Dairy Products",
    description: "Milk, Ghee, Butter, Cheese, Curd, Paneer, etc.",
    icon: "🥛",
  },
  {
    _id: "poultry",
    name: "Poultry & Eggs",
    description: "Chicken, Duck, Turkey, Eggs, etc.",
    icon: "🐔",
  },
  {
    _id: "meat",
    name: "Meat & Livestock",
    description: "Goat, Sheep, Buffalo, Cattle, Pork, etc.",
    icon: "🐄",
  },
  {
    _id: "fishery",
    name: "Fish & Aquaculture",
    description: "Fish, Prawns, Crabs, Shellfish, etc.",
    icon: "🐟",
  },
  {
    _id: "flowers",
    name: "Flowers & Ornamentals",
    description: "Roses, Marigolds, Jasmine, Orchids, etc.",
    icon: "🌸",
  },
  {
    _id: "plantation",
    name: "Plantation Crops",
    description: "Tea, Coffee, Rubber, Coconut, Arecanut, Cashew, etc.",
    icon: "☕",
  },
  {
    _id: "fiber",
    name: "Fiber Crops",
    description: "Cotton, Jute, Hemp, Flax, etc.",
    icon: "🧶",
  },
  {
    _id: "sugarcane",
    name: "Sugarcane & Sugar Products",
    description: "Sugarcane, Jaggery, Sugar, etc.",
    icon: "🎋",
  },
  {
    _id: "medicinal",
    name: "Medicinal & Aromatic Plants",
    description: "Tulsi, Aloe Vera, Ashwagandha, Brahmi, Neem, etc.",
    icon: "🌿",
  },
  {
    _id: "organic",
    name: "Organic Products",
    description: "Certified organic produce of various categories",
    icon: "🌱",
  },
  {
    _id: "processed",
    name: "Processed & Value-Added",
    description: "Pickles, Jams, Dried Products, Flour, etc.",
    icon: "🥫",
  },
  {
    _id: "honey",
    name: "Honey & Bee Products",
    description: "Honey, Beeswax, Propolis, Royal Jelly, etc.",
    icon: "🍯",
  },
  {
    _id: "mushroom",
    name: "Mushrooms",
    description: "Button Mushrooms, Oyster Mushrooms, Shiitake, etc.",
    icon: "🍄",
  },
  {
    _id: "other",
    name: "Other Agricultural Products",
    description: "Other farm products not covered in above categories",
    icon: "🌾",
  },
];

// Helper function to get category by ID
export const getCategoryById = (id) => {
  return FARMING_CATEGORIES.find((cat) => cat._id === id);
};

// Helper function to get category name by ID
export const getCategoryName = (id) => {
  const category = getCategoryById(id);
  return category ? category.name : "Unknown";
};
