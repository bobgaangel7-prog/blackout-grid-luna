const FALLBACK_SCENES = [
  {
    id: 'ruelle',
    act: 'ACTE I',
    sceneNumber: 1,
    title: 'La Ruelle',
    ageStage: 'Nourrisson',
    backdrop: {
      image: 'assets/images/decors/ruelle.webp',
      fallbackTop: '#090d14',
      fallbackBottom: '#151b24'
    },
    openingDialogue: {
      speaker: 'HASKEL',
      text: "Nuit froide. Pluie fine sur les pavés d'une ville sans nom, entre deux immeubles décrépits. Haskel traîne son sac de bouteilles vides, entend les pleurs d'un nourrisson contre un mur humide, vérifie qu'il n'y a personne puis glisse la petite sous son manteau : « Pas ce soir. Pas sous mes yeux. »"
    },
    hotspots: [
      {
        id: 'broken_bottle_drain',
        x: 20,
        y: 76,
        label: '🍾 Bouteille cassée',
        speaker: 'OBSERVATION',
        text: "Près d'une bouche d'égout, l'eau de pluie ruisselle et miroite sur des éclats de verre brisé.",
        statReward: { stat: 'stealth', amount: 1 }
      },
      {
        id: 'small_intact_bottle',
        x: 36,
        y: 69,
        label: '🫙 Petite bouteille',
        speaker: 'OBSERVATION',
        text: "Une petite bouteille intacte oubliée sur le rebord d'une marche basse, à peine effleurée par la pluie.",
        statReward: { stat: 'composure', amount: 1 }
      },
      {
        id: 'torn_poster',
        x: 48,
        y: 40,
        label: '📜 Affiche déchirée',
        speaker: 'OBSERVATION',
        text: "Une vieille affiche à moitié arrachée du mur humide, battue par le vent froid.",
        statReward: { stat: 'precision', amount: 1 }
      },
      {
        id: 'haskel_breath',
        x: 55,
        y: 56,
        label: "💨 Souffle d'Haskel",
        speaker: 'HASKEL',
        text: "La vapeur de sa respiration se dessine nettement dans l'air glacé tandis qu'il tâte la joue froide du bébé.",
        statReward: { stat: 'poise', amount: 1 }
      },
      {
        id: 'lean_stray_cat',
        x: 73,
        y: 65,
        label: '🐈 Chat efflanqué',
        speaker: 'OBSERVATION',
        text: "Un chat efflanqué reste immobile dans la pénombre, observe Haskel, puis disparaît vers le fond de la ruelle.",
        statReward: { stat: 'stealth', amount: 1 }
      },
      {
        id: 'low_window_curtain',
        x: 85,
        y: 35,
        label: '🪟 Fenêtre & petit rideau',
        speaker: 'OBSERVATION',
        text: "Derrière la vitre sombre d'une fenêtre basse, un petit rideau bouge à peine. Un noir épais cache le fond de la ruelle.",
        statReward: { stat: 'composure', amount: 1 }
      }
    ]
  },
  {
    id: 'refuge',
    act: 'ACTE I',
    sceneNumber: 2,
    title: 'La Quête d’un Refuge',
    ageStage: 'Nourrisson',
    backdrop: {
      image: 'assets/images/decors/refuge.webp',
      fallbackTop: '#0d1117',
      fallbackBottom: '#1b222c'
    },
    openingDialogue: {
      speaker: 'L’AMI DE LA RUE',
      text: "Partout les portes se ferment. À bout de forces, Haskel écoute un ancien compagnon : « Ils posent pas de questions, là-bas en périphérie. Ils la garderont. C’est tout ce qui compte, non ? »"
    },
    hotspots: [
      {
        id: 'church_door',
        x: 30,
        y: 52,
        label: '⛪ Porte de l’église',
        speaker: 'SŒUR',
        text: "« On ne peut rien faire ce soir, monsieur. Revenez demain, si elle tient jusque-là. »",
        statReward: { stat: 'composure', amount: 1 }
      },
      {
        id: 'outskirts_path',
        x: 70,
        y: 58,
        label: '🕯️ Ruelle périphérique',
        speaker: 'HASKEL',
        text: "La petite respire à peine sous le manteau élimé. Haskel n’a plus d’autre choix.",
        statReward: { stat: 'poise', amount: 1 }
      }
    ]
  }
];

async function loadAllScenes() {
  const loaded = [...FALLBACK_SCENES];
  try {
    const res = await fetch('scenes/ruelle.json');
    if (res.ok) {
      loaded[0] = await res.json();
    }
  } catch {
    // Keep fallback if fetch is unavailable
  }
  return loaded;
}
