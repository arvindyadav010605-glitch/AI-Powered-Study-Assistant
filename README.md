# AI-Powered Study Assistant 🧠

## Features
- Analyze learning patterns from mock scores (avg, weak areas, days to exam)
- Personalized study schedules (Pomodoro, daily hours based on complexity/days)
- AI-generated practice questions (MCQs with explanations)
- Study material recommendations (AI-suggested resources/links)

## Quick Start
1. Double-click `index.html` to open in browser (no install needed)
2. Edit `script.js`: Replace `YOUR_OPENAI_OR_GROQ_API_KEY_HERE` with key from [OpenAI](https://platform.openai.com/account/api-keys) or [Groq](https://console.groq.com/keys) (free tiers)
3. For Groq, set `AI_API_URL = 'https://api.groq.com/openai/v1/chat/completions'`
4. Add courses (name, exam date, complexity 1-10, mock scores), use buttons!

## Additional Features
- Delete courses
- Data persists in browser LocalStorage
- Fully responsive mobile-friendly
- Works without API (placeholders/fallbacks)

## Tech Stack
- Vanilla HTML5/CSS3/JS (no frameworks)
- LocalStorage
- OpenAI/Groq Chat API (GPT-3.5/Llama3)

## Demo Flow
1. Add course e.g. "Math101", date 1 month ahead, complexity 8, scores "70,65"
2. Analyze: See avg/weak
3. Schedule: Daily plan
4. Recommend/Questions: AI magic (with key)

## Support
Email: support@mentalhealthstudy.ai
Phone: +1 (555) STUDY-APP
Help: mentalhealthstudy.ai/help

Enjoy smarter studying! 🚀📚
