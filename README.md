# AI Agent CLI Tool

A conversational CLI agent that accepts natural language instructions to clone the Scaler Academy website. It generates functional HTML, CSS, and JavaScript files and opens the result in a browser.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

## Usage

Run the agent with:
```bash
npm start
```

When prompted, you can ask the agent to "Clone the Scaler Academy website". The agent will create a folder named `scaler_clone` with the necessary files and open them in your browser.

## Assignment Details
This tool implements the following required features:
- A CLI interface that runs in the terminal
- Agent loop utilizing THINK and ACTION steps to reason through the task
- Final output resembling the Scaler website with Header, Hero Section, and Footer
- Outputs are real functional files that are loaded in a browser
