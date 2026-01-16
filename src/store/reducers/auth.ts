import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {User} from "@modules/auth/models/User.ts";

export interface AuthState {
    currentUser: User | null
    token: string | null;
}

const initialState: AuthState = {
    currentUser: null,
    token: null,
};

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginSuccess: (
            state: AuthState,
            action: PayloadAction<{ token: string }>,
        ) => {
            state.token = action.payload.token;
        },
        setCurrentUser: (
            state: AuthState,
            action: PayloadAction<{ user: User | null }>
        ) => {
            state.currentUser = action.payload.user;
        },
        logout: (state: AuthState) => {
            state.currentUser = null;
            state.token = null;
        },
    },
});

export const {loginSuccess, setCurrentUser, logout} = authSlice.actions;

export default authSlice.reducer;