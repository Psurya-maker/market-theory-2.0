import {
  generateTutorResponse,
  TUTOR_EDUCATIONAL_DISCLAIMER,
  validateTutorRequestBody,
} from '../_lib/aiTutor.js';
import { recordAuditEvent } from '../_lib/auditLog.js';
import { authenticateRequest, extractBearerToken } from '../_lib/authGuard.js';
import { setNoStoreHeaders } from '../_lib/cache.js';
import { readJsonBody, rejectMethod } from '../_lib/http.js';
import { enforceRateLimit, extractClientIp } from '../_lib/rateLimit.js';
import { resolvePersonalContextForTutor } from '../_lib/tutorPersonalContext.js';
import type { ApiRequest, ApiResponse } from '../_lib/types.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  setNoStoreHeaders(res);

  if (rejectMethod(req, res, 'POST')) return;

  const allowed = await enforceRateLimit(req, res, {
    namespace: 'ai-tutor',
    limitPerMinute: 20,
  });
  if (!allowed) {
    try {
      await recordAuditEvent({
        actorUid: null,
        actorRole: 'anonymous',
        action: 'RATE_LIMIT_EXCEEDED',
        targetResource: 'api/ai/tutor',
        outcome: 'denied',
        metadata: { clientIpHashHint: extractClientIp(req).slice(0, 16) },
      });
    } catch {
      // Never mask 429/503 rate-limit response if audit storage is degraded
    }
    return;
  }

  const bodyRes = await readJsonBody(req, 48 * 1024);
  if (!bodyRes.ok) {
    res.status(bodyRes.statusCode).json({
      ok: false,
      data: null,
      error: {
        code: bodyRes.code,
        message: bodyRes.message,
        retryable: false,
      },
    });
    return;
  }

  const validated = validateTutorRequestBody(bodyRes.data);
  if (!validated.ok) {
    res.status(400).json({
      ok: false,
      data: null,
      error: {
        code: 'INVALID_REQUEST',
        message: validated.message,
        retryable: false,
      },
    });
    return;
  }

  // Never trust client-supplied balances, holdings, transactions, or P&L
  let verifiedUid: string | null = null;
  let idToken: string | undefined;
  const rawToken = extractBearerToken(req);
  if (rawToken) {
    try {
      const authUser = await authenticateRequest(req);
      if (authUser) {
        verifiedUid = authUser.uid;
        idToken = rawToken;
      }
    } catch {
      verifiedUid = null;
      idToken = undefined;
    }
  }

  const personalRes = await resolvePersonalContextForTutor({
    question: validated.value.question,
    tradingModeHint: validated.value.context.tradingMode,
    uid: verifiedUid,
    idToken,
  });

  if (personalRes.isPersonal) {
    // Strip any client-supplied userSummary on personal questions so server-verified Firestore is authoritative
    validated.value.context.userSummary = undefined;

    if (personalRes.consentStorageUnavailable) {
      res.status(503).json({
        ok: false,
        data: null,
        error: {
          code: 'CONSENT_STORAGE_UNAVAILABLE',
          message:
            personalRes.permissionPromptMessage ||
            'Unable to verify your AI data permissions because persistent consent storage is unavailable.',
          retryable: true,
        },
      });
      return;
    }

    if (personalRes.permissionDenied) {
      res.status(200).json({
        ok: true,
        data: {
          reply:
            personalRes.permissionPromptMessage ||
            'I need your permission to access your Market Theory account data before answering personal questions.',
          provider: 'Permission Gate',
          model: 'consent-policy',
          lessonTitle: validated.value.context.lessonTitle,
          contextType: validated.value.context.contextType,
          disclaimer: TUTOR_EDUCATIONAL_DISCLAIMER,
          permissionRequired: personalRes.requiredCategory,
          consentStatus: personalRes.consentStatus || 'unset',
          authRequired: Boolean(personalRes.authRequired),
        },
      });
      return;
    }

    const result = await generateTutorResponse(validated.value, {
      verifiedPersonalContextBlock: personalRes.verifiedContextBlock,
    });

    if (!result.ok && personalRes.deterministicReply) {
      res.status(200).json({
        ok: true,
        data: {
          reply: `${personalRes.deterministicReply}\n\n_(Verified server-side account calculation — live conversational AI is currently unavailable.)_`,
          provider: 'Verified Account Calculation',
          model: 'deterministic-fifo',
          lessonTitle: validated.value.context.lessonTitle,
          contextType: validated.value.context.contextType,
          disclaimer: TUTOR_EDUCATIONAL_DISCLAIMER,
        },
      });
      return;
    }

    res.status(result.statusCode).json({
      ok: result.ok,
      data: result.data,
      ...(result.error ? { error: result.error } : {}),
    });
    return;
  }

  const result = await generateTutorResponse(validated.value);
  res.status(result.statusCode).json({
    ok: result.ok,
    data: result.data,
    ...(result.error ? { error: result.error } : {}),
  });
}
