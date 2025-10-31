# Starbucks Partner Tips Portal

A lightweight internal website for Starbucks Corporation that helps baristas and managers upload weekly reports, verify partner hours, and calculate equitable tip distributions. Built with React + Vite + TypeScript, optimized for browser-based operation and Repl.it deployment.

## Features

- **HashRouter-based Vite + React + TypeScript SPA** ready for GitHub Pages or Repl.it hosting
- **Client-side PDF parsing** via `pdfjs-dist`, editable table, and CSV import fallback
- **Azure Document Intelligence SDK integration** with environment variable support and graceful mock fallback
- **Optional Azure proxy** support for server-side credential management
- **Tip calculator** with distributed rounding that guarantees totals balance to the cent
- **LocalStorage persistence** for partners, settings, and the latest calculation
- **CSV and print-friendly exports** for handouts
- **Accessibility-focused design** with WCAG 2.2 targets—keyboard navigation, labels, contrast
- **Starbucks-inspired theming** with primary color `#00704A` (green)

## Privacy Statement

**This tool processes documents via Microsoft Azure Document Intelligence for text extraction only. No training occurs on user data.** Data is handled transiently for session-based calculation. All processing happens on-demand and no data is retained for training purposes.

## Getting Started

### Local Development

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173` (or the port Vite assigns).

### Repl.it Setup

This project is optimized for Repl.it deployment with a flat file structure and npm-based scripts.

1. **Fork or import this repository** into Repl.it
2. **Install dependencies**: Repl.it will auto-install, or run `npm install` in the Shell
3. **Set environment variables** (optional, for Azure SDK):
   - Go to the **Secrets** tab (🔒 icon) in Repl.it
   - Add these secrets:
     - `VITE_AZURE_DOCUMENT_INTELLIGENCE_KEY` - Your Azure Document Intelligence API key
     - `VITE_AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT` - Your Azure Document Intelligence endpoint URL
4. **Run the app**: Click the **Run** button or run `npm run dev` in the Shell
5. **Access the app**: Repl.it will provide a URL in the format `https://your-repl-name.your-username.repl.co`

**Note**: If environment variables are not set, the app will use mock data for Azure parsing. This allows the app to run fully without Azure credentials.

### Building for GitHub Pages

1. Update the `base` option in `vite.config.ts` to match your repository name, e.g. `'/starbucks-tips-portal/'`.
2. Push to `main`. The included GitHub Actions workflow builds and deploys the static files to the `gh-pages` branch.
3. Enable GitHub Pages to serve from the `gh-pages` branch.

> ℹ️ The router uses `HashRouter` so deep links continue to work on GitHub Pages without additional rewrite rules.

## Azure Document Intelligence Setup

The app supports two methods for Azure Document Intelligence parsing:

### Method 1: Direct SDK Integration (Recommended for Repl.it)

1. **Get Azure credentials**:
   - Create an Azure Document Intelligence resource in the Azure Portal
   - Copy your API key and endpoint URL

2. **Set environment variables**:
   - **Local development**: Create a `.env` file in the project root:
     ```
     VITE_AZURE_DOCUMENT_INTELLIGENCE_KEY=your-api-key-here
     VITE_AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT=https://your-resource.cognitiveservices.azure.com/
     ```
   - **Repl.it**: Use the Secrets tab (see Repl.it Setup above)
   - **GitHub Pages**: Note that client-side environment variables are embedded at build time, so use a proxy approach for production

3. **Use in the app**: The "Parse with Azure SDK" button will appear automatically when credentials are detected

### Method 2: Proxy Server (Recommended for Production)

The app never embeds secrets in client-side code. For production deployments, use a proxy:

1. Deploy a serverless function (Azure Functions, Cloudflare Workers, etc.) that accepts a `multipart/form-data` upload named `file`.
2. Forward the file to Azure Document Intelligence with your credentials and return the normalized payload:

   ```json
   {
     "partners": [{ "name": "Alex Johnson", "hours": 32.5 }],
     "meta": { "source": "azure-document-intelligence" }
   }
   ```

3. In **Settings**, paste your proxy URL into the **Azure proxy URL** field.
4. Choose "Parse with Azure (via proxy)" on the Upload screen.

If no proxy URL is set and no SDK credentials are available, parsing happens locally in the browser using `pdfjs-dist`.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_AZURE_DOCUMENT_INTELLIGENCE_KEY` | Azure Document Intelligence API key | No (uses mock if missing) |
| `VITE_AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT` | Azure Document Intelligence endpoint URL | No (uses mock if missing) |

**Note**: All Vite environment variables must be prefixed with `VITE_` to be exposed to the client.

## Testing

Run unit tests with Vitest:

```bash
npm test
```

Run tests in watch mode:

```bash
npm test -- --watch
```

Run tests with UI:

```bash
npm run test:ui
```

### Test Coverage

- `src/lib/tips.ts` - Tip calculation logic with proportional distribution
- `src/lib/round.ts` - Distributed rounding algorithm that preserves totals

Tests verify:
- Proportional share calculations
- Distributed rounding preserves grand totals
- Edge cases (zero hours, negative values, NaN handling)

## Project Structure

```
├── src/
│   ├── components/          # React components (DataTable, FileDrop, RoleGate, etc.)
│   ├── lib/                 # Core logic (tips, rounding, parsing, Azure SDK)
│   │   └── __tests__/       # Unit tests
│   ├── pages/               # Page components (Home, Upload, Calculate, etc.)
│   ├── App.tsx              # Main app component with routing
│   ├── router.tsx           # Route definitions
│   ├── styles.css           # Global styles
│   └── main.tsx             # Entry point
├── public/                  # Static assets
├── vitest.config.ts         # Vitest configuration
├── vite.config.ts           # Vite configuration
└── package.json             # Dependencies and scripts
```

## Key User Flows

### Barista
1. Log in (mock role select) → Upload PDF time report → Review extracted hours → See personal tip breakdown

### Manager
1. Upload store weekly report → Review/adjust partner hours → Enter total tips → Calculate distribution → Export CSV/PDF

### District
1. View store roll-ups (mock data) → Spot anomalies → Download summaries

## Accessibility

- **Keyboard navigation**: All interactive elements are keyboard accessible
- **ARIA labels**: Proper labels and roles for screen readers
- **High contrast**: Starbucks green (`#00704A`) meets WCAG contrast requirements
- **Focus indicators**: Visible focus outlines for keyboard users
- **Semantic HTML**: Proper heading hierarchy and form labels

## Acceptance Criteria

✅ Upload → Parse → Review → Calculate flow works in < 2 minutes with mock data  
✅ Results CSV exports correctly; totals match after rounding  
✅ Privacy banner visible on all main screens  
✅ Keyboard-only navigation verified on upload table and calculate screen  
✅ Unit tests: pass for `tips.ts` and `round.ts` (Vitest)  
✅ `README.md` explains **no training**, Azure usage, setup, a11y, and full Repl.it environment setup  

## License

MIT
