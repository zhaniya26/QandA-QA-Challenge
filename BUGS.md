# Gefundene Fehler

## BUG-1: Antworten werden alphabetisch sortiert

**Anforderung:** Alle Antworten werden in der eingegebenen Reihenfolge angezeigt.

**Schritte:**
1. Frage „Wie läuft ein Arztbesuch ab?“ eingeben
2. Antworten eingeben: Anmeldung, Untersuchung, Befundbesprechung (je eine Zeile)
3. Auf „Frage speichern“ klicken
4. Dieselbe Frage unter „Gesuchte Frage“ eingeben und auf „Antworten anzeigen“ klicken

**Erwartet:** Anmeldung, Untersuchung, Befundbesprechung
**Tatsächlich:** Anmeldung, Befundbesprechung, Untersuchung

**Schweregrad:** Hoch, weil Abläufe falsch dargestellt werden
**Ursache:** `OrderBy(a => a)` in `backend/QandA.Api/Program.cs`, Zeile 14
**Test:** `frontend/tests/answer-order.spec.ts`

## BUG-2: Groß- und Kleinschreibung wird ignoriert

**Anforderung:** Eine gestellte Frage muss exakt mit einer gespeicherten Frage übereinstimmen.

**Schritte:**
1. Frage „Wann ist die Ordination geöffnet?“ mit der Antwort „Montag bis Freitag“ speichern
2. Unter „Gesuchte Frage“ eingeben: „wann ist die ordination geöffnet?“
3. Auf „Antworten anzeigen“ klicken

**Erwartet:** Die Antwort auf die Frage nach dem Leben, dem Universum und dem ganzen Rest ist 42.
**Tatsächlich:** Montag bis Freitag

**Weitere Folge:** Die kleingeschriebene Frage lässt sich nicht zusätzlich speichern (`409`).

**Schweregrad:** Hoch, weil eine ausdrückliche Anforderung verletzt ist
**Ursache:** `StringComparer.OrdinalIgnoreCase` in `backend/QandA.Api/Program.cs`, Zeile 3
**Test:** `frontend/tests/exact-match.spec.ts`

