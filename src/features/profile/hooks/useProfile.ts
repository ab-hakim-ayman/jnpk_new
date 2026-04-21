// src/hooks/useProfile.ts

import { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/store";
import * as profileActions from "@/features/shared/store/slices/profileSlice";
import type { UpdateProfilePayload } from "@/features/shared/types/payloads/profile";
import type { ProfileResponse } from "@/features/shared/types/responses/profile";

type AvailabilityParams =
  | { username: string }
  | { email: string }
  | { phone: string };

export function useProfile() {
  const dispatch = useDispatch<AppDispatch>();
  const profileState = useSelector((state: RootState) => state.profile);
  const [searchResults, setSearchResults] = useState<ProfileResponse[]>([]);

  // ─────────────────────
  // Profile CRUD
  // ─────────────────────

  const getProfile = useCallback(() => {
    return dispatch(profileActions.getProfile()).unwrap();
  }, [dispatch]);

  const updateProfile = useCallback(
    (payload: UpdateProfilePayload) => {
      return dispatch(profileActions.updateProfile(payload)).unwrap();
    },
    [dispatch]
  );

  const patchProfile = useCallback(
    (payload: Partial<UpdateProfilePayload>) => {
      return dispatch(profileActions.patchProfile(payload)).unwrap();
    },
    [dispatch]
  );

  // ─────────────────────
  // Avatar
  // ─────────────────────

  const updateAvatar = useCallback(
    (formData: FormData) => {
      return dispatch(profileActions.updateAvatar(formData)).unwrap();
    },
    [dispatch],
  );

  const removeAvatar = useCallback(() => {
    return dispatch(profileActions.removeAvatar()).unwrap();
  }, [dispatch]);

  // ─────────────────────
  // Cover photo
  // ─────────────────────

  const updateCover = useCallback(
    (formData: FormData) => {
      return dispatch(profileActions.updateCover(formData)).unwrap();
    },
    [dispatch],
  );

  const removeCover = useCallback(() => {
    return dispatch(profileActions.removeCover()).unwrap();
  }, [dispatch]);

  // ─────────────────────
  // Availability check
  // ─────────────────────

  const checkAvailability = useCallback(
    (params: AvailabilityParams) => {
      return dispatch(profileActions.checkAvailability(params)).unwrap();
    },
    [dispatch]
  );

  // ─────────────────────
  // Admin utilities
  // ─────────────────────

  const searchProfiles = useCallback(
    async (params: { q?: string; page?: number; limit?: number }) => {
      try {
        const result = await dispatch(
          profileActions.searchProfiles(params)
        ).unwrap();
        setSearchResults(result); // save to local state
      } catch (err) {
        console.error("Failed to search profiles:", err);
        setSearchResults([]);
      } finally {
      }
    },
    [dispatch]
  );

  const getSocialLinks = useCallback(() => {
    return dispatch(profileActions.getSocialLinks()).unwrap();
  }, [dispatch]);

  return {
    // state
    profile: profileState.profile,
    loading: profileState.loading,
    error: profileState.error,
    success: profileState.success,

    // actions
    getProfile,
    updateProfile,
    patchProfile,
    updateAvatar,
    removeAvatar,
    updateCover,
    removeCover,
    checkAvailability,
    searchProfiles,
    searchResults,
    getSocialLinks,
  };
}
