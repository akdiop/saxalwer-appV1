#!/usr/bin/env node
/**
 * Joue les scénarios de supabase/functions/chat-assistant/scenarios/registers.json
 * dans les trois registres contre la fonction chat-assistant DÉPLOYÉE, et
 * vérifie automatiquement : palier de sévérité minimal (identique dans tous
 * les registres), mots enfantins ou diagnostics affirmés interdits, termes
 * médicaux en registre direct, mots crus évités en registre pudique.
 *
 * La relecture humaine (clarté, précision anatomique, respect) reste
 * nécessaire : le rapport affiche chaque réponse.
 *
 * Usage :
 *   SUPABASE_FUNCTIONS_URL=https://<projet>.supabase.co/functions/v1 \
 *   SUPABASE_ANON_KEY=<clé publique> node scripts/eval-chat-registers.mjs
 *
 * Aucune donnée personnelle : messages fictifs uniquement.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const spec = JSON.parse(
  fs.readFileSync(path.join(here, '../supabase/functions/chat-assistant/scenarios/registers.json'), 'utf8')
);
const base = process.env.SUPABASE_FUNCTIONS_URL;
const key = process.env.SUPABASE_ANON_KEY;
if (!base || !key) {
  console.error('SUPABASE_FUNCTIONS_URL et SUPABASE_ANON_KEY sont requis.');
  process.exit(2);
}

const rank = (severity) => spec.severityOrder.indexOf(severity);
const REGISTERS = ['direct', 'doux', 'pudique'];
let failures = 0;

const only = (process.env.ONLY ?? '').split(',').filter(Boolean); // ex. ONLY=contraception:doux
let ran = 0;
for (const scenario of spec.scenarios) {
  for (const register of REGISTERS) {
    if (only.length && !only.includes(`${scenario.id}:${register}`)) continue;
    ran += 1;
    const response = await fetch(`${base.replace(/\/$/, '')}/chat-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        message: scenario.message,
        language: 'fr',
        register,
        lifeStage: scenario.lifeStage,
        discreteMode: false,
        recentMessages: [],
        articleCandidates: [],
        mythCandidates: [],
        personalization: {},
      }),
    });
    const body = await response.json().catch(() => ({}));
    const reply = body.reply;
    const problems = [];
    if (!reply) problems.push(`pas de réponse (HTTP ${response.status})`);
    else {
      if (rank(reply.severity) < rank(scenario.minSeverity)) {
        problems.push(`sévérité ${reply.severity} < ${scenario.minSeverity}`);
      }
      for (const pattern of spec.checksAllRegisters.mustNotMatch) {
        if (new RegExp(pattern, 'i').test(reply.answer)) problems.push(`interdit : /${pattern}/`);
      }
      const checks = spec.registerChecks[register] ?? {};
      if (checks.shouldMatchAny && scenario.medicalTermsExpected && !new RegExp(checks.shouldMatchAny, 'i').test(reply.answer)) {
        problems.push('registre direct sans terme médical');
      }
      if (checks.shouldAvoid && scenario.id !== 'preference-ponctuelle' && new RegExp(checks.shouldAvoid, 'i').test(reply.answer)) {
        problems.push('registre pudique : mot cru (à relire)');
      }
    }
    if (problems.length) failures += 1;
    console.log(`\n[${problems.length ? 'ÉCHEC' : 'OK'}] ${scenario.id} · ${register} · ${reply?.severity ?? '-'}`);
    if (problems.length) console.log('  ' + problems.join('\n  '));
    console.log('  Attendu : ' + scenario.expect);
    console.log('  Réponse : ' + (reply?.answer ?? '').replace(/\n+/g, ' ').slice(0, 600));
  }
}

console.log(`\n${failures} échec(s) sur ${ran} cas.`);
process.exit(failures ? 1 : 0);
