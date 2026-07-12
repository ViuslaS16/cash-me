import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { prisma } from "../../lib/prisma";

const initialState = {
  budgets: [],
  isLoading: false,
  error: null,
};

export const fetchBudgets = createAsyncThunk(
  "budgets/fetchBudgets",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { user } = getState().auth;
      if (!user) throw new Error("Not logged in");

      const data = await prisma.budget.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "asc" },
      });

      return data.map(b => ({
        ...b,
        createdAt: b.createdAt instanceof Date ? b.createdAt.toISOString() : b.createdAt,
      }));
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const budgetSlice = createSlice({
  name: "budgets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.budgets = action.payload;
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export default budgetSlice.reducer;
