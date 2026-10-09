// @ts-nocheck
// Notification e-mail des nouvelles entrées du site (contact, newsletter,
// participation, partenariat, annuaire des professionnel·les).
//
// Code jusqu'ici présent seulement en production (version 35, verify_jwt
// désactivé) : n'importe qui pouvait faire envoyer un e-mail depuis
// contact@saxalwer.com à l'adresse de son choix. Cette version :
// - n'accepte que les appels des déclencheurs de la base : jeton
//   service_role (ce qu'ils envoient aujourd'hui) ou, en option, le secret
//   NOTIFY_WEBHOOK_SECRET dans l'en-tête x-saxalwer-webhook-secret ;
// - n'accepte que des webhooks d'insertion sur les tables connues ;
// - limite les accusés de réception par destinataire et les notifications
//   internes par jour ;
// - ne renvoie jamais le détail des erreurs du fournisseur d'e-mail.
// Déploiement : `supabase functions deploy notify-new-entry` (verify_jwt
// activé) — voir docs/security/AUDIT_HARDENING.md. Aucun déclencheur à modifier.
import { checkRateLimit } from '../_shared/rateLimit.ts';
import {
  AUTO_REPLY_PER_RECIPIENT_PER_DAY,
  INTERNAL_PER_DAY,
  SECRET_HEADER,
  field,
  isTrustedCaller,
  parseInsertWebhook,
  replyAddress,
} from './logic.ts';

const DAY_MS = 24 * 60 * 60 * 1000;
const text = (status, body) => new Response(body, { status });

const sha256 = async (value) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
};

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString('fr-FR', { timeZone: 'Africa/Dakar', dateStyle: 'full', timeStyle: 'short' });
  } catch {
    return String(value);
  }
};
const yesNo = (value) => (value === true ? 'Oui' : 'Non');

const compose = (table, r) => {
  const createdAt = formatDate(r.created_at || new Date().toISOString());
  if (table === 'contact_messages') {
    return {
      subject: 'SAXALWÉR | Nouveau message contact',
      to: replyAddress(r.email),
      body: `SAXALWÉR | Nouveau message contact\n\nNom : ${field(r.name, 200)}\nEmail : ${field(r.email, 200)}\nSujet : ${field(r.subject, 300)}\nLangue : ${field(r.language, 20)}\n\nMessage :\n${field(r.message, 5000)}\n\nDate :\n${createdAt}\n`,
      replySubject: 'Votre message a bien été reçu — SaxalWér',
      reply: "Bonjour,\n\nMerci pour votre message.\n\nNous vous confirmons que votre message a bien été reçu par l'équipe SaxalWér.\n\nNous reviendrons vers vous dès que possible si votre demande nécessite une réponse.\n\nÀ bientôt,\n\nL'équipe SaxalWér\n",
    };
  }
  if (table === 'newsletter_subscriptions') {
    return {
      subject: 'SAXALWÉR | Nouvelle inscription newsletter',
      to: replyAddress(r.email),
      body: `SAXALWÉR | Nouvelle inscription newsletter\n\nEmail : ${field(r.email, 200)}\nLangue : ${field(r.language, 20)}\n\nDate d'inscription :\n${createdAt}\n`,
      replySubject: 'Votre inscription a bien été prise en compte — SaxalWér',
      reply: "Bonjour,\n\nBienvenue dans la communauté SaxalWér.\n\nVotre inscription à la liste d'information SaxalWér a bien été prise en compte.\n\nVous recevrez nos prochaines actualités, notamment les informations liées au lancement, aux tests utilisatrices et aux prochaines étapes du projet.\n\nÀ bientôt,\n\nL'équipe SaxalWér\n",
    };
  }
  if (table === 'participation_requests') {
    return {
      subject: 'SAXALWÉR | Nouvelle demande de participation',
      to: replyAddress(r.contact),
      body: `SAXALWÉR | Nouvelle demande de participation\n\nPrénom : ${field(r.first_name, 100)}\nÂge : ${field(r.age, 10)}\nVille : ${field(r.city, 100)}\nLangue préférée : ${field(r.preferred_language, 50)}\nType de participation : ${field(r.participation_types, 300)}\nParent / tutrice d'une mineure : ${field(r.is_guardian_of_minor, 20)}\nContact : ${field(r.contact, 200)}\nConsentement : ${yesNo(r.consent)}\nLangue du formulaire : ${field(r.language, 20)}\n\nDate :\n${createdAt}\n`,
      replySubject: 'Votre demande de participation a bien été reçue — SaxalWér',
      reply: 'Bonjour,\n\nMerci pour votre intérêt pour SaxalWér.\n\nVotre demande de participation aux tests utilisatrices a bien été reçue.\n\nNous reviendrons vers vous lorsque les prochaines phases de test seront organisées.\n\nÀ bientôt,\n\nL\'équipe SaxalWér\n',
    };
  }
  if (table === 'partner_requests') {
    return {
      subject: 'SAXALWÉR | Nouvelle demande de partenariat',
      to: replyAddress(r.email),
      body: `SAXALWÉR | Nouvelle demande de partenariat\n\nOrganisation : ${field(r.organization, 200)}\nNom du contact : ${field(r.contact_name, 200)}\nEmail : ${field(r.email, 200)}\nType de partenariat : ${field(r.partner_type, 100)}\nLangue : ${field(r.language, 20)}\n\nMessage :\n${field(r.message, 5000)}\n\nDate :\n${createdAt}\n`,
      replySubject: 'Votre demande de partenariat a bien été reçue — SaxalWér',
      reply: "Bonjour,\n\nMerci pour votre intérêt à collaborer avec SaxalWér.\n\nVotre demande de partenariat a bien été reçue par notre équipe.\n\nNous l'étudierons attentivement et reviendrons vers vous dans les meilleurs délais.\n\nÀ bientôt,\n\nL'équipe SaxalWér\n",
    };
  }
  // health_professionals
  return {
    subject: 'SAXALWÉR | Nouvelle demande d’adhésion professionnelle',
    to: replyAddress(r.email),
    body: `SAXALWÉR | Nouvelle demande d’adhésion professionnelle

IDENTIFICATION

Nom et prénom : ${field(r.full_name, 200)}
Titre professionnel : ${field(r.professional_title, 200)}
Numéro d’ordre professionnel : ${field(r.order_number, 100)}
Structure d’exercice : ${field(r.organization, 200)}
Adresse professionnelle : ${field(r.address, 300)}
Région : ${field(r.region, 100)}
Téléphone professionnel : ${field(r.phone, 50)}
Email professionnel : ${field(r.email, 200)}
Site web / réseaux sociaux : ${field(r.website, 300)}

SPÉCIALITÉS

Spécialités sélectionnées : ${field(r.specialties, 500)}
Autre spécialité : ${field(r.specialty_other, 200)}

LANGUES

Langues parlées : ${field(r.languages, 300)}
Autre langue : ${field(r.language_other, 100)}

MODALITÉS DE CONSULTATION

Modalité : ${field(r.consultation_mode, 100)}
Jours et horaires : ${field(r.availability, 500)}

CONSENTEMENTS

Apparaître dans l’annuaire SaxalWér : ${yesNo(r.consent_directory)}
Affichage des coordonnées professionnelles : ${yesNo(r.consent_contact_display)}
Contact pour collaborations futures : ${yesNo(r.consent_future_collaboration)}
Relecture / validation scientifique de contenus : ${yesNo(r.consent_content_validation)}

SIGNATURE

Nom du signataire : ${field(r.signer_name, 200)}
Date de signature : ${field(r.signature_date, 50)}
Certification sur l’honneur : ${yesNo(r.certification)}

SUIVI INTERNE

Statut : ${field(r.status, 50)}
Langue du formulaire : ${field(r.language, 20)}

Date de réception :
${createdAt}
`,
    replySubject: 'Votre demande d’adhésion a bien été reçue — SaxalWér',
    reply: "Bonjour,\n\nMerci pour votre intérêt pour SaxalWér.\n\nVotre demande d’adhésion à l’annuaire des professionnel(le)s de santé a bien été reçue.\n\nLes informations transmises seront vérifiées avant toute publication ou mise en relation. SaxalWér pourra vous recontacter si des précisions complémentaires sont nécessaires.\n\nÀ bientôt,\n\nL'équipe SaxalWér\n",
  };
};

const send = (apiKey, to, subject, body) =>
  fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: 'SaxalWér <contact@saxalwer.com>', to: [to], subject, text: body }),
  });

Deno.serve(async (request) => {
  if (request.method !== 'POST') return text(405, 'method_not_allowed');

  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim() ?? '';
  if (!resendApiKey) return text(503, 'not_configured');
  const bearer = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  const authorized = isTrustedCaller({
    bearer,
    serviceRoleKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? '',
    headerSecret: request.headers.get(SECRET_HEADER) ?? '',
    webhookSecret: Deno.env.get('NOTIFY_WEBHOOK_SECRET')?.trim() ?? '',
  });
  if (!authorized) return text(401, 'unauthorized');

  let webhook = null;
  try {
    webhook = parseInsertWebhook(await request.json());
  } catch {
    webhook = null;
  }
  if (!webhook) return text(400, 'invalid_payload');

  try {
    if (!(await checkRateLimit('notify:internal', INTERNAL_PER_DAY, DAY_MS))) return text(429, 'rate_limited');
    const mail = compose(webhook.table, webhook.record);

    const internal = await send(resendApiKey, 'contact@saxalwer.com', mail.subject, mail.body);
    if (!internal.ok) {
      console.log(JSON.stringify({ fn: 'notify-new-entry', evt: 'internal_failed', status: internal.status }));
      return text(502, 'send_failed');
    }

    if (mail.to) {
      const recipientKey = `notify:reply:${await sha256(mail.to)}`;
      if (await checkRateLimit(recipientKey, AUTO_REPLY_PER_RECIPIENT_PER_DAY, DAY_MS)) {
        const reply = await send(resendApiKey, mail.to, mail.replySubject, mail.reply);
        if (!reply.ok) console.log(JSON.stringify({ fn: 'notify-new-entry', evt: 'reply_failed', status: reply.status }));
      }
    }
    return text(200, 'ok');
  } catch {
    console.log(JSON.stringify({ fn: 'notify-new-entry', evt: 'error' }));
    return text(500, 'error');
  }
});
