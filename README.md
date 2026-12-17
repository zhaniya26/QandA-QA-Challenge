# Fragen und Antworten – QA-Coding-Challenge

Unser Team hat eine kleine Kundenanwendung entwickelt. Ein Entwickler vermutet, dass sich Teile der Anwendung nicht wie ursprünglich gewünscht verhalten. Du übernimmst die Rolle im QA-Team und prüfst ihre Qualität. Die bestehende Lösung besteht aus einem C#-/ASP.NET-Core-Backend und einem React-Frontend. Die automatisierten Tests verwenden TypeScript und Playwright.

## Ursprüngliche Kundenanforderung

Die Anwendung soll es ermöglichen, eine Frage mit einer oder mehreren Antworten zu hinterlegen und gespeicherte Fragen zu stellen:

- Eine Frage und jede einzelne Antwort dürfen jeweils höchstens 255 Zeichen lang sein.
- Zu jeder Frage gehört mindestens eine Antwort; die Anzahl der Antworten ist nicht begrenzt.
- Eine gestellte Frage muss **exakt** mit einer gespeicherten Frage übereinstimmen – keine unscharfe Suche.
- Bei einer gespeicherten Frage werden alle Antworten in der eingegebenen Reihenfolge angezeigt, jeweils in einer eigenen Zeile.
- Bei einer unbekannten Frage erscheint genau: `Die Antwort auf die Frage nach dem Leben, dem Universum und dem ganzen Rest ist 42.`
- Über die Browseroberfläche können Fragen sowohl hinzugefügt als auch gestellt werden.

## Deine Aufgabe

1. Erstelle für deine Änderungen einen Branch oder Fork dieses Starters.
2. Vergleiche die bestehende Implementierung und die vorhandenen Tests mit der Kundenanforderung.
3. Erweitere die TypeScript-/Playwright-Tests um aussagekräftige Szenarien auf UI- und/oder API-Ebene. Fehlgeschlagene Tests sollen reproduzierbar sein und zeigen, welche Anforderung verletzt wird.
4. Dokumentiere gefundene Fehler mit Schritten zur Reproduktion sowie erwartetem und tatsächlichem Verhalten. Fehler zu beheben ist optional; aussagekräftige Tests und eine klare Fehlerbeschreibung stehen im Vordergrund.
5. Stelle deine Änderungen in einem Git-Repository bereit und beschreibe kurz deine Teststrategie sowie die Befehle zum Ausführen der Tests.

Du kannst die Werkzeuge verwenden, mit denen du üblicherweise arbeitest. Konzentriere dich auf die QA-Aufgabe; du musst keine neue Anwendung entwickeln.

## Lokal starten

Voraussetzungen: .NET SDK 10, Node.js ab Version 22 und npm.

```text
cd backend\QandA.Api
dotnet run --urls http://127.0.0.1:5180
```

In einem zweiten Terminal:

```text
cd frontend
npm ci
npm run dev
```

Öffne http://127.0.0.1:5173. Vite leitet Anfragen an `/api` an das Backend weiter. Die Daten werden nur im Arbeitsspeicher gehalten und gehen bei einem Neustart des Backends verloren.

So startest du die vorhandenen Tests (die Playwright-Konfiguration startet beide Server automatisch):

```text
cd frontend
npm ci
npx playwright install chromium
npm run test:e2e
```

Hinweis: Scheitert `npx playwright install chromium` in einem Firmennetz mit `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`, hilft es, vorher die Zertifikate des Betriebssystems zu aktivieren:

```text
$env:NODE_OPTIONS='--use-system-ca'   # PowerShell
export NODE_OPTIONS=--use-system-ca   # bash
```

Die API akzeptiert `POST /api/questions` mit JSON `{ "question": "...", "answers": ["..."] }`; `GET /api/questions?question=...` gibt JSON `{ "answers": ["..."] }` zurück. Bereits gespeicherte Fragen können nicht erneut hinzugefügt werden (`409`); unvollständige Anfragen liefern `400`. Die Browseroberfläche verwendet dieselben Endpunkte. Die vorhandenen Tests bilden nur einen Einstieg und decken die Anforderungen nicht vollständig ab.

## QA-Ergebnis

### Teststrategie

Testbasis ist die Kundenanforderung. Für jeden Punkt habe ich geprüft, ob die Anwendung ihn erfüllt und ob die vorhandenen Tests ihn abdecken. Dabei fiel eine Lücke in den Testdaten auf: Der mitgelieferte Test speichert „Nudeln“ und „Pizza“, also zufällig in alphabetischer Reihenfolge. Er bleibt grün, obwohl die Anwendung die Antworten falsch sortiert (False Negative).

Priorisiert habe ich risikobasiert: zuerst die ausdrücklichen Anforderungen, danach Fehler, durch die im Praxisalltag falsche Informationen angezeigt werden könnten.

**Testentwurf**

- **Äquivalenzklassen:** Gespeicherte und unbekannte Fragen sowie gültige und ungültige Eingaben werden jeweils mit einem typischen Vertreter getestet.
- **Grenzwertanalyse:** Die maximale Länge prüfe ich mit 255 und 256 Zeichen, getrennt für Fragen und Antworten. Ein Wert wie 300 würde nicht zeigen, ob die Grenze an der richtigen Stelle liegt.
- **Negativtests:** Eine fehlende Antwort, eine doppelte Frage und zu lange Texte müssen abgelehnt werden.
- **Error Guessing:** Zusätzlich habe ich typische Schwachstellen von Webanwendungen untersucht: Race Conditions bei langsamem Netz, einen Backend-Ausfall, einen Doppelklick beim Speichern und HTML-Injection.

**Testebenen**

Validierungsregeln teste ich auf API-Ebene, weil diese Tests schneller und stabiler sind und sich Fehler leichter eingrenzen lassen. Das Verhalten aus Sicht der Benutzer:innen prüfen End-to-End-Tests im Browser. Von den 15 neuen Tests laufen 9 über die Oberfläche und 6 über die API. Verzögerte Antworten und den Backend-Ausfall simuliere ich durch Request-Interception in Playwright, damit die Fehler reproduzierbar sind.

**Testdaten**

Jeder neue Test, der Daten speichert, verwendet eine eindeutige Frage und legt seine Daten selbst an. Dadurch sind die Tests voneinander unabhängig und wiederholbar. Alle Daten sind erfunden.

**Nicht abgedeckt**

Nicht durchgeführt habe ich Last- und Stresstests sowie Cross-Browser-Tests in Firefox und Safari. Vor einem produktiven Einsatz wäre außerdem die Zugriffskontrolle zu klären, da es derzeit keine Anmeldung gibt.

### Ergebnis

Von 17 Tests sind 10 erfolgreich. 7 schlagen absichtlich fehl, weil sie die gefundenen Fehler zeigen:

| Fehler | Testdatei | Fehlgeschlagene Tests |
|---|---|---|
| BUG-1: Antworten werden alphabetisch sortiert | `answer-order.spec.ts` | 1 |
| BUG-2: Groß- und Kleinschreibung wird ignoriert | `exact-match.spec.ts` | 1 |
| BUG-3: Zu lange Fragen und Antworten werden gespeichert | `max-length.spec.ts` | 2 |
| BUG-4: Verspätete Antwort überschreibt die aktuelle Anzeige | `late-response.spec.ts` | 1 |
| BUG-5: Unverständliche Meldung bei nicht erreichbarem Backend | `error-message.spec.ts` | 1 |
| BUG-6: Doppelklick beim Speichern zeigt Erfolg und Fehler gleichzeitig | `save-question.spec.ts` | 1 |

BUG-1 bis BUG-3 verletzen ausdrückliche Anforderungen. Details stehen in [BUGS.md](BUGS.md). Die Fehler wurden nicht behoben.

### Tests ausführen

```text
cd frontend
npm ci
npx playwright install chromium
npm run test:e2e
```

Nur eine Testdatei starten, z. B. für BUG-1: `npx playwright test answer-order`

### Annahmen und Hinweise

- Für zu lange Texte nennt die Anforderung keinen Statuscode. Die Tests erwarten `400`, wie bei unvollständigen Anfragen.
- Der Backend-Pfad in `playwright.config.ts` wurde angepasst, damit die Tests auch unter macOS und Linux starten.
- Vor dem Testlauf ein separat gestartetes Backend beenden. Der mitgelieferte Test in `questions.spec.ts` speichert immer dieselbe Frage und schlägt sonst beim zweiten Lauf fehl.