// @ts-nocheck
// Notification e-mail des nouvelles entrées du site (contact, participation,
// partenariat, annuaire des professionnel·les).
//
// Sécurité (inchangée depuis la version durcie) :
// - n'accepte que les appels des déclencheurs de la base : jeton service_role
//   ou le secret NOTIFY_WEBHOOK_SECRET dans l'en-tête x-saxalwer-webhook-secret ;
// - n'accepte que des webhooks d'insertion sur les tables connues ;
// - limite les accusés de réception par destinataire et les notifications
//   internes par jour ;
// - ne renvoie jamais le détail des erreurs du fournisseur d'e-mail.
//
// Décembre 2026 :
// - tous les e-mails (notifications internes et accusés de réception) utilisent
//   la mise en page commune à la charte SaxalWér (_shared/emailLayout.ts) ;
// - chaque notification interne contient un lien direct vers les données ;
// - newsletter_subscriptions : plus d'e-mail à chaque inscription. Les
//   inscriptions sont résumées dans le récapitulatif quotidien (daily-recap) et
//   l'accueil des inscrites est envoyé par Brevo (brevo-sync).
import { checkRateLimit } from '../_shared/rateLimit.ts';
import { sendEmail } from '../_shared/emailLayout.ts';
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
const INBOX = 'contact@saxalwer.com';
const DATA_URL = 'https://supabase.com/dashboard/project/frbmsqsqyefamxmfbsoz/editor';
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
const SIGN = "À bientôt,\nL'équipe SaxalWér";

// Chaque formulaire : notification interne (titre + sections) et accusé de réception.
const compose = (table, r) => {
  const received = formatDate(r.created_at || new Date().toISOString());
  if (table === 'contact_messages') {
    return {
      subject: 'Nouveau message contact | SaxalWér',
      title: 'Nouveau message via le formulaire de contact',
      sections: [
        { fields: [['Nom', field(r.name, 200)], ['Email', field(r.email, 200)], ['Sujet', field(r.subject, 300)], ['Langue', field(r.language, 20)], ['Reçu le', received]] },
        { title: 'Message', fields: [['Message', field(r.message, 5000)]] },
      ],
      to: replyAddress(r.email),
      replySubject: 'Votre message a bien été reçu | SaxalWér',
      replyTitle: 'Votre message a bien été reçu',
      reply: [
        'Bonjour,',
        "Merci pour votre message. Nous vous confirmons qu'il a bien été reçu par l'équipe SaxalWér.",
        'Nous reviendrons vers vous dès que possible si votre demande nécessite une réponse.',
        SIGN,
      ],
    };
  }
  if (table === 'participation_requests') {
    return {
      subject: 'Nouvelle demande de participation aux tests | SaxalWér',
      title: 'Nouvelle demande de participation aux tests',
      sections: [
        {
          fields: [
            ['Prénom', field(r.first_name, 100)],
            ['Âge', field(r.age, 10)],
            ['Ville', field(r.city, 100)],
            ['Langue préférée', field(r.preferred_language, 50)],
            ['Type de participation', field(r.participation_types, 300)],
            ["Parent / tutrice d'une mineure", field(r.is_guardian_of_minor, 20)],
            ['Contact', field(r.contact, 200)],
            ['Consentement', yesNo(r.consent)],
            ['Langue du formulaire', field(r.language, 20)],
            ['Reçue le', received],
          ],
        },
      ],
      to: replyAddress(r.contact),
      replySubject: 'Votre demande de participation a bien été reçue | SaxalWér',
      replyTitle: 'Votre demande de participation a bien été reçue',
      reply: [
        'Bonjour,',
        "Merci pour votre intérêt pour SaxalWér. Votre demande de participation aux tests utilisatrices a bien été reçue.",
        'Nous reviendrons vers vous lorsque les prochaines phases de test seront organisées.',
        SIGN,
      ],
    };
  }
  if (table === 'partner_requests') {
    return {
      subject: 'Nouvelle demande de partenariat | SaxalWér',
      title: 'Nouvelle demande de partenariat',
      sections: [
        {
          fields: [
            ['Organisation', field(r.organization, 200)],
            ['Nom du contact', field(r.contact_name, 200)],
            ['Email', field(r.email, 200)],
            ['Type de partenariat', field(r.partner_type, 100)],
            ['Langue', field(r.language, 20)],
            ['Reçue le', received],
          ],
        },
        { title: 'Message', fields: [['Message', field(r.message, 5000)]] },
      ],
      to: replyAddress(r.email),
      replySubject: 'Votre demande de partenariat a bien été reçue | SaxalWér',
      replyTitle: 'Votre demande de partenariat a bien été reçue',
      reply: [
        'Bonjour,',
        "Merci pour votre intérêt à collaborer avec SaxalWér. Votre demande de partenariat a bien été reçue par notre équipe.",
        "Nous l'étudierons attentivement et reviendrons vers vous dans les meilleurs délais.",
        SIGN,
      ],
    };
  }
  // health_professionals
  return {
    subject: "Nouvelle demande d'adhésion à l'annuaire | SaxalWér",
    title: "Nouvelle demande d'adhésion à l'annuaire des professionnel·les",
    sections: [
      {
        title: 'Identification',
        fields: [
          ['Nom et prénom', field(r.full_name, 200)],
          ['Titre professionnel', field(r.professional_title, 200)],
          ["Numéro d'ordre", field(r.order_number, 100)],
          ["Structure d'exercice", field(r.organization, 200)],
          ['Adresse professionnelle', field(r.address, 300)],
          ['Région', field(r.region, 100)],
          ['Téléphone professionnel', field(r.phone, 50)],
          ['Email professionnel', field(r.email, 200)],
          ['Site web / réseaux', field(r.website, 300)],
        ],
      },
      {
        title: 'Pratique',
        fields: [
          ['Spécialités', field(r.specialties, 500)],
          ['Autre spécialité', field(r.specialty_other, 200)],
          ['Langues parlées', field(r.languages, 300)],
          ['Autre langue', field(r.language_other, 100)],
          ['Modalité de consultation', field(r.consultation_mode, 100)],
          ['Jours et horaires', field(r.availability, 500)],
        ],
      },
      {
        title: 'Consentements',
        fields: [
          ["Apparaître dans l'annuaire", yesNo(r.consent_directory)],
          ['Afficher les coordonnées', yesNo(r.consent_contact_display)],
          ['Collaborations futures', yesNo(r.consent_future_collaboration)],
          ['Relecture de contenus', yesNo(r.consent_content_validation)],
        ],
      },
      {
        title: 'Signature et suivi',
        fields: [
          ['Signataire', field(r.signer_name, 200)],
          ['Date de signature', field(r.signature_date, 50)],
          ["Certification sur l'honneur", yesNo(r.certification)],
          ['Statut', field(r.status, 50)],
          ['Langue du formulaire', field(r.language, 20)],
          ['Reçue le', received],
        ],
      },
    ],
    to: replyAddress(r.email),
    replySubject: "Votre demande d'adhésion a bien été reçue | SaxalWér",
    replyTitle: "Votre demande d'adhésion a bien été reçue",
    reply: [
      'Bonjour,',
      "Merci pour votre intérêt pour SaxalWér. Votre demande d'adhésion à l'annuaire des professionnel(le)s de santé a bien été reçue.",
      "Les informations transmises seront vérifiées avant toute publication ou mise en relation. SaxalWér pourra vous recontacter si des précisions sont nécessaires.",
      SIGN,
    ],
  };
};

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

  // Newsletter : résumée dans le récapitulatif quotidien, accueil envoyé par Brevo.
  if (webhook.table === 'newsletter_subscriptions') return text(200, 'in_daily_recap');

  try {
    if (!(await checkRateLimit('notify:internal', INTERNAL_PER_DAY, DAY_MS))) return text(429, 'rate_limited');
    const mail = compose(webhook.table, webhook.record);

    const internal = await sendEmail(resendApiKey, INBOX, mail.subject, {
      eyebrow: 'Nouvelle entrée sur le site',
      title: mail.title,
      sections: mail.sections,
      button: { label: 'Voir dans Supabase', url: DATA_URL },
      footnote: 'Notification interne SaxalWér',
    });
    if (!internal.ok) {
      console.log(JSON.stringify({ fn: 'notify-new-entry', evt: 'internal_failed', status: internal.status }));
      return text(502, 'send_failed');
    }

    if (mail.to) {
      const recipientKey = `notify:reply:${await sha256(mail.to)}`;
      if (await checkRateLimit(recipientKey, AUTO_REPLY_PER_RECIPIENT_PER_DAY, DAY_MS)) {
        const reply = await sendEmail(resendApiKey, mail.to, mail.replySubject, {
          title: mail.replyTitle,
          paragraphs: mail.reply,
          button: { label: 'Découvrir SaxalWér', url: 'https://www.saxalwer.com' },
        });
        if (!reply.ok) console.log(JSON.stringify({ fn: 'notify-new-entry', evt: 'reply_failed', status: reply.status }));
      }
    }
    return text(200, 'ok');
  } catch {
    console.log(JSON.stringify({ fn: 'notify-new-entry', evt: 'error' }));
    return text(500, 'error');
  }
});
