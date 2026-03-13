# PANDEMIA - Plateforme de Surveillance Épidémiologique pour le Togo

PANDEMIA est une application web complète de surveillance épidémiologique conçue pour le Togo. Elle permet le suivi en temps réel des maladies, la gestion des rapports épidémiologiques, la génération automatique d'alertes sanitaires et la gestion des stocks de médicaments dans les centres de santé.

## 🎨 Caractéristiques

### Frontend Entièrement Responsive
- **Design Mobile-First**: Optimisé pour mobiles, tablettes et desktop
- **Couleurs du Drapeau Togolais**: Palette verte (#1BA098), jaune (#FCD116), rouge (#FF0000)
- **Interface Moderne**: Utilisant React 19, Next.js 16, Tailwind CSS v4.2, shadcn/ui

### Deux Rôles Utilisateurs

#### 👨‍💼 Administrateur (Admin)
- **Tableau de Bord**: Vue d'ensemble avec KPIs, graphiques, et alertes
- **Gestion des Utilisateurs**: Ajouter, modifier, supprimer utilisateurs
- **Gestion des Régions**: Configuration des régions du Togo
- **Gestion des Centres de Santé**: CRUD complet des centres
- **Gestion des Maladies**: Configuration des maladies trackées
- **Gestion des Alertes**: Suivi et résolution des alertes sanitaires
- **Consultation des Rapports**: Accès à tous les rapports soumis
- **Gestion des Stocks**: Suivi des médicaments, alertes de stock faible

#### 🏥 Agent (Agent Régional)
- **Tableau de Bord Régional**: Stats et alertes pour sa région
- **Soumission de Rapports**: Formulaire multi-étapes avec validation complète
- **Mes Rapports**: Consulter les rapports soumis et leur statut
- **Alertes Régionales**: Filtrage des alertes pour sa région
- **Stocks Régionaux**: Suivi des médicaments dans les centres de sa région

## 🚀 Démarrage Rapide

### Comptes de Démonstration

#### Admin
- **Email**: `admin@pandemia.tg`
- **Mot de passe**: `Admin@123`
- **Rôle**: Administrateur

#### Agent
- **Email**: `agent@pandemia.tg`
- **Mot de passe**: `Agent@123`
- **Rôle**: Agent (Région Centrale)

### Installation

```bash
# Cloner et installer
pnpm install

# Démarrer le serveur de développement
pnpm dev

# Ouvrir http://localhost:3000
```

## 📁 Structure du Projet

```
app/
├── layout.tsx                 # Layout racine avec AuthProvider
├── page.tsx                   # Page d'accueil (redirection)
├── auth/login/page.tsx        # Formulaire de connexion
├── admin/
│   ├── layout.tsx             # Layout protégé admin
│   ├── page.tsx               # Dashboard admin
│   ├── users/page.tsx         # Gestion des utilisateurs
│   ├── regions/page.tsx       # Gestion des régions
│   ├── health-centers/page.tsx # Gestion des centres
│   ├── diseases/page.tsx      # Gestion des maladies
│   ├── alerts/page.tsx        # Gestion des alertes
│   ├── reports/page.tsx       # Consultation des rapports
│   ├── stocks/page.tsx        # Gestion des stocks
│   └── profile/page.tsx       # Profil admin
├── agent/
│   ├── layout.tsx             # Layout protégé agent
│   ├── page.tsx               # Dashboard agent
│   ├── submit-report/page.tsx # Soumission de rapport
│   ├── my-reports/page.tsx    # Mes rapports
│   ├── alerts/page.tsx        # Alertes régionales
│   ├── stocks/page.tsx        # Stocks régionaux
│   └── profile/page.tsx       # Profil agent

components/
├── forms/
│   ├── login-form.tsx         # Formulaire de connexion
│   ├── user-form.tsx          # Formulaire utilisateur
│   ├── region-form.tsx        # Formulaire région
│   ├── health-center-form.tsx # Formulaire centre de santé
│   ├── disease-form.tsx       # Formulaire maladie
│   ├── stock-form.tsx         # Formulaire stock
│   └── report-form.tsx        # Formulaire rapport
├── tables/
│   ├── users-table.tsx        # Table des utilisateurs
│   ├── regions-table.tsx      # Table des régions
│   ├── health-centers-table.tsx
│   ├── diseases-table.tsx     # Table des maladies
│   ├── reports-table.tsx      # Table des rapports
│   └── stocks-table.tsx       # Table des stocks
├── charts/
│   ├── cases-by-disease-chart.tsx
│   └── cases-by-region-chart.tsx
├── dashboard/
│   ├── admin-stats.tsx        # Cartes KPI admin
│   ├── admin-charts.tsx       # Graphiques admin
│   ├── admin-alerts-widget.tsx
│   ├── agent-stats.tsx        # Cartes KPI agent
│   └── agent-alerts-widget.tsx
└── shared/
    ├── sidebar.tsx            # Navigation latérale
    ├── auth-provider.tsx      # Provider d'authentification
    └── empty-state.tsx        # Composant état vide

lib/
├── auth-context.tsx           # Contexte d'authentification
├── mock-data.ts              # Données de démonstration
├── types.ts                  # Types TypeScript
└── constants.ts              # Constantes (couleurs, routes, etc.)
```

## 🎯 Fonctionnalités Principales

### Authentification
- Connexion avec email/password
- Sélection du rôle (Admin/Agent)
- Gestion de session avec localStorage
- Routes protégées selon le rôle

### Formulaires
- Validation complète avec Zod
- React Hook Form pour la gestion d'état
- Erreurs en ligne
- Confirmation de soumission pour les actions critiques

### Gestion des Données
- Tables avec recherche et filtrage
- Modales CRUD (Créer/Modifier/Supprimer)
- Confirmations de suppression
- États vides détaillés

### Visualisations
- Graphiques avec Recharts
- KPI dynamiques
- Tableaux de bord responsifs
- Indicateurs de statut color-codés

### Notifications
- Toast pour les actions réussies
- Alertes pour les erreurs
- Indications de chargement

## 🛠 Technologies Utilisées

- **Framework**: Next.js 16 avec React 19
- **Styling**: Tailwind CSS v4.2
- **UI Components**: shadcn/ui + Radix UI
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Icons**: Lucide Icons
- **State Management**: React Context API
- **Authentication**: Mock auth avec localStorage
- **Langage**: TypeScript

## 🔐 Sécurité & Validation

- Validation côté client avec Zod schemas
- Typage complet avec TypeScript
- Protection des routes (Admin/Agent)
- Gestion sécurisée de session
- Paramètres validés dans les formulaires

## 📱 Responsivité

- **Mobile** (<640px): Layout simple, navigation drawer
- **Tablet** (640px-1024px): 2 colonnes, navigation réduite
- **Desktop** (>1024px): 3+ colonnes, navigation complète

Tous les éléments utilisent les breakpoints Tailwind:
- `md:` pour tablet et plus
- `lg:` pour desktop

## 🎨 Personnalisation des Couleurs

Les couleurs du Togo sont définis dans `lib/constants.ts` et `app/globals.css`:

```typescript
export const TOGO_COLORS = {
  green: '#1BA098',    // Primaire
  yellow: '#FCD116',   // Secondaire
  red: '#FF0000',      // Accent/Destructive
  white: '#FFFFFF',
  dark: '#1F1F1F',
};
```

## 📊 Données Mock

L'application utilise des données de démonstration dans `lib/mock-data.ts`:
- 5 régions du Togo
- 5 centres de santé
- 6 maladies
- 3 rapports d'exemple
- 4 alertes
- 6 stocks de médicaments

## 🚢 Prêt pour la Production

Pour préparer pour la production:

1. **Ajouter Backend API**:
   - Remplacer les appels mock par des appels API
   - Implémenter l'authentification réelle (JWT)
   - Ajouter une vraie base de données

2. **Environnement**:
   - Configurer les variables d'environnement
   - Ajouter HTTPS
   - Configurer CORS si API séparé

3. **Monitoring**:
   - Ajouter Sentry ou équivalent
   - Logging et traçage
   - Analytics

## 📝 Notes

- L'application utilise localStorage pour la session (démonstration)
- Les données sont réinitialisées au rechargement de page
- Aucune authentification backend réelle
- À intégrer avec API backend pour la persistance

## 🤝 Support

Pour toute question ou problème, consultez la documentation ou contactez l'équipe de développement.

---

**PANDEMIA** - Plateforme de Surveillance Épidémiologique pour le Togo
Développée avec ❤️ pour la santé publique
