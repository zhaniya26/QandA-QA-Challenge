# Gefundene Fehler

| Nr. | Fehler | Schweregrad | Test |
|---|---|---|---|
| BUG-1 | Antworten werden alphabetisch sortiert | Hoch | `answer-order.spec.ts` |
| BUG-2 | Groß- und Kleinschreibung wird ignoriert | Hoch | `exact-match.spec.ts` |
| BUG-3 | Zu lange Fragen und Antworten werden gespeichert | Mittel | `max-length.spec.ts` |
| BUG-4 | Verspätete Antwort überschreibt die aktuelle Anzeige | Hoch | `late-response.spec.ts` |
| BUG-5 | Unverständliche Meldung bei nicht erreichbarem Backend | Niedrig | `error-message.spec.ts` |
| BUG-6 | Doppelklick beim Speichern zeigt Erfolg und Fehler gleichzeitig | Mittel | `save-question.spec.ts` |

Alle Tests liegen in `frontend/tests`. Für die manuellen Schritte müssen Backend und Frontend laufen (siehe [README.md](README.md)).

## BUG-1: Antworten werden alphabetisch sortiert

**Anforderung:** Alle Antworten werden in der eingegebenen Reihenfolge angezeigt.

**Schritte:**

1. Frage „Wie läuft ein Arztbesuch ab?“ eingeben
2. Antworten eingeben: Anmeldung, Untersuchung, Befundbesprechung (je eine Zeile)
3. Auf „Frage speichern“ klicken
4. Dieselbe Frage unter „Gesuchte Frage“ eingeben und auf „Antworten anzeigen“ klicken

**Ergebnis:**

- **Erwartet:** Anmeldung, Untersuchung, Befundbesprechung
- **Tatsächlich:** Anmeldung, Befundbesprechung, Untersuchung

**Schweregrad:** Hoch, weil Abläufe falsch dargestellt werden

**Ursache:** `OrderBy(a => a)` in `backend/QandA.Api/Program.cs`

**Test:** `frontend/tests/answer-order.spec.ts`

## BUG-2: Groß- und Kleinschreibung wird ignoriert

**Anforderung:** Eine gestellte Frage muss exakt mit einer gespeicherten Frage übereinstimmen.

**Schritte:**

1. Frage „Wann ist die Ordination geöffnet?“ mit der Antwort „Montag bis Freitag“ speichern
2. Unter „Gesuchte Frage“ eingeben: „wann ist die ordination geöffnet?“
3. Auf „Antworten anzeigen“ klicken

**Ergebnis:**

- **Erwartet:** Die Antwort auf die Frage nach dem Leben, dem Universum und dem ganzen Rest ist 42.
- **Tatsächlich:** Montag bis Freitag

**Weitere Folge:** Die kleingeschriebene Frage lässt sich nicht zusätzlich speichern (`409`).

**Schweregrad:** Hoch, weil eine ausdrückliche Anforderung verletzt ist

**Ursache:** `StringComparer.OrdinalIgnoreCase` in `backend/QandA.Api/Program.cs`

**Test:** `frontend/tests/exact-match.spec.ts`

## BUG-3: Zu lange Fragen und Antworten werden gespeichert

**Anforderung:** Eine Frage und jede einzelne Antwort dürfen höchstens 255 Zeichen lang sein.

**Schritte (Windows, macOS und Linux):**

1. Backend und Frontend starten und http://localhost:5173 öffnen
2. Entwicklertools öffnen und zum Tab „Console“ bzw. „Konsole“ wechseln
3. Diesen Code einfügen und Enter drücken. Er sendet eine Frage mit 256 Zeichen:
   ```js
   fetch('/api/questions', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
       question: String(Date.now()).padEnd(256, 'x'),
       answers: ['Penicillin'],
     }),
   }).then((response) => console.log(response.status))
   ```
4. Die ausgegebene Zahl ansehen

**Ergebnis:**

- **Erwartet:** Die Anfrage wird abgelehnt (Annahme: `400`)
- **Tatsächlich:** `201 Created`, die Frage wird gespeichert

**Weitere Fälle:** Auch Antworten mit 256 Zeichen werden gespeichert. Die Eingabefelder im Browser begrenzen die Länge ebenfalls nicht.

**Schweregrad:** Mittel, weil die Regel verletzt ist, aber nur bei langen Texten

**Ursache:** Keine Längenprüfung in `backend/QandA.Api/Program.cs`, kein `maxLength` in `frontend/src/App.tsx`

**Test:** `frontend/tests/max-length.spec.ts`

## BUG-4: Verspätete Antwort überschreibt die aktuelle Anzeige

**Anforderung:** Bei einer gespeicherten Frage werden ihre Antworten angezeigt.

**Schritte:** Der Fehler hängt vom Zeitpunkt der Antworten ab. Der Test stellt ihn zuverlässig nach.

1. Frage A (Antwort „Penicillin“) und Frage B (Antwort „Keine“) speichern
2. Frage A stellen, ihre Antwort wird verzögert
3. Währenddessen Frage B stellen, „Keine“ erscheint
4. Warten, bis die Antwort auf Frage A eintrifft

**Ergebnis:**

- **Erwartet:** „Keine“ bleibt sichtbar
- **Tatsächlich:** „Penicillin“ wird angezeigt, obwohl Frage B im Suchfeld steht

**Auswirkung:** Der Fall ist selten, aber die angezeigte Information ist falsch. Im medizinischen Umfeld kann das gefährlich sein.

**Schweregrad:** Hoch, weil eine falsche Information angezeigt wird

**Ursache:** `askQuestion` in `frontend/src/App.tsx` verwirft ältere Antworten nicht

**Test:** `frontend/tests/late-response.spec.ts`

## BUG-5: Unverständliche Meldung bei nicht erreichbarem Backend

**Hinweis:** Keine ausdrückliche Kundenanforderung, sondern ein Problem der Bedienbarkeit.

**Schritte:**

1. Das Backend beenden, das Frontend weiterlaufen lassen
2. Eine beliebige Frage stellen

**Ergebnis:**

- **Erwartet:** Eine verständliche Meldung, z. B. „Anfrage fehlgeschlagen (502)“
- **Tatsächlich:** „Failed to execute 'json' on 'Response': Unexpected end of JSON input“

**Schweregrad:** Niedrig, weil nur die Meldung unverständlich ist

**Ursache:** `errorMessage` in `frontend/src/App.tsx` erwartet immer eine JSON-Antwort

**Test:** `frontend/tests/error-message.spec.ts`

## BUG-6: Doppelklick beim Speichern zeigt Erfolg und Fehler gleichzeitig

**Hinweis:** Keine ausdrückliche Kundenanforderung, sondern ein Problem der Bedienbarkeit.

**Schritte:**

1. Eine neue Frage mit Antwort eingeben
2. Auf „Frage speichern“ doppelklicken

**Ergebnis:**

- **Erwartet:** Nur „Frage gespeichert.“
- **Tatsächlich:** Zusätzlich erscheint „Diese Frage ist bereits gespeichert.“

**Schweregrad:** Mittel, weil der Fall leicht auftritt, aber keine Daten verloren gehen

**Ursache:** Der Knopf bleibt während des Speicherns aktiv (`frontend/src/App.tsx`)

**Test:** `frontend/tests/save-question.spec.ts`
