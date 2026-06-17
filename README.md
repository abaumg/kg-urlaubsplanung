# Urlaubsplanung

Eine einfache Web-App zur Planung von Urlaubs- und Verfügungstagen für Juni bis August.

## Funktionsweise

Wochentage im Zeitraum Juni–August können per Klick einem Typ zugewiesen werden:

- **Urlaubstag** – zählt gegen das konfigurierte Tageskontingent (Standard: 30)
- **Verfügungstag** – zählt gegen ein separates Kontingent (Standard: 16)

Ein weiterer Klick auf denselben Tag setzt ihn wieder zurück. Nicht planbare Tage (Feiertage, Ruhetage, reine Arbeitstage zu Beginn/Ende des Zeitraums) werden ausgegraut und können nicht angeklickt werden. Die aktuelle Planung wird automatisch im Browser gespeichert (`localStorage`).

## Konfiguration

Die einzige Datei, die jährlich angepasst werden muss, ist [`src/config.ts`](src/config.ts):

```typescript
export const CONFIG: AppConfig = {
  year: 2026,
  targetVacationDays: 30,
  targetAvailabilityDays: 16,
  excludedDays: [
    "2026-08-15", // Feiertag Mariä Himmelfahrt
    // weitere nicht planbare Tage ...
  ],
};
```

`excludedDays` nimmt alle Wochentage auf, die nicht planbar sein sollen – egal ob Feiertag, Ruhetag oder Arbeitstage außerhalb des eigentlichen Planungsfensters.

## Voraussetzungen

- [Node.js](https://nodejs.org/) ≥ 20 (empfohlen: Node 24)
- npm (wird mit Node.js mitgeliefert)

## Einrichtung

```bash
npm install
```

Husky-Hooks werden dabei automatisch eingerichtet (`prepare`-Skript).

## Lokale Entwicklung

```bash
npm run dev
```

Startet den Vite-Dev-Server unter `http://localhost:5173` mit Hot-Module-Replacement.

## Verfügbare Skripte

| Skript              | Beschreibung                                           |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Dev-Server starten                                     |
| `npm run build`     | Typen prüfen und Production-Bundle erstellen (`dist/`) |
| `npm run preview`   | Fertiges Build lokal vorschauen                        |
| `npm run typecheck` | Nur TypeScript-Typen prüfen (ohne Build)               |
| `npm run lint`      | ESLint über `src/` laufen lassen                       |
| `npm run format`    | Prettier über alle Dateien laufen lassen               |

## Deployment

Jeder Push auf `main` löst automatisch einen GitHub-Actions-Build aus, der das fertige Bundle auf GitHub Pages veröffentlicht (siehe [`.github/workflows/build.yml`](.github/workflows/build.yml)).
