export const stocksTranslations = {
  fr: {
    stocksModule: "Stocks & Équipements",
    addItem: "Ajouter un article",
    editItem: "Modifier l'article",
    searchStock: "Rechercher un article...",
    
    // Stock Alerts
    stock: "Stock",
    stockAlerts: "Alertes Stocks",
    alertCategoryStock: "Stock",
    stockAlert: "Stock faible",
    stocksBas: "Stocks bas",
    stocksCritiques: "Stocks Critiques",
    
    // Stock Fields
    inventoryItems: "Articles en magasin",
    allCategories: "Toutes les catégories",
    selectCategory: "Choisir une famille...",
    
    // Stock Categories
    
    // Stock Fields
    stockFields: {
      itemName: "Désignation de l'article",
      identification: "Identification & Catégorie",
      itemNameHelp: "Indiquez un nom clair et reconnaissable par toute l’équipe. Exemple : Foin de Crau, Selle obstacle Prestige, Spray désinfectant.",
      itemNameAide: "Nom précis de l’article saisi dans le stock.",
      family: "Famille métier",
      familyHelp: "La famille métier détermine les champs affichés ensuite, les calculs éventuels, et le classement de l’article dans les listes et rapports.",
      familyAide: "Choisissez la catégorie métier qui correspond le mieux à l’article.",
      type: "Nature de la ressource",
      typeHelp: "Consommable : article utilisé puis remplacé, comme le foin, les granulés ou les compresses. Durable : article conservé dans le temps, comme une selle, un bridon ou une couverture.",
      typeAide: "Choisissez si l’article est consommé ou conservé.",
      consumable: "Consommable",
      durable: "Durable",
      inventoryNumber: "N° d'inventaire",
      inventoryNumberHelp: "Utilisez ce numéro pour suivre individuellement un équipement durable : selle, bridon, casque, couverture, etc.",
      inventoryNumberAide: "Identifiant unique du matériel durable.",
      location: "Rangement / Zone",
      locationHelp: "Indiquez l’endroit précis où l’article est rangé pour que n’importe quel membre de l’équipe puisse le retrouver rapidement.",
      locationAide: "Exemple : Hangar A, Sellerie 1, Armoire soins.",
      supplier: "Marque / Fournisseur",
      supplierHelp: "Ce champ permet d’identifier l’origine du produit ou du matériel pour faciliter le réassignation ou le suivi qualité.",
      supplierAide: "Renseignez le fournisseur principal ou la marque.",
      condition: "État du matériel",
      conditionHelp: "Choisissez l’état réel du matériel : neuf, bon état, usé, à réparer, hors service. Cela aide à prioriser le remplacement ou la maintenance.",
      conditionAide: "État actuel du matériel au moment de la saisie.",
      unit: "Unité",
      unitHelp: "Sélectionnez l’unité qui correspond à la manière dont l’article est stocké ou consommé : kg, litres, sacs, ballots, unités, paires, etc.",
      unitAide: "Choisissez l’unité utilisée pour compter ce stock.",
      usage: "Affectation & Usage",
      assignment: "Affectation principale",
      assignmentHelp: "Choisissez ici si l’article appartient au stock global du club, à une zone précise, à un cheval, ou à un cavalier. Cela conditionne la traçabilité et l’affichage d’autres champs.",
      assignmentAide: "Définissez si l’article est commun ou affecté.",
      assignment_none: "Stock Global / Commun",
      assignment_horse: "Affecté à un Cheval",
      assignment_zone: "Affecté à une Zone (Écurie...)",
      assignment_rider: "Affecté à un Cavalier",
      expiryDate: "Date de péremption",
      expiryDateHelp: "Indiquez la date limite d’utilisation du produit. Ce champ est particulièrement important pour les soins, compléments et produits sensibles.",
      expiryDateAide: "Format attendu : JJ/MM/AAAA.",
      batchNumber: "N° de Lot",
      batchNumberHelp: "Le numéro de lot est utile pour la traçabilité sanitaire, ses rappels produit et le suivi des produits de soin ou d’alimentation.",
      batchNumberAide: "Permet d’identifier précisément un lot produit.",
      dailyConso: "Conso. jour / tête",
      dailyConsoHelp: "Saisissez la consommation journalière moyenne d’un cheval pour cet article, dans l’unité choisie. Exemple : 8 kg de foin par jour.",
      dailyConsoAide: "Quantité moyenne consommée par cheval et par jour.",
      leadTime: "Délai réappro. (jours)",
      leadTimeHelp: "Indiquez le délai habituel de livraison fournisseur. Cette donnée est utilisée pour calculer le stock cible et anticiper les ruptures.",
      leadTimeAide: "Nombre de jours entre la commande et la livraison.",
      safetyDays: "Marge de sécurité (jours)",
      safetyDaysHelp: "Définissez le nombre de jours de sécurité souhaité pour continuer à fonctionner en cas de retard fournisseur ou de hausse imprévue de consommation.",
      safetyDaysAide: "Réserve supplémentaire en jours.",
      targetStock: "Stock cible calculé",
      targetStockHelp: "Le stock cible représente la quantité idéale à avoir pour couvrir les besoins jusqu’à la prochaine livraison, avec une marge de sécurité.",
      targetStockAide: "Valeur calculée automatiquement.",
      horsesCount: "Chevaux concernés",
      horsesCountHelp: "Renseignez le nombre de chevaux réellement concernés par la consommation de cet article. Ce chiffre sert au calcul automatique des besoins.",
      horsesCountAide: "Nombre de chevaux utilisant cet article.",
      ridersCount: "Cavaliers concernés",
      threshold: "Seuil de sécurité",
      thresholdHelp: "Lorsque le stock réel descend sous ce seuil, une alerte doit être affichée pour signaler un risque de rupture. Cette valeur peut être calculée automatiquement ou ajustée manuellement.",
      thresholdAide: "Niveau critique qui déclenche une alerte.",
      ownership: "Propriété du matériel",
      ownershipHelp: "Indiquez si l’article appartient au club, à un cavalier, ou à un propriétaire externe. Cela évite de confondre stock du club et matériel privé.",
      ownershipAide: "Précisez à qui appartient réellement le matériel.",
      owner_club: "Matériel du Club",
      owner_rider: "Matériel du Cavalier",
      owner_ext: "Propriétaire Externe",
      notes: "Observations / Notes",
      notesHelp: "Utilisez ce champ pour noter une consigne, un usage particulier, une remarque de sécurité ou une information utile pour l’équipe.",
      notesAide: "Ajoutez une précision utile si nécessaire.",
      healthDate: "Date de prise d'effet",
      nextRecall: "Prochain rappel",
      practitioner: "Praticien / Intervenant",
      quantity: "Quantité réelle disponible",
      quantityHelp: "Saisissez le nombre réellement présent en stock. Ne renseignez pas la quantité théorique ou commandée, seulement ce qui est disponible maintenant.",
      quantityAide: "Quantité physiquement disponible au moment de la saisie."
    },
    
    // Stock Management
    criticalThreshold: "Seuil d'Alerte",
    availableQuantity: "Quantité Disponible",
    
    // Stock Actions
    importData: "Importer Données",
    exportData: "Exporter Données",
    
    // Stock Status
    systemGenerated: "Généré par le système",
    activeTransactions: "Transactions actives",
    
    // Stock Units
    units: "unités",
    sacs: "sacs",
    balles: "balles",
    litres: "litres",
    
    // Stock Alerts
    pointsOfAttention: "{{count}} point(s) d'attention critique(s)",
    
    // Stock Archive
    archive_inventory: "Stocks Obsolètes",
    
    // Stock Modal
    modals: {
      newitem: "Nouvel Article",
    },
    
    // Stock Types
    
    // Stock Quantities
    criticalStocks: "Stocks critiques",
    
    // Stock Movement
    inventoryMovement: "Mouvement de Stock",
    
    // Stock Categories
    category: "Catégorie",
    
    // Stock Fields
    itemName: "Nom de l'article",
    
    // Stock Thresholds
    threshold: "Seuil d'alerte",
    
    // Stock Units
    unit: "Unité",
    
    // Stock Quantity
    quantity: "Quantité",
    
    // Stock Suppliers
    supplier: "Fournisseur",
    
    // Stock Conditions
    condition: "État",
    
    // Stock Locations
    location: "Localisation",
    
    // Stock Brands
    brand: "Marque",
    
    // Stock Consumables
    consumable: "Consommable",
    
    // Stock Durables
    durable: "Durable",
    
    // Stock Item Types
    itemType: "Type d'article",
    
    // Stock Families
    family: "Famille",
    
    // Stock Assignments
    assignment: "Affectation",
    
    // Stock Ownership
    ownership: "Propriété",
    
    // Stock Notes
    notes: "Notes",
    
    // Stock Expiry
    expiryDate: "Date d'expiration",
    
    // Stock Batch
    batchNumber: "Numéro de lot",
    
    // Stock Daily Consumption
    dailyConso: "Consommation journalière",
    
    // Stock Lead Time
    leadTime: "Délai de livraison",
    
    // Stock Safety Days
    safetyDays: "Jours de sécurité",
    
    // Stock Target Stock
    targetStock: "Stock cible",
    
    // Stock Horses Count
    horsesCount: "Nombre de chevaux",
    
    // Stock Riders Count
    ridersCount: "Nombre de cavaliers",
    
    // Stock Ownership Types
    owner_club: "Club",
    owner_rider: "Cavalier",
    owner_ext: "Externe",
    
    // Stock Assignment Types
    assignment_none: "Aucune",
    assignment_horse: "Cheval",
    assignment_zone: "Zone",
    assignment_rider: "Cavalier",
    
    // Stock Condition Types
    cond_new: "Neuf",
    cond_good: "Bon état",
    cond_worn: "Usagé",
    cond_damaged: "Endommagé",
    
    // Stock Category Types
    alimentation: "Alimentation",
    litiere: "Litière",
    sellerie: "Sellerie",
    soins: "Soins",
    pansage: "Pansage",
    horsewear: "Équipement Cheval",
    entretien: "Entretien",
    clotures: "Clôtures",
    pret: "Prêt",
    revente: "Revente",
    sante: "Santé",
  },
  en: {
    stocksModule: "Stocks & Equipment",
    addItem: "Add item",
    editItem: "Edit item",
    searchStock: "Search inventory...",
    
    // Stock Alerts
    stock: "Stock",
    stockAlerts: "Stock Alerts",
    alertCategoryStock: "Stock",
    stockAlert: "Low stock",
    stocksBas: "Low stocks",
    stocksCritiques: "Critical Stocks",
    
    // Stock Fields
    inventoryItems: "Inventory items",
    allCategories: "All Categories",
    selectCategory: "Select a category",
    
    // Stock Categories
    
    // Stock Fields
    stockFields: {
      itemName: "Item Name",
      identification: "Identification & Category",
      itemNameHelp: "Indicate a clear name recognizable by the entire team. Example: Crau Hay, Obstacle Saddle Prestige, Disinfectant Spray.",
      itemNameAide: "Precise name of the item entered in stock.",
      family: "Professional Family",
      familyHelp: "The professional family determines the fields displayed next, any calculations, and the classification of the item in lists and reports.",
      familyAide: "Choose the business category that best fits the item.",
      type: "Resource Type",
      typeHelp: "Consumable: item used then replaced, like hay, pellets or bandages. Durable: item preserved over time, like a saddle, bridle or blanket.",
      typeAide: "Choose whether the item is consumed or preserved.",
      consumable: "Consumable",
      durable: "Durable",
      inventoryNumber: "Inventory No.",
      inventoryNumberHelp: "Use this number to individually track durable equipment: saddle, bridle, helmet, blanket, etc.",
      inventoryNumberAide: "Unique identifier for durable equipment.",
      location: "Storage Location",
      locationHelp: "Indicate the precise location where the item is stored so that any team member can quickly find it.",
      locationAide: "Example: Warehouse A, Tack Room 1, Medicine Cabinet.",
      supplier: "Brand / Supplier",
      supplierHelp: "This field identifies the origin of the product or material to facilitate reordering or quality tracking.",
      supplierAide: "Enter the main supplier or brand.",
      condition: "Item Condition",
      conditionHelp: "Choose the actual condition of the material: new, good condition, worn, to repair, out of service. This helps prioritize replacement or maintenance.",
      conditionAide: "Current condition of the material at time of entry.",
      unit: "Measure Unit (kg, bale, unit...)",
      unitHelp: "Select the unit that corresponds to how the item is stored or consumed: kg, liters, bags, bales, units, pairs, etc.",
      unitAide: "Choose the unit used to count this stock.",
      usage: "Assignment & Usage",
      assignment: "Main Assignment",
      assignmentHelp: "Choose here whether the item belongs to the club's overall stock, a specific area, a horse, or a rider. This determines traceability and display of other fields.",
      assignmentAide: "Define if the item is common or assigned.",
      assignment_none: "Global Stock / Common",
      assignment_horse: "Assigned to a Horse",
      assignment_zone: "Assigned to a Zone (Stables...)",
      assignment_rider: "Assigned to a Rider",
      expiryDate: "Expiry Date",
      expiryDateHelp: "Indicate the latest use date for the product. This field is particularly important for medicines, supplements and sensitive products.",
      expiryDateAide: "Expected format: DD/MM/YYYY.",
      batchNumber: "Batch No.",
      batchNumberHelp: "The batch number is useful for health traceability, product recalls and tracking care or feed products.",
      batchAide: "Allows precise identification of a production batch.",
      dailyConso: "Daily consumption / head",
      dailyConsoHelp: "Enter the average daily consumption of one horse for this item, in the chosen unit. Example: 8 kg of hay per day.",
      dailyConsoAide: "Average amount consumed per horse and per day.",
      leadTime: "Replenishment delay (days)",
      leadTimeHelp: "Indicate the usual supplier delivery time. This data is used to calculate the target stock and anticipate shortages.",
      leadTimeAide: "Number of days between ordering and delivery.",
      safetyDays: "Safety margin (days)",
      safetyDaysHelp: "Define the desired safety margin in days to continue operating in case of supplier delay or unexpected increase in consumption.",
      safetyDaysAide: "Additional reserve in days.",
      targetStock: "Calculated target stock",
      targetStockHelp: "The target stock represents the ideal quantity to have to cover needs until the next delivery, with a safety margin.",
      targetStockAide: "Value calculated automatically.",
      horsesCount: "Horses concerned",
      horsesCountHelp: "Enter the number of horses actually concerned by the consumption of this item. This figure is used for automatic calculation of needs.",
      horsesCountAide: "Number of horses using this item.",
      ridersCount: "Riders concerned",
      threshold: "Safety threshold",
      thresholdHelp: "When the actual stock drops below this threshold, an alert should be displayed to signal a risk of shortage. This value can be calculated automatically or adjusted manually.",
      thresholdAide: "Critical level that triggers an alert.",
      ownership: "Equipment ownership",
      ownershipHelp: "Indicate whether the item belongs to the club, a rider, or an external owner. This avoids confusing club stock and private equipment.",
      ownershipAide: "Specify who actually owns the equipment.",
      owner_club: "Club Equipment",
      owner_rider: "Rider Equipment",
      owner_ext: "External Owner",
      notes: "Observations / Notes",
      notesHelp: "Use this field to note an instruction, a particular use, a safety remark or any useful information for the team.",
      notesAide: "Add a useful precision if necessary.",
      healthDate: "Effective date",
      nextRecall: "Next recall",
      practitioner: "Practitioner / Service Provider",
      quantity: "Actual quantity available",
      quantityHelp: "Enter the number actually present in stock. Do not enter the theoretical or ordered quantity, only what is available now.",
      quantityAide: "Quantity physically available at the time of entry."
    },
    
    // Stock Management
    criticalThreshold: "Alert Threshold",
    availableQuantity: "Available Quantity",
    
    // Stock Actions
    importData: "Import Data",
    exportData: "Export Data",
    
    // Stock Status
    systemGenerated: "Generated by the system",
    activeTransactions: "Active transactions",
    
    // Stock Units
    units: "units",
    sacs: "bags",
    balles: "bales",
    litres: "liters",
    
    // Stock Alerts
    pointsOfAttention: "{{count}} critical attention point(s)",
    
    // Stock Archive
    archive_inventory: "Obsolete Stocks",
    
    // Stock Modal
    modals: {
      newitem: "New Item",
    },
    
    // Stock Types
    
    // Stock Quantities
    criticalStocks: "Critical stocks",
    
    // Stock Movement
    inventoryMovement: "Inventory movement",
    
    // Stock Categories
    category: "Category",
    
    // Stock Fields
    itemName: "Item name",
    
    // Stock Thresholds
    threshold: "Alert threshold",
    
    // Stock Units
    unit: "Unit",
    
    // Stock Quantity
    quantity: "Quantity",
    
    // Stock Suppliers
    supplier: "Supplier",
    
    // Stock Conditions
    condition: "Condition",
    
    // Stock Locations
    location: "Location",
    
    // Stock Brands
    brand: "Brand",
    
    // Stock Consumables
    consumable: "Consumable",
    
    // Stock Durables
    durable: "Durable",
    
    // Stock Item Types
    itemType: "Item type",
    
    // Stock Families
    family: "Family",
    
    // Stock Assignments
    assignment: "Assignment",
    
    // Stock Ownership
    ownership: "Ownership",
    
    // Stock Notes
    notes: "Notes",
    
    // Stock Expiry
    expiryDate: "Expiration date",
    
    // Stock Batch
    batchNumber: "Batch number",
    
    // Stock Daily Consumption
    dailyConso: "Daily consumption",
    
    // Stock Lead Time
    leadTime: "Delivery time",
    
    // Stock Safety Days
    safetyDays: "Safety days",
    
    // Stock Target Stock
    targetStock: "Target stock",
    
    // Stock Horses Count
    horsesCount: "Number of horses",
    
    // Stock Riders Count
    ridersCount: "Number of riders",
    
    // Stock Ownership Types
    owner_club: "Club",
    owner_rider: "Rider",
    owner_ext: "External",
    
    // Stock Assignment Types
    assignment_none: "None",
    assignment_horse: "Horse",
    assignment_zone: "Zone",
    assignment_rider: "Rider",
    
    // Stock Condition Types
    cond_new: "New",
    cond_good: "Good",
    cond_worn: "Worn",
    cond_damaged: "Damaged",
    
    // Stock Category Types
    alimentation: "Feeding",
    litiere: "Bedding",
    sellerie: "Tack",
    soins: "Care",
    pansage: "Grooming",
    horsewear: "Horse Equipment",
    entretien: "Maintenance",
    clotures: "Fencing",
    pret: "Loan",
    revente: "Resale",
    sante: "Health",
  }
};