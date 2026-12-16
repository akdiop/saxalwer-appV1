// Vidéos du « SaxalWér Video Playbook » réalisables sans tournage :
// - S01 : Short « Enceinte pendant les règles : mythe ou réalité ? » (script 2 du playbook)
// - S02 : Reel « Le SOPK change de nom » (script Instagram du playbook,
//   faits repris de l'article SMOP de l'app, data/articles.ts)
// - M** : série « Mythe ou réalité », une carte de l'app par Short
//   (data/mythsRealities.ts, texte repris mot pour mot)
// Chaque scène : type, durée (s), textes à l'écran, voix off FR (vo) et WO (wo).
const MYTHS = require('./data/myths.json');

const FPS = 30;
const SIGN_OFF = 'SaxalWér t’accompagne, à ton rythme.';
const WO_TODO = '[à écrire en wolof par l’équipe]';
// Règle de marque du playbook : pas de trait d'union dans le texte à l'écran.
// Typographie française : espace insécable avant ? ! : ;
const noHyphen = (s) => s.replace(/(\S)-(\S)/g, '$1 $2').replace(/ ([?!:;»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
// « ... » devient « … » pour ne pas couper une phrase au milieu (ex. « HPV... »).
const sentences = (t) => t.replace(/\.\.\./g, '…').match(/[^.!?]+(?:[.!?]+|$)/g).map((s) => s.trim()).filter(Boolean);
const dur = (text, min = 3.5) => Math.max(min, Math.round((text.split(/\s+/).length / 2.4 + 1.2) * 2) / 2);

// ---------------------------------------------------------------- S01
const S01 = {
  id: 'S01_enceinte_pendant_regles_short',
  title: 'Enceinte pendant les règles : mythe ou réalité ?',
  cover: { title: 'Enceinte pendant les règles ?', kicker: 'Mythe ou réalité', character: 'kit/reflechissant.png' },
  source: 'Playbook, script 2 ; carte n°1 de l’app « Mythe ou réalité »',
  scenes: [
    { type: 'question', dur: 4.5, kicker: noHyphen('Mythe ou réalité ?'), text: noHyphen('Enceinte pendant les règles ?'), character: 'kit/reflechissant.png', vo: 'Tu ne peux pas tomber enceinte pendant tes règles. Vrai ou faux ?', wo: WO_TODO },
    { type: 'pause', dur: 2, text: 'Réfléchis deux secondes…', character: 'kit/reflechissant.png', vo: 'Réfléchis deux secondes.', wo: WO_TODO },
    { type: 'stamp', dur: 5, verdict: 'realite', label: 'RÉALITÉ', text: 'C’est possible', vo: 'C’est possible. Rare, mais possible. Voici pourquoi.', wo: WO_TODO },
    { type: 'calendar', dur: 7, mode: 'cycle', text: noHyphen('Cycle court : l’ovulation peut arriver tôt'), vo: 'Si ton cycle est court, tu peux ovuler peu de jours après la fin de tes règles.', wo: WO_TODO },
    { type: 'calendar', dur: 7, mode: 'sperm', text: 'Les spermatozoïdes survivent jusqu’à 5 jours', vo: 'Et les spermatozoïdes peuvent survivre plusieurs jours dans le corps, jusqu’à environ cinq.', wo: WO_TODO },
    { type: 'calendar', dur: 5, mode: 'meet', text: 'Un rapport en fin de règles peut mener à une grossesse', vo: 'Un rapport à la fin des règles peut donc mener à une grossesse.', wo: WO_TODO },
    { type: 'card', dur: 4, text: 'Pas de méthode = pas de garantie', small: 'Les règles ne sont pas une contraception.', vo: 'Les règles ne sont pas une contraception.', wo: WO_TODO },
    { type: 'cta', dur: 5, text: 'Fiche complète dans l’app SaxalWér', vo: 'Fiche complète dans l’app SaxalWér. Et toi, tu croyais que c’était impossible ?', wo: WO_TODO },
    { type: 'loop', dur: 0.5, of: 0 },
  ],
};

// ---------------------------------------------------------------- S02
const S02 = {
  id: 'S02_sopk_change_de_nom_reel',
  title: 'Le SOPK change de nom',
  cover: { title: 'Le SOPK change de nom', kicker: 'Ce qui change pour toi', character: 'kit/smartphone.png' },
  source: 'Playbook, script Reel Instagram ; article SMOP de l’app (data/articles.ts)',
  scenes: [
    { type: 'question', dur: 4.5, kicker: 'Nouveau', text: noHyphen('Le SOPK n’existe plus ?'), character: 'kit/smartphone.png', vo: 'Tu as un SOPK ? Alors écoute bien : il a changé de nom.', wo: WO_TODO },
    { type: 'rename', dur: 5, oldName: 'SOPK', newName: 'SMOP', small: 'Depuis le 12 mai 2026', vo: 'Depuis le 12 mai 2026, on parle de SMOP, anciennement SOPK.', wo: WO_TODO },
    { type: 'card', dur: 6, text: 'Syndrome métabolique ovarien polyendocrinien', small: 'Un nom long, mais plus juste.', vo: 'Syndrome métabolique ovarien polyendocrinien. Un nom long, mais plus juste.', wo: WO_TODO },
    { type: 'chips', dur: 7, text: 'Pas seulement les ovaires', chips: ['Hormones', 'Métabolisme', 'Peau et moral'], vo: 'Parce que ce n’est pas juste une histoire de kystes. C’est un trouble hormonal et métabolique qui touche tout le corps.', wo: WO_TODO },
    { type: 'card', dur: 5, text: 'Ce qui ne change pas', small: 'Ton diagnostic reste valable. Ton suivi aussi.', note: 'Source : consensus international publié dans The Lancet (2026)', vo: 'Ton diagnostic reste valable, ton suivi aussi. Les deux noms vont coexister quelques années.', wo: WO_TODO },
    { type: 'cta', dur: 6, text: 'Envoie le à une amie concernée', vo: 'Tout est dans le carrousel. Envoie le à une amie concernée. SaxalWér t’accompagne, à ton rythme.', wo: WO_TODO },
  ],
};

// ---------------------------------------------------------------- Série « Mythe ou réalité »
// Ordre de la série : les 6 premières (sujets cités par le playbook), puis
// les 24 autres cartes de l'app, dans l'ordre de data/mythsRealities.ts.
const CHARS = ['kit/reflechissant.png', 'kit/pensive_carnet.png', 'kit/connectee.png', 'kit/presentatrice.png', 'kit/conversation.png', 'kit/smartphone.png', 'kit/bulles_dialogue.png', 'kit/securite.png', 'kit/guide_centre.png', 'kit/medecin.png'];
const SLUG = {
  21: 'contraception_sterile', 2: 'regles_douloureuses', 25: 'se_laver_pendant_regles', 7: 'menopause_brutale', 26: 'douches_vaginales', 24: 'cycle_28_jours',
  1: 'enceinte_pendant_regles', 3: 'pilule_du_lendemain', 4: 'mycose_hygiene', 5: 'sterilet_sans_enfant', 6: 'pertes_blanches_normales', 8: 'premier_rapport',
  9: 'produits_parfumes', 10: 'endometriose_sans_enfant', 11: 'ist_sans_penetration', 12: 'sauter_ses_regles', 13: 'manger_pour_deux', 14: 'consultations_prenatales',
  15: 'sport_grossesse', 16: 'allaitement_contraception', 17: 'tristesse_post_partum', 18: 'depistage_col', 19: 'vaccin_hpv', 20: 'boule_sein',
  22: 'preservatif_ist', 23: 'ist_sans_symptome', 27: 'saignements_menopause', 28: 'infertilite_couple', 29: 'douleur_rapports', 30: 'pertes_changent',
};
const ORDER = [21, 2, 25, 7, 26, 24, ...MYTHS.map((m) => m.id).filter((id) => ![21, 2, 25, 7, 26, 24].includes(id))];
const PICK = ORDER.map((id, i) => ({ id, character: CHARS[i % CHARS.length] }));

function mythVideo({ id, character }, n) {
  const c = MYTHS.find((m) => m.id === id);
  const isMyth = c.verdict === 'mythe';
  const parts = sentences(c.explanationFr);
  const cards = parts.length > 2 ? [parts.slice(0, Math.ceil(parts.length / 2)).join(' '), parts.slice(Math.ceil(parts.length / 2)).join(' ')] : parts;
  const woParts = c.explanationWo ? sentences(c.explanationWo) : [];
  const woCards = woParts.length > 2 ? [woParts.slice(0, Math.ceil(woParts.length / 2)).join(' '), woParts.slice(Math.ceil(woParts.length / 2)).join(' ')] : woParts;
  return {
    id: `M${String(n + 1).padStart(2, '0')}_${SLUG[id]}_short`,
    title: `${c.statementFr.replace(/\.$/, '')} : mythe ou réalité ?`,
    cover: { title: noHyphen(c.statementFr), kicker: 'Mythe ou réalité', character },
    source: `Carte n°${id} de l’app « Mythe ou réalité » (data/mythsRealities.ts)`,
    scenes: [
      { type: 'question', dur: dur(`Mythe ou réalité ? ${c.statementFr}`, 4), kicker: noHyphen('Mythe ou réalité ?'), text: noHyphen(c.statementFr), character, vo: `Mythe ou réalité ? ${c.statementFr}`, wo: c.statementWo || WO_TODO },
      { type: 'pause', dur: 2.5, text: noHyphen('Tu crois que c’est vrai ?'), character, vo: 'Tu crois que c’est vrai ?', wo: WO_TODO },
      { type: 'stamp', dur: 3, verdict: c.verdict, label: isMyth ? 'MYTHE' : 'RÉALITÉ', text: isMyth ? 'C’est faux' : 'C’est vrai', vo: isMyth ? 'Mythe !' : 'Réalité.', wo: WO_TODO },
      ...cards.map((t, i) => ({ type: 'explain', dur: dur(t, 5.5), text: noHyphen(t), vo: t, wo: woCards[i] || WO_TODO })),
      { type: 'cta', dur: 4, text: 'Fiche complète dans l’app SaxalWér', vo: `Fiche complète dans l’app SaxalWér. ${SIGN_OFF}`, wo: WO_TODO },
      { type: 'loop', dur: 0.5, of: 0 },
    ],
  };
}


// ---------------------------------------------------------------- Contenus santé TikTok
// Textes repris de l'app : signes « Quand aller à la maternité »
// (screens/grossesse.tsx), carte « Mythe ou réalité » n°14, parcours
// post-partum (data/parcours.ts), article pertes et mycose (data/articles.ts).
const C01 = {
  id: 'C01_grossesse_signes_maternite_tiktok',
  title: 'Enceinte : les signes qui ne doivent jamais attendre',
  cover: { title: 'Enceinte : ces signes ne doivent jamais attendre', kicker: 'Grossesse', character: 'kit/medecin.png' },
  source: 'Écran Grossesse « Quand aller à la maternité » et carte n°14 de l’app',
  scenes: [
    { type: 'question', dur: 4, kicker: 'Grossesse', text: noHyphen('Enceinte ? Ces signes ne doivent jamais attendre.'), character: 'kit/medecin.png', vo: 'Tu es enceinte ? Certains signes ne doivent jamais attendre.', wo: WO_TODO },
    { type: 'list', dur: 10, kicker: 'Va à la maternité sans attendre', text: 'Si tu remarques :', items: ['Saignements abondants', 'Perte des eaux (liquide qui s’écoule)', 'Douleurs abdominales intenses et continues', 'Mouvements du bébé nettement diminués ou absents'], vo: 'Saignements abondants. Perte des eaux. Douleurs au ventre intenses et continues. Mouvements du bébé nettement diminués ou absents.', wo: WO_TODO },
    { type: 'list', dur: 10, kicker: 'Va à la maternité sans attendre', text: 'Et aussi :', items: ['Maux de tête violents, troubles de la vision', 'Fièvre élevée', 'Gonflement soudain du visage ou des mains', 'Contractions régulières avant 37 semaines'], vo: 'Maux de tête violents ou troubles de la vision. Fièvre élevée. Gonflement soudain du visage ou des mains. Contractions régulières avant trente sept semaines.', wo: WO_TODO },
    { type: 'card', dur: 4, text: 'Urgence\u00A0: SAMU\u00A01515', small: 'Ou rends toi à la maternité la plus proche.', vo: 'En urgence, appelle le SAMU au quinze quinze.', wo: WO_TODO },
    { type: 'explain', dur: 9, kicker: 'Même quand tout va bien', text: noHyphen('Beaucoup de problèmes de grossesse (anémie, tension trop haute, infections) ne donnent pas de signes au début. Les consultations prénatales permettent de les repérer tôt.'), vo: 'Et même quand tout va bien, va à tes consultations prénatales : beaucoup de problèmes ne donnent pas de signes au début.', wo: WO_TODO },
    { type: 'cta', dur: 4.5, text: 'Suivi de grossesse dans l’app SaxalWér', vo: `Ton suivi de grossesse est dans l’app SaxalWér. ${SIGN_OFF}`, wo: WO_TODO },
    { type: 'loop', dur: 0.5, of: 0 },
  ],
};

const C02 = {
  id: 'C02_postpartum_et_moi_tiktok',
  title: 'Après l’accouchement : et moi ?',
  cover: { title: 'Après l’accouchement : et moi ?', kicker: 'Post partum', character: 'kit/pensive_carnet.png' },
  source: 'Parcours post-partum de l’app (data/parcours.ts)',
  scenes: [
    { type: 'question', dur: 4, kicker: 'Post partum', text: noHyphen('Après l’accouchement, on parle du bébé. Et toi ?'), character: 'kit/pensive_carnet.png', vo: 'Après l’accouchement, tout le monde parle du bébé. Et toi ?', wo: WO_TODO },
    { type: 'explain', dur: 8, kicker: 'Ton corps', text: noHyphen('Des saignements (les lochies) durent en général de 4 à 6 semaines. D’abord rouges et abondants, ils deviennent plus clairs et plus légers.'), vo: 'Les saignements durent en général quatre à six semaines, et deviennent peu à peu plus clairs et plus légers.', wo: WO_TODO },
    { type: 'explain', dur: 7, kicker: 'Ton moral', text: noHyphen('Pleurer facilement les premiers jours, c’est le baby blues. Il passe en général en moins de 2 semaines.'), vo: 'Pleurer facilement les premiers jours, c’est le baby blues. Il passe en général en moins de deux semaines.', wo: WO_TODO },
    { type: 'explain', dur: 8, kicker: 'Ton moral', text: noHyphen('Si la tristesse ou l’angoisse durent plus de 2 semaines, ce peut être une dépression du post partum. Elle se soigne : parles en.'), vo: 'Si la tristesse ou l’angoisse durent plus de deux semaines, ce peut être une dépression du post-partum. Elle se soigne : parles-en.', wo: WO_TODO },
    { type: 'list', dur: 12, kicker: 'Signes d’alerte : consulte vite', text: 'Après l’accouchement :', items: ['Saignement très abondant ou gros caillots', 'Fièvre, frissons, pertes qui sentent mauvais', 'Maux de tête violents, vision trouble', 'Douleur ou gonflement d’une jambe, essoufflement', 'Cicatrice rouge, chaude, qui coule'], vo: 'Consulte vite en cas de saignement très abondant, de fièvre, de maux de tête violents, de douleur à une jambe ou d’essoufflement, ou si ta cicatrice est rouge et coule.', wo: WO_TODO },
    { type: 'cta', dur: 4.5, text: 'Parcours post partum dans l’app', vo: `Tout le parcours post-partum est dans l’app SaxalWér. ${SIGN_OFF}`, wo: WO_TODO },
    { type: 'loop', dur: 0.5, of: 0 },
  ],
};

const C03 = {
  id: 'C03_mycose_vaginale_tiktok',
  title: 'Mycose vaginale : ce qu’il faut savoir',
  cover: { title: 'Une mycose, c’est une IST ?', kicker: 'Mycose vaginale', character: 'kit/conversation.png' },
  source: 'Article « Pertes vaginales » de la bibliothèque de l’app (data/articles.ts) et carte n°4',
  scenes: [
    { type: 'question', dur: 3.5, kicker: 'Mycose vaginale', text: noHyphen('Une mycose, c’est une IST ?'), character: 'kit/conversation.png', vo: 'Une mycose vaginale, c’est une infection sexuellement transmissible ?', wo: WO_TODO },
    { type: 'stamp', dur: 3.5, verdict: 'mythe', label: 'NON', text: 'Ce n’est pas une IST', vo: 'Non. Ce n’est pas une IST.', wo: WO_TODO },
    { type: 'explain', dur: 8, kicker: 'D’où elle vient', text: 'Elle vient d’un déséquilibre de la flore vaginale, favorisé par les antibiotiques, l’humidité, les vêtements serrés ou les toilettes intimes agressives.', vo: 'Elle vient d’un déséquilibre de la flore vaginale : antibiotiques, humidité, vêtements serrés ou toilettes intimes trop agressives.', wo: WO_TODO },
    { type: 'explain', dur: 6, kicker: 'Aucune honte', text: 'Elle est très courante, n’a rien à voir avec la propreté, et se soigne facilement.', vo: 'Elle est très courante, n’a rien à voir avec la propreté, et se soigne facilement.', wo: WO_TODO },
    { type: 'explain', dur: 7, kicker: 'À éviter', text: 'Citron, plantes, produits maison : ces pratiques aggravent presque toujours l’irritation.', vo: 'Évite le citron, les plantes et les produits maison : ils aggravent presque toujours l’irritation.', wo: WO_TODO },
    { type: 'explain', dur: 7, kicker: 'Le bon réflexe', text: 'Des pertes inhabituelles ? Consulte plutôt que de deviner : les traitements sont différents.', vo: 'Des pertes inhabituelles ? Consulte plutôt que de deviner : les traitements ne sont pas les mêmes.', wo: WO_TODO },
    { type: 'cta', dur: 4.5, text: 'Article complet dans l’app SaxalWér', vo: `L’article complet est dans l’app SaxalWér. ${SIGN_OFF}`, wo: WO_TODO },
    { type: 'loop', dur: 0.5, of: 0 },
  ],
};

const VIDEOS = [S01, S02, ...PICK.map(mythVideo), C01, C02, C03].map((v) => ({ ...v, width: 1080, height: 1920 }));

function timeline(v) {
  let t = 0;
  const scenes = v.scenes.map((s, i) => { const start = t; t += s.dur; return { ...s, index: i, start, end: t, from: Math.round(start * FPS), frames: Math.round(s.dur * FPS) }; });
  return { scenes, total: t, durationInFrames: Math.round(t * FPS) };
}

module.exports = { FPS, VIDEOS, timeline, SIGN_OFF };
