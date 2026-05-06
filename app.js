import "dotenv/config";
import readline from "readline";
import { Agent } from "./agent.js";

const apiKey = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error("Error: GEMINI_API_KEY is not set in the environment variables.");
    process.exit(1);
}

const agent = new Agent(apiKey.split(",")[0]);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("----------------------------------------");
console.log("   AI Web Development CLI Agent");
console.log("----------------------------------------");
console.log("Type 'exit' to quit.");

function promptUser() {
    rl.question("\n> ", async (input) => {
        const command = input.trim();
        
        if (command.toLowerCase() === "exit" || command.toLowerCase() === "quit") {
            console.log("Goodbye!");
            rl.close();
            process.exit(0);
        }
        
        if (command) {
            await agent.process(command, (response) => {
                const phase = response.phase;
                const msg = response.message;
                
                if (phase === "THINK") {
                    console.log(`\n[THINKING] ${msg}`);
                } else if (phase === "ACTION") {
                    console.log(`\n[ACTION] Executing ${response.action_name}...`);
                    console.log(`[DETAILS] ${msg}`);
                } else if (phase === "DONE") {
                    console.log(`\n[DONE] ${msg}`);
                } else if (phase === "ERROR") {
                    console.log(`\n[ERROR] ${msg}`);
                } else {
                    console.log(`\n[${phase}] ${msg}`);
                }
            });
        }
        
        promptUser();
    });
}

promptUser();
