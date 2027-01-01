# NoorHub · Français

## Nouveautés de 1.0.11

- **Payer depuis Abonnement** — Chaque membre du foyer peut ouvrir Abonnement dans Home Assistant. Vérifiez le montant et le renouvellement sur la page de paiement NoorHub. Mollie traite le paiement.
- **Payer sur un autre appareil** — Scannez avec votre téléphone le code QR de la carte de paiement. Le lien reste valable 15 minutes.
- **Mon NoorHub** — Avec un abonnement Mollie actif, le propriétaire peut associer un compte Noormarket existant dans Abonnement. Le code est valable dix minutes. Le compte affiche appareils, paiements et renouvellement.
- **Dissocier le compte** — Le propriétaire peut retirer l’association dans Abonnement. Le renouvellement automatique reste inchangé.
- **Écran familial partagé** — Sur un ensemble préconfiguré, les écrans Bienvenue et Paramètres indiquent le partage. La gestion se verrouille dès que vous la quittez.
- **Plusieurs appareils personnels** — Dans Gestion, associez téléphone et tablette au même profil. Après création du code PIN, chaque appareil approuvé donne accès à Privé et à votre temps TV. La gestion exige une autorisation distincte.
- **Après un redémarrage** — Au redémarrage du mini-ordinateur, l’application Home Assistant attend NoorHub et votre profil. Le tableau de bord revient automatiquement.
- **Wall Display après une mise à jour** — La tablette peut rétablir l’économiseur du même profil. NoorHub attend si une lecture ou un aperçu est en cours ou si des données ne sont pas enregistrées.
- **Utilisation des modules** — Si le partage est actif, tous les profils comptent par défaut, même sur les installations existantes. Chaque module compte une fois par installation et par jour, sans nom ni code de profil. Le partage désactivé reste désactivé.
- **Inclure tous les utilisateurs** — Dans Nom et confidentialité ou dans l’assistant, le propriétaire peut limiter le comptage à son usage. Les rapports communs non envoyés sont supprimés. Les anciens totaux sont conservés.
- **Associer l’application de test** — Cette mise à jour prend en charge l’application NoorHub de test pour Android et iOS, fournie séparément. Chez vous, utilisez la carte de bienvenue à la première activation, puis un code QR ou un lien pour un autre appareil.
- **Dissocier un appareil** — Dans l’application de test, ouvrez Paramètres → Personnel pour dissocier votre téléphone. La tablette familiale fixe et le dernier appareil de récupération restent protégés.
- **Changer le rôle d’un appareil** — Si la gestion bascule entre usage partagé et personnel, l’application de test recharge le tableau de bord à la connexion. Les fenêtres privées se ferment et l’association est conservée.
- **Verrouillage de l’application** — Dans Personnel, activez le verrouillage de votre appareil pour l’application de test. Déverrouillez à nouveau après un changement d’application. La gestion reste protégée.
- **Tablette familiale en charge** — Dans Personnel, choisissez si l’écran familial local reste allumé pendant la charge dans l’application de test. Sur batterie, les réglages habituels s’appliquent.
- **Reconnexion** — L’application de test rétablit les brèves coupures à domicile. En cas de panne prolongée, elle indique la prochaine tentative et permet de réessayer. L’écran familial local conserve son horloge.
- **Rappel de prière** — Dans l’application de test, choisissez cinq ou dix minutes avant la prière sous Personnel → Notifications. Désactivé par défaut, le rappel exige une application ouverte et des horaires à jour.
- **Abonnement dans l’application de test** — La carte Abonnement affiche votre formule et vos modules. Seul le propriétaire autorisé peut arrêter le renouvellement. Paiements et codes de réduction restent hors de l’application de test.

## Installation

En tant qu’administrateur, créez une sauvegarde. Installez NoorHub depuis Marketplace, redémarrez Home Assistant et ajoutez NoorHub dans Appareils et services. Vérifiez les horaires des prières et testez le son à faible volume.

### Comment mettre à jour NoorHub ?

Les mises à jour disponibles apparaissent dans votre boîte de réception personnelle. Faites d’abord une sauvegarde. En tant qu’administrateur, déverrouillez la gestion de NoorHub et installez la mise à jour depuis Messages ou Paramètres. Confirmez ensuite le redémarrage de Home Assistant.

## Abonnements

Basic est gratuit. Plus et Family couvrent tous les profils du foyer.

### Basic · 17 modules gratuits

- Horaires de prière et adhan partagé
- Quran Studio et Live Quran Radio
- 245 invocations et 85 adhkar en huit séances
- Masjid Connect
- Mushaf

### Plus · 25 modules pour tous les profils

- Tout Basic et huit modules de plus
- Tahajjud et Sunnah Fasting Planner
- Couleurs personnalisées et thèmes Signature
- 120 leçons en neuf langues. Lisez la source, exercez-vous et révisez après un et sept jours.

### Family · 29 modules pour tous les profils

- Plus et 4 modules familiaux de plus
- Tous voient les durées et la soirée cinéma.
- Quiz familial de 2 500 questions en neuf langues

### Dans NoorHub uniquement

Dans Home Assistant, ouvrez NoorHub → Abonnement depuis le profil de votre choix. Choisissez Plus ou Family au mois ou à l’année. Vérifiez le prix et le renouvellement automatique, puis payez via Mollie. Seul le propriétaire de Home Assistant peut résilier après déverrouillage de la gestion. Après vérification, essayez Plus ou Family pendant 30 jours. Avec iDEAL, la vérification coûte 0,01 €. Vérifiez le montant, la date du premier prélèvement et le renouvellement. Si le paiement ne s’ouvre pas dans l’appli, copiez le lien dans votre navigateur. Scannez avec votre téléphone le code QR de la carte de paiement. Le lien reste valable 15 minutes. Paiements et codes de réduction restent hors de l’application de test.

NoorHub active automatiquement votre licence après confirmation du paiement, y compris au renouvellement. Aucun code à saisir.

[Abonnements](https://noorhubhome.com/fr/#licenties)

## Tous les modules

### Basic – inclus

- **Parcours de prière** — Horaires de prière, iqama, compte à rebours et adhan. Favoris distincts pour le Fajr et les autres prières.
- **Masjid Connect** — Découvrez les mosquées, le programme du jour et le direct. Choisissez une mosquée par profil et réglez alertes et écoute automatique avec la roue dentée. Sous Ma mosquée, réglez le volume automatique et celui des enceintes. Un champ vide conserve le volume.
- **Radio Coran en direct** — Écoutez trois stations en direct et consultez les récitations en cours et à venir.
- **Mushaf** — Dans Coran, les 13 éditions sont ouvertes à tous. Feuilletez ou allez à une sourate. Dans la bibliothèque, neuf éditions Assabile montrent les pages entières et leur cadre d’origine.
- **Studio Coran** — Quran Studio enchaîne avec la sourate suivante du même récitateur.
- **99 noms d’Allah** — Dès Basic, cherchez par nom, son ou sens. Verset par nom. Cinq vues via ⚙. Favoris et fiches.
- **Hadith du jour** — Lisez le hadith du jour avec une explication et une référence à la source.
- **Calendrier islamique** — Date hégirienne issue de MAWAQIT et indications du calendrier ; les dates futures peuvent varier selon la source et la région.
- **Tasbih et dhikr** — Compteur local avec objectif personnel et historique facultatif.
- **Adhkar** — Choisissez parmi 85 adhkar répartis en huit séances guidées. Les enregistrements nécessitent une connexion Internet.
- **Bibliothèque de duas** — Recherchez parmi 245 invocations, consultez les sources et enregistrez vos favoris.
- **Expérience du vendredi** — Consultez l’heure de la prière du vendredi et ouvrez Al-Kahf. Avec Plus ou Family, vous pouvez programmer la récitation automatique.
- **Centre de zakat** — Vérifiez votre année de zakat en bref ou par étapes. Comparez les seuils or et argent ou fixez le vôtre. Masquez les montants. Ils s’effacent en quittant.
- **Écran mural** — Choisissez parmi 11 modèles et jusqu’à 67 widgets par profil. Pilotez le direct en veille. Touchez pour afficher la croix. Prochaine prière affiche heures et minutes dans le widget et la galerie, uniquement les minutes sous une heure.
- **Verset du jour** — Fiche de verset du Coran avec traduction et récitation.
- **Bibliothèque de hadiths** — Recherchez par thème, consultez les sources et enregistrez vos favoris.
- **Sadaqah** — Choisissez une bonne action au jardin, seul ou en famille. Fleur du jour sans montant.

### En plus avec Plus

- **Centre de gestion du Ramadan** — Aperçu du suhoor et de l'iftar avec réveil facultatif configurable.
- **Quran Journey** — Créez un programme de lecture pour le Ramadan ou à tout autre moment.
- **Sîra** — La vie du Prophète Muhammad ﷺ en 33 leçons.
- **Planificateur de tahajjud** — Programmez le réveil au dernier tiers de la nuit, même après 120 minutes. Il sonne uniquement avant Fajr.
- **Académie de hifz** — Écoutez, récitez de mémoire et programmez votre prochaine révision.
- **Planificateur de jeûne surérogatoire** — Planifiez vos jours de jeûne surérogatoire et réglez un réveil pour le suhoor.
- **Réveil coranique** — Réveillez-vous avec les versets choisis et une augmentation progressive du volume en option.
- **Parcours d'apprentissage** — 120 leçons en neuf langues. Lisez la source, exercez-vous et révisez après un et sept jours.

### En plus avec Family

- **Temps d’écran TV** — Attribuez à chacun un code personnel et un temps de visionnage quotidien sur un téléviseur compatible.
- **Quiz en famille** — Quiz familial de 2 500 questions en neuf langues.
- **NoorHub Kids** — NoorHub Kids propose 155 leçons et dix évaluations finales. Les traductions et les cours attendent une vérification indépendante.
- **Défi en famille** — Choisissez de participer ou non et consultez les scores sur un tableau local.

[Guide, connexions et licences](https://github.com/jelle2503/noorhub-ha#network-connections) · [NoorHub](https://noorhubhome.com/fr/)
