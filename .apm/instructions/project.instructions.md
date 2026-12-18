---
description: Guidelines and instructions for the Bremerton Sports Center website project, including architecture, development workflows, CSS conventions, and deployment processes.
applyTo: "**"
---

## Architecture & Structure

- Static HTML pages in root directory (e.g., `index.html`, `soccer.html`, `cornhole.html`)
- CSS source files in `src/` with corresponding built files in `dist/`
- Assets (images, documents, fonts) in `assets/` directory
- Archive of old pages in `archive/` directory

## Key Development Workflows

### Environment Setup
```bash
nvm use 24.23.0  # Required Node.js version
npm ci
npm run build    # Builds all CSS files
npm run start    # Starts local dev server on port 3000
```

### Development
- Use the modern-web-guidance skill for best practices in developing web pages and javascript.
- When implementing a web page feature also consult the MDN MCP server for guidance.

### CSS Development
- For CSS layout and styling, opt to use TailwindCSS utility classes instead of writing custom CSS, unless a specific design requirement cannot be met with TailwindCSS.
- Each page has its own CSS file in `src/` directory
- Use `node scripts/build.mjs build [name-filter]` to build all CSS (or only files whose path matches the filter)
- Use `npm run watch` to watch and rebuild all stylesheets during development
- Common styles are in `src/common.css` and `src/fonts.css`

### TailwindCSS Conventions
- Custom colors defined: `black`, `orange`, `light-blue`, `dark-blue`
- Uses Inter font family as default sans-serif
- Container centered by default with 2rem padding
- Includes @tailwindcss/aspect-ratio and @tailwindcss/forms plugins

### Deployment
- Automatically deploys to Netlify on main branch updates
- URL redirects configured in `netlify.toml`
- Example: `/menu` → `/assets/docs/menu/bremerton-sports-center-concession-stand-menu.pdf`

## Common Operations
1. Adding a new page:
   - Create HTML file in root directory
   - Create CSS file in `src/`
   - Add build/watch scripts to `package.json`
   - Update build script to include new page

2. Updating content:
   - HTML files contain page-specific content
   - Common elements should be updated across all relevant pages
   - PDF documents stored in `assets/docs/` by category

## Tips
- Check `page-template.html` for base page structure
- Use `container` class for consistent page width
- Keep image assets organized in topic-specific folders under `assets/images/`
- Update both the main build script and individual page script when adding new CSS files
