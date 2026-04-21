import { createSlice } from "@reduxjs/toolkit";
import * as api from "@/features/shared/lib/api/profile";
import { createAppThunk } from "@/features/shared/utils/createThunk";
import { ProfileResponse } from "@/features/shared/types/responses/profile";

/* ================= STATE ================= */

export interface ProfileState {
  profile: ProfileResponse | null;
  loading: boolean;
  error: string | null;
  success: string | null;
}

const initialState: ProfileState = {
  profile: null,
  loading: false,
  error: null,
  success: null,
};

/* ================= THUNKS ================= */

// GET /api/profile
export const getProfile = createAppThunk("profile/get", api.getProfile);

// PUT /api/profile
export const updateProfile = createAppThunk(
  "profile/update",
  api.updateProfile
);

// PATCH /api/profile
export const patchProfile = createAppThunk("profile/patch", api.patchProfile);

// PUT /api/profile/avatar
export const updateAvatar = createAppThunk(
  "profile/avatar/update",
  api.updateAvatar
);

// DELETE /api/profile/avatar
export const removeAvatar = createAppThunk(
  "profile/avatar/remove",
  api.deleteAvatar
);

// PUT /api/profile/cover
export const updateCover = createAppThunk(
  "profile/cover/update",
  api.updateCover
);

// DELETE /api/profile/cover
export const removeCover = createAppThunk(
  "profile/cover/remove",
  api.deleteCover
);

// GET /api/profile/check
export const checkAvailability = createAppThunk(
  "profile/check",
  api.checkAvailability
);

// GET /api/profile/search
export const searchProfiles = createAppThunk(
  "profile/search",
  api.searchProfiles
);

// GET /api/profile/social-links
export const getSocialLinks = createAppThunk(
  "profile/social-links",
  api.getSocialLinks
);

/* ================= SLICE ================= */

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearSuccess(state) {
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    const thunks = [
      getProfile,
      updateProfile,
      patchProfile,
      updateAvatar,
      removeAvatar,
      updateCover,
      removeCover,
      checkAvailability,
      searchProfiles,
      getSocialLinks,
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
            case "profile/get":
            case "profile/update":
            case "profile/patch":
            case "profile/avatar/update":
            case "profile/avatar/remove":
            case "profile/cover/update":
            case "profile/cover/remove":
              state.profile = action.payload as ProfileResponse;
              state.success = "Profile updated successfully";
              break;

            case "profile/check":
              state.success = "Availability checked";
              break;

            case "profile/search":
              state.success = "Profiles fetched successfully";
              break;

            case "profile/social-links":
              state.success = "Social links fetched successfully";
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

/* ================= EXPORT ================= */

export const { clearError, clearSuccess } = profileSlice.actions;
export default profileSlice.reducer;
