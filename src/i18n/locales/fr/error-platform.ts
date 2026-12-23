/**
 * Refus délégués, indexés sur `details.platformCode`.
 *
 * Les clés sont des codes du backend et ne sont jamais traduites ; seules les
 * phrases le sont. Voir le fichier anglais pour la provenance de chaque texte —
 * plusieurs portent une nuance qui n'est pas évidente d'après le nom du code,
 * en particulier `SHIPMENT_NO_ELIGIBLE_AGENTS`, qui est un **succès partiel** :
 * l'agent précédent a déjà été retiré et la livraison est désormais sans agent.
 */

const platform = {
    // ─── Livraisons ───────────────────────────────────────────────────────────
    KYC_SUBJECT_NOT_FOUND: 'Ce compte n’a aucun dossier de vérification',
    SHIPMENT_STATUS_CONFLICT: 'La livraison a changé pendant que cet écran était ouvert',
    SHIPMENT_NOT_FOUND: 'La plateforme n’a aucune livraison de ce type',
    SHIPMENT_REASSIGN_SAME_AGENT: 'C’est déjà l’agent qui transporte cette livraison.',
    SHIPMENT_REASSIGN_REQUIRES_MANUAL_AGENT:
        'Cette livraison a dépassé l’enlèvement : la plateforme ne choisira pas d’agent. Choisissez-en un.',
    SHIPMENT_NOT_REASSIGNABLE:
        'Aucun agent n’est rattaché à cette livraison, il n’y a donc personne à remplacer. Annulez-la, ou attendez que l’offre soit acceptée.',
    SHIPMENT_REASSIGNMENT_NOT_ALLOWED: 'Cette livraison ne peut pas être réattribuée dans son état actuel.',
    SHIPMENT_REASSIGNMENT_CONFLICT: 'La livraison a changé pendant que cet écran était ouvert',
    SHIPMENT_NO_ELIGIBLE_AGENTS: 'Aucun remplaçant n’est disponible',
    SHIPMENT_REJECTION_NOT_ALLOWED: 'Cette livraison ne peut pas être annulée dans son état actuel.',
    AGENT_NOT_ELIGIBLE_FOR_ASSIGNMENT:
        'La plateforme refuse d’affecter cette livraison à cet agent pour le moment.',

    AGENT_MEMBERSHIP_NOT_APPROVED:
        'Cet agent n’a pas de contrat actif avec l’agence de la livraison. C’est obligatoire, même en forçant.',
    SHIPMENT_ALREADY_HAS_AGENT:
        'Un agent détient déjà cette livraison. Utilisez plutôt « Réattribuer ».',
    SHIPMENT_ALREADY_HAS_PENDING_OFFER:
        'Cette livraison est déjà proposée à un agent. Attendez sa réponse ou l’expiration de l’offre.',
    SHIPMENT_NOT_OFFERABLE:
        'Cette livraison ne peut pas être proposée à un agent dans son état actuel.',
    DELIVERY_AGENCY_NOT_ACTIVE: 'Cette agence n’est pas active.',
    COD_AGENCY_LIMIT_EXCEEDED:
        'L’agence dépasserait le montant de paiement à la livraison qu’elle peut détenir.',
    CONTRACT_COVERAGE_REGION_NOT_COVERED:
        'Le contrat de l’agent ne couvre pas la région de destination de cette livraison.',
    AGENT_AT_CAPACITY: 'Cet agent transporte déjà autant de livraisons qu’il le peut.',
    AGENT_TRACKING_NOT_ALLOWED: 'Le suivi de position est désactivé pour cet agent.',
    AGENT_DEVICE_LOCATION_DISABLED: 'La localisation est désactivée sur le téléphone de cet agent.',
    AGENT_DEVICE_STATE_UNKNOWN:
        'La plateforme n’a pas eu de nouvelles récentes du téléphone de cet agent.',
    COD_ORDER_AMOUNT_EXCEEDS_LIMIT:
        'Le montant à encaisser sur cette commande dépasse ce que cet agent peut transporter.',
    COD_AGENT_EXPOSURE_EXCEEDED:
        'Cet agent détient déjà autant d’espèces qu’il en a le droit.',
    COD_AGENT_TRUST_TOO_LOW:
        'Cet agent n’est pas encore autorisé à transporter des paiements à la livraison.',

    // ─── Commandes et remboursements ─────────────────────────────────────────
    ORDER_ALREADY_CANCELLED: 'Cette commande est déjà annulée.',
    ORDER_CANCEL_REQUIRES_REFUND:
        'Cette commande a été payée. Remboursez-la d’abord, puis annulez — l’argent et l’exécution sont deux actes distincts, délibérément.',
    ORDER_NOT_CANCELLABLE: 'La plateforme refuse d’annuler cette commande dans son état actuel.',
    ORDER_DISPUTE_NOT_ACTIVE:
        'Cette commande n’a aucun litige ouvert à trancher. Un autre administrateur l’a peut-être déjà résolu.',
    ORDER_WRONG_TYPE: 'Une commande numérique n’a rien à expédier.',
    ORDER_PAYMENT_REQUIRED:
        'La plateforme n’expédie une commande impayée que s’il s’agit d’un paiement à la livraison.',
    ORDER_DISPUTE_HOLD: 'Cette commande est gelée par un litige de paiement. Réglez d’abord le litige.',
    REFUND_POLICY_OVERRIDE_REQUIRED:
        'Ce remboursement dépasse la politique du vendeur. Passez outre délibérément, ou refusez.',
    REFUND_AMOUNT_EXCEEDS_MAX:
        'C’est plus qu’il ne reste à rembourser. C’est un invariant comptable — aucune dérogation ne le lève.',
    REFUND_ORDER_IS_COD:
        'Il s’agit d’une commande payée à la livraison. L’argent n’est jamais passé par une passerelle : il n’y a rien à inverser ici.',
    REFUND_ORDER_NOT_PAID: 'Cette commande n’a jamais été payée, il n’y a donc rien à rembourser.',
    REFUND_GATEWAY_NOT_SUPPORTED:
        'La passerelle de paiement de cette commande n’a pas d’API de remboursement. C’est un résultat attendu, pas une panne — seul Stripe en propose une aujourd’hui.',
    REFUND_GATEWAY_FAILED:
        'La passerelle de paiement a refusé le remboursement. Rien n’a été prélevé au vendeur ; vérifiez la passerelle avant de réessayer.',
    REFUND_ALREADY_FULLY_REFUNDED: 'Cette commande a déjà été intégralement remboursée.',

    // ─── Paiement à la livraison ─────────────────────────────────────────────
    COD_DEPOSIT_INVALID_AMOUNT: 'La plateforme a refusé le montant',
    COD_DEPOSIT_EXCEEDS_BALANCE: 'C’est plus que l’encaisse détenue par l’agent',
    COD_DEPOSIT_AGENCY_ALREADY_SETTLED: 'La plateforme n’est plus créancière de cette somme',
    COD_DEPOSIT_WRONG_RECIPIENT:
        'Cet argent a été remis à l’agence : seule l’agence peut le confirmer. Aucune autorisation n’y change rien.',
    COD_DEPOSIT_ALREADY_RESOLVED: 'Ce dépôt a déjà été soldé.',
    COD_REMITTANCE_ALREADY_RESOLVED: 'Ce versement a déjà été soldé.',
    COD_DISCREPANCY_ALREADY_RESOLVED: 'Cet écart a déjà été résolu.',
    CONTRACT_SETTLEMENT_EXCEEDS_OUTSTANDING: 'Cette agence n’est pas créancière de cette somme',

    // ─── Agents et contrats ──────────────────────────────────────────────────
    AGENT_NOT_FOUND: 'La plateforme n’a aucun agent de ce type.',
    AGENT_KYC_NOT_VERIFIED: 'Cet agent n’est pas vérifié et ne peut pas transporter de paiement à la livraison.',
    AGENT_PLATFORM_BANNED: 'Cet agent est banni de toute la plateforme.',
    AGENT_COD_THRESHOLD_BELOW_ALLOCATED:
        'L’enveloppe COD tomberait en dessous de ce que les contrats de cet agent immobilisent déjà. Réduisez d’abord les parts contractuelles.',
    AGENT_COD_THRESHOLD_OUT_OF_BOUNDS: 'La plateforme a refusé ce montant, hors bornes.',
    AGENT_COD_POOL_CONFLICT:
        'L’enveloppe COD de l’agent a changé pendant l’enregistrement. Rechargez-la et réessayez — rien n’a été modifié.',
    AGENT_MEMBERSHIP_ALREADY_EXISTS: 'Cet agent détient déjà un contrat avec cette agence.',
    AGENT_MEMBERSHIP_NOT_FOUND: 'Ces deux-là ne travaillent pas ensemble',
    CONTRACT_NOT_FOUND: 'La plateforme n’a aucun contrat de ce type.',
    CONTRACT_INVALID_TRANSITION: 'Le contrat ne peut pas passer à cet état depuis celui où il est.',
    CONTRACT_TRANSITION_NOT_PERMITTED:
        'La plateforme n’autorise pas cette partie à effectuer ce changement, quelle que soit l’autorisation que vous détenez ici.',
    CONTRACT_STATUS_REQUEST_ALREADY_PENDING:
        'Une demande est déjà ouverte sur ce contrat. Elle doit être traitée avant qu’une autre puisse être déposée.',
    CONTRACT_HAS_OUTSTANDING_COD:
        'L’agent doit encore de l’argent à cette agence. Cela doit être soldé avant tout transfert.',
    CONTRACT_HAS_UNPAID_EARNINGS:
        'Cette agence doit encore des gains à l’agent. Ils doivent être payés avant tout transfert.',

    // ─── Agences ─────────────────────────────────────────────────────────────
    DELIVERY_AGENCY_NOT_FOUND: 'La plateforme n’a aucune agence de livraison de ce type.',
    DELIVERY_AGENCY_VERIFICATION_CONFLICT:
        'Un autre administrateur a déjà enregistré cette décision.',

    // ─── Vendeurs ────────────────────────────────────────────────────────────
    VENDOR_NOT_FOUND: 'La plateforme n’a aucun vendeur de ce type.',
    VENDOR_STATUS_CONFLICT: 'Un autre administrateur a modifié ce vendeur avant vous.',
    VENDOR_KYC_STATUS_CONFLICT: 'Un autre administrateur a tranché avant vous.',
    VENDOR_PRODUCT_NOT_SUSPENDABLE: 'Il n’est plus en vente.',
    VENDOR_PRODUCT_NOT_OVERSIGHT_SUSPENDED:
        'Ce produit n’a pas été retiré par un administrateur : le rétablir ici reviendrait à annuler la décision du vendeur.',
    VENDOR_PRODUCT_UNSUSPEND_BLOCKED: 'Quelque chose empêche encore la remise en vente de ce produit.',
    CATALOG_PRODUCT_NOT_FOUND: 'La plateforme n’a aucun produit de ce type.',

    // ─── Abonnés d’un ticket (2026-10-10) ─────────────────────────────────────
    USER_NOT_FOUND: 'Aucun utilisateur ne porte cet identifiant.',
    TICKET_FOLLOWER_ROLE_MISMATCH: 'Cet utilisateur ne détient pas ce rôle.',
    TICKET_ACCESS_DENIED: 'La plateforme n’autorise pas cette action sur ce ticket.',

    // ─── Utilisateurs ────────────────────────────────────────────────────────
    USER_STATUS_CONFLICT: 'Un autre administrateur a modifié ce compte avant vous.',
    USER_CONTACT_REQUIRED: 'Un compte doit conserver au moins un identifiant de connexion',
    AUTH_EMAIL_TAKEN: 'Cet e-mail appartient déjà à un autre compte',
    AUTH_PHONE_TAKEN: 'Ce numéro de téléphone appartient déjà à un autre compte',
    AUTH_PROFILE_NOT_FOUND:
        'Ce compte n’a pas de profil client : il n’y a rien sur quoi agir ici.',
    COD_RESTRICTION_UNCHANGED:
        'Le paiement à la livraison est déjà dans cet état — un autre administrateur l’a peut-être modifié avant vous. Rechargez pour voir ce qui est enregistré.',

    // ─── Fermeture d'un rôle (jovi-mall ADR-A10) ──────────────────────────────
    ROLE_CLOSURE_BLOCKED:
        'Ce rôle ne peut pas encore être fermé : du travail ou de l’argent y est encore rattaché. Rien n’a été envoyé.',
    ROLE_CLOSURE_ALREADY_PENDING:
        'Une demande de fermeture de ce rôle attend déjà la réponse de l’utilisateur.',
    ROLE_CLOSURE_ROLE_NOT_HELD: 'Cet utilisateur ne détient pas ce rôle.',
    ROLE_CLOSED: 'Ce rôle est déjà fermé. La fermeture d’un rôle est définitive.',
    ROLE_CLOSURE_REQUEST_NOT_FOUND:
        'Aucune demande n’est en attente : l’utilisateur a peut-être répondu avant vous.',

    // ─── Liste partagée des catégories de produits (2026-10-04) ───────────────
    CATEGORY_NAME_TAKEN: 'Une autre catégorie porte déjà ce nom. Fusionnez plutôt avec elle.',
    CATEGORY_IN_USE:
        'Des produits utilisent encore cette catégorie : elle ne peut pas être supprimée. Fusionnez-la plutôt.',
    CATEGORY_MERGE_INVALID: 'Choisissez une autre catégorie, qui existe toujours.',
    CATEGORY_NAME_INVALID: 'De 2 à 60 caractères, dont au moins une lettre ou un chiffre.',
    CATEGORY_NOT_FOUND:
        'Cette catégorie vient d’être modifiée par quelqu’un d’autre. Actualisez la liste.',

    // ─── Modération des avis (2026-10-05) ─────────────────────────────────────
    REVIEW_STATUS_CONFLICT:
        'Quelqu’un d’autre a déjà modifié cet avis. Actualisez pour voir son état actuel.',
    REVIEW_NOT_FOUND: 'Cet avis a déjà été supprimé.',

    // ─── Téléphone d'un administrateur (code WhatsApp) ────────────────────────
    /* Voir le fichier anglais : les six arrivent depuis le 2026-09-15 (BR-025 § 2). */
    PHONE_VERIFICATION_NO_TARGET:
        'Aucun numéro de téléphone n’est enregistré sur votre compte. Enregistrez-en un d’abord.',
    PHONE_VERIFICATION_CODE_INVALID:
        'Ce code n’est pas le bon. Vérifiez les chiffres et réessayez.',
    PHONE_VERIFICATION_CODE_EXPIRED:
        'Ce code a expiré, ou aucun n’est en cours. Envoyez-en un nouveau.',
    PHONE_VERIFICATION_TOO_MANY_ATTEMPTS:
        'Trop de codes erronés. Celui-ci a été détruit — envoyez-en un nouveau.',
    PHONE_VERIFICATION_RESEND_TOO_SOON:
        'Un code vient d’être envoyé. Patientez un instant avant d’en demander un autre.',
    PHONE_VERIFICATION_DELIVERY_FAILED:
        'WhatsApp n’a pas pu délivrer le code. Votre numéro n’est pas en cause — réessayez dans un instant.',

    // ─── Récupération d’accès ────────────────────────────────────────────────
    USER_CHANNEL_UNAVAILABLE:
        'Cette personne n’a aucune adresse sur ce canal. Telegram ne fonctionne qu’une fois qu’elle a elle-même connecté le bot.',
    USER_CREDENTIAL_LINK_THROTTLED: 'Trop de liens de récupération ont été envoyés récemment.',
    USER_LOGIN_LINK_ROLE_UNSUPPORTED:
        'Les liens de connexion sont réservés aux clients. Les vendeurs, agences et livreurs accèdent à de l’argent et aux données d’autrui : envoyez plutôt un lien de réinitialisation.',
    MESSAGING_CONNECTION_NOT_FOUND:
        'Ce compte n’a pas connecté Telegram : il n’y a aucune conversation vers laquelle envoyer.',
    MESSAGING_DELIVERY_FAILED:
        'Le canal a accepté la demande sans la délivrer. Rien n’a été envoyé — essayez un autre canal.',
    AUTH_ACCOUNT_SUSPENDED:
        'Ce compte est suspendu : il n’y a rien vers quoi le faire revenir.',

    // ─── Facturation ─────────────────────────────────────────────────────────
    BILLING_PLAN_CODE_EXISTS: 'Ce code est déjà pris par une autre formule',
    BILLING_PLAN_NOT_FOUND:
        'La plateforme ne trouve pas cette formule. Elle a très probablement été archivée — une formule archivée ne peut plus être attribuée, mais ses abonnés actuels y restent.',
    BILLING_PLAN_INACTIVE: 'Cette formule n’est pas commercialisable.',
    BILLING_PLAN_ROLE_MISMATCH: 'Cette formule s’adresse à un autre type de titulaire.',
    BILLING_PENDING_PLAN_EXISTS:
        'Ce titulaire a déjà une période en attente de démarrage, car la précédente n’est pas encore échue. Attendez son activation, ou annulez-la sur la plateforme.',

    // ─── Finances ────────────────────────────────────────────────────────────
    EARNINGS_PAYOUT_REQUEST_NOT_PENDING: 'Ce versement n’est plus en attente.',

    /*
      ── Les refus de virement passerelle, ADR-024 ───────────────────────────

      ⛔ **« Les fonds restent retenus » est la moitié porteuse** de
      `TRANSFER_FAILED` : un virement échoué n’a rien rendu au titulaire, et la
      demande reste ouverte. Une traduction qui laisse entendre le contraire est
      pire que pas de traduction du tout — la clé manquante retomberait sur la
      phrase du serveur, qui est exacte.
    */
    EARNINGS_PAYOUT_NOT_PROCESSING:
        'Ce versement a été réglé pendant que vous le consultiez — une confirmation tardive ou le rapprochement automatique est passé avant. Rechargez pour voir ce qui s’est passé.',
    EARNINGS_PAYOUT_TRANSFER_IN_FLIGHT:
        'Un virement est déjà en cours pour ce versement. Rechargez pour voir où il en est — il ne peut être ni renvoyé ni rejeté tant que le prestataire n’a pas confirmé.',
    EARNINGS_PAYOUT_GATEWAY_UNSUPPORTED:
        'Ce versement ne peut pas être envoyé automatiquement. Effectuez le transfert vous-même et enregistrez-le avec « Marquer payé ».',
    EARNINGS_PAYOUT_TRANSFER_FAILED:
        'La passerelle a refusé ce virement. Les fonds restent retenus — rien n’a été rendu au titulaire. Réessayez, ou rejetez la demande pour lui restituer la somme.',
    EARNINGS_PAYOUT_NOT_SENDABLE: 'Ce versement a déjà été traité.',
    EARNINGS_PAYOUT_ALREADY_TRIAGED:
        'Quelqu’un a déjà examiné cette demande. Rechargez pour voir son avis.',

    // ─── Fichiers ────────────────────────────────────────────────────────────
    UPLOAD_POLICY_VIOLATION: 'La plateforme a refusé l’un de ces fichiers.',

    // ─── Relevés de compte ───────────────────────────────────────────────────
    STATEMENT_RECIPIENT_MISSING:
        'Ce compte n’a aucune adresse e-mail enregistrée : rien n’a été envoyé. Téléchargez le relevé à la place.',
    STATEMENT_RECIPIENT_UNVERIFIED:
        'L’adresse e-mail de ce compte n’est pas encore vérifiée : rien n’a été envoyé. Téléchargez le relevé à la place.',

    // ─── Routage des paiements ───────────────────────────────────────────────
    PAYMENT_SETTINGS_VERSION_CONFLICT:
        'Quelqu’un d’autre a modifié le routage des paiements avant vous. Rien n’a été enregistré : rechargez, regardez ce qui a changé, puis décidez à nouveau.',
    PAYMENT_SETTINGS_INVALID:
        'Ces réglages de paiement enfreignent une règle de routage : rien n’a été enregistré.',

    // ─── Remboursements de frais de livraison ────────────────────────────────
    DELIVERY_FEE_REFUND_NOT_SETTLEABLE:
        'Ce remboursement n’est plus dû — il a déjà été réglé, ou un autre administrateur est passé avant vous. Rechargez pour le voir.',
    DELIVERY_FEE_REFUND_ALREADY_COVERED:
        'Un remboursement de la commande entière a déjà rendu cet argent. Le payer à nouveau paierait le client deux fois — réglez-le plutôt comme couvert par le remboursement de la commande.',
    DELIVERY_FEE_REFUND_NOT_COVERED:
        'Rien d’autre n’a rendu cet argent : il est toujours dû. Envoyez-le au client, puis indiquez comment vous l’avez payé.',

    // ─── Suspension des gains ────────────────────────────────────────────────
    EARNINGS_ALREADY_PAUSED:
        'Ce versement est déjà suspendu — par un autre administrateur ou par la plateforme. Son motif est conservé ; rechargez pour le voir.',
    EARNINGS_NOT_PAUSED:
        'Ce versement n’est plus suspendu — quelqu’un l’a repris avant vous. Rien n’a été fait deux fois ; rechargez pour voir qui.',
    EARNINGS_PAUSE_TARGET_NOT_FOUND:
        'La plateforme n’a aucune commande ni réservation avec cet identifiant : il n’y a rien à suspendre ni à reprendre.',

    // ─── La file des remboursements ──────────────────────────────────────────
    REFUND_ALREADY_OPEN:
        'Une demande de remboursement est déjà ouverte. Ouvrez-la depuis la file au lieu d’en créer une autre.',
    REFUND_NO_DESTINATION:
        'Aucun numéro où envoyer ce remboursement. Saisissez le numéro du client, avec la photo de son message qui le donne.',
    REFUND_PAYOUT_UNAVAILABLE:
        'Les virements automatiques de remboursement sont désactivés pour l’instant. Réglez-le hors plateforme, ou réessayez plus tard.',
    REFUND_INSUFFICIENT_GATEWAY_BALANCE:
        'Le compte de versement manque de fonds pour ce virement. Rien n’a été envoyé — réessayez une fois réapprovisionné, ou réglez-le hors plateforme.',
    REFUND_DESTINATION_PROOF_REQUIRED:
        'La photo du message du client manque ou n’est plus conservée. Téléversez-la à nouveau.',
    REFUND_EXTERNAL_PROOF_REQUIRED:
        'La preuve de paiement manque ou n’est plus conservée. Téléversez-la à nouveau.',
    REFUND_REQUEST_NOT_FOUND: 'Cette demande de remboursement n’existe plus. Rechargez la file.',
    REFUND_NOT_ELIGIBLE:
        'Ce remboursement n’est pas possible ainsi. Un achat de forfait ou une recharge de crédits se rembourse uniquement en totalité.',
    EARNINGS_CLAWBACK_NOTHING_OWED:
        'Ce titulaire ne doit plus rien — des gains ultérieurs ont remboursé la dette.',
    REFUND_DELIVERY_FAULT_INVALID:
        'Un des colis indiqués comme mal livrés n’appartient pas à cette commande. Décochez-le et réessayez.',
    REFUND_PARTIAL_RETURN_FAULT_REQUIRED:
        'Indiquez à qui revient la faute de ce colis retourné avant d’approuver ou de régler son remboursement.',
    REFUND_PARTIAL_RETURN_NOT_APPLICABLE:
        'Ce remboursement n’est pas celui d’un colis retourné encore en attente d’approbation. Rechargez-le pour voir où il en est.',
    AGENCY_CLAIM_OUTSIDE_WINDOW:
        'Le problème a été signalé après la fin du délai de réclamation de l’agence ; il ne peut pas lui être facturé.',
    AGENCY_CLAIM_EXCEEDS_CAP:
        'C’est plus que ce que les conditions de l’agence autorisent par article endommagé. Réduisez le montant.',
    AGENCY_CLAIM_EXISTS: 'Ce colis a déjà une réclamation pour dommage. Une seule est permise par colis.',
    AGENCY_CLAIM_NOT_ELIGIBLE:
        'Ce colis ne peut pas faire l’objet d’une réclamation — il n’a pas été livré, n’a pas d’agence, ou l’agence n’a fixé aucune limite par article.',
    AGENCY_CLAIM_NOT_FOUND: 'Cette réclamation pour dommage n’existe plus.',

    // Réservations de services (2026-10-27).
    BOOKING_NOT_FOUND: 'La plateforme n’a plus cette réservation. Elle a été supprimée pendant que ceci était ouvert.',
    BOOKING_ALREADY_CANCELLED: 'Cette réservation est déjà annulée. Rechargez pour voir qui l’a annulée.',
    BOOKING_TERMINAL_STATE:
        'Cette réservation est terminée ; elle ne peut pas être annulée. Remboursez-la via la file des remboursements, qui reprend aussi les gains de la boutique.',
    BOOKING_SESSION_EMPTY: 'Aucune autre réservation de ce cours n’est encore active ; il n’y a rien à annuler.',
    BOOKING_ADMIN_COMPLETE_UNPAID:
        'Cette réservation n’est pas entièrement payée ; elle ne peut donc pas être terminée. Enregistrez d’abord le paiement en espèces s’il y en a un, ou laissez la boutique la terminer. Une différence de prix est payée par le client ou enregistrée par la boutique.',
    BOOKING_NOT_STARTED: 'Le rendez-vous n’a pas encore commencé ; il ne peut pas être terminé.',
    BOOKING_INVALID_STATUS_TRANSITION:
        'La réservation n’est plus dans un état qui permet de la terminer. Rechargez pour voir où elle en est.',
    BOOKING_ALREADY_PAID: 'Cette réservation est déjà payée. Rien n’a été enregistré deux fois.',
    BOOKING_PAYMENT_NOT_REQUIRED:
        'Cette réservation ne demande pas de paiement ; il n’y a pas d’espèces à enregistrer.',
    BOOKING_INVALID_PAYMENT_METHOD:
        'Cette réservation a été payée autrement qu’en espèces ; un paiement en espèces ne peut pas être enregistré.',
    BOOKING_PAYMENT_NOT_PENDING:
        'Le paiement n’attend plus le prestataire ; il n’y a rien à revérifier. Rechargez pour voir où il en est.',
    BOOKING_PAYMENT_STATE_MISMATCH:
        'Le prestataire indique que le paiement a réussi, mais la réservation le montre toujours en cours. Cela demande un ingénieur — signalez-le avec l’identifiant de la requête.',
    BOOKING_PROPOSAL_NOT_FOUND:
        'Il n’y a plus de proposition de nouvel horaire ouverte — elle a reçu une réponse, a été retirée ou a expiré.',
    BOOKING_REMINDER_NOT_APPLICABLE:
        'Un rappel n’est envoyé que pour une réservation confirmée qui n’a pas encore commencé.',

    // Programme de parrainage (2026-11-02).
    REFERRAL_PARTNER_STATUS_CONFLICT:
        'Le statut de ce partenaire a changé pendant que ceci était ouvert ; cette décision ne s’applique plus. Rechargez pour voir où il en est.',
    REFERRAL_BALANCE_NOT_FROZEN:
        'Il n’y a aucun solde gelé à libérer : le partenaire est actif, ou le solde a déjà été libéré.',
    REFERRAL_PARTNER_NOT_FOUND: 'La plateforme n’a pas ce partenaire de parrainage.',
    ACCOUNT_CLOSURE_REFERRAL_BALANCE:
        'Le portefeuille de parrainage de ce compte contient ou doit encore de l’argent ; le compte ne peut pas encore être fermé.',

    // Annonces de services (2026-11-07).
    LISTING_NOT_FOUND: 'La plateforme n’a plus cette annonce.',
    LISTING_STATUS_CONFLICT:
        'Cette annonce a changé pendant que ceci était ouvert — quelqu’un a peut-être décidé avant vous. Rechargez pour voir où elle en est.',
    LISTING_REVEAL_NOT_FOUND: 'La plateforme n’a pas ce déblocage de contact.',
    LISTING_REVEAL_ALREADY_REFUNDED: 'Ce déblocage a déjà été remboursé. Un remboursement ne se fait qu’une fois par déblocage.',
    LISTING_REVEAL_BLOCK_EXISTS: 'Ce client est déjà bloqué sur cette annonce.',
    LISTING_REVEAL_BLOCK_NOT_FOUND: 'Ce client n’est pas bloqué sur cette annonce ; il n’y a rien à lever.',

    // Comptes d’équipe (2026-12-22).
    TEAM_MEMBER_STATUS_CONFLICT:
        'Ce membre de l’équipe n’est plus dans un état auquel cette action s’applique : quelqu’un l’a modifié pendant que ceci était ouvert, ou sa suspension vient du propriétaire ou de l’offre, qu’un administrateur ne peut pas lever.',
    TEAM_SEAT_LIMIT_REACHED:
        'L’entreprise a atteint la limite de collaborateurs de son offre ; cette personne ne peut pas revenir tant qu’une place ne se libère pas ou que l’offre n’en permet pas davantage.',
    TEAM_MEMBER_NOT_FOUND: 'La plateforme n’a plus ce membre de l’équipe.',
};

export default platform;
