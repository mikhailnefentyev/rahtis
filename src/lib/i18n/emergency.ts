/**
 * Тексты аварийной страницы (src/app/global-error.tsx) на всех языках сайта.
 * Отдельно от словарей: когда падает корневой layout, грузить словарь нельзя —
 * страница обязана нарисоваться из того, что уже в бандле.
 */
export const EMERGENCY_TEXT = {
  fi: ['Palvelu ei juuri nyt vastaa', 'Kuljetusten tiedot ovat tallessa. Yritä hetken kuluttua uudelleen.', 'Yritä uudelleen'],
  en: ['The service is not responding right now', 'Your transport data is safe. Please try again in a moment.', 'Try again'],
  sv: ['Tjänsten svarar inte just nu', 'Uppgifterna om dina transporter är sparade. Försök igen om en stund.', 'Försök igen'],
  et: ['Teenus ei vasta praegu', 'Vedude andmed on alles. Proovi mõne aja pärast uuesti.', 'Proovi uuesti'],
  lv: ['Pakalpojums pašlaik neatbild', 'Pārvadājumu dati ir saglabāti. Lūdzu, mēģiniet vēlreiz pēc brīža.', 'Mēģināt vēlreiz'],
  lt: ['Paslauga šiuo metu neatsako', 'Pervežimų duomenys išsaugoti. Bandykite dar kartą po kelių minučių.', 'Bandyti dar kartą'],
  pl: ['Serwis w tej chwili nie odpowiada', 'Dane przewozów są bezpieczne. Spróbuj ponownie za chwilę.', 'Spróbuj ponownie'],
  de: ['Der Dienst antwortet gerade nicht', 'Ihre Transportdaten sind gesichert. Bitte versuchen Sie es gleich noch einmal.', 'Erneut versuchen'],
  ru: ['Сервис сейчас не отвечает', 'Данные о перевозках сохранены. Попробуйте ещё раз через минуту.', 'Повторить'],
  nl: ['De dienst reageert op dit moment niet', 'Je transportgegevens zijn veilig. Probeer het zo meteen opnieuw.', 'Opnieuw proberen'],
  fr: ['Le service ne répond pas pour le moment', 'Vos données de transport sont en sécurité. Réessayez dans un instant.', 'Réessayer'],
  ro: ['Serviciul nu răspunde momentan', 'Datele transporturilor sunt în siguranță. Încercați din nou peste câteva momente.', 'Încercați din nou'],
  cs: ['Služba teď neodpovídá', 'Údaje o vašich přepravách jsou v bezpečí. Zkuste to prosím za chvíli znovu.', 'Zkusit znovu'],
  es: ['El servicio no responde en este momento', 'Los datos de sus transportes están a salvo. Inténtelo de nuevo en unos instantes.', 'Reintentar'],
  it: ['Il servizio al momento non risponde', 'I dati dei vostri trasporti sono al sicuro. Riprovate tra qualche istante.', 'Riprova'],
  pt: ['O serviço não está a responder neste momento', 'Os dados dos seus transportes estão seguros. Tente novamente dentro de instantes.', 'Tentar novamente'],
  el: ['Η υπηρεσία δεν αποκρίνεται αυτή τη στιγμή', 'Τα δεδομένα των μεταφορών σας είναι ασφαλή. Δοκιμάστε ξανά σε λίγο.', 'Δοκιμάστε ξανά'],
  bg: ['Услугата не отговаря в момента', 'Данните за вашите превози са запазени. Опитайте отново след малко.', 'Опитайте отново'],
  hr: ['Usluga trenutačno ne odgovara', 'Podaci o vašim prijevozima su sigurni. Pokušajte ponovno za nekoliko trenutaka.', 'Pokušajte ponovno'],
  sl: ['Storitev se trenutno ne odziva', 'Podatki o vaših prevozih so varni. Poskusite znova čez nekaj trenutkov.', 'Poskusi znova'],
  sk: ['Služba momentálne neodpovedá', 'Údaje o vašich prepravách sú v bezpečí. Skúste to znova o chvíľu.', 'Skúsiť znova'],
  hu: ['A szolgáltatás jelenleg nem válaszol', 'A fuvarok adatai biztonságban vannak. Kérjük, próbálja újra néhány perc múlva.', 'Újrapróbálás'],
} as const;

export type EmergencyLang = keyof typeof EMERGENCY_TEXT;

/** Язык из адреса (/pl/…); без языка в адресе — финский. */
export function emergencyLang(): EmergencyLang {
  const first = typeof window === 'undefined' ? '' : window.location.pathname.split('/')[1];
  return first in EMERGENCY_TEXT ? (first as EmergencyLang) : 'fi';
}
