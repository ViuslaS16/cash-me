import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { prisma } from "../../lib/prisma";

// Hash password with SHA-256
const hashPassword = async (password) => {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
};

export const checkSecurityStatus = createAsyncThunk(
  "auth/checkSecurityStatus",
  async (_, { rejectWithValue }) => {
    try {
      const pin = await SecureStore.getItemAsync("app_pin");
      const biometricsPref = await SecureStore.getItemAsync("biometrics_enabled");

      return {
        hasPinSet: !!pin,
        biometricsEnabled: biometricsPref === "true",
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const wipeSecurityData = createAsyncThunk(
  "auth/wipeSecurityData",
  async (_, { rejectWithValue }) => {
    try {
      await SecureStore.deleteItemAsync("app_pin");
      await SecureStore.deleteItemAsync("biometrics_enabled");
      return true;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Local DB Sign Up Thunk
export const localSignUp = createAsyncThunk(
  "auth/localSignUp",
  async ({ fullName, email, password, employmentStatus, monthlySalary }, { dispatch, rejectWithValue }) => {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() }
      });

      if (existingUser) {
        throw new Error("An account with this email already exists.");
      }

      const passwordHash = await hashPassword(password);
      const user = await prisma.user.create({
        data: {
          fullName,
          email: email.trim().toLowerCase(),
          passwordHash,
          employmentStatus: employmentStatus || 'freelancer',
          monthlySalary: Number(monthlySalary) || 0.0,
        }
      });

      const sessionUser = {
        id: user.id,
        email: user.email,
        name: user.fullName,
        employmentStatus: user.employmentStatus,
        monthlySalary: user.monthlySalary,
        user_metadata: {
          full_name: user.fullName,
          employment_status: user.employmentStatus,
          monthly_salary: user.monthlySalary
        }
      };

      await AsyncStorage.setItem("auth_user", JSON.stringify(sessionUser));
      dispatch(setUser(sessionUser));
      dispatch(checkSecurityStatus());
      return sessionUser;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Local DB Login Thunk
export const localLogin = createAsyncThunk(
  "auth/localLogin",
  async ({ email, password }, { dispatch, rejectWithValue }) => {
    try {
      const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() }
      });

      if (!user) {
        throw new Error("Incorrect email or password.");
      }

      const passwordHash = await hashPassword(password);
      if (user.passwordHash !== passwordHash) {
        throw new Error("Incorrect email or password.");
      }

      const sessionUser = {
        id: user.id,
        email: user.email,
        name: user.fullName,
        employmentStatus: user.employmentStatus,
        monthlySalary: user.monthlySalary,
        user_metadata: {
          full_name: user.fullName,
          employment_status: user.employmentStatus,
          monthly_salary: user.monthlySalary
        }
      };

      await AsyncStorage.setItem("auth_user", JSON.stringify(sessionUser));
      dispatch(setUser(sessionUser));
      dispatch(checkSecurityStatus());
      return sessionUser;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Local DB Logout Thunk
export const localLogout = createAsyncThunk(
  "auth/localLogout",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      await AsyncStorage.removeItem("auth_user");
      await SecureStore.deleteItemAsync("app_pin");
      await SecureStore.deleteItemAsync("biometrics_enabled");
      dispatch(logout());
      return true;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// Restore session from AsyncStorage
export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const userJson = await AsyncStorage.getItem("auth_user");
      if (userJson) {
        const sessionUser = JSON.parse(userJson);
        dispatch(setUser(sessionUser));
        dispatch(checkSecurityStatus());
        return sessionUser;
      }
      return null;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  
  // Security Locks
  hasPinSet: null, // null = checking, true/false = defined
  isAppUnlocked: false,
  biometricsEnabled: false,
  
  isLoading: false,
  error: null,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      
      if (!action.payload) {
        state.isAppUnlocked = false; 
      }
    },
    setAppUnlocked: (state, action) => {
      state.isAppUnlocked = action.payload;
    },
    pinCreated: (state) => {
      state.hasPinSet = true;
      state.isAppUnlocked = true;
    },
    setBiometrics: (state, action) => {
      state.biometricsEnabled = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isAppUnlocked = false;
      state.hasPinSet = false;
      state.biometricsEnabled = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSecurityStatus.fulfilled, (state, action) => {
        state.hasPinSet = action.payload.hasPinSet;
        state.biometricsEnabled = action.payload.biometricsEnabled;
      })
      .addCase(checkSecurityStatus.rejected, (state) => {
        state.hasPinSet = false;
        state.biometricsEnabled = false;
      })
      .addCase(wipeSecurityData.fulfilled, (state) => {
        state.hasPinSet = false;
        state.biometricsEnabled = false;
        state.isAppUnlocked = false;
      })
      .addCase(localSignUp.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(localSignUp.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(localSignUp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(localLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(localLogin.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(localLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export const { 
  setUser, 
  setAppUnlocked, 
  pinCreated, 
  setBiometrics, 
  setLoading, 
  setError, 
  logout 
} = authSlice.actions;

export default authSlice.reducer;
