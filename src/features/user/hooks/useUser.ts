// src/hooks/useUser.ts

import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/store";
import * as userActions from "@/features/shared/store/slices/userSlice";
import { UserResponse } from "@/features/shared/types/responses/user";
import {
  CreateUserPayload,
  UpdateUserPayload,
  UserPayload,
  // v2 types
  ChangeUserPasswordV2Payload,
} from "@/features/shared/types/payloads/user";

export function useUser() {
  const dispatch = useDispatch<AppDispatch>();
  const userState = useSelector((state: RootState) => state.user);

  // Admin endpoints
  const listUsers = useCallback(
    () => dispatch(userActions.listUsers()).unwrap(),
    [dispatch],
  );

  const getUser = useCallback(
    (id: string) => dispatch(userActions.getUser(id)).unwrap(),
    [dispatch],
  );

  const createUser = useCallback(
    (payload: CreateUserPayload) => dispatch(userActions.createUser(payload)),
    [dispatch],
  );

  const updateUser = useCallback(
    (id: string, payload: UpdateUserPayload) =>
      dispatch(userActions.updateUser({ id, payload })),
    [dispatch],
  );

  const patchUser = useCallback(
    (id: string, payload: Partial<UserPayload>) =>
      dispatch(userActions.patchUser({ id, payload })),
    [dispatch],
  );

  const deleteUser = useCallback(
    (id: string) => dispatch(userActions.deleteUser(id)),
    [dispatch],
  );

  const searchUsers = useCallback(
    (params: { q?: string; page?: number; limit?: number }) =>
      dispatch(userActions.searchUsers(params)),
    [dispatch],
  );

  const updateUserRole = useCallback(
    (id: string, role: string) =>
      dispatch(userActions.updateUserRole({ id, role })),
    [dispatch],
  );

  // User endpoints
  const getMe = useCallback(() => dispatch(userActions.getMe()), [dispatch]);

  const updateMe = useCallback(
    (payload: Partial<UserResponse>) => dispatch(userActions.updateMe(payload)),
    [dispatch],
  );

  const changeUsername = useCallback(
    (username: string) => dispatch(userActions.changeUsername(username)),
    [dispatch],
  );

  const changePassword = useCallback(
    (payload: ChangeUserPasswordV2Payload) =>
      dispatch(userActions.changePassword(payload)),
    [dispatch],
  );

  const deactivateMe = useCallback(
    () => dispatch(userActions.deactivateMe()),
    [dispatch],
  );

  const reactivateMe = useCallback(
    () => dispatch(userActions.reactivateMe()),
    [dispatch],
  );

  return {
    ...userState,
    // Admin
    listUsers,
    getUser,
    createUser,
    updateUser,
    patchUser,
    deleteUser,
    searchUsers,
    updateUserRole,
    // User
    getMe,
    updateMe,
    changeUsername,
    changePassword,
    deactivateMe,
    reactivateMe,
  };
}
