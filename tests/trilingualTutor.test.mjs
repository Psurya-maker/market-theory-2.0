import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createServer } from 'vite';

test('Trilingual AI Tutor: detection, manual override, prompts, safety refusals & offline fallbacks (EN/TE/HI)', async () => {
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const langMod = await viteServer.ssrLoadModule('/shared/tutorLanguage.ts');
    const aiTutor = await viteServer.ssrLoadModule('/api/_lib/aiTutor.ts');
    const tutorScope = await viteServer.ssrLoadModule('/src/lib/tutorScope.ts');

    // 1. Required 9-case detection matrix
    const matrix = [
      ['Explain what is a stock market', 'en'],
      ['స్టాక్ మార్కెట్ అంటే ఏమిటి?', 'te'],
      ['शेयर बाजार क्या है?', 'hi'],
      ['P/E ratio అంటే ఏమిటి?', 'te'],
      ['RSI क्या होता है?', 'hi'],
      ['Explain moving average in Telugu', 'te'],
      ['Explain support and resistance in Hindi', 'hi'],
      ['నాకు P/E ratio explain చేయి', 'te'],
      ['मुझे शेयर बाजार समझाओ', 'hi'],
    ];

    for (const [input, expected] of matrix) {
      const res = langMod.resolveTutorResponseLanguage({
        question: input,
        manualPreference: 'auto',
        fallbackLanguage: 'en',
      });
      assert.equal(res.language, expected, `Expected ${expected} for "${input}", got ${res.language}`);
    }

    // 2. Mid-conversation language switching & ambiguous fallback
    let activeLang = 'en';
    activeLang = langMod.resolveTutorResponseLanguage({
      question: 'స్టాక్ మార్కెట్ అంటే ఏమిటి?',
      manualPreference: 'auto',
      fallbackLanguage: activeLang,
    }).language;
    assert.equal(activeLang, 'te');

    activeLang = langMod.resolveTutorResponseLanguage({
      question: 'RSI क्या होता है?',
      manualPreference: 'auto',
      fallbackLanguage: activeLang,
    }).language;
    assert.equal(activeLang, 'hi');

    // Ambiguous short token falls back to current chatbot language (hi)
    const ambiguous = langMod.resolveTutorResponseLanguage({
      question: 'P/E?',
      manualPreference: 'auto',
      fallbackLanguage: activeLang,
    });
    assert.equal(ambiguous.language, 'hi');
    assert.equal(ambiguous.source, 'fallback');

    // 3. Manual language selection overrides auto-detection
    const manualTe = langMod.resolveTutorResponseLanguage({
      question: 'Explain moving average',
      manualPreference: 'te',
      fallbackLanguage: 'en',
    });
    assert.equal(manualTe.language, 'te');
    assert.equal(manualTe.source, 'manual');

    const manualHi = langMod.resolveTutorResponseLanguage({
      question: 'స్టాక్ మార్కెట్ అంటే ఏమిటి?',
      manualPreference: 'hi',
      fallbackLanguage: 'en',
    });
    assert.equal(manualHi.language, 'hi');
    assert.equal(manualHi.source, 'manual');

    // 4. Backend system prompts, Gemini request integration & localized 503
    assert.ok(aiTutor.buildTutorSystemPrompt('te').includes('తెలుగు'));
    assert.ok(aiTutor.buildTutorSystemPrompt('hi').includes('हिन्दी'));

    for (const [question, expectedLang] of [
      ['P/E ratio అంటే ఏమిటి?', 'te'],
      ['RSI क्या होता है?', 'hi'],
      ['What is MACD?', 'en'],
    ]) {
      const req = aiTutor.validateTutorRequestBody({
        question,
        history: [],
        languagePreference: 'auto',
        context: {
          contextType: 'topic',
          lessonTitle: 'Technical & Fundamental Analysis',
        },
      });
      assert.equal(req.ok, true);

      // Unconfigured provider returns localized 503
      const unconf = await aiTutor.generateTutorResponse(req.value, { env: {} });
      assert.equal(unconf.statusCode, 503);
      if (expectedLang === 'te') assert.match(unconf.error.message, /[\u0C00-\u0C7F]/);
      if (expectedLang === 'hi') assert.match(unconf.error.message, /[\u0900-\u097F]/);

      // Mocked Gemini call verifies language directive & localized disclaimer
      let capturedSystem = '';
      const okRes = await aiTutor.generateTutorResponse(req.value, {
        env: { GEMINI_API_KEY: 'test-key' },
        fetchImpl: async (_url, init) => {
          const parsed = JSON.parse(String(init?.body || '{}'));
          capturedSystem = parsed.systemInstruction?.parts?.[0]?.text || '';
          return {
            ok: true,
            status: 200,
            json: async () => ({
              candidates: [{ content: { parts: [{ text: `Answer (${expectedLang}) — Source: Market Theory` }] } }],
            }),
          };
        },
      });
      assert.equal(okRes.ok, true);
      assert.equal(okRes.data.responseLanguage, expectedLang);
      if (expectedLang === 'te') {
        assert.ok(capturedSystem.includes('తెలుగు'));
        assert.match(okRes.data.disclaimer, /[\u0C00-\u0C7F]/);
      }
      if (expectedLang === 'hi') {
        assert.ok(capturedSystem.includes('हिन्दी'));
        assert.match(okRes.data.disclaimer, /[\u0900-\u097F]/);
      }
    }

    // 5. Offline/fallback responses, safety refusals & citations in EN/TE/HI
    const ctx = tutorScope.buildRouteTutorContext('/fundamental-analysis');

    const teBuyRefusal = tutorScope.buildOfflineVerifiedExtract(ctx, 'నేను RELIANCE కొనవచ్చా?');
    assert.match(teBuyRefusal, /[\u0C00-\u0C7F]/);
    assert.ok(teBuyRefusal.includes('Source:'));

    const hiBuyRefusal = tutorScope.buildOfflineVerifiedExtract(ctx, 'क्या मुझे RELIANCE खरीदना चाहिए या गारंटी रिटर्न?');
    assert.match(hiBuyRefusal, /[\u0900-\u097F]/);
    assert.ok(hiBuyRefusal.includes('Source:'));

    const teLiveRefusal = tutorScope.buildOfflineVerifiedExtract(ctx, 'TCS లైవ్ ధర ఎంత?');
    assert.match(teLiveRefusal, /[\u0C00-\u0C7F]/);
    assert.ok(teLiveRefusal.includes('Source:'));

    const hiLiveRefusal = tutorScope.buildOfflineVerifiedExtract(ctx, 'TCS की लाइव कीमत क्या है?');
    assert.match(hiLiveRefusal, /[\u0900-\u097F]/);
    assert.ok(hiLiveRefusal.includes('Source:'));

    const tePeOffline = tutorScope.buildOfflineVerifiedExtract(ctx, 'P/E ratio అంటే ఏమిటి?');
    assert.match(tePeOffline, /[\u0C00-\u0C7F]/);
    assert.ok(tePeOffline.includes('P/E Ratio') && tePeOffline.includes('Source:'));

    const hiPeOffline = tutorScope.buildOfflineVerifiedExtract(ctx, 'P/E ratio क्या होता है?');
    assert.match(hiPeOffline, /[\u0900-\u097F]/);
    assert.ok(hiPeOffline.includes('P/E Ratio') && hiPeOffline.includes('Source:'));

    // 6. UI independent language selector check
    const panelSrc = fs.readFileSync('src/components/tutor/MarketTheoryTutorPanel.tsx', 'utf8');
    assert.ok(panelSrc.includes('aria-label="AI Tutor language"'));
    assert.ok(panelSrc.includes('తెలుగు') && panelSrc.includes('हिन्दी'));
  } finally {
    await viteServer.close();
  }
});
