# Resume Tailor

A beautiful, modern single-page application for tailoring resumes to specific job descriptions. Built with Vite, React, TypeScript, and Tailwind CSS.

## Features

- 🎨 Modern UI with glassmorphism effects and animated grid background
- 📝 AI-powered resume parsing (simulated) from raw text
- ✏️ Fully editable structured resume data
- 💾 100% client-side with localStorage persistence
- 📊 Progress tracking across all steps
- 🎯 Experience level toggle (1-page vs 2-page resumes)

## Tech Stack

- **Vite** - Build tool and dev server
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Headless UI** - Accessible components
- **Heroicons** - Icon library
- **React Router** - Navigation

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

**Important: CORS Configuration**

The Anthropic API blocks direct browser requests due to CORS restrictions. This app uses a Vite proxy in development mode to handle CORS automatically. 

- **Development**: The Vite dev server proxy handles CORS automatically - no additional setup needed
- **Production**: For production builds, you'll need either:
  1. A CORS browser extension (like "CORS Unblock" or "Allow CORS")
  2. Your own backend proxy server
  3. Or deploy with a service that provides proxy functionality

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── AnimatedBackground.tsx  # Animated grid background
│   ├── Layout.tsx               # Main layout with sidebar
│   └── ProgressIndicator.tsx    # Step progress indicator
├── pages/
│   ├── Home.tsx                 # Dashboard/home page
│   ├── Step1.tsx                # Raw resume input & parsing
│   ├── Step2.tsx                # Job description input
│   ├── Step3.tsx                # Tailored resume preview
│   └── Step4.tsx                # PDF download
├── types/
│   └── resume.ts                # TypeScript types
├── utils/
│   ├── resumeParser.ts          # Resume parsing logic
│   └── storage.ts               # localStorage utilities
├── App.tsx                      # Main app component
├── main.tsx                     # Entry point
└── index.css                    # Global styles
```

## Usage

1. **Step 1**: Paste your raw resume text and click "Parse & Structure My Resume"
2. **Review & Edit**: Review the parsed data and edit as needed
3. **Set Experience Level**: Choose between entry-level (1 page) or mid-level (2 pages)
4. **Step 2**: Paste the job description (coming soon)
5. **Step 3**: Preview your tailored resume (coming soon)
6. **Step 4**: Download as PDF (coming soon)

## Data Persistence

All data is stored in browser localStorage:
- `userResumeData` - Complete structured resume data
- `currentStep` - Current step in the workflow

## Styling

- **Primary Gradient**: Indigo (#6366f1) to Purple (#a78bfa)
- **Font**: Inter (loaded from Google Fonts)
- **Effects**: Glassmorphism, soft shadows, rounded corners
- **Background**: Animated isometric dot grid

## License

MIT

