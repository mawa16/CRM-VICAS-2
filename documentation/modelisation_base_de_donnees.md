# Modélisation de la Base de Données et Architecture du Système

**Projet :** Conception et développement d’un CRM de suivi de chantiers et d'avancement des travaux (VICAS)  
**Étudiants :** Mame Awa Bakhoum SARR, Anta Diama KAMA, Ndeye Maty NIANG  
**Classe :** Cycle Licence L3GLSIb  

---

## 1. Architecture Globale du Système

L'application est conçue selon une architecture découplée moderne de type **API-centric** :

```
┌─────────────────────────────────┐
│     Client (React SPA)          │  <- Interface utilisateur fluide (Vanilla CSS)
└────────────────┬────────────────┘
                 │ (Appels HTTP REST / Axios / Fetch)
                 ▼
┌─────────────────────────────────┐
│   Serveur Backend (Laravel)     │  <- Logique métier, routage d'API, sécurité
└────────────────┬────────────────┘
                 │ (Requêtes SQL / ORM Eloquent)
                 ▼
┌─────────────────────────────────┐
│ Base de Données (PostgreSQL)    │  <- Persistance relationnelle robuste
└─────────────────────────────────┘
```

- **Frontend :** Construit avec **React** (v18) et **Vite** pour un temps de réponse instantané (Single Page Application). L'authentification est maintenue localement via un Token d'accès (Bearer Token) stocké dans le `localStorage`.
- **Backend :** Développé avec **Laravel 11** agissant comme une API REST sécurisée. La gestion des sessions et de l'authentification est prise en charge par **Laravel Sanctum**. Un middleware de filtrage par rôle (`CheckRole`) sécurise les endpoints sensibles.
- **Base de Données :** Système de gestion de base de données relationnelle **PostgreSQL 18** assurant la cohérence et l'intégrité référentielle des données.

---

## 2. Diagramme d'Entité-Association (MCD)

Le diagramme ci-dessous illustre les relations entre les entités principales de la base de données :

```mermaid
erDiagram
    USER ||--o{ CHANTIER : "dirige (1:N)"
    USER ||--o{ CLIENT : "enregistre (1:N)"
    USER ||--o{ CONTRAT : "cree (1:N)"
    USER ||--o{ PHOTO : "televerse (1:N)"
    USER ||--o{ BLOCAGE : "signale (1:N)"
    USER ||--o{ NOTIFICATION : "recoit (1:N)"

    CLIENT ||--o{ CONTRAT : "signe (1:N)"
    CONTRAT ||--o{ CHANTIER : "finance (1:N)"
    
    CHANTIER ||--o{ AVANCEMENT : "subit (1:N)"
    CHANTIER ||--o{ PHOTO : "documente (1:N)"
    CHANTIER ||--o{ BLOCAGE : "confronte (1:N)"

    USER {
        bigint id PK
        string name "Nom complet"
        string email "Unique - Login"
        string password "Haché"
        enum role "admin / direction / commercial / chef_chantier"
        boolean is_active "Validation d'accès"
        timestamp created_at
    }

    CLIENT {
        bigint id PK
        string nom
        string prenom
        string email
        string telephone
        string entreprise
        text adresse
        bigint created_by FK
        timestamp created_at
    }

    CONTRAT {
        bigint id PK
        string reference "Unique"
        text description
        decimal montant "Budget du marché"
        date date_debut
        date date_fin
        enum statut "en_cours / termine / suspendu / resilie"
        bigint client_id FK
        bigint created_by FK
        timestamp created_at
    }

    CHANTIER {
        bigint id PK
        string nom
        text description
        string localisation "Ville/Région"
        string type_travaux "Construction / Curage / Réseaux..."
        date date_debut
        date date_fin_prevue
        date date_fin_reelle
        integer avancement "Taux % 0-100"
        enum statut "planifie / en_cours / termine / bloque"
        bigint contrat_id FK
        bigint chef_chantier_id FK
        timestamp created_at
    }

    AVANCEMENT {
        bigint id PK
        integer pourcentage
        text commentaire
        bigint chantier_id FK
        bigint updated_by FK
        timestamp created_at
    }

    PHOTO {
        bigint id PK
        string url "Chemin d'accès au fichier"
        string legende
        enum type "avant / pendant / apres"
        bigint chantier_id FK
        bigint uploaded_by FK
        timestamp created_at
    }

    BLOCAGE {
        bigint id PK
        string titre
        text description
        enum statut "ouvert / en_cours / resolu"
        bigint chantier_id FK
        bigint signale_par FK
        timestamp created_at
    }

    NOTIFICATION {
        bigint id PK
        string titre
        text message
        boolean lu "État de lecture"
        string type "retard / blocage / avancement"
        bigint user_id FK
        timestamp created_at
    }
```

---

## 3. Dictionnaire de Données Technique

### Table: `users` (Comptes des collaborateurs)
| Colonne | Type | Nullable | Description |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT (PK) | Non | Identifiant unique généré par la base de données. |
| `name` | VARCHAR(255) | Non | Nom complet du collaborateur. |
| `email` | VARCHAR(255) | Non | Adresse e-mail unique (sert d'identifiant de connexion). |
| `password` | VARCHAR(255) | Non | Mot de passe haché de manière sécurisée (Bcrypt). |
| `role` | ENUM | Non | Rôles applicatifs : `admin`, `direction`, `commercial`, `chef_chantier`. |
| `is_active` | BOOLEAN | Non | Statut d'activation par l'administrateur (par défaut `true` ou `false` à l'inscription). |
| `created_at` | TIMESTAMP | Oui | Date et heure de création du compte. |

### Table: `chantiers` (Fiche technique des chantiers)
| Colonne | Type | Nullable | Description |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT (PK) | Non | Identifiant unique du chantier. |
| `nom` | VARCHAR(255) | Non | Désignation ou intitulé du chantier. |
| `description` | TEXT | Oui | Descriptif technique des ouvrages à réaliser. |
| `localisation` | VARCHAR(255) | Non | Département/Ville géographique du chantier (ex: Pikine, Mbao). |
| `type_travaux` | VARCHAR(255) | Non | Catégorie de travaux : Génie civil, curage, pose réseaux, etc. |
| `date_debut` | DATE | Non | Date de démarrage effectif des travaux. |
| `date_fin_prevue` | DATE | Non | Date cible de livraison des travaux. |
| `date_fin_reelle` | DATE | Oui | Date d'achèvement effectif constatée à 100%. |
| `avancement` | INTEGER | Non | Pourcentage actuel d'avancement des travaux (0 à 100%). |
| `statut` | ENUM | Non | État du chantier : `planifie`, `en_cours`, `termine`, `bloque`. |
| `contrat_id` | BIGINT (FK) | Non | Référence du contrat de financement (table `contrats`). |
| `chef_chantier_id` | BIGINT (FK)| Non | Identifiant du Chef de chantier affecté (table `users`). |

### Table: `notifications` (Système d'alertes)
| Colonne | Type | Nullable | Description |
| :--- | :--- | :--- | :--- |
| `id` | BIGINT (PK) | Non | Identifiant unique de l'alerte. |
| `titre` | VARCHAR(255) | Non | Titre de la notification (ex: Blocage technique). |
| `message` | TEXT | Non | Message explicatif de l'alerte. |
| `lu` | BOOLEAN | Non | État de lecture de la notification (par défaut `false`). |
| `type` | VARCHAR(255) | Oui | Type d'événement : `retard`, `blocage`, `avancement`. |
| `user_id` | BIGINT (FK) | Non | Destinataire de l'alerte (table `users`). |
