# Holidays Halt AI Progress - CLI Release Trends

A modern, interactive web application visualizing how holidays impact AI tool development. The app fetches real-time npm release data for Claude Code and OpenAI Codex, displaying release patterns over the past year with US federal holiday annotations.

## Features

- Real-time data fetching from npm public registry API
- Interactive Chart.js visualization with holiday annotations
- Toggle for including/excluding pre-release versions
- Responsive design with dark mode (default)
- Built with Next.js 16, TypeScript, and shadcn/ui
- Static export for zero-cost CDN deployment

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **UI Components**: shadcn/ui (Radix UI + Tailwind CSS)
- **Charts**: Chart.js + react-chartjs-2 + chartjs-plugin-annotation
- **Styling**: Tailwind CSS v4
- **Fonts**: Orbitron (display), Exo 2 (body)

## Local Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
# Build static site
npm run build

# Preview static build locally
npm run preview
```

The static files are exported to the `out/` directory.

## Deployment

### Cloudflare Pages

1. Push your code to GitHub
2. In Cloudflare dashboard, go to Pages > Create a project
3. Connect to your GitHub repository
4. Build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Root directory**: (leave empty)

Cloudflare Pages will automatically deploy when you push to your main branch.

### Other Static Hosting

The `out/` directory can be deployed to any static hosting service:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

## Data Sources

- **Claude Code**: `@anthropic-ai/claude-code` on npm
- **OpenAI Codex**: `@openai/codex` on npm
- **Holidays**: US Federal Holidays (OPM standards) for 2025

## Project Structure

```
/app
├── page.tsx          # Main page with data fetching
├── layout.tsx        # Root layout with fonts
└── globals.css       # Global styles + Tailwind
/components
├── ui/               # shadcn/ui components
└── ReleaseChart.tsx  # Chart component
/lib
├── npm-data.ts       # npm API utilities
└── holidays.ts       # US holiday constants
```

## Customization

### Changing Date Range

Edit `app/page.tsx`:

```typescript
const END_DATE = new Date('2026-01-05');
const START_DATE = new Date('2025-01-05');
```

### Adding More Packages

Edit `app/page.tsx`:

```typescript
const PACKAGES = [
  '@anthropic-ai/claude-code',
  '@openai/codex',
  '@your-package/here',
];
```

### Customizing Holidays

Edit `lib/holidays.ts` to add or modify holidays.

## License

MIT

## Credits

Built with [Next.js](https://nextjs.org), [Chart.js](https://www.chartjs.org), and [shadcn/ui](https://ui.shadcn.com).
