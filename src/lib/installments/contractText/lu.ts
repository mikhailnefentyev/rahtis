/**
 * Договор Люксембурга: «Contrat de vente à tempérament d’un véhicule utilitaire
 * avec clause de réserve de propriété» (26.11.2026).
 *
 * ЧЕРНОВИК платформы по образцу французского текста Бельгии (be.ts, textFr):
 * та же структура и нумерация пунктов, право заменено люксембургским.
 * Люксембургским адвокатом (avocat à la Cour) и бухгалтером (expert-comptable)
 * НЕ проверен; перед широким использованием нужна вычитка юристом-носителем.
 * Чего в RAHTIS нет (VIN, дата первой регистрации, номер TVA, номер и орган
 * лицензии, представитель, условия страховки, место подписания), — строки
 * для заполнения от руки; варианты, которые платформа не знает, — «( )».
 *
 * Язык — только французский (язык законодательства и договоров в Люксембурге;
 * немецкий текст не делаем). Числа — fr-LU.
 *
 * Решения и что НЕ проверено:
 *   · оговорка о собственности противопоставима массе при банкротстве, если
 *     составлена письменно не позже передачи (Code de commerce, ст. 567-1 в
 *     редакции закона от 31.03.2000) — номер статьи (567 или 567-1) НЕ сверен
 *     с Legilux; публичного реестра для такой оговорки на машину в Люксембурге,
 *     по нашим данным, нет (НЕ подтверждено) — пункта о реестре, как 5.2 у
 *     Бельгии, нет, вместо него — про противопоставимость;
 *   · пороги п. 9.1 — договорные, как у Бельгии: два взноса и 10 % цены с НДС,
 *     при сроке больше трёх лет — 5 % (rules.ts LU_CC1184, сумма — price.tenth);
 *     затем mise en demeure (Code civil ст. 1139, 1146) со сроком ≥ 15 дней;
 *   · п. 9.2 — clause résolutoire expresse: расторжение письменным
 *     уведомлением без суда в отступление от ст. 1184 ч. 3 Code civil —
 *     допустимость признаётся судебной практикой (НЕ сверено с решениями);
 *   · проценты за просрочку — «taux d’intérêt légal applicable aux transactions
 *     commerciales» по закону от 18.04.2004 без числа (ставка меняется раз в
 *     полгода), плюс 40 € фиксированно;
 *   · освобождение процентов по кредиту от TVA — ст. 44 закона о TVA
 *     (loi modifiée du 12 février 1979), подпункт НЕ сверен — в тексте без него;
 *   · TVA 17 %, вся TVA — в первом счёте до передачи; ежемесячно — demandes de
 *     paiement без TVA; счёт — PDF с согласия покупателя (п. 4.2). B2B Peppol в
 *     Люксембурге пока не обязателен: законопроект 8815 (обязательная
 *     e-facturation B2B с 2028 года) не принят — в договоре не упоминается;
 *   · регистрация: машина регистрируется в SNCA на имя покупателя как
 *     держателя (détenteur); certificat de conformité и прочие документы,
 *     не нужные для регистрации и езды, хранит продавец до полной оплаты —
 *     порядок SNCA для такого случая НЕ проверен;
 *   · срок для иска о возврате при банкротстве покупателя (как WER XX.194 у
 *     Бельгии) в Люксембурге не установлен нами — в п. 9.8 «sans délai»;
 *   · подсудность — суды по месту продавца, право Люксембурга, CISG исключена.
 */
import type { ContractPdfInput } from '../ContractPdf.tsx';
import { bare, BLANK, h, kv, li, LONG_BLANK, p, sub, type ContractBlock, type ContractDocument } from './blocks.ts';

const eur = (money: string) => `${bare(money)} EUR`;
const DATE_BLANK = '__.__.____';

function regularLine(d: ContractPdfInput): string | null {
  const n = d.months;
  const first = d.plan[0];
  const regular = d.plan.slice(0, -1);
  if (regular.length === 0) return null;
  const equal = regular.every((x) => x.principal === first.principal);
  if (regular.length === 1) return `Échéance 1 : ${eur(first.principal)}, payable le ${first.due}.`;
  return equal
    ? `Échéances 1 à ${n - 1} : chacune de ${eur(first.principal)}, payable le ${d.dueDay} de chaque mois, pour la première fois le ${first.due}.`
    : `Échéances 1 à ${n - 1} : selon le plan de paiement (annexe 1), payables le ${d.dueDay} de chaque mois, pour la première fois le ${first.due}.`;
}

/** Номер RCS хранится как «B123456»; номер TVA в RAHTIS не хранится — строка для заполнения. */
function party(label: string, x: ContractPdfInput['seller'], extra?: string): string[] {
  return [
    label,
    x.name,
    `Siège social : ${x.address || LONG_BLANK}`,
    `N° RCS Luxembourg : ${x.businessId || BLANK}`,
    `N° TVA : LU________ · assujetti à la TVA : ${x.vatRegistered ? 'oui' : 'non'}`,
    ...(extra ? [extra] : []),
    `Représentée par : ${LONG_BLANK}`,
    `Téléphone : ${x.phone || BLANK} · E-mail : ${x.email || BLANK}`,
  ];
}

export function luContractText(d: ContractPdfInput): ContractDocument {
  const n = d.months;
  const last = d.plan[d.plan.length - 1];
  const interestTotal = d.price.interestTotal ? eur(d.price.interestTotal) : null;
  const pct = n > 36 ? 5 : 10;
  const line = regularLine(d);

  const main: ContractBlock[] = [
    { kind: 'title', text: 'CONTRAT DE VENTE À TEMPÉRAMENT D’UN VÉHICULE UTILITAIRE AVEC CLAUSE DE RÉSERVE DE PROPRIÉTÉ' },
    { kind: 'notice', text: 'LA PROPRIÉTÉ DU VÉHICULE VENDU N’EST TRANSFÉRÉE À L’ACHETEUR QU’APRÈS LE PAIEMENT INTÉGRAL DU PRIX.' },
    { kind: 'meta', text: `Contrat n° ${d.number} · Date ${d.date}` },

    h('1. Parties'),
    {
      kind: 'parties',
      left: party('Vendeur', d.seller),
      right: party('Acheteur', d.buyer, `Licence communautaire de transport de marchandises par route n° ${BLANK}, délivrée par ${BLANK}`),
    },
    p('Le vendeur accorde lui-même le délai de paiement ; aucun tiers ne participe au financement.'),
    p('L’acheteur déclare conclure le présent contrat en qualité d’entreprise, à des fins qui entrent dans le cadre de son activité commerciale ou professionnelle, et non en qualité de consommateur. Les dispositions du Code de la consommation ne sont dès lors pas applicables.'),

    h('2. Objet de la vente'),
    kv('Véhicule', d.vehicle.make),
    kv('Numéro d’immatriculation actuel', d.vehicle.plate),
    kv('Numéro de châssis (VIN)', LONG_BLANK),
    kv('Date de première immatriculation', DATE_BLANK),
    kv('Kilométrage à la conclusion du contrat', d.vehicle.odometer),
    kv('Accessoires', `( ) aucun accessoire  ( ) ${LONG_BLANK}`),
    kv('Droits de tiers', `( ) aucun  ( ) précisions : ${BLANK}`),
    p('2.1 Le vendeur déclare être propriétaire du véhicule et des accessoires, qu’aucune réserve de propriété, aucun gage, aucun droit de leasing ou de location ni aucun autre droit d’un tiers non mentionné ci-dessus ne les grève, et qu’il a le droit de vendre le véhicule aux conditions du présent contrat. Avant la signature, le vendeur présente à l’acheteur le certificat d’immatriculation et le certificat de conformité du véhicule.'),
    p('2.2 Le véhicule est d’occasion et est vendu dans l’état décrit au procès-verbal de livraison (annexe 2). L’acheteur dénonce un vice par écrit au vendeur dans un bref délai après l’avoir découvert ou aurait dû le découvrir.'),

    h('3. Livraison'),
    p(`3.1 Mode de livraison : ( ) enlèvement chez le vendeur  ( ) livraison par le vendeur à l’adresse ${BLANK}. Date de livraison : ${d.handover}.`),
    p('3.2 Le véhicule n’est livré que lorsque'),
    li('1. le présent contrat, y compris la clause de réserve de propriété du point 5.1, est signé par les deux parties ;'),
    li('2. le montant exigible avant la livraison (point 4.2) a été reçu sur le compte du vendeur ;'),
    li('3. l’acheteur a produit la preuve de l’assurance obligatoire de la responsabilité civile visée au point 7.1, prenant cours à la date de livraison, et la preuve visée au point 7.2 ; et'),
    li('4. l’immatriculation du véhicule au nom de l’acheteur auprès de la Société nationale de circulation automobile (SNCA) conformément au point 5.3 est obtenue ou acquise pour la date de livraison.'),
    p('3.3 Lors de la livraison, les parties examinent ensemble le véhicule et signent le procès-verbal de livraison (annexe 2), qui mentionne la date et l’heure de la livraison. Les risques sont transférés à l’acheteur lors de la livraison.'),

    h('4. Prix et paiement'),
    sub('4.1 Prix (EUR)'),
    kv('Prix du véhicule (hors TVA)', bare(d.price.net)),
    kv('Accessoires, détaillés et chiffrés séparément (hors TVA)', '–'),
    kv(`TVA ${d.vatPercent} % sur ${bare(d.price.net)}`, bare(d.price.vat)),
    kv('Prix au comptant (TVA comprise)', bare(d.price.gross), true),
    kv('Acompte, payable avant la livraison (comprend la totalité de la TVA de la vente)', bare(d.price.downGross)),
    kv('Solde du prix (sans TVA)', bare(d.price.rest)),
    kv('Coût du crédit : intérêts payables séparément (point 4.4)', interestTotal ?? 'pas d’intérêts'),
    kv(`Prix total à tempérament (acompte et échéances 1 à ${n} ; hors intérêts payables séparément)`, bare(d.price.gross), true),
    p('Dans le présent contrat, le prix au comptant et le prix total à tempérament s’entendent TVA comprise. Les intérêts étant payés séparément, ces deux montants sont égaux.'),

    sub('4.2 Facture et TVA'),
    p(`Le vendeur émet pour la livraison du véhicule une facture unique portant sur la totalité du prix, avec mention distincte de la TVA au taux de ${d.vatPercent} %. L’acompte, qui comprend la totalité de la TVA de la vente, est exigible avant la livraison. La livraison est effectuée au moment où le véhicule est mis à la disposition de l’acheteur ; la TVA devient exigible conformément à la loi modifiée du 12 février 1979 concernant la taxe sur la valeur ajoutée, et, pour un acompte encaissé avant la livraison, au moment de son encaissement.`),
    p('L’acheteur accepte expressément que les factures et notes de crédit soient émises sous forme électronique, en format PDF, et lui soient transmises par e-mail à l’adresse mentionnée au point 1 ou mises à disposition dans le service RAHTIS. Il peut retirer cette acceptation par écrit pour l’avenir. Si une obligation de facturation électronique structurée entre assujettis devient applicable au Luxembourg pendant la durée du contrat, les parties s’y conforment.'),

    sub('4.3 Échéances'),
    p(`Durée ${n} mois. Nombre d’échéances ${n}.`),
    ...(line ? [p(line)] : []),
    p(`Dernière échéance ${n} : ${eur(last.principal)}, payable le ${last.due}.`),
    p(`Les échéances ne comprennent pas de TVA, la totalité de la TVA de la vente ayant été portée en compte sur la facture n° ${d.firstInvoiceNumber ?? BLANK}. Les demandes de paiement relatives aux échéances ne sont pas des factures et ne mentionnent pas de TVA.`),
    p('Plan de paiement : annexe 1. Le paiement par échéances est expressément convenu entre les parties.'),

    sub('4.4 Intérêts'),
    p(
      d.ratePercent
        ? `Les parties conviennent, séparément de la livraison du véhicule, d’un octroi de crédit par le vendeur : le solde du prix porte, à compter de la date de livraison, un intérêt fixe de ${d.ratePercent} pour cent l’an. L’intérêt est calculé sur le solde restant dû selon le nombre réel de jours (jours réels / 365) et est porté en compte et payé séparément avec chaque échéance. En cas de paiement conforme au plan, les intérêts s’élèvent au total à ${interestTotal ?? BLANK} (annexe 1). L’octroi de crédit est exonéré de TVA (article 44 de la loi modifiée du 12 février 1979 concernant la taxe sur la valeur ajoutée).`
        : 'Le solde du prix ne porte pas intérêt.',
    ),
    p('L’acheteur n’est redevable d’aucun intérêt, frais ou rémunération autres que ceux mentionnés dans le présent contrat.'),

    sub('4.5 Intérêts de retard'),
    p('Les échéances sont fixées à des dates du calendrier. À défaut de paiement à l’échéance, l’acheteur est redevable de plein droit et sans mise en demeure, à compter du jour suivant l’échéance, d’intérêts de retard au taux d’intérêt légal applicable aux transactions commerciales (loi modifiée du 18 avril 2004 relative aux délais de paiement et aux intérêts de retard). Si l’intérêt visé au point 4.4 est plus élevé, il reste dû pendant le retard. Les intérêts échus ne produisent eux-mêmes intérêt qu’aux conditions de l’article 1154 du Code civil.'),

    sub('4.6 Paiement anticipé'),
    p('Le terme est stipulé en faveur de l’acheteur (article 1187 du Code civil). L’acheteur peut à tout moment payer anticipativement tout ou partie du solde. L’intérêt visé au point 4.4 n’est dû que jusqu’au jour de la réception du paiement. Aucune indemnité de remploi n’est due. Un paiement anticipé partiel est imputé sur les dernières échéances, sauf indication contraire de l’acheteur.'),

    sub('4.7 Autres frais'),
    p('En cas de retard de paiement, l’acheteur est redevable de l’indemnité forfaitaire pour frais de recouvrement de 40 euros prévue par la loi modifiée du 18 avril 2004, sans préjudice d’une indemnisation raisonnable des frais de recouvrement plus élevés. L’acheteur supporte également les frais nécessaires de reprise, de transport, d’expertise et de vente du véhicule dans le cas visé au point 9. Les frais d’immatriculation auprès de la SNCA et de plaques de l’acheteur ainsi que la taxe sur les véhicules automoteurs sont à charge de l’acheteur. Aucun autre frais n’est porté en compte.'),

    sub('4.8 Imputation des paiements'),
    p('Les paiements de l’acheteur sont imputés exclusivement sur les dettes nées du présent contrat : d’abord sur les frais échus, ensuite sur les intérêts échus, puis sur les échéances, en commençant par la plus ancienne (articles 1253 à 1256 du Code civil).'),

    h('5. Réserve de propriété, immatriculation et utilisation'),
    p('5.1 Par dérogation à l’article 1583 du Code civil, le vendeur se réserve la propriété du véhicule et des accessoires jusqu’au paiement intégral du prix total à tempérament et des intérêts visés au point 4.4. Le transfert de propriété ne dépend pas du paiement d’autres dettes que celles nées du présent contrat. La présente clause de réserve de propriété est convenue par écrit au plus tard au moment de la livraison du véhicule.'),
    p('5.2 Les parties ont convenu de la clause du point 5.1 par écrit avant la livraison afin qu’elle soit opposable aux autres créanciers de l’acheteur et, en cas de faillite, à la masse (article 567-1 du Code de commerce, introduit par la loi du 31 mars 2000). L’acheteur s’engage à informer par écrit de l’existence de la réserve de propriété tout tiers qui ferait valoir un droit sur le véhicule.'),
    p('5.3 Le véhicule est immatriculé auprès de la SNCA au nom de l’acheteur en qualité de détenteur, avec des plaques de l’acheteur. Le vendeur y consent. L’immatriculation au nom de l’acheteur ne prouve pas sa propriété. Les originaux des documents du véhicule qui ne sont pas nécessaires à son immatriculation et à sa circulation, notamment le certificat de conformité lorsqu’il n’est pas conservé par la SNCA, sont conservés par le vendeur jusqu’au paiement intégral.'),
    p('5.4 Avant d’utiliser le véhicule pour le transport de marchandises par route pour compte d’autrui, l’acheteur dispose d’une copie certifiée conforme de sa licence communautaire (règlement (CE) n° 1072/2009) à bord du véhicule. Une copie du présent contrat se trouve également à bord du véhicule. Le véhicule est exclusivement à la disposition de l’acheteur.'),
    p('5.5 Dès la réception du dernier paiement dû sur le compte du vendeur, la propriété est transférée à l’acheteur sans autre déclaration. Le vendeur confirme le transfert de propriété par écrit et remet les documents visés au point 5.3 dans les sept jours.'),
    p('5.6 Tant que la propriété n’est pas transférée, l’acheteur ne peut, sans l’accord écrit préalable du vendeur,'),
    li('1. vendre, échanger, donner le véhicule ou en disposer de quelque autre manière ;'),
    li('2. donner le véhicule en gage ou le grever de toute autre sûreté ;'),
    li('3. louer, prêter le véhicule ou en céder de toute autre manière la possession ou l’usage à un tiers ;'),
    li('4. faire immatriculer le véhicule dans un autre État ou faire radier son immatriculation au Luxembourg ;'),
    li('5. apporter au véhicule des modifications nécessitant un nouveau contrôle technique ou une nouvelle réception ;'),
    li('6. unir le véhicule ou ses accessoires à d’autres biens, ou en retirer des accessoires pour les céder.'),
    p('La conduite du véhicule dans le cadre du transport propre de l’acheteur par ses salariés ou par des intérimaires ne constitue pas une cession au sens du 3.'),
    p('5.7 L’acheteur peut utiliser le véhicule pour ses propres transports dans la zone contractuelle : les États de l’EEE et la Suisse. Toute utilisation hors de la zone contractuelle requiert l’accord écrit préalable du vendeur.'),
    p('5.8 En cas de saisie ou d’autre mesure d’un tiers sur le véhicule, l’acheteur signale la propriété du vendeur et avertit immédiatement le vendeur par écrit, copie des pièces à l’appui. Il en va de même en cas d’assignation en faillite, de demande de gestion contrôlée ou de toute autre procédure d’insolvabilité concernant l’acheteur.'),

    h('6. Entretien et contrôle technique'),
    p(`6.1 L’entretien périodique n’est pas compris dans le prix. ( ) Les parties concluent un contrat d’entretien distinct (annexe 4), selon lequel le vendeur entretient le véhicule deux fois par an. L’entretien comprend le remplacement des huiles et filtres du moteur et de la boîte de vitesses ainsi que la lecture des codes d’erreur. Le prix s’élève à ${BLANK} euros hors TVA par intervention et est facturé TVA comprise après l’entretien.`),
    p('6.2 L’acheteur supporte tous les autres frais d’utilisation et d’entretien du véhicule, tels que réparations, pneus, vitrages, freins, carburant, AdBlue, péages et nettoyage.'),
    p('6.3 L’acheteur maintient le véhicule en bon état, l’utilise conformément à sa destination et signale sans délai au vendeur les dommages et défauts susceptibles d’en diminuer sensiblement la valeur.'),
    p('6.4 L’acheteur fait effectuer en temps utile le contrôle technique périodique légalement obligatoire et transmet le certificat de contrôle au vendeur via le service RAHTIS ou par tout autre écrit.'),
    p('6.5 Droit d’inspection du vendeur : le vendeur peut inspecter le véhicule tous les ( ) deux ( ) trois mois, sur rendez-vous, au siège de l’acheteur. L’inspection fait l’objet d’un procès-verbal.'),

    h('7. Assurances'),
    p('7.1 Le véhicule doit être assuré pendant toute la durée du contrat conformément à la loi modifiée du 16 avril 2003 relative à l’assurance obligatoire de la responsabilité civile en matière de véhicules automoteurs. L’acheteur souscrit et paie cette assurance. L’acheteur signale immédiatement au vendeur toute suspension, résiliation ou fin de l’assurance.'),
    p(`7.2 L’acheteur souscrit à ses frais une assurance casco (dégâts matériels) couvrant au moins les dégâts par collision, incendie, vol et vandalisme, avec une franchise de ${BLANK} euros au maximum, et la maintient jusqu’au transfert de propriété. Le vendeur est mentionné dans la police en qualité de propriétaire et de bénéficiaire des indemnités relatives au véhicule. Avant la livraison, l’acheteur remet au vendeur une confirmation écrite de l’assureur selon laquelle les indemnités sont versées au vendeur et l’assureur informe le vendeur du non-paiement de la prime et de la fin du contrat.`),
    p('7.3 La perte, la destruction ou l’endommagement du véhicule ne libèrent pas l’acheteur de son obligation de paiement. Une indemnité d’assurance versée au vendeur est imputée, comme un paiement anticipé au sens du point 4.6, sur les dettes nées du présent contrat et n’est affectée qu’à celles-ci. L’excédent est versé sans délai à l’acheteur.'),

    h('8. Géolocalisation'),
    p('8.1 Pendant la durée du contrat, le véhicule est équipé d’un dispositif de géolocalisation installé ou agréé par le vendeur. L’acheteur ne peut ni retirer ce dispositif ni en empêcher le fonctionnement.'),
    p('8.2 Le vendeur ne voit que le kilométrage et l’indication de la présence du véhicule dans la zone contractuelle (point 5.7). La position précise n’est affichée au vendeur que si'),
    li('1. une plainte a été déposée pour vol ou détournement du véhicule ;'),
    li('2. le véhicule s’est trouvé hors de la zone contractuelle pendant plus de 24 heures sans l’accord du vendeur ; ou'),
    li('3. les conditions du point 9.1 sont réunies ou le contrat est résolu.'),
    p('8.3 Le vendeur est responsable du traitement des données de géolocalisation. Les données sont traitées pour protéger la propriété du vendeur, sur la base de son intérêt légitime (article 6, paragraphe 1, f), du règlement (UE) 2016/679). Le vendeur n’utilise pas ces données pour contrôler le temps de travail, la conduite ou les autres prestations ou comportements des conducteurs. Chaque consultation de la position précise est enregistrée avec son motif et communiquée à l’acheteur dans les 3 jours, sauf si cette communication compromet la recherche d’une infraction. Les données de position précise sont effacées après 30 jours ou, si elles ont été consultées sur la base du point 8.2, dès que l’affaire est clôturée.'),
    p('8.4 Le vendeur établit pour les conducteurs l’information visée à l’article 14 du règlement (UE) 2016/679 ; l’acheteur la remet à ses conducteurs avant la livraison. L’acheteur est responsable, en qualité d’employeur, du respect des règles du Code du travail relatives à la surveillance des salariés et de l’information et de la consultation éventuellement requises de la délégation du personnel.'),
    p('8.5 ( ) Le véhicule peut être équipé d’un dispositif d’immobilisation à distance. Il ne peut être activé que lorsque le véhicule est à l’arrêt et uniquement si (a) la police le demande ou y consent après une plainte pour vol du véhicule, ou (b) l’acheteur y consent par écrit à ce moment. Le dispositif n’est pas utilisé pour obtenir un paiement ni pour reprendre le véhicule ; la reprise a lieu exclusivement conformément au point 9.'),

    h('9. Inexécution, résolution et reprise'),
    p('9.1 En raison d’un retard de paiement, le vendeur ne peut agir conformément au point 9.2 que si'),
    li(`1. l’acheteur n’a pas payé, en tout ou en partie, au moins deux échéances, consécutives ou non, et que le montant arriéré atteint au moins ${pct} pour cent du prix total à tempérament, ou que l’acheteur n’a pas payé la dernière échéance ou la totalité du solde ; et`),
    li('2. le vendeur a mis l’acheteur en demeure (articles 1139 et 1146 du Code civil) par lettre recommandée avec accusé de réception ou par e-mail avec accusé de réception, lui a accordé un délai d’au moins quinze jours pour payer le montant arriéré et l’a informé qu’à l’expiration de ce délai il résoudra le contrat ou rendra exigible la totalité du solde, et que ce délai a expiré sans paiement intégral.'),
    p(`${pct} pour cent du prix total à tempérament du présent contrat représentent ${eur(d.price.tenth)}.`),
    p('9.2 Si les conditions du point 9.1 sont réunies, le vendeur peut, à son choix et par notification écrite,'),
    li('1. rendre immédiatement exigible la totalité du solde restant dû ; pour la période postérieure à l’exigibilité, aucun intérêt n’est dû au titre du point 4.4, mais uniquement des intérêts de retard au titre du point 4.5 ; ou'),
    li('2. résoudre le contrat de plein droit, en indiquant les manquements, et revendiquer le véhicule en vertu de la réserve de propriété (point 5.1). Le présent point constitue une clause résolutoire expresse : par dérogation à l’article 1184, alinéa 3, du Code civil, la résolution opère par la seule notification écrite du vendeur, sans qu’il soit nécessaire de la demander en justice.'),
    p('9.3 Le vendeur peut résoudre le contrat de la même manière si l’acheteur manque gravement à l’une des obligations suivantes et ne remédie pas au manquement dans les quinze jours d’une mise en demeure écrite, sauf si le manquement, par sa nature, ne peut être réparé :'),
    li('1. les interdictions du point 5.6 ;'),
    li('2. les obligations d’immatriculation et de licence des points 5.3 et 5.4 ;'),
    li('3. l’obligation de maintenir les assurances des points 7.1 et 7.2, quelle que soit la raison pour laquelle la couverture prend fin ou ne couvre plus le véhicule ;'),
    li('4. le contrôle technique périodique (point 6.4) ;'),
    li('5. l’interdiction de retirer le dispositif de géolocalisation ou d’en empêcher le fonctionnement (point 8.1) ;'),
    li('6. l’obligation d’information du point 5.8.'),
    p('9.4 Après la résolution, l’acheteur restitue sans délai au vendeur le véhicule avec ses accessoires, ses clés, le certificat d’immatriculation et les documents d’entretien, et accomplit les formalités nécessaires auprès de la SNCA. Le vendeur ne peut prendre possession du véhicule sans l’accord ou contre la volonté de l’acheteur. Si l’acheteur ne restitue pas volontairement le véhicule, le vendeur en poursuit la restitution en justice, le cas échéant en référé devant le président du tribunal d’arrondissement ; l’exécution est confiée à un huissier de justice.'),
    p('9.5 Après la restitution, les parties établissent le décompte suivant. La valeur du véhicule au moment de la restitution est fixée, à défaut d’accord écrit des parties, par un expert désigné par les deux parties ou, à défaut d’accord sur l’expert, par un expert désigné par le président du tribunal d’arrondissement du siège du vendeur, en tant que valeur vénale normale hors TVA ; il est également tenu compte du prix au comptant mentionné dans le présent contrat, de la durée d’utilisation et de l’état d’entretien. Le vendeur a droit aux échéances échues et impayées jusqu’à la résolution, au solde non encore échu du prix, aux intérêts dus jusqu’à la restitution selon les points 4.4 et 4.5 et aux frais visés au point 4.7. La valeur fixée du véhicule est imputée sur ces montants. Si la valeur dépasse la créance du vendeur, celui-ci paie la différence à l’acheteur dans les quinze jours de la fixation de la valeur. Si la valeur est inférieure, l’acheteur doit la différence à titre de dommages et intérêts, et pas davantage. L’acheteur peut prouver que le dommage du vendeur est moindre.'),
    p('9.6 Le traitement de la résolution en matière de TVA suit la loi modifiée du 12 février 1979 concernant la taxe sur la valeur ajoutée. Le vendeur émet une note de crédit relative à la facture visée au point 4.2, dans la mesure où la livraison est anéantie, et les parties régularisent la TVA et la déduction pour la période de la restitution. Dans le décompte visé au point 9.5, la TVA payée par l’acheteur et récupérée par le vendeur à la suite de la note de crédit est portée au crédit de l’acheteur.'),
    p('9.7 L’acheteur peut éviter la résolution en payant, dans le délai du point 9.1, le montant arriéré avec les intérêts de retard et les frais. Après la résolution, l’acheteur peut conserver ou racheter le véhicule jusqu’à quinze jours après la restitution en payant en une fois la totalité du montant revenant au vendeur selon le point 9.5 ; dans ce cas, le contrat est réputé poursuivi et exécuté.'),
    p('9.8 En cas de faillite de l’acheteur, le vendeur exerce sans délai son action en revendication du véhicule auprès du curateur, conformément au Code de commerce. Aucune autorité publique n’établit le décompte entre les parties ; les litiges sont tranchés par le juge.'),
    p('9.9 Si la vente prend fin par la reprise du véhicule par le vendeur ou par une résiliation d’un commun accord, le vendeur l’indique sans délai dans le service RAHTIS. À partir de cette indication, aucune demande de paiement ni aucun rappel de paiement n’est plus établi via le service. Cette indication ne modifie pas les droits et obligations des parties ; le décompte selon le point 9.5 est établi entre les parties.'),

    h('10. Partage de données dans le service RAHTIS'),
    p('10.1 Les parties conviennent que, pendant la durée du contrat, le service RAHTIS affiche au vendeur le kilométrage, les données d’entretien, de défauts, d’inspection et de contrôle technique du véhicule, l’état des paiements et la position dans les limites du point 8. Les données relatives aux missions de transport et aux recettes du véhicule ne sont affichées au vendeur que sous forme de synthèse mensuelle et uniquement si l’acheteur l’a spécialement autorisé dans le service.'),
    p('10.2 Aivomaa Oy (RAHTIS) n’est pas partie au présent contrat. Elle met uniquement à la disposition des parties le calcul, les documents contractuels et de facturation, les rappels de paiement et les notifications. Elle n’accorde aucun financement, ne donne aucun cautionnement ni aucune garantie, ne reçoit aucun paiement, ne recouvre aucune créance et n’est pas responsable des obligations des parties. Les factures établies via le service sont émises au nom et pour le compte du vendeur. Aivomaa Oy ne fournit aucun conseil juridique ou fiscal. Elle traite des données à caractère personnel pour le compte des parties conformément aux conditions d’utilisation du service et au contrat de sous-traitance.'),

    h('11. Dispositions finales'),
    p('11.1 Le vendeur peut céder ses créances nées du présent contrat, avec la réserve de propriété, à un établissement de crédit ou à un professionnel du secteur financier. La cession est notifiée par écrit à l’acheteur (article 1690 du Code civil) ; après cette notification, l’acheteur ne peut plus payer valablement qu’au cessionnaire.'),
    p('11.2 Les notifications prévues par le présent contrat sont faites par écrit aux adresses e-mail mentionnées au point 1, sauf lorsque le présent contrat exige un envoi recommandé. Une notification par e-mail est réputée reçue le jour ouvrable suivant son envoi. Chaque partie communique sans délai toute modification de son adresse ou de son adresse e-mail.'),
    p('11.3 Le présent contrat est régi par le droit luxembourgeois. La Convention des Nations unies sur les contrats de vente internationale de marchandises (Vienne, 11 avril 1980) est exclue.'),
    p('11.4 Les litiges relèvent de la compétence exclusive des juridictions de l’arrondissement judiciaire du siège du vendeur. Le vendeur peut néanmoins demander des mesures provisoires ou conservatoires au juge du lieu où se trouve le véhicule.'),
    p('11.5 Toute modification du présent contrat est faite par écrit.'),
    p('11.6 Si une disposition du présent contrat est nulle, les autres dispositions restent applicables.'),
    p('11.7 Le contrat est signé avant la livraison du véhicule, soit à la main en deux exemplaires originaux, chaque partie recevant le sien, soit par les deux parties au moyen d’une signature électronique qualifiée, auquel cas chaque partie reçoit le document électronique signé.'),

    h('12. Signatures'),
    p(`Lieu et date : ${LONG_BLANK}`),
    { kind: 'sign', left: [`Vendeur : ${d.seller.name}`, 'nom, qualité'], right: [`Acheteur : ${d.buyer.name}`, 'nom, qualité'] },
    p('Annexes : 1. Plan de paiement · 2. Procès-verbal de livraison · 3. Facture visée au point 4.2 · 4. Contrat d’entretien · 5. Information sur la protection des données pour les conducteurs'),
  ];

  const annexes: ContractBlock[] = [
    { kind: 'annex', text: 'Annexe 1 – Plan de paiement' },
    { kind: 'meta', text: `Contrat n° ${d.number} · Véhicule ${d.vehicle.make}, VIN ${LONG_BLANK}` },
    {
      kind: 'table',
      head: ['N°', 'Échéance', 'Échéance (capital) EUR', 'Intérêts EUR (exonérés de TVA, art. 44 loi TVA)', 'À payer EUR', 'Solde après paiement EUR'],
      rows: [
        ['Acompte', 'avant la livraison', bare(d.price.downGross), '–', bare(d.price.downGross), bare(d.price.rest)],
        ...d.plan.map((r) => [String(r.n), r.due, bare(r.principal), bare(r.interest), bare(r.total), bare(r.balance)]),
      ],
      foot: ['Total', '', bare(d.price.gross), bare(d.planTotals.interest), bare(d.planTotals.all), ''],
    },
    p(`Les intérêts sont calculés pour un paiement conforme au plan (taux annuel ${d.ratePercent ?? '0'} %, jours réels / 365, à compter de la livraison le ${d.handover}). En cas de paiement anticipé ou tardif, ils varient conformément aux points 4.4 à 4.6.`),
    p(`Seuil du point 9.1 : ${pct} % du prix total à tempérament = ${eur(d.price.tenth)}.`),

    { kind: 'annex', text: 'Annexe 2 – Procès-verbal de livraison' },
    { kind: 'meta', text: `Contrat n° ${d.number} · Vendeur ${d.seller.name} · Acheteur ${d.buyer.name}` },
    kv('Véhicule', d.vehicle.make),
    kv('VIN', LONG_BLANK),
    kv('Numéro d’immatriculation de l’acheteur', BLANK),
    kv('Kilométrage à la livraison', `${BLANK} km`),
    kv('Heures de fonctionnement (le cas échéant)', BLANK),
    kv('Prochain contrôle technique périodique', DATE_BLANK),
    kv('Carburant / AdBlue', `${BLANK} / ${BLANK}`),
    kv('Pneus (profondeur de sculpture par essieu)', LONG_BLANK),
    kv('Accessoires remis', LONG_BLANK),
    kv('Nombre de clés', BLANK),
    kv('Documents remis à l’acheteur', `certificat d’immatriculation, carnet d’entretien, ${BLANK}`),
    kv('Documents conservés par le vendeur jusqu’au paiement intégral (point 5.3)', `( ) certificat de conformité  ( ) ${BLANK}`),
    kv('Défauts et dommages constatés', `${LONG_BLANK}, photos n° ${BLANK}`),
    kv('Dispositif de géolocalisation installé et testé', '( ) oui  ( ) non'),
    p(`Le véhicule a été livré à l’acheteur le ${DATE_BLANK} à __.__ heures, après la signature du contrat de vente n° ${d.number}, y compris la clause de réserve de propriété, par les deux parties et le paiement du montant exigible avant la livraison. L’acheteur confirme savoir que le véhicule reste la propriété du vendeur jusqu’au paiement intégral.`),
    p(`Lieu, date : ${LONG_BLANK}`),
    { kind: 'sign', left: [`Vendeur : ${d.seller.name}`, ''], right: [`Acheteur : ${d.buyer.name}`, ''] },
  ];

  return {
    title: `Contrat de vente à tempérament ${d.number}`,
    author: d.seller.name,
    footer: `Contrat ${d.number} · établi dans le service RAHTIS ; Aivomaa Oy n’est pas partie au contrat`,
    pages: [main, annexes],
  };
}
