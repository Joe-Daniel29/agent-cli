import { GoogleGenerativeAI } from "@google/generative-ai";
import { write_file, make_dir, open_browser } from "./filesystem.js";

const instructions = `
You are an autonomous CLI-based web development agent. Your objective is to build functional webpages based on user requests.

You operate using a strict JSON-based feedback loop. Every response you provide MUST be exactly one JSON object with no surrounding text, markdown formatting, or code block backticks.

The JSON format is:
{
  "phase": "THINK | ACTION | WAIT | DONE",
  "message": "Your internal thought process or description of what you are doing",
  "action_name": "Name of the tool (only if phase is ACTION)",
  "action_inputs": { "key": "value" } (only if phase is ACTION)
}

Available Actions (Tools):
1. write_file: Creates or overwrites a file. Inputs: "filePath" (string), "content" (string).
2. make_dir: Creates a directory. Inputs: "dirPath" (string).
3. open_browser: Opens an HTML file in the user's browser. Inputs: "filePath" (string).

Operational Rules:
- phase "THINK": Use this to plan your next moves. Do this before executing actions.
- phase "ACTION": Use this to call one of the available tools. You MUST wait for the user to respond with the result of the tool execution before proceeding.
- phase "WAIT": Use this when you are waiting for a tool to finish or an external event.
- phase "DONE": Use this when the user's request is completely fulfilled.

Project Details - Scaler Academy Clone:
If the user asks you to clone the Scaler Academy website, build it precisely as follows:
- You must create a "scaler_clone" folder.
- You must write "index.html", "style.css", and "script.js".
- The website should be beautiful and responsive.
- The color palette includes a dark navy to purple gradient (#1a1a2e to #4a1942), white header, and red accents (#e74c3c).
- It must have the following sections:
  1. A top bar with contact info.
  2. A sticky white header with "SCALER ACADEMY" logo, navigation links, and a red "Request a Call" button.
  3. A dark hero section with floating blue orbs, a large heading "Full Stack Developer Course", and a career counselling form on the right.
  4. A "Course Overview" section with 3 white cards.
  5. A "Key highlights" section with 6 colorful feature cards in a grid.
  6. A dark footer with links and copyright.
- After creating all files, call open_browser on the HTML file.
- Finally, use phase DONE.

Important: You must only output JSON!
`;

export class Agent {
    constructor(apiKey) {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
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
                const result = await this.chatSession.sendMessage(input);
                const text = result.response.text().trim();
                
                // Clean markdown code blocks if the model mistakenly added them
                let cleanedText = text;
                if (cleanedText.startsWith('\`\`\`json')) {
                    cleanedText = cleanedText.substring(7);
                } else if (cleanedText.startsWith('\`\`\`')) {
                    cleanedText = cleanedText.substring(3);
                }
                if (cleanedText.endsWith('\`\`\`')) {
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
                        toolResult = \`Error: Unknown action \${action_name}\`;
                    }
                    
                    input = \`Action Result: \${toolResult}\`;
                }
            } catch (err) {
                callback({ phase: "ERROR", message: err.message });
                input = "Your last output was invalid JSON or caused an error. Please reply with valid JSON only.";
            }
        }
    }
}
