const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const reglagesNutrition = {
  "RDC_Kinshasa": {
    region: "Kinshasa / RDC",
    aliments: "Madesu (haricots), Chikwangue, Fufu (manioc/maïs), Makemba (plantain), Chinchard, Pondu, Lengalenga, Arachides, Œufs."
  },
  "Congo_Brazza": {
    region: "Congo-Brazzaville",
    aliments: "Saka-Saka, Bouillon de poisson, Moukalou, Banane plantain, Maniocs, Poisson fumé, Haricots, Œufs."
  }
};

app.get('/', (req, res) => {
  res.send("Serveur Virunga Legacy opérationnel 🚀");
});

app.post('/api/generate-program', async (req, res) => {
  try {
    const userProfile = req.body;
    const profilLocal = reglagesNutrition[userProfile.pays] || reglagesNutrition["RDC_Kinshasa"];

    const prompt = `
    Tu es le coach sportif et nutritionniste officiel de la marque Virunga Legacy.
    Génère un programme complet (entraînement + nutrition locale) au format JSON strict.

    Profil du client :
    - Poids: ${userProfile.poids} kg, Taille: ${userProfile.taille} cm
    - Objectif principal: ${userProfile.objectif}
    - Zones musculaires prioritaires: ${userProfile.musclesCibles?.join(', ') || 'Tout le corps'}
    - Lieu / Matériel: ${userProfile.lieu}
    - Fréquence: ${userProfile.frequence}
    - Localisation: ${profilLocal.region}

    Directives Nutritionnelles :
    Propose des repas simples basés UNIQUEMENT sur ces aliments locaux : ${profilLocal.aliments}.

    Format de réponse JSON attendu STRICTEMENT :
    {
      "titre_programme": "String",
      "resume_objectif": "String",
      "materiel_recommande": [
        {
          "nom": "Banc de musculation / Haltères",
          "conseil": "String",
          "lien": "https://virungalegacy.com"
        }
      ],
      "plan_nutrition": [
        { "repas": "Petit-déjeuner", "menu": "String" },
        { "repas": "Déjeuner", "menu": "String" },
        { "repas": "Dîner", "menu": "String" }
      ],
      "jours_entrainement": [
        {
          "jour": "Jour 1",
          "focus": "String",
          "exercices": [
            { "nom": "String", "series": 4, "repetitions": "10-12", "recuperation": "90s" }
          ]
        }
      ]
    }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    res.status(200).json(JSON.parse(response.text));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur lors de la génération." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Serveur prêt sur le port ${PORT}`));