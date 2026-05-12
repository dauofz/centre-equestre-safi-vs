# Guide de Contribution - Centre Équestre Safi

Ce projet est conçu pour être maintenu par la communauté et le personnel du club. Voici comment contribuer sans casser l'infrastructure existante.

## 🛠 Architecture Technologique
- **Frontend** : React 18 + Vite
- **Styling** : Tailwind CSS
- **Backend** : Firebase (Firestore, Auth)
- **Gestion d'État** : Context API (`DataContext.tsx`)

## 🌍 Internationalisation (i18n)
Pour ajouter une nouvelle langue :
1. Ajoutez le code pays dans `src/lib/translations.ts`.
2. Complétez les clés de traduction.
3. Déclarez la langue dans `LanguageSettings.tsx` pour qu'elle apparaisse dans le panel d'administration.

## 📦 Structure des Données
Toutes les interfaces TypeScript sont centralisées dans `src/types.ts`. 
**Règle d'or** : Si vous modifiez un champ dans Firestore, mettez à jour l'interface correspondante immédiatement pour éviter les erreurs de compilation.

## ⚡️ Optimisation Firebase (Plan Spark)
- **Listeners** : Utilisez au maximum le `DataContext`. Ne créez pas de nouveaux `onSnapshot` dans vos composants sauf cas exceptionnel.
- **Relances** : Les relances financières (WhatsApp/Email) sont gérées côté Client pour éviter les coûts des Cloud Functions.

## 🧪 Tests & Maintenance
- Utilisez le **Simulateur de Données** dans l'onglet "Maintenance" de l'administration pour tester vos interfaces avec un volume de données réel.
- Ne committez jamais de données réelles (PII) dans les scripts de seeding.

---
*Ce projet a été construit avec passion pour soutenir l'excellence équestre à Safi.*
