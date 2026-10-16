import { softenText } from '../utils/softWords';

describe('softenText — règles', () => {
  it('ne change rien avec « vrais mots »', () => {
    expect(softenText('Tes règles arrivent.', 'vrai')).toBe('Tes règles arrivent.');
  });

  it('accorde déterminant, adjectif et verbe (féminin singulier)', () => {
    expect(softenText('Tes règles sont douloureuses.', 'tomates')).toBe('Ta semaine des tomates est douloureuse.');
    expect(softenText('Pendant les règles, repose-toi.', 'ketchup')).toBe('Pendant la semaine du ketchup, repose-toi.');
    expect(softenText('Un retard de règles est fréquent.', 'lune')).toBe('Un retard de la lune est fréquent.');
    expect(softenText('Tes premières règles arrivent.', 'tomates')).toBe('Ta première semaine des tomates arrive.');
  });

  it('n’accorde pas le verbe d’un autre sujet', () => {
    expect(softenText('Des douleurs légères pendant les règles sont fréquentes.', 'tomates')).toBe(
      'Des douleurs légères pendant la semaine des tomates sont fréquentes.'
    );
    expect(softenText('En dehors des règles, les pertes changent.', 'tomates')).toBe(
      'En dehors de la semaine des tomates, les pertes changent.'
    );
  });

  it('« des » indéfini après une préposition', () => {
    expect(softenText('Vivre avec des règles douloureuses', 'tomates')).toBe('Vivre avec une semaine des tomates douloureuse');
  });

  it('accorde au masculin pluriel', () => {
    expect(softenText('Des règles très abondantes et longues.', 'jours')).toBe('Des jours très abondants et longs.');
  });

  it('garde le pluriel féminin pour « mes affaires »', () => {
    expect(softenText('Tes règles sont irrégulières.', 'affaires')).toBe('Tes affaires sont irrégulières.');
  });

  it('« être indisposée » remplace « avoir ses règles »', () => {
    expect(softenText('Quand tu as tes règles, bois de l’eau.', 'indisposee')).toBe('Quand tu es indisposée, bois de l’eau.');
    expect(softenText('J’ai mes règles.', 'indisposee')).toBe('Je suis indisposée.');
    expect(softenText('Tes règles sont douloureuses.', 'indisposee')).toBe('Ta période d’indisposition est douloureuse.');
  });

  it('respecte la majuscule en début de titre', () => {
    expect(softenText('Règles douloureuses', 'tomates')).toBe('Semaine des tomates douloureuse');
  });

  it('ne touche pas « règles » au sens de consignes', () => {
    expect(softenText('Les règles de la communauté sont claires.', 'tomates')).toBe('Les règles de la communauté sont claires.');
    expect(softenText('Les règles d’héritage diffèrent.', 'tomates')).toBe('Les règles d’héritage diffèrent.');
  });

  it('garde les vrais mots dans les phrases d’alerte', () => {
    const alert = 'Des règles très abondantes : consulte rapidement.';
    expect(softenText(alert, 'tomates')).toBe(alert);
    expect(softenText('Tes règles arrivent. En cas d’urgence, appelle le 1515.', 'tomates')).toBe(
      'Ta semaine des tomates arrive. En cas d’urgence, appelle le 1515.'
    );
  });
});

describe('softenText — anatomie', () => {
  it('vulve et vagin gardent toujours leur nom', () => {
    expect(softenText('Le vagin se nettoie naturellement ; la vulve est à l’extérieur.', 'tomates')).toBe(
      'Le vagin se nettoie naturellement ; la vulve est à l’extérieur.'
    );
  });
});

describe('softenText — autres mots', () => {
  it('adoucit avec les bons déterminants', () => {
    expect(softenText('Le préservatif protège des IST pendant les rapports sexuels.', 'tomates')).toBe(
      'Le préservatif protège des infections intimes pendant les relations intimes.'
    );
    expect(softenText('Une IST se soigne.', 'lune')).toBe('Une infection intime se soigne.');
    expect(softenText('La santé sexuelle compte.', 'lune')).toBe('La santé intime compte.');
  });
});
