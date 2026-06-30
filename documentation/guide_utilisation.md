# Guide d'Utilisation de la Plateforme CRM VICAS

Ce document sert de guide pratique pour les différents profils d'utilisateurs de la plateforme de suivi de chantiers **VICAS S.A.R.L.**.

---

## 1. Introduction et Accès à la Plateforme

Le CRM VICAS centralise le suivi commercial et le suivi technique des chantiers (génie civil, curage, pose de réseaux, ouvrages d'évacuation) menés par l'entreprise.

### Démarrage Local de l'Application
Pour lancer le prototype fonctionnel sur votre machine :
1. **Démarrer le backend (Laravel) :**
   ```bash
   php artisan serve
   ```
   *Le serveur démarre à l'adresse : `http://127.0.0.1:8000`*
2. **Démarrer le frontend (Vite/React) :**
   ```bash
   npm run dev
   ```
   *Ouvrez votre navigateur sur `http://localhost:5173`*

---

## 2. Comptes de Démo Pré-configurés (Seeder)

Pour faciliter la soutenance et les tests, les comptes suivants ont été créés avec le mot de passe par défaut **`vicas2025`** :

| Rôle | Adresse E-mail | Mot de passe | Description d'accès |
| :--- | :--- | :--- | :--- |
| **Administrateur** | `admin@vicas.sn` | `vicas2025` | Gestion totale des comptes et rôles |
| **Direction** | `c.ndiaye@vicas.sn` | `vicas2025` | Dashboard global, carte, alertes et rapports |
| **Chef de chantier 1** | `i.diallo@vicas.sn` | `vicas2025` | Suivi Pikine, Rufisque, Mbao (Mises à jour terrain) |
| **Chef de chantier 2** | `m.sow@vicas.sn` | `vicas2025` | Suivi Ouvrage Guédiawaye |
| **Commercial** | `a.diop@vicas.sn` | `vicas2025` | Création de clients et gestion des contrats |

---

## 3. Fonctionnalités par Profil d'Utilisateur

L'application filtre automatiquement les menus latéraux (Sidebar) et les boutons d'action selon le rôle du compte connecté.

### 👤 3.1. Profil : Administrateur (Admin)
L'administrateur a la charge exclusive de la gestion des utilisateurs du CRM.

- **Menu "Utilisateurs" :**
  - **Liste globale :** Affiche l'ensemble des comptes de l'entreprise avec leur rôle et leur statut d'accès.
  - **Validation & Activation :** Les nouveaux employés s'inscrivent de manière autonome mais leur compte est désactivé par défaut. L'administrateur peut cliquer sur **"Activer & Valider"** pour leur accorder l'accès.
  - **Désactivation/Suppression :** Possibilité de bloquer instantanément un compte (ex: départ d'un collaborateur) ou de le supprimer définitivement.
  - **Création de compte manuelle :** Formulaire intégré pour inscrire un collègue directement.

---

### 👑 3.2. Profil : Direction Générale / Décideurs
Ce profil fournit une vision consolidée pour l'aide à la décision.

- **Tableau de Bord Consolidé :**
  - **Statistiques clés (KPIs) :** Nombre total de chantiers actifs, taux d'avancement moyen du groupe, contrats en cours et nombre d'alertes en cours.
  - **Carte Interactive Simulée :** Une carte visuelle de la presqu'île de Dakar et de Thiès affiche des repères pour chaque chantier. Les repères changent de couleur (Vert = Terminé, Bleu = En cours, Rouge = Bloqué) avec effet de pulsation pour les alertes. Cliquer sur un repère ouvre instantanément une fiche descriptive (type de travaux, avancement, chef de chantier, description).
  - **Répartition par type :** Graphique en barres montrant le poids relatif de chaque type de travaux (curage, réseaux, génie civil).
- **Rapports & Alertes :**
  - Visualisation des journaux de rapports hebdomadaires soumis par le terrain.
  - Réception d'alertes en temps réel (cloche de notification rouge) dès qu'un chef de chantier signale un blocage.

---

### 🤝 3.3. Profil : Commercial
Dédié à la relation client et aux opportunités de marchés.

- **Gestion du Portefeuille Clients :**
  - **Ajout de clients :** Formulaire permettant d'enregistrer une collectivité locale (ex: Mairie de Dakar), une société nationale (ex: ONAS, SONES) ou un partenaire privé.
  - **Suivi des chantiers & contrats :** Chaque client affiche le nombre de contrats signés et de chantiers correspondants.
  - **Filtres de prospection :** Tri des clients par statut ("Tous", "Actif", "Prospect").

---

### 🏗️ 3.4. Profil : Chef de Chantier (Équipe Terrain)
C'est le profil opérationnel, mettant à jour la progression physique sur site.

- **Mes Chantiers :**
  - Le chef de chantier ne voit dans sa liste **que les chantiers dont il a la responsabilité**.
- **Mise à Jour de l'Avancement :**
  - Dans l'onglet **"Suivi Avancement"**, le chef saisit le nouveau pourcentage d'avancement (0-100%) accompagné d'un commentaire sur l'activité en cours. Le système met à jour le statut du chantier en base de données automatiquement (ex: passe à "Terminé" si l'avancement atteint 100%).
- **Signalement de Blocages (Alertes) :**
  - En cas de blocage technique ou logistique (intempéries, retard de livraison, panne), le chef remplit le formulaire de blocage. Le chantier passe instantanément en statut **"Bloqué" (Rouge)** et une alerte est transmise à la Direction. Une fois le problème résolu, il clique sur **"Marquer résolu"** pour relancer le chantier.
- **Galerie Photo Avant/Après :**
  - Possibilité de téléverser des photos de chantier directement depuis le terrain.
  - Si une photo est étiquetée **"Avant"** et une autre **"Après"**, la plateforme génère automatiquement un **curseur de comparaison visuel interactif** (slider) permettant de faire glisser une barre centrale pour comparer visuellement l'évolution des travaux (génie civil achevé contre état initial).
