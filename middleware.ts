// import createMiddleware from "next-intl/middleware";
// import { routing } from "./src/i18n/routing";
// import { NextResponse, NextRequest } from "next/server";
// import * as jose from "jose";

// // Create the next-intl middleware
// const intlMiddleware = createMiddleware(routing);

// const JWT_SECRET =
//   process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production";
// const JWT_REFRESH_SECRET =
//   process.env.JWT_REFRESH_SECRET ||
//   "your-super-secret-refresh-key-change-in-production";

// const secret = new TextEncoder().encode(JWT_SECRET);
// const refreshSecret = new TextEncoder().encode(JWT_REFRESH_SECRET);

// /**
//  * Authentication-only middleware
//  *
//  * Responsibilities:
//  * 1. Verify JWT tokens (access + refresh)
//  * 2. Extract userId and userRole from token
//  * 3. Pass as headers to API routes
//  * 4. Redirect unauthenticated users to login (pages only)
//  *
//  * NOT responsible for:
//  * - Role-based access control (RBAC)
//  * - Database calls
//  * - Authorization logic
//  *
//  * RBAC is handled in API layer using withAuth/withRole wrappers
//  */
// export default async function middleware(request: NextRequest) {
//   console.log("[Middleware] ================== START ==================");
//   console.log("[Middleware] Full URL:", request.url);
//   const pathname = request.nextUrl.pathname;

//   // Skip auth for static files and public routes
//   if (
//     pathname.startsWith("/_next") ||
//     pathname.includes("/api/docs") ||
//     pathname.includes(".")
//   ) {
//     return intlMiddleware(request);
//   }

//   // Handle Authentication only
//   console.log("[Middleware] Processing:", pathname);
//   const authData = await getAuthData(request);

//   // If auth requires a direct response (redirect/401)
//   if (authData.response) {
//     return authData.response;
//   }

//   // For API routes: pass auth data via response headers + support Bearer token
//   // RBAC validates JWT either from Authorization header OR from cookies
//   if (pathname.startsWith("/api/")) {
//     const response = NextResponse.next();

//     // Set auth headers on response for cookies-based auth
//     if (authData.userId) {
//       response.headers.set("x-user-id", authData.userId);
//       response.headers.set(
//         "x-user-role",
//         (authData.userRole || "USER").toUpperCase(),
//       );
//       console.log("[Middleware] Set auth headers:", {
//         userId: authData.userId,
//         role: authData.userRole,
//       });
//     }

//     // Merge refreshed cookies
//     if (authData.newCookies) {
//       authData.newCookies.forEach((cookie) => {
//         response.cookies.set(cookie);
//       });
//     }

//     console.log(
//       "[Middleware] API route - auth from cookies and/or Bearer token",
//     );
//     return response;
//   }

//   // For pages: handle auth redirection
//   const requestHeaders = new Headers(request.headers);
//   if (authData.userId) {
//     requestHeaders.set("x-user-id", authData.userId);
//     requestHeaders.set("x-user-role", authData.userRole || "USER");
//   }

//   const modifiedRequest = new NextRequest(request, { headers: requestHeaders });
//   const response = intlMiddleware(modifiedRequest);

//   // Merge auth cookies into the final response
//   if (authData.newCookies) {
//     authData.newCookies.forEach((cookie) => {
//       response.cookies.set(cookie);
//     });
//   }

//   return response;
// }

// interface AuthData {
//   userId?: string;
//   userRole?: string;
//   response?: NextResponse;
//   newCookies?: Array<{
//     name: string;
//     value: string;
//     httpOnly?: boolean;
//     secure?: boolean;
//     sameSite?: "lax" | "strict" | "none";
//     maxAge?: number;
//     path?: string;
//   }>;
// }

// /**
//  * Get authenticated user data
//  * Only handles authentication (no RBAC)
//  */
// async function getAuthData(request: NextRequest): Promise<AuthData> {
//   const pathname = request.nextUrl.pathname;

//   // Public pages (no authentication required)
//   const isPublicPage =
//     pathname === "/" ||
//     pathname.startsWith("/auth/") ||
//     pathname.startsWith("/about") ||
//     pathname.startsWith("/features") ||
//     pathname.startsWith("/pricing") ||
//     pathname.startsWith("/contact");

//   // Public API routes (no authentication required)
//   const isPublicApi =
//     pathname.startsWith("/api/v2/auth/register") ||
//     pathname.startsWith("/api/v2/auth/login") ||
//     pathname.startsWith("/api/v2/auth/tokens/refresh") ||
//     pathname.startsWith("/api/v2/auth/password-resets") ||
//     pathname.startsWith("/api/v2/auth/reactivations");

//   /**
//    * Validate a token and return user data
//    */
//   const validateToken = async (token: string): Promise<AuthData> => {
//     try {
//       const { payload } = await jose.jwtVerify(token, secret);
//       console.log("[Middleware] Token payload:", payload);
//       const userId = payload.userId as string;
//       const userRole = (payload.userRole as string) || "USER";

//       if (!userId) throw new Error("No userId in token");
//       return { userId, userRole };
//     } catch (error) {
//       console.log("[Middleware] Token validation failed:", error);
//       return {};
//     }
//   };

//   // Get tokens from cookies
//   const accessToken = request.cookies.get("access_token")?.value;
//   const refreshToken = request.cookies.get("refresh_token")?.value;

//   // ALWAYS check Authorization header for Bearer token
//   const authHeader = request.headers.get("authorization");
//   console.log("[Middleware] Auth header:", authHeader ? "present" : "missing");
//   if (authHeader?.startsWith("Bearer ")) {
//     const bearerToken = authHeader.substring(7);
//     console.log(
//       "[Middleware] Found Bearer token, validating...",
//       bearerToken.substring(0, 20) + "...",
//     );
//     const authData = await validateToken(bearerToken);
//     console.log("[Middleware] Bearer auth result:", authData);
//     return authData;
//   }

//   /**
//    * Try to refresh access token using refresh token
//    */
//   const refreshAccessToken = async (): Promise<{
//     userId: string;
//     userRole: string;
//     newAccessToken: string;
//   } | null> => {
//     if (!refreshToken) return null;

//     try {
//       const { payload } = await jose.jwtVerify(refreshToken, refreshSecret);
//       const userId = payload.userId as string;
//       const userRole = (payload.userRole as string) || "USER";

//       if (!userId) return null;

//       const newAccessToken = await new jose.SignJWT({
//         userId,
//         userRole,
//       })
//         .setProtectedHeader({ alg: "HS256" })
//         .setIssuedAt()
//         .setExpirationTime("15m")
//         .sign(secret);

//       return { userId, userRole, newAccessToken };
//     } catch {
//       return null;
//     }
//   };

//   // No access token - try to refresh
//   if (!accessToken) {
//     const refreshed = await refreshAccessToken();
//     if (!refreshed) {
//       // No valid token and can't refresh
//       if (isPublicPage || isPublicApi) return {};

//       // API routes: return 401
//       if (pathname.startsWith("/api/")) {
//         return {
//           response: NextResponse.json(
//             { error: "Authentication required", code: "UNAUTHORIZED" },
//             { status: 401 },
//           ),
//         };
//       }

//       // Page routes: redirect to login
//       const url = request.nextUrl.clone();
//       url.pathname = "/auth/login";
//       url.searchParams.set("from", pathname);
//       return { response: NextResponse.redirect(url) };
//     }

//     // Successfully refreshed - return new cookie
//     return {
//       userId: refreshed.userId,
//       userRole: refreshed.userRole,
//       newCookies: [
//         {
//           name: "access_token",
//           value: refreshed.newAccessToken,
//           httpOnly: true,
//           secure: process.env.NODE_ENV === "production",
//           sameSite: "lax",
//           maxAge: 15 * 60,
//           path: "/",
//         },
//       ],
//     };
//   }

//   // Validate access token
//   try {
//     const { payload } = await jose.jwtVerify(accessToken, secret);
//     const userId = payload.userId as string;
//     const userRole = (payload.userRole as string) || "USER";

//     if (!userId) throw new Error("No userId in token");
//     return { userId, userRole };
//   } catch {
//     // Access token invalid - try refresh
//     const refreshed = await refreshAccessToken();
//     if (!refreshed) {
//       if (isPublicPage || isPublicApi) return {};

//       if (pathname.startsWith("/api/")) {
//         return {
//           response: NextResponse.json(
//             { error: "Authentication required", code: "UNAUTHORIZED" },
//             { status: 401 },
//           ),
//         };
//       }

//       const url = request.nextUrl.clone();
//       url.pathname = "/auth/login";
//       return { response: NextResponse.redirect(url) };
//     }

//     return {
//       userId: refreshed.userId,
//       userRole: refreshed.userRole,
//       newCookies: [
//         {
//           name: "access_token",
//           value: refreshed.newAccessToken,
//           httpOnly: true,
//           secure: process.env.NODE_ENV === "production",
//           sameSite: "lax",
//           maxAge: 15 * 60,
//           path: "/",
//         },
//       ],
//     };
//   }
// }

// export const config = {
//   matcher: ["/((?!.*\\.).*)"],
// };
// 🔥 ADVANCED PRODUCTION AUTH SYSTEM (ROTATION + RBAC + CSRF + SESSIONS)

import createMiddleware from "next-intl/middleware";
import { routing } from "./src/features/shared/i18n/routing";
import { NextResponse, NextRequest } from "next/server";
import * as jose from "jose";

const intlMiddleware = createMiddleware(routing);

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

const secret = new TextEncoder().encode(JWT_SECRET);
const refreshSecret = new TextEncoder().encode(JWT_REFRESH_SECRET);

// ⚠️ Simulated DB (replace with Redis/DB)
const sessionStore = new Map<string, any>();
const blacklist = new Set<string>();

// Auth result type for proper TypeScript narrowing
interface AuthResult {
  user?: { id: string; role: string };
  response?: NextResponse;
  cookies?: Array<{
    name: string;
    value: string;
    httpOnly: boolean;
    secure: boolean;
    sameSite: "lax" | "strict" | "none";
    path: string;
    maxAge: number;
  }>;
}

export default async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // Handle CORS for API routes - return early with headers
  if (pathname.startsWith("/api/")) {
    const response = NextResponse.next();
    
    // Set CORS headers
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
    
    // Handle preflight
    if (req.method === "OPTIONS") {
      return response;
    }
    
    // Allow public API routes without authentication
    const publicApiRoutes = [
      "/api/v2/auth/login",
      "/api/v2/auth/register",
      "/api/v2/auth/tokens/refresh",
      "/api/v2/auth/password-resets",
      "/api/v2/auth/reactivations",
      "/api/v2/auth/mfa",
    ];
    const isPublicApi = publicApiRoutes.some(route => 
      pathname.startsWith(route) || pathname.includes(route)
    );
    
    // Skip auth for public API routes - just return response
    if (isPublicApi) {
      return response;
    }
    
    // Continue with auth for protected API routes
    try {
      const auth = await authenticate(req);
      
      if ("response" in auth && auth.response) {
        auth.response.headers.set("Access-Control-Allow-Origin", "*");
        auth.response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        auth.response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
        return auth.response;
      }

      if (auth.user) {
        response.headers.set("x-user-id", auth.user.id);
        response.headers.set("x-user-role", auth.user.role);
      }

      attachCookies(response, auth.cookies);
    } catch (e) {
      // Continue even if auth fails
    }
    
    return response;
  }

  if (pathname.startsWith("/_next") || pathname.includes(".")) {
    return intlMiddleware(req);
  }

  const auth = await authenticate(req);
  if ("response" in auth && auth.response) return auth.response;

  // RBAC check for /admin routes - redirect non-admin users
  console.log("[Middleware] Path:", pathname, "Auth:", JSON.stringify(auth));
  if (pathname.startsWith("/admin")) {
    if (!auth.user) {
      console.log("[Middleware] No user, redirecting to login");
      return NextResponse.redirect(new URL("/auth/login?from=/admin", req.url));
    }
    const userRole = (auth.user.role || "").toLowerCase();
    console.log("[Middleware] User role:", userRole);
    if (userRole !== "admin") {
      console.log(
        "[Middleware] Redirecting non-admin user from /admin, role:",
        auth.user?.role,
      );
      return NextResponse.redirect(new URL("/?unauthorized=1", req.url));
    }
  }

  // CSRF check for unsafe methods (skip for public routes)
  const publicRoutes = [
    "/auth/login",
    "/auth/register",
    "/auth/forget-password",
  ];
  const isPublicPage = publicRoutes.some(route => pathname.startsWith(route));
  
  if (["POST", "PUT", "DELETE"].includes(req.method) && !isPublicPage) {
    const csrf = req.headers.get("x-csrf-token");
    const cookieCsrf = req.cookies.get("csrf_token")?.value;
    if (!csrf || csrf !== cookieCsrf) {
      return NextResponse.json({ error: "CSRF invalid" }, { status: 403 });
    }
  }

  const res = NextResponse.next();

  if (auth.user) {
    res.headers.set("x-user-id", auth.user.id);
    res.headers.set("x-user-role", auth.user.role);
  }

  attachCookies(res, auth.cookies);
  return res;
}

// ---------------- AUTH ----------------

async function authenticate(req: NextRequest): Promise<AuthResult> {
  const bearer = getBearer(req);

  if (bearer) {
    if (blacklist.has(bearer)) return { response: unauthorized() };
    const user = await verifyAccess(bearer);
    return user ? { user } : { response: unauthorized() };
  }

  const access = req.cookies.get("access_token")?.value;
  const refresh = req.cookies.get("refresh_token")?.value;

  if (access && !blacklist.has(access)) {
    const user = await verifyAccess(access);
    if (user) return { user };
  }

  if (refresh) {
    const result = await refreshRotation(refresh);
    if (result) return result;
  }

  return { response: unauthorized() };
}

// ---------------- ROTATION ----------------

async function refreshRotation(token: string): Promise<AuthResult | null> {
  try {
    if (blacklist.has(token)) return null;

    const { payload } = await jose.jwtVerify(token, refreshSecret);
    const sessionId = payload.sessionId as string;

    const session = sessionStore.get(sessionId);
    if (!session || session.refreshToken !== token) {
      // reuse detected
      sessionStore.delete(sessionId);
      blacklist.add(token);
      return null;
    }

    // rotate
    const newRefresh = await new jose.SignJWT({
      userId: payload.userId,
      userRole: payload.userRole,
      sessionId,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("7d")
      .sign(refreshSecret);

    const newAccess = await new jose.SignJWT({
      userId: payload.userId,
      userRole: payload.userRole,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("15m")
      .sign(secret);

    // update session
    sessionStore.set(sessionId, {
      ...session,
      refreshToken: newRefresh,
    });

    // blacklist old refresh
    blacklist.add(token);

    return {
      user: {
        id: payload.userId as string,
        role: payload.userRole as string,
      },
      cookies: [
        buildCookie("access_token", newAccess, 900),
        buildCookie("refresh_token", newRefresh, 604800),
      ],
    };
  } catch {
    return null;
  }
}

// ---------------- VERIFY ----------------

async function verifyAccess(token: string) {
  try {
    const { payload } = await jose.jwtVerify(token, secret);
    return {
      id: payload.userId as string,
      role: (payload.userRole as string) || "USER",
    };
  } catch {
    return null;
  }
}

// ---------------- HELPERS ----------------

function getBearer(req: NextRequest) {
  const h = req.headers.get("authorization");
  if (h?.startsWith("Bearer ")) return h.slice(7);
  return null;
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function buildCookie(name: string, value: string, maxAge: number) {
  return {
    name,
    value,
    httpOnly: true,
    secure: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

function attachCookies(res: NextResponse, cookies?: any[]) {
  cookies?.forEach((c) => res.cookies.set(c));
}

// ---------------- LOGIN (example helper) ----------------

export async function createSession(userId: string, role: string) {
  const sessionId = crypto.randomUUID();

  const refresh = await new jose.SignJWT({
    userId,
    userRole: role,
    sessionId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(refreshSecret);

  sessionStore.set(sessionId, {
    userId,
    refreshToken: refresh,
  });

  return refresh;
}

// ---------------- LOGOUT ----------------

export function logout(sessionId: string, refreshToken: string) {
  sessionStore.delete(sessionId);
  blacklist.add(refreshToken);
}
