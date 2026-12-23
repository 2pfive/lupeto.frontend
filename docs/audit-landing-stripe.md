# Audit — refonte du site public LupétoPay sur le modèle de stripe.com/fr

Date de l'audit : 22/12/2026. Référence consultée : https://stripe.com/fr (page d'accueil, méga-menus, en-tête au défilement, version mobile, menu mobile) et le sitemap officiel (`https://stripe.com/sitemap/sitemap.xml`).

Méthode : Chrome headless piloté par le protocole DevTools (survol réel des menus, émulation mobile 390 px), captures pleine page à 1440 px, lecture du DOM et de la feuille de style `entry-*.css` de Stripe pour les variables de design.

## 1. Constat sur la version précédente

La première version de la page d'accueil reproduisait l'ancien style Stripe (bandeau dégradé en diagonale, sections sombres en biais, cartes génériques). Le Stripe actuel est très différent :

| Élément | Stripe actuel | Version précédente |
| --- | --- | --- |
| Fond général | Blanc, lignes-guides verticales fines aux bords du conteneur | Dégradé plein en diagonale |
| Hero | Texte à gauche sur blanc, ruban dégradé animé à droite qui déborde | Texte blanc sur dégradé, maquettes à droite |
| Titres | Graisse 300 (light), titre noir + suite en gris-bleu dans la même phrase | Graisse 700-800, très serrés |
| Boutons | Rayon 4 px, rectangulaires | Pilules arrondies |
| Cartes produits | Grande grille asymétrique, titre en haut à gauche, bouton « agrandir » en haut à droite, illustration qui déborde en bas | Bento de cartes uniformes |
| Méga-menu | Panneau pleine largeur du conteneur, arrière-plan flouté, colonne latérale grise | Conteneur qui se déforme sous le lien |

Conclusion : la page doit être reprise depuis la structure, pas retouchée.

## 2. Architecture de la page d'accueil Stripe (ordre réel, 1440 px)

1. **En-tête** (76 px) : logo, Produits / Solutions / Développeurs / Ressources (menus), Tarifs (lien), à droite « Se connecter » (bouton bordé) et « Contacter notre équipe » (bouton plein). Ligne de séparation 1 px en bas.
2. **Hero** (~830 px) : compteur en direct (« Part du PIB mondial traitée sur Stripe 1,77061650 % ») ; titre ~44 px graisse 300 sur 4 lignes, première phrase en encre, suite en gris-bleu ; 2 boutons (plein + bordé). Ruban dégradé (orange, rose, violet, bleu) animé à droite, qui passe sous le texte et la bande de logos.
3. **Bande de logos clients** (8 logos, une rangée, séparateurs).
4. **« Des solutions flexibles pour chaque business model »** : titre deux tons + grille de 6 cartes produits :
   - rangée 1 : carte large (2/3) « paiements » avec un terminal de paiement + une page de paiement ; carte étroite (1/3) « facturation » avec un compteur d'usage et un histogramme ;
   - rangée 2 : trois cartes hautes (fraude avec formulaire de carte + barre d'analyse ; émission de cartes avec une carte holographique ; stablecoins avec un globe en points et des arcs) ;
   - rangée 3 : carte pleine largeur « plateformes » avec un reçu + un tableau de comptes connectés.
   Chaque carte a un bouton carré « agrandir » en haut à droite et un fond dégradé propre.
5. **Bannière événement** (photo plein cadre, titre blanc, bouton blanc).
6. **« Le pilier du commerce mondial »** : titre centré, 4 statistiques séparées par des filets, illustration de rayons lumineux bleus (bouton soleil/lune).
7. **« Une solution adaptée aux entreprises de toutes tailles »** : bloc grandes entreprises (titre + bouton à gauche, texte à droite) ; témoignage déplié (logo, titre, photo plein cadre, 3 chiffres) ; témoignages repliés en accordéon (bouton +).
8. **« Experts dédiés »** : 3 colonnes icône carrée bordée + texte avec début en gras + lien.
9. **Startups** : même gabarit titre/bouton/texte, carrousel de cartes visuelles avec flèches, puis 2 cartes programme avec forme dégradée.
10. **Plateformes SaaS** : même gabarit, grande maquette de tableau de bord sur fond dégradé avec des bulles de code flottantes, 3 colonnes d'avantages.
11. **Citation client** centrée + 4 logos en onglets (le logo actif a un filet au-dessus).
12. **Section sombre développeurs** (fond #0f1137 environ) : titre deux tons + 2 boutons ; schéma d'intégration (nœuds reliés par des pointillés autour d'un nœud central) ; vague de lignes animée + 3 chiffres en dégradé ; 3 cartes « stratégies d'intégration » (no-code, plateformes, code avec éditeur).
13. **Nouveautés** : carrousel d'actualités (une carte large + vignettes étroites qui s'élargissent).
14. **Livre de la semaine** (contenu éditorial propre à Stripe).
15. **CTA final** sur fond gris clair : titre + texte + 2 boutons à gauche, 2 colonnes icône/texte/lien à droite.
16. **Pied de page** : 4 colonnes séparées par des filets pointillés, très longues listes (produits, solutions, intégrations, ressources, entreprise, support).
17. Widget de chat flottant (commercial).

## 3. Navigation

- **Méga-menu Produits** : 4 colonnes thématiques (titre de colonne + filet, puis liens violets avec description grise sur 1-2 lignes) + colonne latérale à fond gris (autres produits + carte événement avec image). Lien « Voir tous les produits » en pied de panneau.
- **Méga-menu Développeurs** : 3 colonnes (Documentation, Guides, Ressources), liens seuls sans description, séparateurs verticaux.
- Ouverture au survol, chevron qui pivote, le reste de la page est flouté et voilé de gris.
- **En-tête au défilement** : reste fixe, fond blanc.
- **Mobile** : en-tête logo + bouton menu carré (fond lavande). Menu plein écran : liste avec chevrons (navigation en profondeur vers les sous-menus), « Tarifs », « Se connecter », carte « Voir tous les produits », 2 boutons pleine largeur en bas.

## 4. Design system relevé (variables `--hds-*` de Stripe)

- **Police** : `sohne-var` (Söhne, police commerciale de Klim Type Foundry, non réutilisable). Code : Source Code Pro.
- **Titres** : graisse 300, interlignage 1,05 à 1,2, interlettrage -0,01 à -0,02 em. Tailles : hero 2,5 rem (desktop) / 1,75 rem (mobile) ; titres de section 2 rem ; titres de cartes 1,375 à 1,625 rem.
- **Couleurs neutres** : encre `#061b31`, gris-bleu de la seconde moitié des titres `#64748d`, texte doux `#50617a`, bordures `#e5edf5`, fond gris `#f8fafd`.
- **Couleur de marque Stripe** : `#533afd` (brand-600), survol `#4032c8`, fonds sombres `#0f1137` / `#161741`.
- **Rayons** : 2 / 4 / 6 / 16 / 32 px. Boutons : 4 px.
- **Conteneur** : ~1232 px de contenu (104 px de marge à 1440 px), lignes-guides verticales à ~88 px des bords.

## 5. Application à LupétoPay

### Ce qui se transpose directement
Structure, gabarits de section, grille, typographie (graisse, tailles, titres deux tons), espacements, rayons, comportement des menus, animations, compositions asymétriques, section sombre développeurs, CTA final, pied de page en colonnes.

### Identité conservée
- Violet LupétoPay `#562AE6` à la place de `#533afd` (les deux sont très proches, la transposition est naturelle).
- Logo et nom LupétoPay ; le ruban du hero et les fonds de cartes déclinés en violet, mauve, bleu et une touche d'orange.

### Ce qui ne peut pas être repris tel quel
| Élément | Raison | Remplacement proposé |
| --- | --- | --- |
| Police Söhne | Licence commerciale | Inter (déjà chargée par le projet), graisse 300 ajoutée |
| Logos, photos, illustrations, captures Stripe | Propriété de Stripe | Compositions SVG/CSS créées pour LupétoPay, maquettes de l'interface LupétoPay réelle |
| Textes de Stripe | Propriété de Stripe, et ils décrivent des produits que LupétoPay n'a pas | Textes LupétoPay écrits à partir des fonctions réelles |
| Logos clients, témoignages, chiffres de volume | LupétoPay n'en a pas de vérifiés : les inventer serait présenter des données fictives comme réelles | À fournir, sinon sections retirées |
| Pages produits Stripe (Radar, Issuing, Terminal, Billing, Connect, Atlas, Climate…) | Produits inexistants chez LupétoPay | Une page par offre réelle de LupétoPay |
| Compteur en direct du hero | Aucune donnée publique LupétoPay | Bandeau d'annonce réel (opérateurs, nouveautés) |
| Bannière événement, Nouveautés, Livre de la semaine | Contenu éditorial propre à Stripe | Retiré, sauf contenu fourni |
| Tarifs | Aucune grille tarifaire dans le projet | Page à créer seulement si les tarifs sont fournis |
| Widget de chat commercial | Pas de service de chat | Retiré |

### Offres réelles de LupétoPay (relevées dans le code)
Collecte Mobile Money (MTN MoMo disponible au Congo, Airtel Money annoncé), applications marchandes multiples, clés API par environnement (sandbox / production), URLs de redirection, liste blanche d'IP, webhooks signés, tableau de bord et transactions, équipes / rôles / permissions, journal d'audit, notifications, dossier KYC et demande marchande, documentation (guide + PDF), 5 pays configurables, devises XAF et XOF.

## 6. Architecture réalisée (Vue 3 + TypeScript + Tailwind v4)

```
src/
  layouts/MarketingLayout.vue          en-tête, lignes-guides, <main id="contenu">, CTA final, pied de page
  styles/marketing.css                 design system --mk-* (couleurs, typo, conteneur, révélations), dans @layer components
  router/index.ts                      route "/" -> MarketingLayout ; enfants home, paiements, developpeurs, gestion, securite, solutions
                                       meta.title / meta.description appliqués au document ; ancres décalées de 72 px
  views/marketing/
    HomeView.vue                       page d'accueil
    PaymentsView.vue                   /paiements    #apercu #collecte #applications #redirection #operateurs
    DevelopersView.vue                 /developpeurs #premier-paiement #statuts #webhooks #sandbox #production #erreurs
    ManagementView.vue                 /gestion      #apercu #transactions #equipes #notifications
    SecurityView.vue                   /securite     #apercu #cles #ip #audit #kyc #compte
    SolutionsView.vue                  /solutions    #e-commerce #applications-mobiles #livraison #education #independants #multiservices
  components/marketing/
    nav/        SiteHeader (méga-menu), MegaMenuPanel, MobileNav (deux niveaux), SiteFooter, NavAnchor, navigation.ts
    home/       HomeHero, CoverageStrip, ProductGrid, FactsSection, UseCasesSection, SupportSection, PlatformSection, DeveloperSection
    product/    gabarit des pages produit, repris de stripe.com/fr/payments :
                ProductSubnav (sous-navigation collante, section active suivie), ProductHero (+ DiagonalBand animée,
                variante « stacked »), FeatureColumns (atouts avec trait de marque), SectionIntro (sur-titre, titre,
                chiffre clé), SplitRow (texte + visuel alternés), CardCarousel + CarouselCard, CheckList,
                OperatorTabs (onglets), DevBand (bande sombre + éditeur de code)
    sections/   FinalCta
    ui/         MkButton, MkLink, MkArrow, MkHeading, MkIconTile, MkLogo, MkFeatureCard, MkDialog, MkStage,
                StatusPill, BrowserFrame, PhoneFrame, CodeEditor, InlineCode
    visuals/    animations : HeroRibbon (canvas), WaveLines (canvas), LightRays, AfricaMapVisual, IntegrationDiagram,
                CheckoutVisual, WebhookVisual, SandboxVisual, AccessVisual, AppsVisual, DashboardVisual, UseCaseScene,
                PaymentStepVisual, RedirectVisual, StatusFlow, TransactionDetailVisual, TeamVisual, NotificationVisual,
                KeysVisual, IpListVisual, AuditVisual, KycVisual
    links.ts, reveal.ts (v-reveal, onceVisible, watchVisibility), motion.ts (useCycle), codeSamples.ts, types.ts
```

Règles communes :
- Le contenu technique vient des sources du projet, pas d'une copie : `data/apiDocs.ts` (statuts, erreurs, opérateurs,
  numéros de test), `data/apiGuide.ts` (étapes, environnements, en-têtes et vérification des webhooks), `utils/kyc.ts`
  (étapes KYC), `data/merchantApps.ts` (pays et devises). Une évolution de la documentation se reflète sur le site.
- Les animations sont mises en pause hors écran et figées si `prefers-reduced-motion` est actif.
- Les maquettes sont dessinées en HTML/SVG sur une scène à taille fixe (`MkStage`) mise à l'échelle : elles restent nettes
  et lisibles du mobile au grand écran.
- Aucune autre partie de l'application (tableau de bord, connexion, KYC) n'a été modifiée, hormis l'ouverture du
  formulaire d'inscription via `/login?mode=register`.

## 7. Rapport de comparaison visuelle (captures à 1440 px et 390 px)

| Zone | stripe.com/fr | LupétoPay | Écart |
| --- | --- | --- | --- |
| En-tête | Non collant, 4 menus, méga-menu pleine largeur, flou de la page | Identique (hover avec intention, bascule immédiate entre menus, Échap, focus) | Pas de lien « Tarifs » (aucune grille tarifaire) |
| Menu mobile | Liste à chevrons, sous-niveaux, CTA en bas | Identique | — |
| Hero accueil | Ruban animé à droite, titre deux tons, 2 CTA | Ruban canvas aux couleurs LupétoPay ; sur mobile il s'estompe pour garder le texte lisible | Pas de compteur en direct |
| Bandeau logos | Logos clients | Opérateurs et pays réellement configurables | Volontaire (pas de logos clients vérifiés) |
| Grille produits | 6 cartes, agrandissement au survol, fenêtre de détail | Identique, 6 cartes LupétoPay | — |
| Statistiques | 4 chiffres, indicateur mobile, rayons lumineux jour/nuit | Identique avec 4 faits vérifiés | Chiffres d'usage remplacés par des faits produit |
| Témoignages / startups / experts | Accordéon de cas clients, carrousel, logos | Accordéon de cas d'usage, bloc « réussir votre intégration » | Pas de témoignages ni de logos |
| Section plateforme | Maquette sur dégradé + bulles de code | Tableau de bord LupétoPay + appels API réels | — |
| Section développeurs | Fond sombre, diagramme, vague, chiffres en dégradé, 3 cartes | Identique | — |
| Pages produit | Sous-navigation collante, hero + visuel, bande diagonale, 4 atouts, sections à sur-titre, carrousel, lignes texte/visuel, bande grise à onglets, bande sombre code | Même gabarit sur les 5 pages | Pas de témoignages ni de rapports d'analystes |
| CTA final / pied de page | Fond gris, 4 colonnes, séparateurs pointillés | Identique | Pas d'inscription à la newsletter, pas de sélecteur de pays |

## 8. Éléments non reproduits et raisons

| Élément Stripe | Raison |
| --- | --- |
| Police Söhne | Licence commerciale : remplacée par Inter variable (graisses 300 à 800) |
| Textes, photos, logos, illustrations | Propriété de Stripe : remplacés par des textes et maquettes LupétoPay |
| Logos clients, témoignages, études de cas | Aucun client vérifié fourni (décision : sections retirées) |
| Chiffres de volume, disponibilité, nombre d'entreprises | Aucune donnée réelle (décision : retirés) ; remplacés par des faits produit vérifiables |
| Page et lien « Tarifs » | Aucune grille tarifaire dans le projet |
| Bannière d'événement, actualités, livre de la semaine | Contenu éditorial absent |
| Widget de chat commercial, « Contacter notre équipe » | Pas de service commercial ni d'adresse de contact fournie |
| Newsletter du pied de page | Aucun service d'envoi d'e-mails marketing |
| Sélecteur de pays / langue | Site uniquement en français |
| Pages Radar, Issuing, Billing, Connect, Terminal, Atlas… | Produits inexistants chez LupétoPay |
| Page Développeurs de Stripe | La page /fr/developers renvoie « Page introuvable » : la page LupétoPay suit le gabarit produit avec une bande sombre |

## 9. Vérifications effectuées
- `vue-tsc --noEmit` sans erreur après chaque page.
- Captures pleine page de chaque page à 1440 px et 390 px, méga-menu ouvert, menu mobile, fenêtre de détail d'une carte.
- Aucun débordement horizontal à 390 px sur les 6 pages (contrôle de `scrollWidth` en faisant défiler chaque page).
- Les 21 ancres des menus et du pied de page correspondent à une section existante ; un lien vers `/securite#audit`
  depuis l'accueil ouvre la page sur la bonne section, sous la sous-navigation.
- Titre et description de chaque page appliqués au document.

## 10. Points à fournir ou à décider
- Logo vectoriel officiel : `MkLogo` est un redessin à partir de `public/icons/lupeto.PNG`.
- `views/About.vue` (route `/a-propos`) contient le texte d'un autre produit (investissement) ; non relié au nouveau site.
- `views/Home.vue` (ancienne page d'accueil) n'est plus routée ; elle peut être supprimée.
- Les liens « Guide de démarrage » et « Console sandbox » mènent à des pages du tableau de bord : un visiteur non connecté
  passe d'abord par la connexion.
- Contenus à fournir pour aller plus loin : témoignages et logos clients autorisés, tarifs, adresse de contact commercial.
