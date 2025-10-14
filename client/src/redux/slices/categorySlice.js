import { createSlice } from "@reduxjs/toolkit";
import { FARMING_CATEGORIES } from "../../utils/farmingCategories";

// Categories are now fixed and loaded from the local file
// No API calls needed for categories
const initialState = {
  categories: FARMING_CATEGORIES,
  loading: false,
  error: null,
  success: false,
};

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    // Load categories from fixed list (for consistency with existing code)
    getCategories: (state) => {
      state.loading = false;
      state.categories = FARMING_CATEGORIES;
      state.error = null;
    },
    clearCategoryError: (state) => {
      state.error = null;
    },
    resetCategorySuccess: (state) => {
      state.success = false;
    },
  },
});

export const { getCategories, clearCategoryError, resetCategorySuccess } =
  categorySlice.actions;

export default categorySlice.reducer;

