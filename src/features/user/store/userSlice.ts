import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import * as api from "@/features/shared/lib/api/user";
import { createAppThunk } from "@/features/shared/utils/createThunk";
import { UserResponse } from "@/features/shared/types/responses/user";
import { UpdateUserPayload, UserPayload } from "@/features/shared/types/payloads/user";

export interface UserState {
  users: UserResponse[];
  me: UserResponse | null;
  loading: boolean;
  error: string | null;
  success: string | null;
}

const initialState: UserState = {
  users: [],
  me: null,
  loading: false,
  error: null,
  success: null,
};

// GET /api/users
export const listUsers = createAppThunk("user/list", api.listUsers);

// GET /api/users/{id}
export const getUser = createAppThunk("user/get", api.getUser);

// POST /api/users
export const createUser = createAppThunk("user/create", api.createUser);

// PUT /api/users/{id}
export const updateUser = createAppThunk<
  UserResponse,
  { id: string; payload: UpdateUserPayload }
>("user/update", ({ id, payload }) => api.updateUser(id, payload));

// PATCH /api/users/{id}
export const patchUser = createAppThunk<
  UserResponse,
  { id: string; payload: Partial<UserPayload> }
>("user/patch", ({ id, payload }) => api.patchUser(id, payload));

// DELETE /api/users/{id}
export const deleteUser = createAppThunk("user/delete", api.deleteUser);

// GET /api/users/search
export const searchUsers = createAppThunk("user/search", api.searchUsers);

// PATCH /api/users/{id}/roles
export const updateUserRole = createAppThunk<
  UserResponse,
  { id: string; role: string }
>("user/updateRole", ({ id, role }) => api.updateUserRole(id, role));

// GET /api/users/me
export const getMe = createAppThunk("user/me", api.getMe);

// PUT /api/v2/users/me (Replace identity)
export const replaceMe = createAppThunk("user/replaceMe", api.replaceMe);

// PATCH /api/v2/users/me (Partial update identity)
export const patchMe = createAppThunk("user/patchMe", api.patchMe);

// DELETE /api/v2/users/me (Deactivate account)
export const deleteMe = createAppThunk("user/deleteMe", api.deleteMe);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearSuccess(state) {
      state.success = null;
    },
    updateMe(state, action: PayloadAction<Partial<UserResponse>>) {
      if (state.me) {
        state.me = { ...state.me, ...action.payload };
      }
    },
    changeUsername(state, action: PayloadAction<string>) {
      if (state.me) {
        state.me.username = action.payload;
      }
    },
    changePassword(state, action: PayloadAction<{ old_password: string; new_password: string }>) {},
    deactivateMe(state) {
      state.me = null;
    },
    reactivateMe(state) {},
  },
  extraReducers: (builder) => {
    const thunks = [
      listUsers,
      getUser,
      createUser,
      updateUser,
      patchUser,
      deleteUser,
      searchUsers,
      updateUserRole,
      getMe,
      replaceMe,
      patchMe,
      deleteMe,
    ];

    thunks.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
          state.success = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;
          const type = thunk.typePrefix;

          switch (type) {
            case "user/list":
            case "user/search":
              state.users = action.payload as UserResponse[];
              break;

            case "user/me":
            case "user/replaceMe":
            case "user/patchMe":
              state.me = action.payload as UserResponse;
              state.success = "Identity updated successfully";
              break;

            case "user/update":
            case "user/patch":
            case "user/updateRole":
              state.success = "User updated successfully";
              break;

            case "user/delete":
            case "user/deleteMe":
              state.success = "Account deactivated successfully";
              break;

            default:
              state.success = "Operation successful";
          }
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload?.message ?? "Something went wrong";
        });
    });
  },
});

export const { clearError, clearSuccess, updateMe, changeUsername, changePassword, deactivateMe, reactivateMe } = userSlice.actions;
export default userSlice.reducer;
