import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { prisma } from "../../lib/prisma";

const initialState = {
  transactions: [],
  categories: [],
  isLoading: false,
  error: null,
};

export const fetchTransactions = createAsyncThunk(
  "transactions/fetchTransactions",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { user } = getState().auth;
      if (!user) throw new Error("Not logged in");

      const data = await prisma.transaction.findMany({
        where: { userId: user.id },
        include: { category: true },
        orderBy: { date: "desc" },
      });

      // Serialize dates to prevent Redux non-serializable warnings
      return data.map(t => ({
        ...t,
        date: t.date instanceof Date ? t.date.toISOString() : t.date,
        createdAt: t.createdAt instanceof Date ? t.createdAt.toISOString() : t.createdAt,
      }));
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCategories = createAsyncThunk(
  "transactions/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const data = await prisma.category.findMany({
        orderBy: { name: "asc" },
      });

      return data.map(c => ({
        ...c,
        createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
      }));
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const addTransactionDb = createAsyncThunk(
  "transactions/addTransactionDb",
  async (tx, { getState, rejectWithValue }) => {
    try {
      const { user } = getState().auth;
      if (!user) throw new Error("Not logged in");

      let parsedDate = new Date();
      if (tx.date) {
        const tempDate = new Date(tx.date);
        if (!isNaN(tempDate.getTime())) {
          parsedDate = tempDate;
        }
      }

      const data = await prisma.transaction.create({
        data: {
          userId: user.id,
          title: tx.merchant || tx.description || "New Transaction",
          amount: tx.amount,
          type: tx.type,
          date: parsedDate,
          categoryId: tx.category_id || null,
        },
        include: { category: true },
      });

      return {
        ...data,
        date: data.date instanceof Date ? data.date.toISOString() : data.date,
        createdAt: data.createdAt instanceof Date ? data.createdAt.toISOString() : data.createdAt,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const transactionSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.transactions = action.payload.map(t => ({
          ...t,
          category: t.category?.name || "Uncategorized",
          icon: t.category?.icon || "💵"
        }));
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(addTransactionDb.fulfilled, (state, action) => {
        const t = action.payload;
        state.transactions.unshift({
          ...t,
          category: t.category?.name || "Uncategorized",
          icon: t.category?.icon || "💵"
        });
      });
  },
});

export default transactionSlice.reducer;
