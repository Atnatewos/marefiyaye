// /**
//  * ─────────────────────────────────────────────────────────────────────────────
//  * MAREFIYAYE API — Auth Controller
//  * Path: apps/api/src/controllers/auth.controller.js
//  *
//  * Purpose:
//  *   HTTP glue for the auth service. Handles request parsing, cookie
//  *   management, and response shaping. Business logic lives in the service.
//  *
//  * Cookie safety:
//  *   In production, cookies use SameSite=None + Secure=true, which is required
//  *   for cross-origin auth (the Vercel web domain hitting the API bridge).
//  *   In development, cookies use SameSite=Lax + Secure=false so localhost works.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// import config from '../config/env.js';
// import { ok, created, noContent, fail } from '../utils/response.js';
// import { logger } from '../utils/logger.js';
// import { COOKIE_NAMES, AUTH } from '../config/constants.js';
// import authService from '../services/auth.service.js';
// import userModel from '../models/user.model.js';

// /* ── UUID guard ──────────────────────────────────────────────────────────── */

// const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// /**
//  * @param {string} value
//  * @returns {boolean}
//  */
// function isUuid(value) {
//   return typeof value === 'string' && UUID_REGEX.test(value);
// }

// /* ── Cookie helpers ──────────────────────────────────────────────────────── */

// /**
//  * Sets a cookie with environment-aware defaults.
//  * Production: SameSite=None + Secure=true (cross-origin friendly).
//  * Development: SameSite=Lax + Secure=false (localhost friendly).
//  *
//  * @param {import('express').Response} res
//  * @param {string} name
//  * @param {string} value
//  * @param {object} opts
//  */
// function setCookie(res, name, value, opts) {
//   const cookieOptions = {
//     httpOnly: true,
//     secure: config.cookie.secure,
//     sameSite: config.cookie.sameSite,
//     ...(config.cookie.domain ? { domain: config.cookie.domain } : {}),
//     ...opts,
//   };

//   logger.info(`[auth] setting cookie ${name}`, {
//     secure: cookieOptions.secure,
//     sameSite: cookieOptions.sameSite,
//     path: cookieOptions.path,
//   });

//   res.cookie(name, value, cookieOptions);
// }

// /**
//  * @param {import('express').Response} res
//  * @param {string} name
//  * @param {object} opts
//  */
// function clearCookie(res, name, opts) {
//   res.clearCookie(name, {
//     httpOnly: true,
//     secure: config.cookie.secure,
//     sameSite: config.cookie.sameSite,
//     ...(config.cookie.domain ? { domain: config.cookie.domain } : {}),
//     ...opts,
//   });
// }

// /**
//  * @param {import('express').Response} res
//  * @param {{ accessToken: string, refreshToken: string }} tokens
//  */
// function setAuthCookies(res, tokens) {
//   setCookie(res, COOKIE_NAMES.ACCESS_TOKEN, tokens.accessToken, {
//     path: AUTH.ACCESS_TOKEN_COOKIE_PATH,
//   });
//   setCookie(res, COOKIE_NAMES.REFRESH_TOKEN, tokens.refreshToken, {
//     path: AUTH.REFRESH_TOKEN_COOKIE_PATH,
//   });
// }

// /**
//  * @param {import('express').Request} req
//  * @param {string} name
//  * @returns {string|null}
//  */
// function readCookie(req, name) {
//   return req.cookies?.[name] || null;
// }

// /**
//  * @param {import('express').Request} req
//  */
// function clientMeta(req) {
//   return {
//     userAgent: req.get('user-agent') || null,
//     ipAddress: req.ip || null,
//   };
// }

// /* ── Handlers ────────────────────────────────────────────────────────────── */

// /**
//  * POST /api/v1/auth/register
//  */
// export async function registerHandler(req, res) {
//   const { confirm_password, ...payload } = req.body;

//   const { accessToken, refreshToken, user } = await authService.register(
//     payload,
//     clientMeta(req)
//   );
//   setAuthCookies(res, { accessToken, refreshToken });
//   return created(res, { user });
// }

// /**
//  * POST /api/v1/auth/login
//  */
// export async function loginHandler(req, res) {
//   const { accessToken, refreshToken, user } = await authService.login(
//     req.body,
//     clientMeta(req)
//   );
//   setAuthCookies(res, { accessToken, refreshToken });
//   return ok(res, { user });
// }

// /**
//  * POST /api/v1/auth/refresh
//  */
// export async function refreshHandler(req, res) {
//   const raw = readCookie(req, COOKIE_NAMES.REFRESH_TOKEN);
//   if (!raw) {
//     logger.warn('[auth] refresh called without refresh token cookie', {
//       cookies: Object.keys(req.cookies || {}),
//     });
//     return fail(res, {
//       status: 401,
//       code: 'auth.no_refresh',
//       message: 'errors.auth.refreshExpired',
//     });
//   }

//   const { accessToken, refreshToken, user } = await authService.refresh(
//     raw,
//     clientMeta(req)
//   );
//   setAuthCookies(res, { accessToken, refreshToken });
//   return ok(res, { user });
// }

// /**
//  * POST /api/v1/auth/logout
//  */
// export async function logoutHandler(req, res) {
//   const raw = readCookie(req, COOKIE_NAMES.REFRESH_TOKEN);
//   await authService.logout(raw);

//   clearCookie(res, COOKIE_NAMES.ACCESS_TOKEN, {
//     path: AUTH.ACCESS_TOKEN_COOKIE_PATH,
//   });
//   clearCookie(res, COOKIE_NAMES.REFRESH_TOKEN, {
//     path: AUTH.REFRESH_TOKEN_COOKIE_PATH,
//   });

//   return noContent(res);
// }

// /**
//  * GET /api/v1/auth/me
//  */
// export async function meHandler(req, res) {
//   const user = await userModel.findById(req.user.id);
//   return ok(res, {
//     user,
//     impersonatedBy: req.user.impersonatedBy || null,
//   });
// }

// /**
//  * PATCH /api/v1/auth/me
//  */
// export async function updateMeHandler(req, res) {
//   const { preferred_lang } = req.body;
//   if (preferred_lang) {
//     await userModel.updatePreferredLanguage(req.user.id, preferred_lang);
//   }
//   const user = await userModel.findById(req.user.id);
//   return ok(res, { user });
// }

// /**
//  * POST /api/v1/auth/change-password
//  */
// export async function changePasswordHandler(req, res) {
//   await authService.changePassword({
//     userId: req.user.id,
//     currentPassword: req.body.current_password,
//     newPassword: req.body.new_password,
//   });

//   clearCookie(res, COOKIE_NAMES.ACCESS_TOKEN, {
//     path: AUTH.ACCESS_TOKEN_COOKIE_PATH,
//   });
//   clearCookie(res, COOKIE_NAMES.REFRESH_TOKEN, {
//     path: AUTH.REFRESH_TOKEN_COOKIE_PATH,
//   });

//   return ok(res, { message: 'auth.password.changed' });
// }

// /**
//  * POST /api/v1/auth/impersonate/:userId
//  */
// export async function impersonateHandler(req, res) {
//   const targetUserId = req.params.userId;

//   if (!isUuid(targetUserId)) {
//     return fail(res, {
//       status: 400,
//       code: 'validation.failed',
//       message: 'validation.required',
//       field: 'userId',
//     });
//   }

//   const { accessToken, refreshToken, user } = await authService.impersonate({
//     adminId: req.user.id,
//     targetUserId,
//     meta: clientMeta(req),
//   });
//   setAuthCookies(res, { accessToken, refreshToken });
//   return ok(res, { user, impersonatedBy: req.user.id });
// }

// /**
//  * POST /api/v1/auth/impersonate/stop
//  */
// export async function stopImpersonationHandler(req, res) {
//   const adminId = req.user.impersonatedBy;
//   if (!adminId) {
//     return fail(res, {
//       status: 400,
//       code: 'auth.not_impersonating',
//       message: 'errors.validation',
//     });
//   }

//   const admin = await userModel.findById(adminId);
//   if (!admin) {
//     return fail(res, {
//       status: 404,
//       code: 'admin.not_found',
//       message: 'errors.notFound',
//     });
//   }

//   const { accessToken, refreshToken, user } = await authService.issueSession(
//     admin,
//     clientMeta(req)
//   );
//   setAuthCookies(res, { accessToken, refreshToken });

//   logger.info('[auth] impersonation stopped', { adminId });

//   return ok(res, { user, impersonatedBy: null });
// }

// export default Object.freeze({
//   registerHandler,
//   loginHandler,
//   refreshHandler,
//   logoutHandler,
//   meHandler,
//   updateMeHandler,
//   changePasswordHandler,
//   impersonateHandler,
//   stopImpersonationHandler,
// });



























/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MAREFIYAYE API — Auth Controller
 * Path: apps/api/src/controllers/auth.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import config from '../config/env.js';
import { ok, created, noContent, fail } from '../utils/response.js';
import { logger } from '../utils/logger.js';
import { COOKIE_NAMES, AUTH } from '../config/constants.js';
import authService from '../services/auth.service.js';
import userModel from '../models/user.model.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

function setCookie(res, name, value, opts) {
  const cookieOptions = {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    ...(config.cookie.domain ? { domain: config.cookie.domain } : {}),
    ...opts,
  };
  logger.info(`[auth] setting cookie ${name}`, {
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
    path: cookieOptions.path,
  });
  res.cookie(name, value, cookieOptions);
}

function clearCookie(res, name, opts) {
  res.clearCookie(name, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    ...(config.cookie.domain ? { domain: config.cookie.domain } : {}),
    ...opts,
  });
}

function setAuthCookies(res, tokens) {
  setCookie(res, COOKIE_NAMES.ACCESS_TOKEN, tokens.accessToken, {
    path: AUTH.ACCESS_TOKEN_COOKIE_PATH,
  });
  setCookie(res, COOKIE_NAMES.REFRESH_TOKEN, tokens.refreshToken, {
    path: AUTH.REFRESH_TOKEN_COOKIE_PATH,
  });
}

function readCookie(req, name) {
  return req.cookies?.[name] || null;
}

function clientMeta(req) {
  return {
    userAgent: req.get('user-agent') || null,
    ipAddress: req.ip || null,
  };
}

export async function registerHandler(req, res) {
  const { confirm_password, ...payload } = req.body;
  const { accessToken, refreshToken, user } = await authService.register(payload, clientMeta(req));
  setAuthCookies(res, { accessToken, refreshToken });
  return created(res, { user });
}

export async function loginHandler(req, res) {
  const { accessToken, refreshToken, user } = await authService.login(req.body, clientMeta(req));
  setAuthCookies(res, { accessToken, refreshToken });
  return ok(res, { user });
}

export async function refreshHandler(req, res) {
  const raw = readCookie(req, COOKIE_NAMES.REFRESH_TOKEN);
  if (!raw) {
    logger.warn('[auth] refresh called without refresh token cookie', {
      cookies: Object.keys(req.cookies || {}),
    });
    return fail(res, {
      status: 401,
      code: 'auth.no_refresh',
      message: 'errors.auth.refreshExpired',
    });
  }

  const { accessToken, refreshToken, user } = await authService.refresh(raw, clientMeta(req));
  setAuthCookies(res, { accessToken, refreshToken });
  return ok(res, { user });
}

export async function logoutHandler(req, res) {
  const raw = readCookie(req, COOKIE_NAMES.REFRESH_TOKEN);
  await authService.logout(raw);
  clearCookie(res, COOKIE_NAMES.ACCESS_TOKEN, { path: AUTH.ACCESS_TOKEN_COOKIE_PATH });
  clearCookie(res, COOKIE_NAMES.REFRESH_TOKEN, { path: AUTH.REFRESH_TOKEN_COOKIE_PATH });
  return noContent(res);
}

export async function meHandler(req, res) {
  const user = await userModel.findById(req.user.id);
  return ok(res, { user, impersonatedBy: req.user.impersonatedBy || null });
}

export async function updateMeHandler(req, res) {
  const { preferred_lang } = req.body;
  if (preferred_lang) {
    await userModel.updatePreferredLanguage(req.user.id, preferred_lang);
  }
  const user = await userModel.findById(req.user.id);
  return ok(res, { user });
}

export async function changePasswordHandler(req, res) {
  await authService.changePassword({
    userId: req.user.id,
    currentPassword: req.body.current_password,
    newPassword: req.body.new_password,
  });
  clearCookie(res, COOKIE_NAMES.ACCESS_TOKEN, { path: AUTH.ACCESS_TOKEN_COOKIE_PATH });
  clearCookie(res, COOKIE_NAMES.REFRESH_TOKEN, { path: AUTH.REFRESH_TOKEN_COOKIE_PATH });
  return ok(res, { message: 'auth.password.changed' });
}

/**
 * POST /api/v1/auth/impersonate/:userId
 *
 * Only super_admin passes — the route-level requireAdmin runs first, and
 * the service-level role gate rejects admin with 403. A `reason` may be
 * passed in the body and is stored on the impersonation_logs row + audit.
 */
export async function impersonateHandler(req, res) {
  const targetUserId = req.params.userId;

  if (!isUuid(targetUserId)) {
    return fail(res, {
      status: 400,
      code: 'validation.failed',
      message: 'validation.required',
      field: 'userId',
    });
  }

  const reason =
    typeof req.body?.reason === 'string' && req.body.reason.trim().length > 0
      ? req.body.reason.trim()
      : null;

  const { accessToken, refreshToken, user, impersonatedBy } = await authService.impersonate({
    adminId: req.user.id,
    adminRole: req.user.role,
    targetUserId,
    reason,
    meta: clientMeta(req),
  });
  setAuthCookies(res, { accessToken, refreshToken });
  return ok(res, { user, impersonatedBy });
}

/**
 * POST /api/v1/auth/impersonate/stop
 */
export async function stopImpersonationHandler(req, res) {
  const adminId = req.user.impersonatedBy;
  if (!adminId) {
    return fail(res, {
      status: 400,
      code: 'auth.not_impersonating',
      message: 'errors.validation',
    });
  }

  const admin = await userModel.findById(adminId);
  if (!admin) {
    return fail(res, {
      status: 404,
      code: 'admin.not_found',
      message: 'errors.notFound',
    });
  }

  await authService.recordStopImpersonation({ adminId, meta: clientMeta(req) });

  const { accessToken, refreshToken, user } = await authService.issueSession(
    admin,
    clientMeta(req)
  );
  setAuthCookies(res, { accessToken, refreshToken });

  return ok(res, { user, impersonatedBy: null });
}

export default Object.freeze({
  registerHandler,
  loginHandler,
  refreshHandler,
  logoutHandler,
  meHandler,
  updateMeHandler,
  changePasswordHandler,
  impersonateHandler,
  stopImpersonationHandler,
});