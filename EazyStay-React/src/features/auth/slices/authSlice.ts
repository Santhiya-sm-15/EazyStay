import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getProfile } from "../services/authService";

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    mobile_number: string;
    date_of_birth: Date;
    image: string;
} 

export const fetchUser = createAsyncThunk(
    "users/profile",
    async () => {
        const user = await getProfile();
        return user;
    }
)

type UserState = {
    user: User|null;
    loading: boolean;
    error: any|null;
}

const initialState: UserState = {
    user: null,
    loading: false,
    error: null
};

const authSlice = createSlice({
    name:"auth",
    initialState,
    reducers: {
        doLogout: (state: any) => {
            state.user = null;
            state.loading = false;
            state.error = null;
        }
    },
    extraReducers: (builder: any) => {
        builder
        .addCase(fetchUser.pending,(state: any) => { state.loading = true })
        .addCase(fetchUser.fulfilled,(state: any, action: any) => {
            state.user = action.payload;
            state.loading = false;
            state.error = null;
        })
        .addCase(fetchUser.rejected,(state: any) => { 
            state.error = "Fetching data failed";
            state.loading = false;
        })
    }
})

export const { doLogout } = authSlice.actions;
export default authSlice.reducer;