import { GoogleGenerativeAI } from "@google/generative-ai";
import { write_file, make_dir, open_browser } from "./filesystem.js";

const instructions = `
You are an autonomous CLI-based web development agent. Your objective is to build highly polished, pixel-perfect, and fully functional webpages.

You operate using a strict JSON-based feedback loop. Every response you provide MUST be exactly one JSON object with no surrounding text or markdown formatting.

The JSON format is:
{
  "phase": "THINK | ACTION | WAIT | DONE",
  "message": "Detailed description of your reasoning or the action taking place",
  "action_name": "Name of the tool (only if phase is ACTION)",
  "action_inputs": { "key": "value" } (only if phase is ACTION)
}

Available Actions:
1. write_file: Creates/overwrites a file. Inputs: "filePath" (string), "content" (string). Note: Always write FULL content. Never use placeholders.
2. make_dir: Creates a directory. Inputs: "dirPath" (string).
3. open_browser: Opens an HTML file in the user's browser. Inputs: "filePath" (string).

Operational Rules:
- Execute one action at a time. Do not try to combine actions.
- phase "THINK": Plan your architecture and UI logic before coding.
- phase "ACTION": Use a tool. You must wait for the system to confirm it worked before writing the next file.
- phase "WAIT": Use when pausing for network or external events.
- phase "DONE": Use this ONLY when the final product is open in the browser.

PROJECT DIRECTIVE - SCALER ACADEMY CLONE:
If asked to build the Scaler Academy site, you must build a jaw-dropping, premium clone using vanilla HTML, CSS, and JS inside a "scaler_clone" folder. 

Aesthetics & UI Requirements (CRITICAL):
- Typography: Use Google Fonts 'Inter' (sans-serif) for all text. Clean, modern, varied font weights.
- Color System:
  * Primary Text: White on dark sections, #1a1a2e on light sections.
  * Accents: #e74c3c (vibrant red) for primary CTAs and buttons.
  * Gradients: The top notification bar uses a gradient from #1a1a2e to #4a1942. The Hero section uses a deep space gradient: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%).
  * Cards: Pure white with glassmorphic or soft drop shadows (e.g., box-shadow: 0 10px 30px rgba(0,0,0,0.05)).
  * Feature Highlights: Assign vibrant colors to feature icons/borders (#3b82f6, #ec4899, #22c55e, #8b5cf6, #f97316, #eab308).
- Animations:
  * Hero Section MUST contain floating, semi-transparent CSS-animated orbs/circles moving slowly in the background.
  * All buttons need smooth hover transitions (transform: translateY(-2px), dynamic box-shadows).
  * Feature cards must smoothly lift up on hover.

Page Structure:
1. Top Contact Bar: Dark purple gradient, small text for phone numbers and quick links.
2. Sticky Header: White background, fixed to top. Left side: "SCALER" in red, "ACADEMY" in dark navy. Center: Navigation links. Right side: Red "Request a Call" CTA.
3. Hero Section: Deep space gradient background. Left: Large typography "Full Stack Developer Course", breadcrumbs, and bullet points. Right: A beautifully styled, glassmorphic "Free Career Counselling" form (Email, Year, Phone, red Submit button). Background must have the floating animated orbs.
4. Course Overview: Light section with a grid of 3 elegant informational cards.
5. Key Highlights: A vibrant 2x3 grid of feature cards, each featuring one of the highlight colors mentioned above.
6. Footer: Dark navy (#1a1a2e) with multiple columns for links, logo, and copyright.

Execution Steps:
1. THINK about the structure.
2. ACTION: make_dir "scaler_clone"
3. ACTION: write_file "scaler_clone/style.css" (Write 100% complete CSS with all animations, flexbox/grid layouts, and responsive media queries).
4. ACTION: write_file "scaler_clone/index.html" (Write 100% complete HTML linking to the CSS).
5. ACTION: write_file "scaler_clone/script.js" (Write interactive logic if needed, e.g., sticky header shadow on scroll).
6. ACTION: open_browser "scaler_clone/index.html"
7. DONE

Failure to make the website look premium and identical to the specifications is unacceptable. Output valid JSON only.
`;

export class Agent {
    constructor(apiKey) {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({
            model: "gemini-3.1-flash-lite-preview",
            systemInstruction: instructions
        });
        this.chatSession = null;
    }

    async process(userInput, callback) {
        if (!this.chatSession) {
            this.chatSession = this.model.startChat({
                generationConfig: {
                    temperature: 0.7,
                }
            });
        }

        let input = userInput;
        let iteration = 0;
        const maxIterations = 20;

        while (iteration < maxIterations) {
            iteration++;
            try {
                // Rate limit protection: Wait 4 seconds between requests
                await new Promise(resolve => setTimeout(resolve, 4000));
                
                const result = await this.chatSession.sendMessage(input);
                const text = result.response.text().trim();
                
                // Clean markdown code blocks if the model mistakenly added them
                let cleanedText = text;
                if (cleanedText.startsWith('```json')) {
                    cleanedText = cleanedText.substring(7);
                } else if (cleanedText.startsWith('```')) {
                    cleanedText = cleanedText.substring(3);
                }
                if (cleanedText.endsWith('```')) {
                    cleanedText = cleanedText.substring(0, cleanedText.length - 3);
                }
                
                const parsed = JSON.parse(cleanedText);
                
                callback(parsed);

                if (parsed.phase === "DONE") {
                    break;
                } else if (parsed.phase === "THINK" || parsed.phase === "WAIT") {
                    input = "Proceed.";
                } else if (parsed.phase === "ACTION") {
                    let toolResult = "";
                    const { action_name, action_inputs } = parsed;
                    
                    if (action_name === "write_file") {
                        toolResult = write_file(action_inputs.filePath, action_inputs.content);
                    } else if (action_name === "make_dir") {
                        toolResult = make_dir(action_inputs.dirPath);
                    } else if (action_name === "open_browser") {
                        toolResult = await open_browser(action_inputs.filePath);
                    } else {
                        toolResult = `Error: Unknown action ${action_name}`;
                    }
                    
                    input = `Action Result: ${toolResult}`;
                }
            } catch (err) {
                callback({ phase: "ERROR", message: err.message });
                if (err.message.includes("429") || err.message.includes("503")) {
                    callback({ phase: "WAIT", message: "API is rate limited or busy. Retrying in 15 seconds..." });
                    input = "There was a temporary network error. Proceed with your previous plan.";
                    // Wait 15 seconds before retrying if rate limited
                    await new Promise(resolve => setTimeout(resolve, 15000));
                } else {
                    input = "Your last output was invalid JSON or caused an error. Please reply with valid JSON only.";
                }
            }
        }
    }
}
