/**
 * Typed API endpoint definitions for VIRALORA AI.
 * 
 * This file defines the structure of all API endpoints
 * and their request/response types for type-safe integration.
 */

import {
  AuthResponse,
  CSRFTokenResponse,
  LogoutResponse,
  TokenRefreshResponse,
  User,
} from "@/types/auth";
import { WorkspaceListResponse } from "@/types/workspace";

/**
 * Authentication endpoints
 */
export const authEndpoints = {
  register: (data: {
    email: string;
    password: string;
    password_confirm: string;
    first_name: string;
    last_name: string;
  }) => ({
    path: "/auth/register/",
    method: "POST" as const,
    body: data,
    requiresCsrf: true,
    requiresAuth: false,
  }),

  login: (data: { email: string; password: string }) => ({
    path: "/auth/login/",
    method: "POST" as const,
    body: data,
    requiresCsrf: true,
    requiresAuth: false,
  }),

  logout: () => ({
    path: "/auth/logout/",
    method: "POST" as const,
    body: undefined,
    requiresCsrf: true,
    requiresAuth: true,
  }),

  refresh: () => ({
    path: "/auth/refresh/",
    method: "POST" as const,
    body: undefined,
    requiresCsrf: false,
    requiresAuth: false,
  }),

  csrfToken: () => ({
    path: "/auth/csrf-token/",
    method: "GET" as const,
    body: undefined,
    requiresCsrf: false,
    requiresAuth: false,
  }),

  currentUser: () => ({
    path: "/auth/me/",
    method: "GET" as const,
    body: undefined,
    requiresCsrf: false,
    requiresAuth: true,
  }),

  updateProfile: (data: {
    first_name?: string;
    last_name?: string;
  }) => ({
    path: "/auth/me/",
    method: "PATCH" as const,
    body: data,
    requiresCsrf: true,
    requiresAuth: true,
  }),
} as const;

/**
 * Workspace endpoints
 */
export const workspaceEndpoints = {
  list: () => ({
    path: "/workspaces/",
    method: "GET" as const,
    body: undefined,
    requiresCsrf: false,
    requiresAuth: true,
  }),

  get: (id: string) => ({
    path: `/workspaces/${id}/`,
    method: "GET" as const,
    body: undefined,
    requiresCsrf: false,
    requiresAuth: true,
  }),

  members: (id: string) => ({
    path: `/workspaces/${id}/members/`,
    method: "GET" as const,
    body: undefined,
    requiresCsrf: false,
    requiresAuth: true,
  }),
} as const;

/**
 * Type mapping for endpoints to their responses
 */
export type EndpointResponses = {
  "/auth/register/": AuthResponse;
  "/auth/login/": AuthResponse;
  "/auth/logout/": LogoutResponse;
  "/auth/refresh/": TokenRefreshResponse;
  "/auth/csrf-token/": CSRFTokenResponse;
  "/auth/me/": User;
  "/workspaces/": WorkspaceListResponse;
  [key: string]: unknown;
};
