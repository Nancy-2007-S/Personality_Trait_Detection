<div align="center">
  <h1>MBTI Personality Trait Classifier</h1>
  <p>
    
https://github.com/user-attachments/assets/fa62eadf-9c81-49df-a419-e4e123e6fc81
    
  </p>
</div>

## Features

- **Real Machine Learning Inference**: Uses an actual Logistic Regression model utilizing a sublinear TF-IDF + lexicon fusion approach, tested rigorously on the Kaggle MBTI dataset.
- **Leakage-Checked Foundation**: We discovered that 94.7% of raw dataset posts mention an MBTI type name outright. InsightEngine stripped these mentions to ensure realistic, honest baseline metrics.
- **Client-Side Execution**: Designed for absolute privacy. The trained weights are loaded once upon accessing the site, and every single prediction is securely computed locally within your browser context.
- **Multi-channel Features**: Evaluates TF-IDF word patterns alongside hand-curated psycholinguistic categories like causation, certainty, tentativeness, emotion, and social language.
- **Responsive Design Structure**

## Quick Start

Modern web browsers routinely block asynchronous requests (`fetch()`) for local files opened directly via `file://...`. Therefore, you need a lightweight local web server to execute inferences successfully. 

Since Python is included securely on most systems, simply invoke its built-in server:

```bash
# Navigate to the site directory
cd insightengine-site

# Start a local Python HTTP server
python3 -m http.server 8000
```
Then, open **[http://localhost:8000/index.html](http://localhost:8000/index.html)** in your browser!

> **Note**: Alternative static servers function equally well, such as `npx serve`, VS Code's "Live Server" extension, or PHP's built-in server. To deploy for production, upload the `insightengine-site` folder directly to static cloud hosts like GitHub Pages, Netlify, or Vercel.

## Scientific Foundation & Methodology

This project prioritizes scientific honesty over inflated marketing metrics commonly found in simple demonstration pieces.

### What's Real
- **The Core Model**: The active neural weights in `data/model_export.json` inherently come from training a Logistic Regression model on **8,675 individual cases** from the Kaggle MBTI dataset.
- **Honest Accuracy Validation**: Accuracy was measured strictly on a held-out test set, iterating deliberately to maximize pure predictive power over data leakage. Reproducible through `personality_project/src/real_run.py`.
  - **I/E** (Introversion/Extroversion): `71.5%`
  - **S/N** (Sensing/Intuition): `71.1%`
  - **T/F** (Thinking/Feeling): `80.8%`
  - **J/P** (Judging/Perceiving): `71.4%`

### What's Pending (Not Built Yet)
- Big Five (OCEAN) predictive extensions.
- Universal user account systems or heavy document upload parsers. User history and state are securely preserved inside the browser's `localStorage` directly (client-only).

## 📂 Folder Structure

```graphql
insightengine-site/
├── index.html             # The application landing and methodology hub
├── pages/
│   ├── analyze.html          # Live text ingestion, real-time ML inference & analysis dashboard
│   └── history.html          # User's analytical archives (driven by localStorage)
├── css/
│   └── styles.css            # System-wide design tokens, breakpoints, and dynamic animations
├── js/
│   ├── model.js              # The core true-ML browser Inference Engine
│   ├── analyze.js            # Interactivity handling for the analyze functionalities
│   ├── history.js            # Archival data mapping scripts for the history page
│   ├── store.js              # Reliable localStorage persistence encapsulation logic
│   └── main.js               # Common structural code, navbar logic, and visual scroll-reveals
└── data/
    └── model_export.json     # The ACTUALLY TRADED model configuration JSON blob (TF-IDF vocab, 
                                IDF weights, psycholinguistic lexicon variables, and LR coefficients)
```

<div align="center">
  <p><i>Crafted with precision for honest machine learning demonstrations.</i></p>
</div>
